#!/usr/bin/env -S deno run -A
/**
 * gen-import-map.mjs — genera el bloque "imports" del deno.json de este repo (iswc-data-kit) (solo lo NECESARIO).
 *
 * POR QUE EXISTE: Deno NO resuelve un import remoto ".js" hacia un archivo ".ts" (solo lo hace para rutas locales).
 * Los modulos del kit se publican como TypeScript y se importan entre si con extension ".js"
 * (p. ej. core/iswc-element.ts -> "./attrs.js"); consumidos por CDN eso da "Module not found".
 * Ademas, los ".min.mjs" del kit son JavaScript MINIFICADO, sin tipos: con ellos `deno check` ve
 * `Element` donde deberia ver `SVGGElement`, y el codigo de la LIB no compila.
 *
 * TRES REGLAS (mismo objetivo: que Deno vea los TIPOS del kit):
 *
 *   1. ".js" que no existe en el kit  -> su fuente real (".ts" o ".mjs"). Deno no resuelve .js -> .ts por HTTPS.
 *   2. ".min.mjs" del kit              -> su fuente ".ts" (el kit publica ambas). Los ".min.mjs" son JS sin tipos.
 *   3. Modulo que el kit NO publica en dist/cdn (p. ej. `previews/_kit/schemas/preview.schemas.ts`, que solo vive
 *      en `src/`) -> la fuente cruda del repo en el MISMO SHA (raw.githubusercontent).
 *
 * DE DONDE SACA EL LISTADO DEL KIT:
 *   - `--kit-local <dir>`: un checkout del kit (el submodule `base/is-webcomponents` del meta repo). Es el modo
 *     OFFLINE: el listado y el contenido salen del disco, sin pedir nada a la red.
 *   - sin esa opcion: el listado sale de jsDelivr (data.jsdelivr.com), que es lo que hace el generador
 *     equivalente de iswc-diagrams. Requiere red.
 *   En los dos casos el SHA es el del pin: el contenido se lee del checkout en ESE SHA (`git show <sha>:<ruta>`),
 *   nunca del HEAD, para que el mapa describa exactamente lo que se va a publicar.
 *
 * USO:  deno run -A <este-script> [--repo <dir>] [--sha <sha>] [--kit-local <dir>] [--carpetas a,b,c] [--escribir]
 *       (sin --escribir solo imprime el bloque, para revisar antes de aplicar)
 *       --carpetas: donde se buscan los imports del kit (por defecto src,view,tests,scripts).
 */
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const args = Deno.args;
// La raiz del REPO que se tipa: por defecto, dos niveles arriba del script (repo/scripts/tipado/).
// Con --repo se apunta a mano (util cuando el script vive fuera del repo, p. ej. este runbook).
const argRepo = args.indexOf("--repo");
const RAIZ = argRepo >= 0
  ? args[argRepo + 1]
  : dirname(dirname(dirname(fileURLToPath(import.meta.url))));
const cfg0 = JSON.parse(Deno.readTextFileSync(join(RAIZ, "deno.json")));
const shaActual = (cfg0.imports?.["@jeff-aporta/iswc-base/"] ?? "").match(/@([0-9a-f]{40})\//)?.[1];
const shaIdx = args.indexOf("--sha");
const sha = shaIdx >= 0 ? args[shaIdx + 1] : shaActual;
if (!sha) throw new Error("sin SHA del kit: pasa --sha o fija @jeff-aporta/iswc-base/ en deno.json");
const kitIdx = args.indexOf("--kit-local");
const kitLocal = kitIdx >= 0 ? args[kitIdx + 1] : null;
const escribir = args.includes("--escribir");
const argCarpetas = args.indexOf("--carpetas");
const CARPETAS = argCarpetas >= 0 && args[argCarpetas + 1]
  ? args[argCarpetas + 1].split(",").map((c) => c.trim()).filter(Boolean)
  : ["src", "view", "agents/tests", "agents/scripts"];
const CDN = `https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@${sha}/dist/cdn/`;
const RAW = `https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/${sha}/`;
const ALIAS = "@jeff-aporta/iswc-base/";

/**
 * Los ficheros del kit EN ESE SHA: dos conjuntos (lo que publica dist/cdn y lo que vive en src/).
 * @returns {Promise<{dist: Set<string>, src: Set<string>}>}
 */
async function listarKit() {
  if (kitLocal) return listarKitLocal(kitLocal);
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
 * Listado OFFLINE desde un checkout del kit: los ficheros de ESE SHA (`git ls-tree`), no del HEAD.
 * @param {string} dir
 * @returns {Promise<{dist: Set<string>, src: Set<string>}>}
 */
async function listarKitLocal(dir) {
  const cmd = new Deno.Command("git", {
    args: ["-C", dir, "ls-tree", "-r", "--name-only", sha],
    stdout: "piped",
    stderr: "piped",
  });
  const salida = await cmd.output();
  if (!salida.success) {
    throw new Error(`git ls-tree en ${dir} @${sha} fallo: ${new TextDecoder().decode(salida.stderr).slice(0, 200)}`);
  }
  const dist = new Set();
  const src = new Set();
  for (const linea of new TextDecoder().decode(salida.stdout).split("\n")) {
    if (!linea) continue;
    if (linea.startsWith("dist/cdn/")) dist.add(linea.slice("dist/cdn/".length));
    else if (linea.startsWith("src/")) src.add(linea.slice("src/".length));
  }
  return { dist, src };
}

/**
 * El contenido de un modulo del kit EN ESE SHA (offline: del checkout; online: de la red).
 * @param {string} url
 * @returns {Promise<string>}
 */
async function contenidoModulo(url) {
  if (kitLocal) {
    // En el repo del kit, lo que el CDN publica como "dist/cdn/<ruta>" vive en "dist/cdn/<ruta>";
    // lo que se sirve crudo como "src/<ruta>" vive en "src/<ruta>".
    const rel = url.startsWith(CDN) ? `dist/cdn/${url.slice(CDN.length)}` : url.startsWith(RAW) ? url.slice(RAW.length) : null;
    if (rel === null) return "";
    const cmd = new Deno.Command("git", {
      args: ["-C", kitLocal, "show", `${sha}:${rel}`],
      stdout: "piped",
      stderr: "piped",
    });
    const salida = await cmd.output();
    return salida.success ? new TextDecoder().decode(salida.stdout) : "";
  }
  const r = await fetch(url);
  return r.ok ? await r.text() : "";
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
  for (const d of CARPETAS) {
    try {
      visitar(join(RAIZ, d));
    } catch {
      /* sin carpeta */
    }
  }
  return out;
}

/**
 * URL de un modulo del kit -> la URL que Deno debe cargar, o null si se deja como esta.
 *   - ".js" que el kit no publica   -> su ".ts" (o ".mjs") real.
 *   - ".min.mjs" con ".ts" al lado   -> el ".ts" (los tipos del kit, no el JS minificado).
 *   - modulo que solo vive en src/  -> la fuente cruda del repo.
 * @param {string} spec
 * @param {{dist: Set<string>, src: Set<string>}} kit
 * @returns {string | null}
 */
function real(spec, kit) {
  const rel = spec.startsWith(ALIAS) ? spec.slice(ALIAS.length) : spec.startsWith(CDN) ? spec.slice(CDN.length) : null;
  if (rel !== null) {
    // 1. ".js" que el kit no publica -> su ".ts" (o ".mjs") real.
    if (rel.endsWith(".js")) {
      if (kit.dist.has(rel)) return null;
      const stem = rel.slice(0, -3);
      for (const ext of [".ts", ".mjs"]) if (kit.dist.has(stem + ext)) return CDN + stem + ext;
      return null;
    }
    // 2. ".min.mjs" -> el ".ts" de al lado (los tipos del kit, no el JS minificado).
    //    Si el kit NO publica ese ".ts" en dist/cdn pero lo tiene en src/ -> la fuente cruda (regla 3).
    //    El kit publica `src/ai/*` como `dist/cdn/lib/ai/*`: para esos, la fuente cruda es `src/ai/*`.
    if (rel.endsWith(".min.mjs")) {
      const stem = rel.slice(0, -".min.mjs".length);
      if (kit.dist.has(stem + ".ts")) return CDN + stem + ".ts";
      if (kit.src.has(stem + ".ts")) return RAW + "src/" + stem + ".ts";
      if (stem.startsWith("lib/ai/")) {
        const enSrc = stem.slice("lib/".length);
        if (kit.src.has(enSrc + ".ts")) return RAW + "src/" + enSrc + ".ts";
      }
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

const kit = await listarKit();

// Recorrido del grafo: solo los modulos fuente (.ts) pueden importar con ".js"; los .min.mjs ya usan su extension real.
const entradas = new Map();
const vistos = new Set();
const cola = [...semillas()];
while (cola.length) {
  const spec = cola.shift();
  const destino = real(spec, kit);
  if (destino) entradas.set(spec, destino);
  // La URL real del modulo: el destino si hay remapeo; si no, la URL del CDN a la que
  // apunta el alias. Sin esto, un modulo del kit que NO necesita remapeo (su .ts ya esta
  // publicado) no se recorreria, y sus imports RELATIVOS ("./lib/obj.js") quedarian sin
  // mapear: Deno no resuelve ".js" -> ".ts" por HTTPS.
  const url = destino ?? (spec.startsWith(ALIAS) ? CDN + spec.slice(ALIAS.length) : spec);
  if (vistos.has(url) || !url.endsWith(".ts")) continue;
  if (!url.startsWith(CDN) && !url.startsWith(RAW)) continue;
  vistos.add(url);
  const txt = await contenidoModulo(url);
  // Import relativo DENTRO de un modulo del kit: se resuelve contra la URL del modulo y se mapea por URL
  // absoluta (el import map si se aplica a los imports de un modulo remoto).
  for (const m of txt.matchAll(/(?:from\s*|import\s*\(\s*|import\s+|export\s+[^;]*?from\s*)["'](\.{1,2}\/[^"']+)["']/g)) {
    cola.push(new URL(m[1], url).href);
  }
  // Import con el ALIAS del kit DENTRO de un modulo del kit (el kit se importa a si mismo por
  // `@jeff-aporta/iswc-base/...`): el mapa necesita la clave EXACTA de ese especificador.
  for (const m of txt.matchAll(/(?:from\s*|import\s*\(\s*|import\s+|export\s+[^;]*?from\s*)["'](@jeff-aporta\/iswc-base\/[^"']+)["']/g)) {
    cola.push(m[1]);
  }
}

if (!escribir) {
  console.log([
    "    /**Mapeo .js -> archivo real (.ts o .mjs) de los modulos remotos de iswc-base que SE USAN.",
    "     *  Lo genera scripts/tipado/gen-import-map.mjs. Sin esto, Deno no resuelve .js -> .ts por HTTPS. */",
    ...[...entradas.entries()].sort().map(([k, v]) => `    "${k}": "${v}"`),
  ].join("\n"));
  console.log(`// ${entradas.size} entradas · ${vistos.size} modulos .ts recorridos (sha ${sha})`);
} else {
  const ruta = join(RAIZ, "deno.json");
  const cfg = JSON.parse(Deno.readTextFileSync(ruta));
  for (const k of Object.keys(cfg.imports)) {
    if (k.startsWith("https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@")) delete cfg.imports[k];
    if (k.startsWith("https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/")) delete cfg.imports[k];
    // Las claves ALIAS del kit que quedaron viejas (apuntan al CDN) tambien se van: las repone el recorrido.
    if (k.startsWith(ALIAS) && k !== ALIAS && /is-webcomponents/.test(String(cfg.imports[k]))) delete cfg.imports[k];
  }
  for (const [k, v] of [...entradas.entries()].sort()) cfg.imports[k] = v;
  cfg.imports[ALIAS] = CDN;
  Deno.writeTextFileSync(ruta, JSON.stringify(cfg, null, 2) + "\n");
  console.log(`deno.json actualizado con ${entradas.size} entradas (sha ${sha})`);
}
