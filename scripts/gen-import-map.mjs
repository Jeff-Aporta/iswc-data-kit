#!/usr/bin/env -S deno run -A
/**
 * gen-import-map.mjs — genera el bloque "imports" del deno.json de iswc-diagrams (solo lo NECESARIO).
 *
 * POR QUE EXISTE: Deno NO resuelve un import remoto ".js" hacia un archivo ".ts" (solo lo hace para rutas locales).
 * Algunos modulos de iswc-base se publican como TypeScript y se importan entre si con extension ".js"
 * (p. ej. lib/obj.ts -> "../schemas.js"); consumidos por CDN eso da "Module not found".
 *
 * QUE MAPEA (30-nov-2026): SOLO los ".js" que aparecen en el grafo de imports que este repo usa de verdad. Antes se
 * mapeaba el CDN entero del kit (976 entradas, 318 de chunks que nunca se piden: los .min.mjs del kit ya se importan
 * con su extension real). Ahora se parte de los imports del kit que hay en el codigo del repo y se recorre su cierre.
 *
 * USO:  deno run -A scripts/gen-import-map.mjs [--sha <sha>] [--escribir]
 *       (sin --escribir solo imprime el bloque, para revisar antes de aplicar)
 */
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = dirname(dirname(fileURLToPath(import.meta.url)));
const args = Deno.args;
const cfg0 = JSON.parse(Deno.readTextFileSync(join(RAIZ, "deno.json")));
const shaActual = (cfg0.imports?.["@jeff-aporta/iswc-base/"] ?? "").match(/@([0-9a-f]{40})\//)?.[1];
const shaIdx = args.indexOf("--sha");
const sha = shaIdx >= 0 ? args[shaIdx + 1] : shaActual;
if (!sha) throw new Error("sin SHA del kit: pasa --sha o fija @jeff-aporta/iswc-base/ en deno.json");
const escribir = args.includes("--escribir");
const CDN = `https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@${sha}/dist/cdn/`;
const ALIAS = "@jeff-aporta/iswc-base/";

/** Archivos de dist/cdn del kit EN ESE SHA (listado plano de jsDelivr: hermetico, nunca rutas locales). */
async function listarKit() {
  const r = await fetch(`https://data.jsdelivr.com/v1/packages/gh/Jeff-Aporta/is-webcomponents@${sha}?structure=flat`);
  if (!r.ok) throw new Error(`jsDelivr no lista el kit @${sha}: HTTP ${r.status}`);
  const { files } = await r.json();
  return new Set(files.map((f) => f.name).filter((n) => n.startsWith("/dist/cdn/")).map((n) => n.slice("/dist/cdn/".length)));
}

/** Los specifiers del kit que usa el codigo del repo (alias o URL del CDN), como URL absolutas. */
function semillas() {
  const out = new Set();
  const re = /(?:from\s*|import\s*\(\s*|import\s+)["'](@jeff-aporta\/iswc-base\/[^"']+|https:\/\/cdn\.jsdelivr\.net\/gh\/Jeff-Aporta\/is-webcomponents@[0-9a-f]{40}\/dist\/cdn\/[^"']+)["']/g;
  const visitar = (d) => {
    for (const e of Deno.readDirSync(d)) {
      if (["node_modules", "dist", ".git", "vendor"].includes(e.name)) continue;
      const p = join(d, e.name);
      if (e.isDirectory) visitar(p);
      else if (/\.(ts|mts|js|mjs|html)$/.test(e.name)) {
        for (const m of Deno.readTextFileSync(p).matchAll(re)) {
          const s = m[1].startsWith(ALIAS) ? CDN + m[1].slice(ALIAS.length) : m[1].replace(/is-webcomponents@[0-9a-f]{40}/, `is-webcomponents@${sha}`);
          out.add(s.split("?")[0]);
        }
      }
    }
  };
  for (const d of ["src", "view", "tests", "scripts"]) { try { visitar(join(RAIZ, d)); } catch { /* sin carpeta */ } }
  return out;
}

const kit = await listarKit();
/** URL ".js" del kit -> su archivo real (".ts" o ".mjs"), o null si el ".js" existe tal cual o no es del kit. */
function real(url) {
  if (!url.startsWith(CDN) || !url.endsWith(".js")) return null;
  const rel = url.slice(CDN.length);
  if (kit.has(rel)) return null;
  const stem = rel.slice(0, -3);
  for (const ext of [".ts", ".mjs"]) if (kit.has(stem + ext)) return CDN + stem + ext;
  return null;
}

// Recorrido del grafo: solo los modulos fuente (.ts) pueden importar con ".js"; los .min.mjs ya usan su extension real.
const entradas = new Map();
const vistos = new Set();
const cola = [...semillas()];
while (cola.length) {
  let url = cola.shift();
  const r = real(url);
  if (r) { entradas.set(url, r); url = r; }
  if (vistos.has(url) || !url.startsWith(CDN) || !url.endsWith(".ts")) continue;
  vistos.add(url);
  const txt = await fetch(url).then((x) => (x.ok ? x.text() : ""));
  for (const m of txt.matchAll(/(?:from\s*|import\s*\(\s*|import\s+|export\s+[^;]*?from\s*)["'](\.{1,2}\/[^"']+)["']/g)) cola.push(new URL(m[1], url).href);
}

if (!escribir) {
  console.log([
    "    /**Mapeo .js -> archivo real (.ts o .mjs) de los modulos remotos de iswc-base que SE USAN.",
    "     *  Lo genera scripts/gen-import-map.mjs. Sin esto, Deno no resuelve .js -> .ts por HTTPS. */",
    ...[...entradas.entries()].sort().map(([k, v]) => `    "${k}": "${v}"`),
  ].join("\n"));
  console.log(`// ${entradas.size} entradas · ${vistos.size} modulos .ts recorridos (sha ${sha})`);
} else {
  const ruta = join(RAIZ, "deno.json");
  const cfg = JSON.parse(Deno.readTextFileSync(ruta));
  for (const k of Object.keys(cfg.imports)) if (k.startsWith("https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@")) delete cfg.imports[k]; // sin restos
  for (const [k, v] of [...entradas.entries()].sort()) cfg.imports[k] = v;
  cfg.imports[ALIAS] = CDN;
  Deno.writeTextFileSync(ruta, JSON.stringify(cfg, null, 2) + "\n");
  console.log(`deno.json actualizado con ${entradas.size} entradas (sha ${sha})`);
}
