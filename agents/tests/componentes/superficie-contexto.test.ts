// @contexto INDICE.md · agents/skills/README.md
// superficie-contexto.test.ts — quien pinta un fondo del tema calcula su letra desde ESE fondo.
//
// Con panda la página va al juego contrario: un panel que solo hereda la letra acaba en blanco sobre blanco. Se mira el
// CSS compilado, regla por regla: `@include superficie(<fondo>)` (o `papel`) deja `--iswc-surface-bg` en la misma regla.
import { readdirSync, readFileSync } from 'node:fs';
import { join, sep } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';

const STAGING = join(Deno.cwd(), '.tmp-scss');

/** Reglas sin contexto propio, con su motivo. Una excepción que ya no hace falta también falla. */
const EXCEPTIONS: Record<string, string> = {
  'stat.css .icon': 'el fondo es el tinte de su propio color (el neutro usa el suave del tema) y la letra es esa misma tinta',
};

/** Las hojas compiladas. */
const sheets = (): string[] => readdirSync(STAGING, { recursive: true }).map(String).filter((name) => name.endsWith('.css'));

/** Las reglas de una hoja que pintan un fondo del tema y no dicen su contexto. */
function withoutContext(css: string): string[] {
  return [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, , body]) => /(^|[;\s])background(-color|-image)?:[^;]*var\(--iswc-(bg|bg-soft|bg-elev|code-bg)[,)]/.test(body!) && !body!.includes('--iswc-surface-bg:'))
    .map(([, selector]) => selector!.split(';').at(-1)!.replace(/\s+/g, ' ').trim());
}

/** Reglas que dicen su contexto y luego lo anulan heredando la letra del padre. */
const overridden = (css: string): string[] =>
  [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, , body]) => body!.includes('--iswc-surface-bg:') && [...body!.matchAll(/(?<![\w-])color:\s*([^;]+)/g)].at(-1)?.[1]?.trim() === 'inherit')
    .map(([, selector]) => selector!.split(';').at(-1)!.replace(/\s+/g, ' ').trim());

/** El fondo de un control pintado sin decir su letra: ni la calcula de él ni la nombra (así se quedaban en blanco sobre claro los campos de fecha). */
function controlWithoutText(css: string): string[] {
  const rules = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  const names = ['--iswc-control-bg', '--iswc-control-bg-hover', ...[...css.matchAll(/(--iswc-[\w-]+):\s*var\(--iswc-control-bg(?:-hover)?[,)]/g)].map(([, name]) => name!)];
  return rules
    .filter(([, , body]) => names.some((name) => new RegExp(`(^|[;\\s])background(-color)?:\\s*var\\(${name}[,)]`).test(body!)) && !body!.includes('--iswc-surface-bg:') && !/(^|[;\s])color:/.test(body!))
    .map(([, selector]) => selector!.split(';').at(-1)!.replace(/\s+/g, ' ').trim());
}

/** Los fondos pintados con un nombre propio (`--x: var(--iswc-bg)`) sin contexto en su regla ni en el `:host`: así se escapaban. */
function aliasWithoutContext(css: string): string[] {
  const rules = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  const aliases = [...css.matchAll(/(--[\w-]+):\s*var\(--iswc-(?:bg|bg-soft|bg-elev)[,)]/g)].map(([, name]) => name!).filter((name) => name !== '--iswc-surface-bg');
  if (!aliases.length || rules.some(([, selector, body]) => /:host(\([^{}]*\))?\s*$/.test(selector!) && body!.includes('--iswc-surface-bg:'))) return [];
  return rules
    .filter(([, , body]) => aliases.some((name) => new RegExp(`(^|[;\\s])background(-color)?:\\s*var\\(${name}[,)]`).test(body!)) && !body!.includes('--iswc-surface-bg:'))
    .map(([, selector]) => selector!.split(';').at(-1)!.replace(/\s+/g, ' ').trim())
    // Una variante puede dar el papel a la pieza: `:host(:not([variant="plain"])) .pane`.
    .filter((selector) => !rules.some(([, other, body]) => other!.trim().endsWith(` ${selector}`) && body!.includes('--iswc-surface-bg:')));
}

/** Los radios de esquina escritos a mano: las formas (pildora, circulo, recta) y los tokens no cuentan. */
const literalRadii = (css: string): string[] =>
  [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(?:border(?:-[a-z]+)*-radius|--iswc-[a-z-]*radius):\s*([^;}]+)/g)]
    .map(([, value]) => value!.trim())
    .filter((value) => [...value.replace(/calc\([^;]*\)/g, '').matchAll(/(?<![\w-])(\d*\.?\d+)(em|rem|px)/g)].some(([, size, unit]) => { const em = Number(size) / (unit === 'px' ? 16 : 1); return em > 0 && em < 0.95; }));

export default definirPruebas([
  {
    nombre: 'W-DSUP-01 toda regla que pinta un fondo del tema calcula su letra desde él',
    categoria: 'what',
    correr({ expect }) {
      const found = sheets().flatMap((name) => [withoutContext, aliasWithoutContext, overridden, controlWithoutText].flatMap((find) => find(readFileSync(join(STAGING, name), 'utf8'))).map((selector) => `${name.split(sep).at(-1)} ${selector}`));
      const loose = [...new Set(found)].filter((rule) => !EXCEPTIONS[rule]);
      expect(`hay hojas compiladas (${sheets().length})`, sheets().length > 30);
      expect(`reglas sin @include superficie(<fondo>): ${loose.join(' | ') || 'ninguna'}`, loose.length === 0);
      const unused = Object.keys(EXCEPTIONS).filter((rule) => !found.includes(rule));
      expect(`excepciones que ya no hacen falta: ${unused.join(' | ') || 'ninguna'}`, unused.length === 0);
    },
  },
  {
    nombre: 'W-DSUP-02 el vigía ve una regla sin contexto y acepta la que lo trae',
    categoria: 'what',
    correr({ expect }) {
      expect('alias sin contexto', aliasWithoutContext(':host { --x: var(--iswc-bg); } .a { background: var(--x); }').join() === '.a');
      expect('alias con papel en el host', aliasWithoutContext(':host { --iswc-surface-bg: #fff; --x: var(--iswc-bg); } .a { background: var(--x); }').length === 0);
      expect('contexto anulado', overridden('.a { --iswc-surface-bg: #fff; color: inherit; }').join() === '.a');
      expect('sin contexto', withoutContext('.a { background: var(--iswc-bg-elev); color: red; }').join() === '.a');
      expect('con contexto', withoutContext('.b { --iswc-surface-bg: var(--iswc-bg-elev); background: var(--iswc-bg-elev); }').length === 0);
    },
  },
  {
    nombre: 'W-DSUP-03 las esquinas usan el radio del tema, no uno escrito a mano',
    categoria: 'what',
    correr({ expect }) {
      const found = sheets().flatMap((name) => literalRadii(readFileSync(join(STAGING, name), 'utf8')).map((value) => `${name.split(sep).at(-1)} ${value}`));
      expect(`radios a mano: ${[...new Set(found)].join(' | ') || 'ninguno'}`, found.length === 0);
      expect('el vigia ve un radio a mano', literalRadii('.a { border-radius: 0.5em; }').length === 1 && literalRadii('.b { border-radius: 999em; }').length === 0);
    },
  },
]);
