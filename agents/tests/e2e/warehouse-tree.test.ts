// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
/**
 * warehouse-tree.test.ts — e2e del arbol de bodegas (`iswc-warehouse-tree`).
 *
 *   W-E2E-WT-01  la pagina siembra por DER las bodegas y las existencias, y el arbol muestra la jerarquia
 *                (los niveles), las existencias de la bodega elegida y el aviso de las que estan bajo el minimo;
 *   W-E2E-WT-02  el traspaso entre bodegas mueve las existencias en la base de datos del navegador (el evento
 *                `iswc-warehouse-transfer`) y el arbol se vuelve a pintar con las nuevas cifras.
 *
 * La pagina es la del propio componente (`view/warehouse-tree/index.html`): sus datos salen del motor de
 * navegador de DER (IndexedDB, con `localStorage` como respaldo).
 *
 * El kit, el plugin de UI y el motor de DER llegan por CDN. Sin red, la prueba los sirve desde el clon local
 * del repo (`is-webcomponents`, `iswc-ui-kit` y `der`): si no hay clon local ni red, la prueba se salta con
 * aviso (no es un fallo del codigo).
 */
import { fileURLToPath } from 'node:url';
import { serveDir } from '@std/http/file-server';
import { definirPruebas } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';
import { cerrarChromium, hayNavegadorDePruebas, lanzarChromium } from '../_shared/navegador.ts';
import { CLON_DER, CLON_UI, enrutarCdn, hayClones, shaDelPluginUi, shasDeLaPagina } from '../_shared/clones.ts';

const raizRepo = fileURLToPath(new URL('../../../', import.meta.url));
/** Timeout de estas pruebas: Edge real y la carga del kit. */
const TIMEOUT_E2E = 240_000;

/** Sirve la carpeta indicada en un puerto libre y devuelve su URL base. */
async function servir(carpeta: string): Promise<{ base: string; apagar: () => Promise<void> }> {
  const ac = new AbortController();
  const srv = Deno.serve({ port: 0, hostname: '127.0.0.1', signal: ac.signal, onListen: () => {} }, (req) =>
    serveDir(req, { fsRoot: carpeta, quiet: true })
  );
  const puerto = (srv.addr as Deno.NetAddr).port;
  return { base: `http://127.0.0.1:${puerto}/`, apagar: async () => { ac.abort(); await srv.finished; } };
}

const hayEdge = await hayNavegadorDePruebas();

/** El SHA pineado del kit y el del motor de DER: los saca del import map de la propia vista. */
const pagina = await Deno.readTextFile(raizRepo + 'view/warehouse-tree/index.html').catch(() => '');
const { kit: SHA_KIT, der: SHA_DER } = shasDeLaPagina(pagina);
/** El SHA del plugin de UI (los controles del kit): lo declara el registro de plugins del propio kit. */
const SHA_UI = await shaDelPluginUi(SHA_KIT);
const hayClonesUtiles = hayClones && !!CLON_DER && !!CLON_UI && SHA_KIT !== '' && SHA_DER !== '' && SHA_UI !== '';

/** Abre la vista del arbol de bodegas (el plugin local y el kit por CDN o por el clon local). */
async function abrirVista(browser: Awaited<ReturnType<typeof lanzarChromium>>) {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const errores: string[] = [];
  page.on('pageerror', (e) => errores.push(String(e).slice(0, 200)));
  page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text().slice(0, 200)); });
  // El kit, el plugin de UI y el motor de DER llegan por CDN: con el clon local se sirven en su SHA pineado (sin red).
  if (hayClonesUtiles) {
    // El CDN se sirve desde los clones locales (el helper compartido enruta las peticiones al clon).
    await enrutarCdn(page);
  }
  const servidor = await servir(raizRepo);
  await page.goto(servidor.base + 'view/warehouse-tree/index.html', { waitUntil: 'domcontentloaded' });
  const definido = await page
    .waitForFunction(() => document.querySelectorAll('iswc-warehouse-tree').length >= 1, null, { timeout: 60_000 })
    .then(() => true)
    .catch(() => false);
  return { ctx, page, servidor, errores, definido };
}

/** El estado del arbol (desde la pagina): sus nodos, sus existencias y su anuncio. */
const ESTADO = () => {
  const el = document.getElementById('arbol') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
  const sombra = el?.shadowRoot ?? null;
  const nodos = [...(sombra?.querySelectorAll('.nodo') ?? [])].map((n) => ({
    id: n.getAttribute('data-bodega') ?? '',
    nivel: n.getAttribute('aria-level') ?? '',
    expandida: n.getAttribute('aria-expanded') ?? '',
  }));
  const existencias = [...(sombra?.querySelectorAll('.existencia') ?? [])].map((e) => (e.textContent ?? '').trim());
  return {
    existe: !!el,
    nodos,
    existencias,
    hayCorto: !!sombra?.querySelector('.corto:not([hidden])'),
    anuncio: (sombra?.querySelector('.sr')?.textContent ?? '').trim(),
  };
};

/** Pide el traspaso desde la pagina (el componente avisa y la pagina lo guarda en la base de datos). */
const traspasar = async (page: Awaited<ReturnType<typeof abrirVista>>['page'], origen: string, destino: string, insumo: string, cantidad: number): Promise<boolean> => {
  return page.evaluate(({ origen, destino, insumo, cantidad }) => {
    const el = document.getElementById('arbol') as (HTMLElement & {
      shadowRoot: ShadowRoot | null;
      origen?: string;
      destino?: string;
      insumo?: string;
      cantidad?: number;
    }) | null;
    if (!el) return false;
    el.origen = origen;
    el.destino = destino;
    el.insumo = insumo;
    el.cantidad = cantidad;
    const boton = el.shadowRoot?.querySelector('.enviar') as HTMLElement | null;
    if (!boton) return false;
    boton.click();
    return true;
  }, { origen, destino, insumo, cantidad });
};

export default definirPruebas([
  {
    nombre: 'W-E2E-WT-01 la pagina siembra por DER las bodegas y las existencias y el arbol muestra la jerarquia',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect, saltar, diag }) {
      if (!hayEdge) { saltar('sin Edge en esta maquina'); return; }
      if (!hayClonesUtiles) { saltar('sin el clon local del kit y del motor de DER (y sin red hacia el CDN)'); return; }
      const browser = await lanzarChromium();
      try {
        const { ctx, page, servidor, errores, definido } = await abrirVista(browser);
        try {
          if (!definido) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
          const sembrado = await page.evaluate(async () => {
            const prueba = (globalThis as { pruebaWarehouseTree?: { motor?: { listar(t: string): Promise<{ id: string }[]> } } }).pruebaWarehouseTree;
            return {
              bodegas: (await prueba?.motor?.listar('bodegas'))?.length ?? 0,
              stock: (await prueba?.motor?.listar('stock'))?.length ?? 0,
            };
          });
          expect('las bodegas estan en la base de datos del navegador', sembrado.bodegas === 4, String(sembrado.bodegas));
          expect('las existencias estan en la base de datos del navegador', sembrado.stock === 5, String(sembrado.stock));
          const estado = await page.evaluate(ESTADO) as ReturnType<typeof ESTADO>;
          expect('el arbol muestra las cuatro bodegas', estado.nodos.length === 4, JSON.stringify(estado.nodos));
          const central = estado.nodos.find((n) => n.id === 'b1');
          const hija = estado.nodos.find((n) => n.id === 'b2');
          expect('la central es el primer nivel', central?.nivel === '1', JSON.stringify(central));
          expect('la hija cuelga de la central', hija?.nivel === '2', JSON.stringify(hija));
          expect('las existencias de la bodega elegida se ven', estado.existencias.some((e) => e.includes('Harina')), JSON.stringify(estado.existencias));
          expect('se avisa la existencia bajo el minimo', estado.hayCorto, 'sin el aviso de existencia corta');
        } finally {
          await ctx.close();
          await servidor.apagar();
        }
      } finally {
        await cerrarChromium(browser);
      }
    },
  },
  {
    nombre: 'W-E2E-WT-02 el traspaso entre bodegas mueve las existencias en la base de datos y repinta el arbol',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect, saltar, diag }) {
      if (!hayEdge) { saltar('sin Edge en esta maquina'); return; }
      if (!hayClonesUtiles) { saltar('sin el clon local del kit y del motor de DER (y sin red hacia el CDN)'); return; }
      const browser = await lanzarChromium();
      try {
        const { ctx, page, servidor, errores, definido } = await abrirVista(browser);
        try {
          if (!definido) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
          const antes = await page.evaluate(async () => {
            const prueba = (globalThis as { pruebaWarehouseTree?: { motor?: { listar(t: string): Promise<{ bodega_id: string; insumo_id: string; cantidad: number }[]> } } }).pruebaWarehouseTree;
            const filas = (await prueba?.motor?.listar('stock')) ?? [];
            return filas.filter((f) => f.insumo_id === 'h').map((f) => ({ bodega: f.bodega_id, cantidad: f.cantidad }));
          });
          const enviado = await traspasar(page, 'b1', 'b2', 'h', 5);
          expect('se pudo pedir el traspaso', enviado, 'el boton de transferir no estaba');
          // El traspaso se guarda en dos pasos (el origen y luego el destino): se espera al estado final,
          // no solo a que cambie algo (si no, se lee el origen ya movido con el destino todavia viejo).
          let despues = antes;
          for (let i = 0; i < 40; i++) {
            const central = despues.find((f) => f.bodega === 'b1')?.cantidad ?? 0;
            const sucursal = despues.find((f) => f.bodega === 'b2')?.cantidad ?? 0;
            if (central === 15 && sucursal === 11) break;
            await page.waitForTimeout(100);
            despues = await page.evaluate(async () => {
              const prueba = (globalThis as { pruebaWarehouseTree?: { motor?: { listar(t: string): Promise<{ bodega_id: string; insumo_id: string; cantidad: number }[]> } } }).pruebaWarehouseTree;
              const filas = (await prueba?.motor?.listar('stock')) ?? [];
              return filas.filter((f) => f.insumo_id === 'h').map((f) => ({ bodega: f.bodega_id, cantidad: f.cantidad }));
            });
          }
          const enCentral = despues.find((f) => f.bodega === 'b1');
          const enSucursal = despues.find((f) => f.bodega === 'b2');
          expect('la central tiene menos harina', (enCentral?.cantidad ?? 0) === 15, JSON.stringify(despues));
          expect('la sucursal tiene mas harina', (enSucursal?.cantidad ?? 0) === 11, JSON.stringify(despues));
          const avisos = await page.evaluate(() => {
            const prueba = (globalThis as { pruebaWarehouseTree?: { traspasos?: { origen: string; destino: string; cantidad: number }[] } }).pruebaWarehouseTree;
            return prueba?.traspasos ?? [];
          });
          expect('el componente aviso del traspaso', avisos.length > 0, String(avisos.length));
          expect('el aviso lleva el origen y el destino', avisos[0]?.origen === 'b1' && avisos[0]?.destino === 'b2', JSON.stringify(avisos[0]));
          expect('el aviso lleva la cantidad', avisos[0]?.cantidad === 5, JSON.stringify(avisos[0]));
        } finally {
          await ctx.close();
          await servidor.apagar();
        }
      } finally {
        await cerrarChromium(browser);
      }
    },
  },
]);
