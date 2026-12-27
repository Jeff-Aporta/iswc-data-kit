// @contexto INDICE.md
/**
 * html-corto.test.ts — toda página HTML del repo cabe en 40 líneas y no lleva estilos en línea.
 *
 * Una página solo declara: metadatos, `boot.js`, sus hojas, sus módulos, su marcado corto y el pie. Lo largo va a su
 * lado: `index.vista.js` (marcado), `index.js` (datos y arranque) e `index.css` (estilos).
 *
 *   W-HC-01  el control ve una página larga y una con `<style>`
 *   W-HC-02  las páginas del repo caben en 40 líneas (salvo EXCEPTIONS, cada una con su motivo)
 *   W-HC-03  lo que carga cada página (`./x.js`, `./x.css`) está en git
 *   W-HC-04  la página y sus guiones piden cada archivo con el mismo `?v=`
 *   W-HC-05  toda ruta a `dist/` que pide una página existe
 */
import { dirname, join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';

const ROOT = Deno.cwd();
const LIMIT = 40;
/** ruta → motivo. */
const EXCEPTIONS: Record<string, string> = {};

const lines = (text: string): number => text.trimEnd().split('\n').length;

function problems(path: string, text: string): string[] {
  const out: string[] = [];
  if (lines(text) > LIMIT) out.push(`${path}: ${lines(text)} líneas (tope ${LIMIT})`);
  if (/<style[\s>]/i.test(text)) out.push(`${path}: lleva <style> en línea`);
  return out;
}

/** Los archivos de al lado que carga una página, relativos a la raíz. */
const neighbors = (page: string, text: string): string[] => [...text.matchAll(/\s(?:src|href)="\.\/([^"?#]+\.(?:js|css))(?:\?[^"]*)?"/g)].map((m) => join(dirname(page), m[1]!).replaceAll('\\', '/'));

export default definirPruebas([
  {
    nombre: 'W-HC-01 el control ve una pagina larga y una con <style>',
    categoria: 'how',
    correr({ expect }) {
      expect('en el tope pasa', problems('a.html', '<p>\n'.repeat(LIMIT)).length === 0, 'marca una página que cabe');
      expect('una línea más falla', problems('a.html', '<p>\n'.repeat(LIMIT + 1)).length === 1, 'no ve la página larga');
      expect('un <style> falla', problems('a.html', '<style>p{}</style>').length === 1, 'no ve el estilo en línea');
    },
  },
  {
    nombre: 'W-HC-02 las paginas del repo caben en 40 lineas y no llevan estilos en linea',
    categoria: 'what',
    async correr({ expect }) {
      const git = await new Deno.Command('git', { args: ['ls-files', '*.html'], cwd: ROOT }).output();
      const pages = new TextDecoder().decode(git.stdout).split('\n').filter((f) => f && !/(^|\/)(dist|vendor|node_modules)\//.test(f));
      expect('se ven las páginas del repo', pages.length > 30, `solo ${pages.length}`);
      for (const path of Object.keys(EXCEPTIONS)) expect(`la excepción ${path} existe`, pages.includes(path), 'excepción de una página que no existe');
      const found = pages.filter((f) => !(f in EXCEPTIONS)).flatMap((f) => problems(f, Deno.readTextFileSync(join(ROOT, f))));
      expect('todas las páginas son cortas', found.length === 0, found.join(' | '));
    },
  },
  {
    nombre: 'W-HC-03 lo que carga cada pagina esta en git (un .gitignore no se lo come)',
    categoria: 'what',
    async correr({ expect }) {
      const git = await new Deno.Command('git', { args: ['ls-files'], cwd: ROOT }).output();
      const tracked = new Set(new TextDecoder().decode(git.stdout).split('\n'));
      const pages = [...tracked].filter((f) => f.endsWith('.html') && !/(^|\/)(dist|vendor|node_modules)\//.test(f));
      const missing = pages.flatMap((page) => neighbors(page, Deno.readTextFileSync(join(ROOT, page))).filter((file) => !tracked.has(file)).map((file) => `${page} → ${file}`));
      expect('ve los vecinos', neighbors('a/b.html', '<link href="./b.css?v=1"><script src="./b.js"></script>').join() === 'a/b.css,a/b.js', 'no los ve');
      expect('todos están en git', missing.length === 0, missing.join(' | '));
    },
  },
  {
    nombre: 'W-HC-04 la pagina y sus guiones piden cada archivo con el mismo sello',
    categoria: 'what',
    async correr({ expect }) {
      // Dos `?v=` distintos son dos URLs: el navegador carga y ejecuta el módulo dos veces.
      const git = await new Deno.Command('git', { args: ['ls-files', 'view/*.html'], cwd: ROOT }).output();
      const mixed: string[] = [];
      for (const page of new TextDecoder().decode(git.stdout).split('\n').filter(Boolean)) {
        const html = Deno.readTextFileSync(join(ROOT, page));
        const seen = new Map<string, string>();
        for (const text of [html, ...neighbors(page, html).map((file) => Deno.readTextFileSync(join(ROOT, file)))]) {
          for (const m of text.matchAll(/dist\/cdn\/([\w./-]+\.m?js)(\?v=\w+)?/g)) {
            const before = seen.get(m[1]!);
            if (before !== undefined && before !== (m[2] ?? '')) mixed.push(`${page}: ${m[1]} (${before || 'sin sello'} y ${m[2] ?? 'sin sello'})`);
            seen.set(m[1]!, m[2] ?? '');
          }
        }
      }
      expect('un solo sello por archivo', mixed.length === 0, [...new Set(mixed)].join(' | '));
    },
  },
  {
    nombre: 'W-HC-05 toda ruta a dist/ que pide una pagina existe',
    categoria: 'what',
    async correr({ expect }) {
      const git = await new Deno.Command('git', { args: ['ls-files', 'view/*.html'], cwd: ROOT }).output();
      const missing: string[] = [];
      for (const page of new TextDecoder().decode(git.stdout).split('\n').filter(Boolean)) {
        const html = Deno.readTextFileSync(join(ROOT, page));
        for (const text of [html, ...neighbors(page, html).filter((file) => file.endsWith('.js')).map((file) => Deno.readTextFileSync(join(ROOT, file)))]) {
          for (const m of text.matchAll(/["'`]((?:\.\.\/)+dist\/cdn\/[\w./-]+\.(?:m?js|css))(?:\?v=\w+)?["'`]/g)) {
            const file = join(dirname(page), m[1]!);
            if (!(await Deno.stat(join(ROOT, file)).catch(() => null))) missing.push(`${page} → ${m[1]}`);
          }
        }
      }
      expect('ninguna ruta rota', missing.length === 0, [...new Set(missing)].join(' | '));
    },
  },
]);
