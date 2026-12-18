// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// vendor-kit-docs.mjs — refresca la COPIA DE LA DOCUMENTACION del kit iswc-base (la skill general) en
// `agents/specs/iswc/kit/`, fijada al MISMO SHA del pin de la app.
//
//   deno task vendor:docs         # al SHA de src/js/iswc.ts (pin canonico): raw por SHA
//
// Las HERRAMIENTAS del kit (pruebas, cooldown, schemas, sync, pines) ya NO se vendorizan: se consumen
// por CDN con pin, por el alias `@jeff-aporta/iswc-base/` de `deno.json` (el prefijo apunta al
// `dist/cdn/` publicado). El repo no tiene carpeta `vendor`: lo unico que no puede consumir por CDN son
// los parciales SCSS del kit, y esos se Bajan al `.cache/` (gitignored) con `deno task vendor:scss`.
//
// Lo que queda es la documentacion (markdown), que los agentes leen sin red: se copia al SHA del pin y
// no se edita a mano (se cambia en el kit y se vuelve a copiar). El indice maestro (AGENTS.md) lee
// `description:` en UNA linea: si el kit la trae plegada (`>-`), se aplana aqui para que la copia no
// rompa el indice.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const REPO = 'Jeff-Aporta/is-webcomponents';
const pin = readFileSync(join(ROOT, 'src', 'js', 'iswc.ts'), 'utf8').match(/@([0-9a-f]{40})\//)?.[1];
if (!pin) {
  console.error('vendor-kit-docs: src/js/iswc.ts no declara un pin de 40 hex');
  process.exit(2);
}

// Skill general del kit (índice de todos los componentes) en agents/specs/iswc/kit/, fijada al pin.
const SKILL_KIT = ['SKILL.md', 'catalog.md', 'reference.md', 'PROMPT.md', 'tools/build.md', 'tools/local.md', 'tools/migrate.md', 'tools/runtime.md'];
/** El índice maestro (AGENTS.md) lee `description:` en UNA línea: si el kit la trae plegada (`>-`),
 *  se aplana aquí para que la copia no rompa el índice (y no haya que editar la copia a mano). */
const aplanarDescription = (md) => md.replace(
  /^description:[ \t]*>-[ \t]*\r?\n((?:[ \t]+[^\r\n]*\r?\n)+)/m,
  (_, bloque) => `description: "${bloque.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).join(' ')}"\n`,
);
const fijar = (md) => md
  .replaceAll('Jeff-Aporta/is-webcomponents', REPO)
  .replace(new RegExp(`(github\\.com/${REPO}/(?:blob|tree))/main/`, 'g'), `$1/${pin}/`)
  .replace(new RegExp(`(raw\\.githubusercontent\\.com/${REPO})/main/`, 'g'), `$1/${pin}/`)
  .replace(/\]\(\.\.\/((?!catalog\.md|reference\.md|SKILL\.md|PROMPT\.md)[a-z0-9-]+\/[^)]*)\)/g, `](https://raw.githubusercontent.com/${REPO}/${pin}/skills/$1)`);

let bajados = 0;
for (const rel of SKILL_KIT) {
  // La skill del kit vive en `agents/skills/iswc-base/` (el kit movio `skills/` -> `agents/skills/`); el
  // `dist/cdn/skills/` es la copia publicada (respaldo si el fuente no responde).
  let texto;
  for (const base of [`agents/skills/iswc-base`, `dist/cdn/skills/iswc-base`]) {
    const r = await fetch(`https://raw.githubusercontent.com/${REPO}/${pin}/${base}/${rel}`);
    if (r.ok) {
      texto = await r.text();
      break;
    }
    await r.body?.cancel();
  }
  if (texto === undefined) {
    console.warn(`[vendor:docs] sin iswc-base/${rel} en ${pin.slice(0, 12)}`);
    continue;
  }
  const destino = join(ROOT, 'agents', 'specs', 'iswc', 'kit', rel);
  mkdirSync(dirname(destino), { recursive: true });
  writeFileSync(destino, `<!-- Copia de skills/iswc-base/${rel} del kit ${REPO}@${pin}. No editar: se refresca con \`deno task vendor:docs\`. -->\n${fijar(aplanarDescription(texto))}`);
  bajados++;
}
console.log(`[vendor:docs] ${bajados} documentos <- is-webcomponents@${pin.slice(0, 12)}`);
