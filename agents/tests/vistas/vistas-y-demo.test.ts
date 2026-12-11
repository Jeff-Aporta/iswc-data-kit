// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// vistas-y-demo.test.ts — el guardián de la regla del autor (10-dic-2026): `view/` contiene SOLO
// vistas y `demo/` (en la RAÍZ) es el playground de TODO, vistas incluidas.
//
//   W-VD-01  toda carpeta de `view/` es una vista y tiene su `index.html`
//   W-VD-02  en `view/` no se define ningún componente: ni `.ts`/`.scss` de componente, ni `components/`
//   W-VD-03  `demo/` existe en la raíz, con `index.html` y `manifest.json`
//   W-VD-04  el catálogo de `demo/` lista TODOS los tags registrados (APP_TAGS + VIEW_TAGS)
//   W-VD-05  el playground presenta las vistas (una entrada por vista, con su página aislada)
//   W-VD-06  cada tag registrado tiene su módulo y su ficha donde vive (src/js/components/…)
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS, VIEW_TAGS } from '../../../src/js/kit-tags.ts';

const RAIZ = Deno.cwd();
const leer = (rel: string): string | null => {
  try {
    return Deno.readTextFileSync(join(RAIZ, rel));
  } catch {
    return null;
  }
};

/** Las carpetas de `view/`: cada una es una vista. */
const vistas = (): string[] => {
  const dir = join(RAIZ, 'view');
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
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
          const esCodigo = /\.(ts|scss|js|mjs)$/.test(f);
          expect(`${f.slice(RAIZ.length + 1)}`, !esCodigo, 'en view/ solo hay vistas: nada de código');
        }
      }
    },
  },
  {
    nombre: 'W-VD-03 demo/ existe en la raíz con index.html y manifest.json',
    categoria: 'what',
    correr({ expect }) {
      expect('demo/', existsSync(join(RAIZ, 'demo')), 'no existe demo/ en la raíz');
      expect('demo/index.html', existsSync(join(RAIZ, 'demo', 'index.html')), 'no existe');
      expect('demo/manifest.json', existsSync(join(RAIZ, 'demo', 'manifest.json')), 'no existe');
    },
  },
  {
    nombre: 'W-VD-04 el catálogo de demo/ lista todos los tags registrados',
    categoria: 'what',
    correr({ expect }) {
      const texto = leer('demo/manifest.json');
      expect('demo/manifest.json', texto !== null, 'no se puede leer');
      if (!texto) return;
      const catalogo = JSON.parse(texto) as { tag: string }[];
      const enCatalogo = new Set(catalogo.map((e) => e.tag));
      for (const tag of [...APP_TAGS, ...Object.values(VIEW_TAGS).flat()]) {
        expect(`${tag} en el catálogo`, enCatalogo.has(tag), 'falta su línea en demo/manifest.json');
      }
    },
  },
  {
    nombre: 'W-VD-05 el playground presenta las vistas (con su página aislada)',
    categoria: 'what',
    correr({ expect }) {
      const playground = leer('demo/index.html');
      expect('demo/index.html', playground !== null, 'no se puede leer');
      if (!playground) return;
      for (const vista of Object.keys(VIEW_TAGS)) {
        expect(`demo/${vista}/index.html`, existsSync(join(RAIZ, 'demo', vista, 'index.html')), 'la vista no tiene su página en el playground');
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
]);
