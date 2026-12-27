// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
/**
 * view-demo.test.ts — el playground de la LIB (el `demo/` del kit) vive en `view/demo/`, y `view/` solo lleva vistas.
 *
 *   W-VD-01  toda carpeta de `view/` (salvo `view/demo/`) es una vista y tiene su `index.html`
 *   W-VD-02  en `view/` (salvo `view/demo/`) no se define ningún componente: ni `.ts`/`.scss` de componente, ni `components/`
 *   W-VD-03  el playground vive en `view/demo/`, con `index.html` y `manifest.json`
 *   W-VD-04  el catálogo de `view/demo/` lista TODOS los tags registrados (APP_TAGS + VIEW_TAGS)
 *   W-VD-05  el playground presenta las vistas (una entrada por vista, con su página aislada)
 *   W-VD-06  cada tag registrado tiene su módulo y su ficha donde vive (src/js/components/…)
 *   W-DEMO-01..04  la demo se arma con el armazón compartido del kit y su catálogo cubre sus componentes
 */
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { verificarDemoCompartida } from '../../../src/vendor/iswc-base/tools/demo-compartida.ts';
import { APP_TAGS, RUTAS, VIEW_TAGS } from '../../../src/js/kit-tags.ts';
import { readPage } from '../read-page.ts';

const RAIZ = Deno.cwd();
const PLAYGROUND = 'view/demo';
const leer = (rel: string): string | null => {
  try {
    return Deno.readTextFileSync(join(RAIZ, rel));
  } catch {
    return null;
  }
};

/** Las carpetas de `view/`: cada una es una vista (el playground `view/demo/` no lo es). */
const vistas = (): string[] => {
  const dir = join(RAIZ, 'view');
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && e.name !== 'demo')
    .map((e) => e.name);
};

/** Ficheros (recursivo) que cuelgan de un directorio. */
const ficheros = (dir: string): string[] => {
  const salida: string[] = [];
  const caminar = (d: string): void => {
    if (!existsSync(d)) return;
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) caminar(p);
      else salida.push(p);
    }
  };
  caminar(dir);
  return salida;
};

export default definirPruebas([
  {
    nombre: 'W-VD-01 toda carpeta de view/ tiene su index.html',
    categoria: 'what',
    correr({ expect }) {
      for (const vista of vistas()) {
        expect(`view/${vista}/index.html`, existsSync(join(RAIZ, 'view', vista, 'index.html')), 'no existe');
      }
    },
  },
  {
    nombre: 'W-VD-02 en view/ no hay componentes (ni .ts/.scss ni components/)',
    categoria: 'what',
    correr({ expect }) {
      for (const vista of vistas()) {
        expect(`view/${vista}/components/`, !existsSync(join(RAIZ, 'view', vista, 'components')), 'existe la carpeta components/');
        expect(`view/${vista}/utils/`, !existsSync(join(RAIZ, 'view', vista, 'utils')), 'existe la carpeta utils/');
        for (const f of ficheros(join(RAIZ, 'view', vista))) {
          const name = f.slice(join(RAIZ, 'view', vista).length + 1);
          const isCode = /\.(ts|scss|js|mjs)$/.test(f);
          // Lo propio de la página: su marcado, sus datos y su arranque. Un componente vive en src/js/components/.
          const isPageScript = /^index(-\d+)?(\.vista)?\.js$/.test(name);
          expect(`${f.slice(RAIZ.length + 1)}`, !isCode || isPageScript, 'en view/ solo hay vistas: nada de código');
          if (isPageScript) expect(`${f.slice(RAIZ.length + 1)} sin componentes`, !/customElements\.define|extends \w*(HTMLElement|Iswc)/.test(Deno.readTextFileSync(f)), 'un guion de página no define componentes');
        }
      }
    },
  },
  {
    nombre: 'W-VD-03 el playground vive en view/demo/ con index.html y manifest.json',
    categoria: 'what',
    correr({ expect }) {
      expect(`${PLAYGROUND}/`, existsSync(join(RAIZ, PLAYGROUND)), `no existe ${PLAYGROUND}/`);
      expect(`${PLAYGROUND}/index.html`, existsSync(join(RAIZ, PLAYGROUND, 'index.html')), 'no existe');
      expect(`${PLAYGROUND}/manifest.json`, existsSync(join(RAIZ, PLAYGROUND, 'manifest.json')), 'no existe');
    },
  },
  {
    nombre: 'W-VD-04 el catálogo de view/demo/ lista todos los tags registrados',
    categoria: 'what',
    correr({ expect }) {
      const texto = leer(`${PLAYGROUND}/manifest.json`);
      expect(`${PLAYGROUND}/manifest.json`, texto !== null, 'no se puede leer');
      if (!texto) return;
      const catalogo = JSON.parse(texto) as { tag: string }[];
      const enCatalogo = new Set(catalogo.map((e) => e.tag));
      for (const tag of [...APP_TAGS, ...Object.values(VIEW_TAGS).flat()]) {
        expect(`${tag} en el catálogo`, enCatalogo.has(tag), `falta su línea en ${PLAYGROUND}/manifest.json`);
      }
    },
  },
  {
    nombre: 'W-VD-05 el playground presenta las vistas (con su página aislada)',
    categoria: 'what',
    correr({ expect }) {
      const playground = readPage(join(RAIZ, PLAYGROUND, 'index.html')) || null;
      expect(`${PLAYGROUND}/index.html`, playground !== null, 'no se puede leer');
      if (!playground) return;
      for (const vista of Object.keys(VIEW_TAGS)) {
        expect(`${PLAYGROUND}/${vista}/index.html`, existsSync(join(RAIZ, PLAYGROUND, vista, 'index.html')), 'la vista no tiene su página en el playground');
        expect(`la vista ${vista} en el playground`, playground.includes(`${vista}/index.html`), 'el playground no la presenta');
      }
    },
  },
  {
    nombre: 'W-VD-06 cada tag registrado tiene su módulo y su ficha donde vive (src/js/components/)',
    categoria: 'what',
    correr({ expect }) {
      for (const tag of [...APP_TAGS, ...Object.values(VIEW_TAGS).flat()]) {
        const ruta = RUTAS[tag];
        expect(`${tag} ruta`, !!ruta, 'sin ruta publicada');
        if (!ruta) continue;
        expect(`${tag} en src/js/components/`, ruta.startsWith('js/components/'), `la ruta no apunta a src/js/components/: ${ruta}`);
        const base = join(RAIZ, 'src', ruta);
        expect(`${tag}.ts`, existsSync(`${base}.ts`), 'no existe');
        expect(`${tag}.md`, existsSync(`${base}.md`), 'no existe');
        expect(`${tag}.json`, existsSync(`${base}.json`), 'no existe');
      }
    },
  },
  {
    nombre: 'demo W-DEMO-01..04 la demo usa el armazón del kit y su catálogo está completo',
    categoria: 'what',
    async correr({ expect }) {
      // El playground vive en `view/demo/` (el estándar del kit): la herramienta ya lo busca ahí.
      const r = await verificarDemoCompartida({ raiz: RAIZ });
      for (const aviso of r.avisos) console.warn(`[demo] ${aviso}`);
      expect('la demo está armada como la del kit y su catálogo cubre sus componentes', r.ok, r.fallas.join(' | '));
    },
  },
]);
