// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
/**
 * purchase-order.test.ts — e2e de la orden de compra (`iswc-purchase-order`).
 *
 *   W-E2E-WT-01  la pagina siembra por DER las bodegas y las existencias, y el arbol muestra la jerarquia
 *                (los niveles), las existencias de la bodega elegida y el aviso de las que estan bajo el minimo;
 *   W-E2E-WT-02  el traspaso entre bodegas mueve las existencias en la base de datos del navegador (el evento
 *                `iswc-warehouse-transfer`) y el arbol se vuelve a pintar con las nuevas cifras.
 *
 * La pagina es la del propio componente (`view/purchase-order/index.html`): sus datos salen del motor de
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
const pagina = await Deno.readTextFile(raizRepo + 'view/purchase-order/index.html').catch(() => '');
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
  await page.goto(servidor.base + 'view/purchase-order/index.html', { waitUntil: 'domcontentloaded' });
  const definido = await page
    .waitForFunction(() => document.querySelectorAll('iswc-purchase-order').length >= 1, null, { timeout: 60_000 })
    .then(() => true)
    .catch(() => false);
  return { ctx, page, servidor, errores, definido };
}

/** El estado de la orden (desde la pagina): sus lineas, su total y la lista de ordenes guardadas. */
const ESTADO = () => {
  const el = document.getElementById('orden') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
  const sombra = el?.shadowRoot ?? null;
  const lineas = [...(sombra?.querySelectorAll('.linea') ?? [])].map((l) => (l.textContent ?? '').trim());
  const ordenes = [...(sombra?.querySelectorAll('.orden-fila') ?? [])].map((o) => (o.textContent ?? '').trim());
  return {
    existe: !!el,
    lineas,
    ordenes,
    total: (sombra?.querySelector('.orden .total')?.textContent ?? '').trim(),
    error: (sombra?.querySelector('.error')?.textContent ?? '').trim(),
  };
};

/** Escribe una linea y la agrega (como si el usuario la escribiera). */
const agregarLinea = async (page: Awaited<ReturnType<typeof abrirVista>>['page'], insumo: string, cantidad: number, precio: number, unidad: string): Promise<boolean> => {
  return page.evaluate(({ insumo, cantidad, precio, unidad }) => {
    const el = document.getElementById('orden') as (HTMLElement & {
      shadowRoot: ShadowRoot | null;
      insumo?: string;
      cantidad?: number;
      precio?: number;
      unidad?: string;
    }) | null;
    if (!el) return false;
    el.insumo = insumo;
    el.cantidad = cantidad;
    el.precio = precio;
    el.unidad = unidad;
    const boton = el.shadowRoot?.querySelector('.agregar') as HTMLElement | null;
    if (!boton) return false;
    boton.click();
    return true;
  }, { insumo, cantidad, precio, unidad });
};

/** Elige el proveedor y guarda la orden. */
const guardarOrden = async (page: Awaited<ReturnType<typeof abrirVista>>['page'], proveedor: string): Promise<boolean> => {
  return page.evaluate((proveedor) => {
    const el = document.getElementById('orden') as (HTMLElement & { shadowRoot: ShadowRoot | null; proveedor?: string }) | null;
    if (!el) return false;
    el.proveedor = proveedor;
    const boton = el.shadowRoot?.querySelector('.guardar') as HTMLElement | null;
    if (!boton) return false;
    boton.click();
    return true;
  }, proveedor);
};

export default definirPruebas([
  {
    nombre: 'W-E2E-PO-01 la pagina siembra por DER los proveedores y el componente los ve',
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
            const prueba = (globalThis as { pruebaPurchaseOrder?: { motor?: { listar(t: string): Promise<{ id: string }[]> } } }).pruebaPurchaseOrder;
            return {
              proveedores: (await prueba?.motor?.listar('proveedores'))?.length ?? 0,
              ordenes: (await prueba?.motor?.listar('ordenes_compra'))?.length ?? 0,
            };
          });
          expect('los proveedores estan en la base de datos del navegador', sembrado.proveedores === 3, String(sembrado.proveedores));
          const opciones = await page.evaluate(() => {
            const el = document.getElementById('orden') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
            return [...(el?.shadowRoot?.querySelectorAll('iswc-option') ?? [])].map((o) => (o.textContent ?? '').trim());
          });
          expect('el componente ve los proveedores', opciones.includes('Distribuidora del Norte'), JSON.stringify(opciones));
          const estado = await page.evaluate(ESTADO) as ReturnType<typeof ESTADO>;
          expect('la lista de ordenes esta vacia al principio', estado.ordenes.length === 0, JSON.stringify(estado.ordenes));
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
    nombre: 'W-E2E-PO-02 guardar la orden la escribe en la base de datos y aparece en la lista',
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
          const agregada = await agregarLinea(page, 'Harina', 10, 3500, 'kg');
          expect('se pudo agregar la linea', agregada, 'no esta el boton de agregar linea');
          let estado = await page.evaluate(ESTADO) as ReturnType<typeof ESTADO>;
          expect('la linea se ve en la tabla', estado.lineas.length === 1, JSON.stringify(estado.lineas));
          expect('el total es la cantidad por el precio', estado.total.includes('35000'), estado.total);
          const guardada = await guardarOrden(page, 'pv1');
          expect('se pudo guardar la orden', guardada, 'no esta el boton de guardar');
          const enBase = await page.evaluate(async () => {
            const prueba = (globalThis as { pruebaPurchaseOrder?: { motor?: { listar(t: string): Promise<{ id: string; total: number; proveedor_id: string; insumo?: string }[]> } } }).pruebaPurchaseOrder;
            const ordenes = (await prueba?.motor?.listar('ordenes_compra')) ?? [];
            const items = (await prueba?.motor?.listar('items_orden_compra')) ?? [];
            return { ordenes, items };
          });
          expect('la orden se guardo en la base de datos del navegador', enBase.ordenes.length === 1, JSON.stringify(enBase.ordenes));
          expect('la orden lleva el total', enBase.ordenes[0]?.total === 35000, JSON.stringify(enBase.ordenes[0]));
          expect('la orden lleva el proveedor', enBase.ordenes[0]?.proveedor_id === 'pv1', JSON.stringify(enBase.ordenes[0]));
          expect('la linea se guardo con la orden', enBase.items.length === 1 && enBase.items[0]?.insumo === 'Harina', JSON.stringify(enBase.items));
          for (let i = 0; i < 40; i++) {
            estado = await page.evaluate(ESTADO) as ReturnType<typeof ESTADO>;
            if (estado.ordenes.length === 1) break;
            await page.waitForTimeout(100);
          }
          expect('la orden aparece en la lista del componente', estado.ordenes.length === 1, JSON.stringify(estado.ordenes));
          expect('la lista muestra el total de la orden', estado.ordenes[0]?.includes('35000') ?? false, JSON.stringify(estado.ordenes));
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
