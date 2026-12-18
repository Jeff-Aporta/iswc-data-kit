// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// datos.test.ts — guardián de los componentes TRANSVERSALES que publica la LIB (los de datos, `iswc-*`).
//
// Los componentes llegaron de `iswc-base` (protocolo 17): viven en su dominio (`src/js/components/<prefijo>/<dominio>/`),
// su módulo no siempre se llama como el tag (y hay subcomponentes que comparten el módulo del padre) y su
// documentación es la del kit. Este guardián mira lo QUE importa:
//
//   W-DATOS-01  cada tag registrado tiene su módulo (.ts) y su hoja (.scss) en su dominio;
//   W-DATOS-02  en esa carpeta hay una ficha `iswc-preview/v1` del MISMO tag (un subcomponente que comparte módulo
//               —`iswc-kanban-card`— tiene la suya aparte);
//   W-DATOS-03  el tag está en la galería (`view/demo/manifest.json`);
//   W-DATOS-04  el manifiesto publicado del plugin lo declara en `registra`: es lo que el loader del kit usa para
//               enrutar un tag que no lleva el prefijo de la app (los tags NO se renombran);
//   W-DATOS-05  lo publicado (`dist/cdn/js`) importa del kit SOLO rutas que el kit publica (`.min.mjs`, `.min.css`, `.ts`
//               de tipos): nunca `components/…` ni `.js` (el kit no los publica: el import da 404 por CDN).
import { definirPruebas } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';

const raiz = new URL('../../../', import.meta.url);
const leer = (url: URL): Promise<string | null> => Deno.readTextFile(url).catch(() => null);

/** Base en el árbol fuente de un componente transversal: su ruta publicada (`js/…`) es `src/…` sin la extensión. */
const baseDe = (tag: string): URL | null => {
  const ruta = RUTAS[tag];
  if (!ruta) return null;
  return new URL(`src/${ruta.replace(/\.js$/, '')}`, raiz);
};

/** Carpeta (en el árbol fuente) donde vive el componente. */
const carpetaDe = (tag: string): URL | null => {
  const base = baseDe(tag);
  return base ? new URL('./', base) : null;
};

export default definirPruebas([
  {
    nombre: 'W-DATOS-01 cada componente de datos tiene su modulo y su hoja en su dominio',
    categoria: 'what',
    async correr({ expect }) {
      for (const tag of APP_TAGS) {
        const base = baseDe(tag);
        expect(`${tag} ruta`, base !== null, 'sin ruta publicada');
        if (!base) continue;
        for (const ext of ['ts', 'scss']) {
          expect(`${tag}.${ext}`, (await leer(new URL(`${base.href}.${ext}`))) !== null, 'no existe');
        }
      }
    },
  },
  {
    nombre: 'W-DATOS-02 en la carpeta del componente hay una ficha iswc-preview/v1 de su tag',
    categoria: 'what',
    async correr({ expect }) {
      for (const tag of APP_TAGS) {
        const carpeta = carpetaDe(tag);
        if (!carpeta) continue;
        const fichas: string[] = [];
        for (const f of Deno.readDirSync(carpeta)) if (f.isFile && f.name.endsWith('.json')) fichas.push(f.name);
        let ok = false;
        for (const f of fichas) {
          const texto = await leer(new URL(f, carpeta));
          if (!texto) continue;
          try {
            const def = JSON.parse(texto) as { $schema?: string; tag?: string };
            if (def.$schema === 'iswc-preview/v1' && def.tag === tag) ok = true;
          } catch { /* no es ficha */ }
        }
        expect(`${tag} ficha`, ok, 'no hay una ficha iswc-preview/v1 de este tag en su carpeta');
      }
    },
  },
  {
    nombre: 'W-DATOS-03 cada componente de datos esta en la galeria',
    categoria: 'what',
    async correr({ expect }) {
      const manifest = JSON.parse((await leer(new URL('view/demo/manifest.json', raiz))) ?? '[]') as { tag: string }[];
      const enGaleria = new Set(manifest.map((m) => m.tag));
      for (const tag of APP_TAGS) expect(`${tag} galeria`, enGaleria.has(tag), 'falta en view/demo/manifest.json');
    },
  },
  {
    nombre: 'W-DATOS-04 el manifiesto del plugin declara en «registra» los tags sin prefijo de la app',
    categoria: 'what',
    async correr({ expect }) {
      const texto = await leer(new URL('dist/cdn/plugin.json', raiz));
      expect('plugin.json', texto !== null, 'falta dist/cdn/plugin.json (corre deno task build)');
      if (!texto) return;
      const man = JSON.parse(texto) as { registra?: string[] };
      const declara = new Set(man.registra ?? []);
      for (const tag of APP_TAGS) expect(`${tag} registra`, declara.has(tag), 'el manifiesto del plugin no lo declara en «registra»');
    },
  },
  {
    nombre: 'W-DATOS-05 lo publicado importa del kit solo rutas que el kit publica',
    categoria: 'what',
    async correr({ expect }) {
      const malas: string[] = [];
      const caminar = (dir: URL): void => {
        for (const e of Deno.readDirSync(dir)) {
          const u = new URL(e.name + (e.isDirectory ? '/' : ''), dir);
          if (e.isDirectory) caminar(u);
          else if (e.name.endsWith('.mjs')) {
            const t = Deno.readTextFileSync(u);
            for (const m of t.matchAll(/is-webcomponents@[0-9a-f]{40}\/dist\/cdn\/([^"'\s)?`]+)/g)) {
              const ruta = m[1] ?? '';
              if (/^components\//.test(ruta) || (/\.js$/.test(ruta) && !/\.min\.mjs$/.test(ruta))) malas.push(`${e.name}: ${ruta}`);
            }
          }
        }
      };
      caminar(new URL('dist/cdn/js/', raiz));
      expect('rutas del kit', malas.length === 0, `rutas que el kit no publica: ${[...new Set(malas)].slice(0, 8).join(', ')}`);
    },
  },
]);
