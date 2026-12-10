#!/usr/bin/env -S deno run -A
/**
 * gen-import-map.mjs — genera el bloque "imports" del deno.json de iswc-diagrams (solo lo NECESARIO).
 *
 * POR QUE EXISTE: Deno NO resuelve un import remoto ".js" hacia un archivo ".ts" (solo lo hace para rutas locales).
 * Algunos modulos de iswc-base se publican como TypeScript y se importan entre si con extension ".js"
 * (p. ej. lib/obj.ts -> "../schemas.js"); consumidos por CDN eso da "Module not found".
 *
 * QUE MAPEA (01-dic-2026): SOLO los modulos del kit que aparecen en el grafo de imports que este repo usa de verdad.
 * Antes se mapeaba el CDN entero del kit (976 entradas, 318 de chunks que nunca se piden).
 *
 * TRES REGLAS (mismo objetivo: que Deno vea los TIPOS del kit):
 *
 *   1. ".js" que no existe en el kit  -> su fuente real (".ts" o ".mjs"). Deno no resuelve .js -> .ts por HTTPS.
 *   2. ".min.mjs" del kit              -> su fuente ".ts" (el kit publica ambas). Los ".min.mjs" son JS sin tipos:
 *                                         con ellos, `deno check` ve `Element` donde deberia ver `SVGGElement`,
 *                                         y el codigo de los diagramas no compila (365 errores). Mapeados a la fuente,
 *                                         el typecheck usa los tipos REALES del kit.
 *   3. Modulo que el kit NO publica en dist/cdn (p. ej. `previews/_kit/schemas/preview.schemas.ts`, que solo vive
 *      en `src/`) -> la fuente cruda del repo en el MISMO SHA (raw.githubusercontent), que es la unica forma de
 *      resolverlo por HTTPS.
 *
 * USO:  deno run -A agents/scripts/gen-import-map.mjs [--sha <sha>] [--escribir]
 *       (sin --escribir solo imprime el bloque, para revisar antes de aplicar)
 */
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = dirname(dirname(dirname(fileURLToPath(import.meta.url)));
const args = Deno.args;
const cfg0 = JSON.parse(Deno.readTextFileSync(join(RAIZ, "deno.json")));
const shaActual = (cfg0.imports?.["@jeff-aporta/iswc-base/"] ?? "").match(/@([0-9a-f]{40})\//)?.[1];
const shaIdx = args.indexOf("--sha");
const sha = shaIdx >= 0 ? args[shaIdx + 1] : shaActual;
if (!sha) throw new Error("sin SHA del kit: pasa --sha o fija @jeff-aporta/iswc-base/ en deno.json");
const escribir = args.includes("--escribir");
const CDN = `https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@${sha}/dist/cdn/`;
const RAW = `https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/${sha}/`;
const ALIAS = "@jeff-aporta/iswc-base/";

/** Archivos del kit EN ESE SHA (listado plano de jsDelivr: hermetico, nunca rutas locales). */
async function listarKit() {
  const url = `https://data.jsdelivr.com/v1/packages/gh/Jeff-Aporta/is-webcomponents@${sha}?structure=flat`;
  const r = await fetch(url);
  const cuerpo = await r.text();
  if (!r.ok) throw new Error(`jsDelivr no lista el kit @${sha}: HTTP ${r.status} · ${cuerpo.slice(0, 200)}`);
  let datos;
  try {
    datos = JSON.parse(cuerpo);
  } catch {
    throw new Error(`jsDelivr devolvio algo que no es JSON: ${cuerpo.slice(0, 200)}`);
  }
  const files = datos?.files;
  if (!Array.isArray(files)) throw new Error(`jsDelivr no devolvio el listado de ficheros: ${cuerpo.slice(0, 200)}`);
  const dist = new Set();
  const src = new Set();
  for (const f of files) {
    if (f.name.startsWith("/dist/cdn/")) dist.add(f.name.slice("/dist/cdn/".length));
    else if (f.name.startsWith("/src/")) src.add(f.name.slice("/src/".length));
  }
  return { dist, src };
}

/**
 * Los specifiers del kit que usa el codigo del repo, TAL COMO SE ESCRIBEN (alias o URL del CDN).
 *
 * POR QUE TAL COMO SE ESCRIBEN: Deno NO re-aplica el import map al RESULTADO de un mapeo. Si el codigo pide
 * `@jeff-aporta/iswc-base/core/x.js` y el mapa resuelve el alias por prefijo a una URL, esa URL ya no pasa
 * por el mapa otra vez: el mapeo tiene que existir para el ESPECIFICADOR QUE PIDE EL CODIGO (clave exacta).
 */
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
          const s = m[1].startsWith(ALIAS) ? m[1] : m[1].replace(/is-webcomponents@[0-9a-f]{40}/, `is-webcomponents@${sha}`);
          out.add(s.split("?")[0]);
        }
      }
    }
  };
  for (const d of ["src", "view", "agents/tests", "agents/scripts"]) { try { visitar(join(RAIZ, d)); } catch { /* sin carpeta */ } }
  return out;
}

const kit = await listarKit();

/**
 * URL de un modulo del kit -> la URL que Deno debe cargar, o null si se deja como esta.
 *   - ".js" que el kit no publica   -> su ".ts" (o ".mjs") real.
 *   - ".min.mjs" con ".ts" al lado   -> el ".ts" (los tipos del kit, no el JS minificado).
 *   - modulo que solo vive en src/  -> la fuente cruda del repo en el mismo SHA.
 */
function real(spec) {
  // El alias se traduce a su ruta dentro de dist/cdn del kit.
  const rel = spec.startsWith(ALIAS) ? spec.slice(ALIAS.length) : spec.startsWith(CDN) ? spec.slice(CDN.length) : null;
  if (rel !== null) {
    const url = CDN + rel;
    // 1. ".js" que el kit no publica -> su ".ts" (o ".mjs") real.
    if (rel.endsWith(".js")) {
      if (kit.dist.has(rel)) return null;
      const stem = rel.slice(0, -3);
      for (const ext of [".ts", ".mjs"]) if (kit.dist.has(stem + ext)) return CDN + stem + ext;
      return null;
    }
    // 2. ".min.mjs" -> el ".ts" de al lado (los tipos del kit, no el JS minificado).
    if (rel.endsWith(".min.mjs")) {
      const stem = rel.slice(0, -".min.mjs".length);
      if (kit.dist.has(stem + ".ts")) return CDN + stem + ".ts";
      return null;
    }
    // 3. Modulo que el kit NO publica en dist/cdn pero si en src/ -> la fuente cruda del repo.
    if (!kit.dist.has(rel) && kit.src.has(rel)) return RAW + "src/" + rel;
    return null;
  }
  // 4. Dentro de src/ (fuente cruda): un ".js" sin publicar -> su ".ts" de al lado.
  if (spec.startsWith(RAW)) {
    const r = spec.slice(RAW.length);
    if (!r.endsWith(".js")) return null;
    const stem = r.slice(0, -3);
    if (r.startsWith("src/") && kit.src.has(stem.slice("src/".length) + ".ts")) return RAW + stem + ".ts";
    return null;
  }
  return null;
}

// Recorrido del grafo: solo los modulos fuente (.ts) pueden importar con ".js"; los .min.mjs ya usan su extension real.
const entradas = new Map();
const vistos = new Set();
const cola = [...semillas()];
while (cola.length) {
  const spec = cola.shift();
  const destino = real(spec);
  if (destino) entradas.set(spec, destino);
  // La URL real del modulo: el destino si hay remapeo; si no, la URL del CDN a la que
  // apunta el alias. Sin esto, un modulo del kit que NO necesita remapeo (su .ts ya esta
  // publicado) no se recorreria, y sus imports RELATIVOS ("./lib/obj.js") quedarian sin
  // mapear: Deno no resuelve ".js" -> ".ts" por HTTPS.
  const url = destino ?? (spec.startsWith(ALIAS) ? CDN + spec.slice(ALIAS.length) : spec);
  if (vistos.has(url) || !url.endsWith(".ts")) continue;
  if (!url.startsWith(CDN) && !url.startsWith(RAW)) continue;
  vistos.add(url);
  const txt = await fetch(url).then((x) => (x.ok ? x.text() : ""));
  // Import relativo DENTRO de un modulo del kit: se resuelve contra la URL del modulo y se mapea por URL
  // absoluta (el import map si se aplica a los imports de un modulo remoto).
  for (const m of txt.matchAll(/(?:from\s*|import\s*\(\s*|import\s+|export\s+[^;]*?from\s*)["'](\.{1,2}\/[^"']+)["']/g)) {
    cola.push(new URL(m[1], url).href);
  }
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
