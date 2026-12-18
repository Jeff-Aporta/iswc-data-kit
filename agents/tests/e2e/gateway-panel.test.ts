// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
/**
 * gateway-panel.test.ts — e2e del GATEWAY: el kit enruta `/panel` a este plugin y el panel se pinta.
 *
 *   W-E2E-GW-01  el gateway resuelve `/panel` (app, vista y tags), carga el plugin y el panel se pinta.
 *
 * Qué se prueba de verdad: el CATÁLOGO del kit (publicado) dice que `/panel` la sirve `iswc-data-kit`;
 * el GATEWAY (capa 2 del loader) resuelve la ruta, registra este plugin y carga sus tags; el panel
 * (`<iswdt-panel>`) se monta y pinta. El plugin se sirve desde el `dist/cdn/` local (el host lo sustituye:
 * es lo que permite probar el plugin recien construido, sin publicarlo).
 *
 * Si el kit no se puede cargar (esta maquina sin red hacia el CDN y sin clon local), la prueba se salta con
 * aviso. Con clon local, el kit y el catalogo del gateway llegan desde el clon, en su SHA pineado: la
 * prueba no depende de la red (antes dependia de ella y era intermitente).
 */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { definirPruebas } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';
import { ISWC_LOADER_HREF } from '../../../src/js/iswc.ts';
import { cerrarChromium, hayNavegadorDePruebas, lanzarChromium } from '../_shared/navegador.ts';
import { enrutarCdn, hayClones } from '../_shared/clones.ts';

const raizRepo = fileURLToPath(new URL('../../../', import.meta.url));
const APP = 'iswc-data-kit';

/** Timeout de esta prueba: Edge real y la carga del kit desde el CDN. */
const TIMEOUT_E2E = 240_000;

/** La pagina de la prueba: pide el catalogo, resuelve la ruta, la carga y monta el panel. */
const PAGINA = (basePlugin: string) => `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><title>gateway</title></head>
<body><div id="caja"></div>
<script type="module" src="${ISWC_LOADER_HREF}"></script>
<script type="module">
const salida = { error: null, app: null, vista: null, tags: [], definido: false, pintado: 0, filas: 0 };
try {
  const L = globalThis.iswcLoader;
  if (!L) throw new Error('el loader del kit no se cargo');
  const catalogo = await L.gateway.catalogo();
  salida.plugins = catalogo.plugins.length;
  const res = await L.gateway.resolve('/panel');
  salida.app = res ? res.app : null;
  salida.vista = res ? res.vista : null;
  salida.tags = res ? res.tags : [];
  await L.gateway.load('/panel', { hosts: { '${APP}': '${basePlugin}' } });
  salida.definido = Boolean(customElements.get('iswdt-panel'));
  const el = document.createElement('iswdt-panel');
  document.getElementById('caja').appendChild(el);
  const { MUESTRA } = await import('${basePlugin}js/components/iswdt/panel/muestras.min.mjs');
  el.props = { datos: MUESTRA };
  await new Promise((r) => setTimeout(r, 800));
  salida.pintado = el.shadowRoot ? el.shadowRoot.childElementCount : 0;
  salida.filas = el.shadowRoot ? el.shadowRoot.querySelectorAll('*').length : 0;
} catch (e) {
  salida.error = String(e && e.message ? e.message : e);
}
globalThis.__resultado = salida;
</script>
</body></html>`;

/** Servidor efimero: la pagina de la prueba y el plugin local (`dist/cdn/`). */
async function servidor(): Promise<{ base: string; apagar: () => Promise<void> }> {
  const ac = new AbortController();
  const srv = Deno.serve({ port: 0, hostname: '127.0.0.1', signal: ac.signal, onListen() {} }, async (req) => {
    const url = new URL(req.url);
    const base = `http://127.0.0.1:${(srv.addr as Deno.NetAddr).port}`;
    if (url.pathname === '/' || url.pathname === '/pagina.html') {
      const pagina = PAGINA(`${base}/plugin/`);
      return new Response(pagina, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    }
    if (url.pathname.startsWith('/plugin/')) {
      const rel = decodeURIComponent(url.pathname.slice('/plugin/'.length));
      if (rel.includes('..')) return new Response('no', { status: 404 });
      try {
        const cuerpo = await readFile(join(raizRepo, 'dist', 'cdn', rel));
        const ext = rel.slice(rel.lastIndexOf('.'));
        const mime = ext === '.mjs' ? 'text/javascript; charset=utf-8' : ext === '.json' ? 'application/json' : 'text/plain; charset=utf-8';
        return new Response(cuerpo, { headers: { 'Content-Type': mime } });
      } catch {
        return new Response('no', { status: 404 });
      }
    }
    return new Response('no', { status: 404 });
  });
  return { base: `http://127.0.0.1:${(srv.addr as Deno.NetAddr).port}`, apagar: async () => { ac.abort(); await srv.finished; } };
}

const hayEdge = await hayNavegadorDePruebas();

export default definirPruebas([
  {
    nombre: 'W-E2E-GW-01 el gateway enruta /panel a este plugin, lo carga y el panel se pinta',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect, eq, saltar, diag }) {
      if (!hayEdge) { saltar('sin Edge en esta maquina'); return; }
      const browser = await lanzarChromium();
      try {
        const ctx = await browser.newContext();
        const page = await ctx.newPage();
        const errores: string[] = [];
        page.on('pageerror', (e) => errores.push(String(e.message).slice(0, 160)));
        // Sin red, el kit (el loader y el catalogo del gateway) llega del clon local: sin esto, la pagina
        // se queda esperando al CDN y la prueba falla por el entorno, no por el codigo.
        if (hayClones) await enrutarCdn(page);
        const srv = await servidor();
        try {
          await page.goto(`${srv.base}/pagina.html`, { waitUntil: 'load' });
          await page.waitForFunction(() => Boolean((globalThis as unknown as { __resultado?: unknown }).__resultado), undefined, { timeout: 180_000 });
          const salida = await page.evaluate(() => (globalThis as unknown as {
            __resultado: {
              error: string | null;
              app: string | null;
              vista: string | null;
              tags: string[];
              definido: boolean;
              pintado: number;
              filas: number;
              plugins: number;
            };
          }).__resultado);
          if (salida.error) diag('error de la pagina: ' + salida.error);
          if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
          if (salida.error && /Failed to fetch|NetworkError|ERR_/.test(salida.error)) {
            saltar(`el kit no se pudo cargar (sin red hacia el CDN): ${salida.error}`);
            return;
          }
          if (salida.error && !hayClones && /loader del kit no se cargo/.test(salida.error)) {
            saltar(`el kit no se pudo cargar (sin red hacia el CDN y sin clon local): ${salida.error}`);
            return;
          }
          eq('la pagina no debe fallar', salida.error, null);
          expect('el catalogo tiene plugins', salida.plugins > 0, `plugins: ${salida.plugins}`);
          eq('la ruta la sirve este plugin', salida.app, APP);
          eq('la vista es la del panel', salida.vista, 'panel');
          expect('la vista pide el tag del panel', salida.tags.includes('iswdt-panel'), `tags: ${salida.tags.join(', ')}`);
          eq('el tag del panel queda definido', salida.definido, true);
          expect('el panel se pinta', salida.pintado > 0, `hijos del shadow: ${salida.pintado}`);
          expect('el panel tiene contenido', salida.filas > 0, `nodos del shadow: ${salida.filas}`);
          eq(`errores de pagina: ${errores.join(' | ')}`, errores.length, 0);
        } finally {
          await ctx.close();
          await srv.apagar();
        }
      } finally {
        await cerrarChromium(browser);
      }
    },
  },
]);
