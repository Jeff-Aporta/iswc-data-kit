// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// vendor-iswc-tools.mjs — copia las herramientas del kit iswc-base al MISMO SHA del pin de la app.
//
//   deno task vendor:iswc            # al SHA de src/js/iswc.ts (pin canonico): raw por SHA, jsDelivr de respaldo
//
// Siempre desde el CDN fijado a SHA, nunca desde un checkout local del kit (proyectos herméticos):
// para probar un cambio del kit, se publica (push) y se sube el pin.
//
// Protocolo: `deno task pin --nuevo=<sha40|ultimo>` sube el pin; despues `deno task vendor:iswc`,
// build y tests. La copia lleva cabecera `@vendor is-webcomponents@<sha> <origen>` y NO se edita: se cambia
// en el kit y se vuelve a descargar. Un guardian exige vendor == pin.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import process from 'node:process';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const REPO = 'Jeff-Aporta/is-webcomponents';
const pin = readFileSync(join(ROOT, 'src', 'js', 'iswc.ts'), 'utf8').match(/@([0-9a-f]{40})\//)?.[1];
if (!pin) {
  console.error('vendor-iswc: src/js/iswc.ts no declara un pin de 40 hex');
  process.exit(2);
}

/**
 * Herramientas comunes de las apps del kit (pruebas, cooldown, sync, pines): `[destino en src/vendor/iswc-base/, ruta
 * en el kit]`; en el kit viven en `src/vendor-distributions/…` y publicadas en `dist/cdn/vendor-distributions/…`.
 * El build NO se copia: `src/utils/build.ts` ejecuta `construirApp` desde la URL del pin (`dist/cdn/build/`, F10).
 */
export const ARCHIVOS = [
  ['tools/schemas.ts', 'vendor-distributions/shared/schemas.ts'],
  ['tools/test-cooldown.ts', 'vendor-distributions/shared/testing/test-cooldown.ts'],
  ['tools/salud-sqlite.ts', 'vendor-distributions/shared/testing/salud-sqlite.ts'],
  ['tools/pruebas.ts', 'vendor-distributions/shared/testing/pruebas.ts'],
  ['tools/sync-entregable.ts', 'vendor-distributions/shared/tools/sync-entregable.ts'],
  ['tools/pin-update.mjs', 'vendor-distributions/shared/tools/pin-update.mjs'],
  // Guardián de la demo compartida (W-DEMO-01..04): la demo de la app, con el armazón del kit.
  ['tools/demo-compartida.ts', 'vendor-distributions/shared/tools/demo-compartida.ts'],
  // Servidor de los e2e: UNA sola implementación, en el kit (con su sello `/.e2e-raiz`).
  ['tools/servidor-e2e.ts', 'vendor-distributions/shared/tools/servidor-e2e.ts'],
];
const fuenteEnKit = (kit) => `src/${kit}`;
/** `tools/*` queda plano junto a `schemas.ts`: el `../schemas.ts` de testing/ o tools/ del kit pasa a `./schemas.ts`. */
const aplanar = (dest, texto) => (dest.startsWith('tools/') ? texto.replace(/(['"])\.\.\/schemas\.(ts|js)\1/g, '$1./schemas.$2$1') : texto);

for (const [rel, kit] of ARCHIVOS) {
  let texto;
  // raw por SHA primero (inmutable y sin el limite de 50 MB de jsDelivr); jsDelivr de respaldo.
  const urls = [`https://raw.githubusercontent.com/${REPO}/${pin}/${fuenteEnKit(kit)}`, `https://cdn.jsdelivr.net/gh/${REPO}@${pin}/dist/cdn/${kit}`];
  for (const url of urls) {
    const r = await fetch(url);
    if (r.ok) { texto = await r.text(); break; }
    await r.body?.cancel();
  }
  if (texto === undefined) throw new Error(`vendor-iswc: ${rel} no responde en ${urls.join(' ni en ')}`);
  // Una cabecera @vendor previa (copia de otra copia) se reemplaza, no se apila.
  texto = aplanar(rel, texto.replace(/^\/\/ @vendor [^\n]*\n\/\/ No editar[^\n]*\n/, ''));
  const destino = join(ROOT, 'src', 'vendor', 'iswc-base', rel);
  mkdirSync(dirname(destino), { recursive: true });
  writeFileSync(destino, `// @vendor is-webcomponents@${pin} dist/cdn/${kit}\n// No editar: se cambia en el kit y se descarga con \`deno task vendor:iswc\`.\n${texto}`);
}
// Módulo compartido `deno-utils` (lo importa `tools/test-cooldown.ts`: sin él, `deno task test` no arranca).
// Vive en el repo publico Jeff-Aporta/deno-utils, pineado por SHA; el kit lo trae vendorizado y se copia de allí
// al MISMO SHA del pin (una sola implementación: el repo publico).
for (const rel of ['ficheros/atomico.mjs', 'reintentos/reintentar.mjs', 'vendor.json']) {
  const destino = join(ROOT, 'vendor', 'deno-utils', rel);
  const urls = [`https://raw.githubusercontent.com/${REPO}/${pin}/vendor/deno-utils/${rel}`, `https://cdn.jsdelivr.net/gh/${REPO}@${pin}/vendor/deno-utils/${rel}`];
  let texto;
  for (const url of urls) {
    const r = await fetch(url);
    if (r.ok) { texto = await r.text(); break; }
    await r.body?.cancel();
  }
  if (texto === undefined) {
    // El nucleo ya no trae `vendor/deno-utils` (los modulos viven en el repo publico): si la copia local
    // esta, se conserva; si no, se dice que falta.
    if (existsSync(destino)) {
      console.warn(`[vendor:iswc] vendor/deno-utils/${rel} no esta en ${pin.slice(0, 12)}: se conserva la copia local`);
      continue;
    }
    throw new Error(`vendor-iswc: vendor/deno-utils/${rel} no responde en ${urls.join(' ni en ')}`);
  }
  mkdirSync(dirname(destino), { recursive: true });
  writeFileSync(destino, texto);
}

// Grafo de módulos del kit al pin (`dist/cdn/deps.json`, F4): `construirApp` lee de aquí el cierre del kit y emite
// los `<link rel="modulepreload">` sin red (si falta, lo baja del pin). `deno task pin --nuevo=…` también lo refresca (pin-update, salvo `--sin-deps`).
// Desde F7 el `deps.json` publicado es un índice (`categorias`: tag → categoría) y el cierre va en `deps/<cat>.json`:
// se bajan las partes y se escribe el grafo unido (`{ sha, tags, core, v }`), la forma que lee el build.
{
  const bajar = async (rel) => {
    for (const url of [`https://cdn.jsdelivr.net/gh/${REPO}@${pin}/dist/cdn/${rel}`, `https://raw.githubusercontent.com/${REPO}/${pin}/dist/cdn/${rel}`]) {
      const r = await fetch(url);
      if (r.ok) return JSON.parse(await r.text());
      await r.body?.cancel();
    }
    throw new Error(`vendor-iswc: ${rel} no responde para ${pin.slice(0, 12)} (¿SHA anterior a F3?)`);
  };
  let deps = await bajar('deps.json');
  if (deps?.categorias && typeof deps.categorias === 'object') {
    const unido = { sha: deps.sha, tags: {}, core: {}, v: {} };
    for (const cat of [...new Set([...Object.values(deps.categorias), 'core'])].sort()) {
      const parte = await bajar(`deps/${cat}.json`);
      Object.assign(unido.tags, parte.tags ?? {});
      Object.assign(unido.core, parte.core ?? {});
      Object.assign(unido.v, parte.v ?? {});
    }
    deps = unido;
  }
  if (typeof deps?.tags !== 'object') throw new Error('vendor-iswc: deps.json sin `tags` ni `categorias`');
  const destino = join(ROOT, 'src', 'vendor', 'iswc-base', 'deps.json');
  mkdirSync(dirname(destino), { recursive: true });
  writeFileSync(destino, `${JSON.stringify(deps)}\n`);
}
// Skill general del kit (índice de todos los componentes) en agents/specs/iswc/kit/, fijada al pin.
// La skill del kit vive en `agents/skills/iswc-base/` desde la migración a `agents/`, pero los pines
// OLD (SHA anteriores) la sirven en `skills/iswc-base/`: se prueban las dos y se usa la que
// responde en ese pin. El mismo camino base se usa para reescribir los enlaces entre skills.
const BASES = ['agents/skills', 'skills'];
const baseSkills = await (async () => {
  for (const base of BASES) {
    const r = await fetch(`https://raw.githubusercontent.com/${REPO}/${pin}/${base}/iswc-base/SKILL.md`, { method: 'HEAD' });
    if (r.ok) { await r.body?.cancel(); return base; }
    await r.body?.cancel();
  }
  return null;
})();
if (!baseSkills) {
  console.error(`vendor-iswc: la skill del kit no responde en ${BASES.map((b) => `${REPO}@${pin}/${b}/iswc-base`).join(' ni en ')}`);
  process.exit(2);
}
const SKILL_KIT = ['SKILL.md', 'catalog.md', 'reference.md', 'PROMPT.md', 'tools/build.md', 'tools/local.md', 'tools/migrate.md', 'tools/runtime.md'];
/** El índice maestro (AGENTS.md) lee `description:` en UNA línea: si el kit la trae plegada (`>-`),
 *  se aplana aquí para que la copia no rompa el índice (y no haya que editar la copia a mano). */
const aplanarDescription = (md) => md.replace(
  /^description:[ \t]*>-[ \t]*\r?\n((?:[ \t]+[^\r\n]*\r?\n)+)/m,
  (_, bloque) => `description: "${bloque.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).join(' ')}"\n`,
);
const fijar = (md) => md
  .replaceAll('Jeff-Aporta/is-webcomponents', REPO)
  .replace(new RegExp(`(github\.com/${REPO}/(?:blob|tree))/main/`, 'g'), `$1/${pin}/`)
  .replace(new RegExp(`(raw\.githubusercontent\.com/${REPO})/main/`, 'g'), `$1/${pin}/`)
  .replace(/\]\(\.\.\/((?!catalog\.md|reference\.md|SKILL\.md|PROMPT\.md)[a-z0-9-]+\/[^)]*)\)/g, `](https://raw.githubusercontent.com/${REPO}/${pin}/${baseSkills}/$1)`);
for (const rel of SKILL_KIT) {
  let texto;
  const r = await fetch(`https://raw.githubusercontent.com/${REPO}/${pin}/${baseSkills}/iswc-base/${rel}`);
  if (!r.ok) { console.warn(`[vendor:iswc] sin ${baseSkills}/iswc-base/${rel} en ${pin.slice(0, 12)} (${r.status})`); continue; }
  texto = await r.text();
  const destino = join(ROOT, 'agents', 'specs', 'iswc', 'kit', rel);
  mkdirSync(dirname(destino), { recursive: true });
  writeFileSync(destino, `<!-- Copia de ${baseSkills}/iswc-base/${rel} del kit ${REPO}@${pin}. No editar: se refresca con \`deno task vendor:iswc\`. -->\n${fijar(aplanarDescription(texto))}`);
}

console.log(`[vendor:iswc] ${ARCHIVOS.length} archivos + deps.json <- is-webcomponents@${pin.slice(0, 12)}`);
