// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// vendor-scss.mjs — trae del kit, AL PIN de deno.json, los parciales SCSS que usan los componentes (`@use 'kit'`,
// `@use 'diagram-kit'`) a `.cache/iswc-base/scss/` (gitignored: se regenera, no se versiona). Consumo por CDN con SHA (jsDelivr), nunca rutas locales entre repos.
// `deno task vendor:scss` (lo mueve `deno task pin` junto con el resto del vendor).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import process from 'node:process';

const RAIZ = join(import.meta.dirname, '..', '..', '..');
const deno = JSON.parse(readFileSync(join(RAIZ, 'deno.json'), 'utf8'));
const m = String(deno.imports?.['@jeff-aporta/iswc-base/'] ?? '').match(/gh\/([^/]+\/[^@/]+)@([0-9a-f]{40})\//);
if (!m) throw new Error('vendor-scss: deno.json no trae el alias @jeff-aporta/iswc-base/ con repo@sha40');
const [, repo, sha] = m;
// origen en el kit → destino bajo .cache/iswc-base/scss/
const ARCHIVOS = {
  'src/styles/_kit.scss': '_kit.scss',
  'src/styles/kit/_familias.scss': 'kit/_familias.scss',
  'src/styles/kit/_funciones.scss': 'kit/_funciones.scss',
  'src/styles/kit/_mixins.scss': 'kit/_mixins.scss',
  // Los componentes de un dominio usan tambien '@use \'mixins\'' (los mixins de superficie, p. ej. 'papel').
  'src/styles/_mixins.scss': 'mixins.scss',
  'src/core/diagram-kit.scss': 'diagram-kit.scss',
};
const sello = new Date().toISOString();

/** Clone local del kit (mismo SHA): sirve si el CDN no responde (maquina sin salida). */
function kitLocal() {
  const candidatos = [process.env.ISWC_KIT_LOCAL, '/root/work/transversales/iswc-full/base/is-webcomponents', 'D:/VPS/transversales/iswc-full/base/is-webcomponents']
    .filter((x) => !!x);
  for (const c of candidatos) if (existsSync(join(c, '.git'))) return c;
  return null;
}

/** Bytes del parcial en el clone local (el MISMO SHA pinado). */
function delCloneLocal(clone, origen) {
  try {
    const r = new Deno.Command('git', { args: ['-C', clone, 'show', `${sha}:${origen}`], stdout: 'piped', stderr: 'piped' });
    const s = r.outputSync();
    if (!s.success) return null;
    return new TextDecoder().decode(s.stdout);
  } catch {
    return null;
  }
}

let bajados = 0;
let saltados = 0;
for (const [origen, destino] of Object.entries(ARCHIVOS)) {
  const url = `https://cdn.jsdelivr.net/gh/${repo}@${sha}/${origen}`;
  const salida = join(RAIZ, '.cache', 'iswc-base', 'scss', destino);
  // Idempotencia: si el parcial ya esta vendorizado a ESTE SHA, no se vuelve a bajar (build sin red).
  const actual = existsSync(salida) ? readFileSync(salida, 'utf8') : '';
  if (actual.startsWith('// @vendor ') && actual.includes(` ${repo}@${sha} `)) {
    saltados++;
    continue;
  }
  let texto = null;
  try {
    const r = await fetch(url);
    if (r.ok) texto = await r.text();
  } catch {
    texto = null;
  }
  if (texto === null) {
    const clone = kitLocal();
    const local = clone ? delCloneLocal(clone, origen) : null;
    if (local === null) throw new Error(`vendor-scss: no se pudo traer ${url} (sin red y sin clone local del kit)`);
    texto = local;
    console.warn(`[vendor:scss] sin red: ${origen} <- clone local ${clone} (mismo SHA ${sha.slice(0, 12)})`);
  }
  // En la cache los parciales son vecinos: el `@use` relativo del kit pasa al nombre vendorizado.
  texto = texto.replace(/@use '(?:\.\.\/)+styles\/mixins'/g, "@use 'mixins'");
  mkdirSync(dirname(salida), { recursive: true });
  writeFileSync(salida, `// @vendor ${sello} ${repo}@${sha} ${origen}\n${texto}`);
  bajados++;
}
console.log(`[vendor:scss] ${Object.keys(ARCHIVOS).length} parciales <- ${repo}@${sha.slice(0, 12)} (${bajados} bajados, ${saltados} ya estaban)`);
