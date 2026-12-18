// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
/**
 * manifiesto-vistas.test.ts — el plugin publica sus vistas, su layout y sus rutas (caja negra del manifiesto).
 *
 *   W-PLG-01  el manifiesto (`dist/cdn/plugin.json`) publica 5 vistas, 1 layout y 5 rutas
 *   W-PLG-02  cada vista apunta a una pagina que existe y pide tags que el plugin publica
 *   W-PLG-03  cada ruta publica una vista declarada, y la vista `panel` usa el layout declarado
 *   W-PLG-04  el manifiesto declara el pin del kit (SHA de 40 hex) y su propio registro de tags
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';

const RAIZ = Deno.cwd();

type Manifiesto = { app?: string; kit?: { repo?: string; sha?: string }; tags?: Record<string, string>; vistas?: Record<string, { titulo?: string; ruta?: string; tags?: string[]; layout?: string }>; layouts?: Record<string, { titulo?: string; ruta?: string; tags?: string[] }>; rutas?: Record<string, string>; };

/** El manifiesto que publica el build (si el build no ha corrido, no hay manifiesto). */
const manifiesto = (): Manifiesto | null => {
  try {
    return JSON.parse(Deno.readTextFileSync(join(RAIZ, 'dist', 'cdn', 'plugin.json'), 'utf8')) as Manifiesto;
  } catch {
    return null;
  }
};

export default definirPruebas([
  {
    nombre: 'W-PLG-01 el manifiesto publica 5 vistas, 1 layout y 5 rutas',
    categoria: 'what',
    async correr({ expect, eq }) {
      const m = manifiesto();
      expect('el manifiesto existe (corre el build antes)', m !== null);
      if (!m) return;
      eq('el plugin es el kit de datos', m.app, 'iswc-data-kit');
      eq('las vistas publicadas', Object.keys(m.vistas ?? {}).length, 5);
      eq('los layouts publicados', Object.keys(m.layouts ?? {}).length, 1);
      eq('las rutas publicadas', Object.keys(m.rutas ?? {}).length, 5);
    },
  },
  {
    nombre: 'W-PLG-02 cada vista apunta a una pagina que existe y pide tags que el plugin publica',
    categoria: 'what',
    async correr({ expect }) {
      const m = manifiesto();
      expect('el manifiesto existe', m !== null);
      if (!m) return;
      const publicados = Object.keys(m.tags ?? {});
      for (const [nombre, vista] of Object.entries(m.vistas ?? {})) {
        expect(`la vista ${nombre} declara su pagina`, typeof vista.ruta === 'string' && vista.ruta.length > 0, `ruta: ${vista.ruta}`);
        if (!vista.ruta) continue;
        expect(`la pagina de la vista ${nombre} existe`, existsSync(join(RAIZ, vista.ruta)), vista.ruta);
        for (const tag of vista.tags ?? []) {
          expect(`la vista ${nombre} pide un tag que el plugin publica (${tag})`, publicados.includes(tag), `tags publicados: ${publicados.length}`);
        }
      }
    },
  },
  {
    nombre: 'W-PLG-03 cada ruta publica una vista declarada y la vista panel usa el layout declarado',
    categoria: 'what',
    async correr({ expect }) {
      const m = manifiesto();
      expect('el manifiesto existe', m !== null);
      if (!m) return;
      const vistas = m.vistas ?? {};
      for (const [ruta, nombre] of Object.entries(m.rutas ?? {})) {
        expect(`la ruta ${ruta} empieza por barra`, ruta.startsWith('/'), ruta);
        expect(`la ruta ${ruta} publica una vista declarada (${nombre})`, nombre in vistas, `vistas: ${Object.keys(vistas).join(', ')}`);
      }
      const panel = vistas.panel;
      expect('la vista panel declara su layout', typeof panel?.layout === 'string', `layout: ${panel?.layout}`);
      if (!panel?.layout) return;
      expect(`el layout de la vista panel esta declarado (${panel.layout})`, panel.layout in (m.layouts ?? {}), `layouts: ${Object.keys(m.layouts ?? {}).join(', ')}`);
    },
  },
  {
    nombre: 'W-PLG-04 el manifiesto declara el pin del kit (SHA de 40 hex) y sus tags',
    categoria: 'what',
    async correr({ expect }) {
      const m = manifiesto();
      expect('el manifiesto existe', m !== null);
      if (!m) return;
      expect('el kit del pin es el de los componentes', m.kit?.repo, 'Jeff-Aporta/is-webcomponents');
      expect('el pin del kit es un SHA de 40 hex', /^[0-9a-f]{40}$/.test(String(m.kit?.sha ?? '')), `sha: ${m.kit?.sha}`);
      expect('el manifiesto publica tags', Object.keys(m.tags ?? {}).length > 0, `tags: ${Object.keys(m.tags ?? {}).length}`);
    },
  },
]);
