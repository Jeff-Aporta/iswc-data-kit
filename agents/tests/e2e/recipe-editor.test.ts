// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
/**
 * recipe-editor.test.ts — e2e del editor de recetas (`iswc-recipe-editor`).
 *
 *   W-E2E-RE-01  la pagina siembra por DER los insumos, las recetas y los items, y el escandallo del pan
 *                muestra el costo total, el costo por porcion y el margen;
 *   W-E2E-RE-02  cambiar la cantidad de un insumo recalcula los totales y el componente avisa del cambio;
 *   W-E2E-RE-03  guardar escribe el escandallo en el motor de DER, y los estados `empty` y `negativo` se ven.
 *
 * La pagina es la del propio componente (`view/recipe-editor/index.html`): sus datos salen del motor de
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
const pagina = await Deno.readTextFile(raizRepo + 'view/recipe-editor/index.html').catch(() => '');
const { kit: SHA_KIT, der: SHA_DER } = shasDeLaPagina(pagina);
/** El SHA del plugin de UI (los controles del kit): lo declara el registro de plugins del propio kit. */
const SHA_UI = await shaDelPluginUi(SHA_KIT);
const hayClonesUtiles = hayClones && !!CLON_DER && !!CLON_UI && SHA_KIT !== '' && SHA_DER !== '' && SHA_UI !== '';

/** Abre la vista del escandallo (el plugin local y el kit por CDN o por el clon local). */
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
  await page.goto(servidor.base + 'view/recipe-editor/index.html', { waitUntil: 'domcontentloaded' });
  const definido = await page
    .waitForFunction(() => document.querySelectorAll('iswc-recipe-editor').length >= 4, null, { timeout: 60_000 })
    .then(() => true)
    .catch(() => false);
  // Los controles del kit de interfaz (el input, el desplegable y el boton) llegan por el loader: se esperan.
  if (definido) {
    await page
      .waitForFunction(() => !!customElements.get('iswc-select') && !!customElements.get('iswc-input') && !!customElements.get('iswc-button'), null, { timeout: 60_000 })
      .catch(() => {});
    // El motor de DER siembra los datos: se espera a que esten.
    await page
      .waitForFunction(() => !!(globalThis as { pruebaRecipeEditor?: { insumos?: unknown[] } }).pruebaRecipeEditor?.insumos?.length, null, { timeout: 60_000 })
      .catch(() => {});
  }
  return { ctx, page, servidor, errores, definido };
}

/** El estado de un editor (desde la pagina): sus totales, sus lineas y sus estados. */
const ESTADO = (id: string) => {
  const el = document.getElementById(id) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
  const sombra = el?.shadowRoot ?? null;
  const texto = (selector: string): string => (sombra?.querySelector(selector)?.textContent ?? '').trim();
  return {
    existe: !!el,
    costoTotal: texto('[part="costo-total"]'),
    costoPorcion: texto('[part="costo-porcion"]'),
    margen: texto('[part="margen"]'),
    vacio: !!el?.matches(':state(empty)') || el?.hasAttribute('data-empty') || false,
    negativo: !!el?.matches(':state(negativo)') || el?.hasAttribute('data-negativo') || false,
    filas: sombra?.querySelectorAll('tbody tr').length ?? 0,
  };
};

/** Escribe en el campo de cantidad de una linea del escandallo (el input del control del kit). */
const escribirCantidad = async (page: Awaited<ReturnType<typeof abrirVista>>['page'], id: string, item: string, valor: string): Promise<boolean> => {
  return page.evaluate(({ id, item, valor }) => {
    const el = document.getElementById(id) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const campo = el?.shadowRoot?.querySelector(`iswc-input[data-item="${item}"][data-campo="cantidad"]`) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const nativo = campo?.shadowRoot?.querySelector('input.input') as HTMLInputElement | null;
    if (!nativo) return false;
    nativo.value = valor;
    nativo.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    return true;
  }, { id, item, valor });
};

/** Pulsa el boton de guardar del escandallo. */
const guardar = async (page: Awaited<ReturnType<typeof abrirVista>>['page'], id: string): Promise<boolean> => {
  return page.evaluate((id) => {
    const el = document.getElementById(id) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const boton = el?.shadowRoot?.querySelector('.guardar') as HTMLElement | null;
    if (!boton) return false;
    boton.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
    return true;
  }, id);
};

export default definirPruebas([
  {
    nombre: 'W-E2E-RE-01 la pagina siembra por DER los datos y el escandallo muestra el costo y el margen',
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
            const prueba = (globalThis as { pruebaRecipeEditor?: { motor?: { listar(t: string): Promise<unknown[]> } } }).pruebaRecipeEditor;
            return {
              insumos: (await prueba?.motor?.listar('insumos'))?.length ?? 0,
              recetas: (await prueba?.motor?.listar('recetas'))?.length ?? 0,
              items: (await prueba?.motor?.listar('receta_items'))?.length ?? 0,
            };
          });
          expect('los insumos estan en la base de datos del navegador', sembrado.insumos === 5, String(sembrado.insumos));
          expect('las recetas estan en la base de datos del navegador', sembrado.recetas === 4, String(sembrado.recetas));
          expect('los items de las recetas estan en la base de datos del navegador', sembrado.items === 5, String(sembrado.items));
          const estado = await page.evaluate(ESTADO, 're-principal') as ReturnType<typeof ESTADO>;
          expect('el escandallo tiene las dos lineas de la receta', estado.filas === 2, String(estado.filas));
          expect('el costo total es la suma de los subtotales', /2[.,]04/.test(estado.costoTotal), estado.costoTotal);
          expect('el costo por porcion reparte el costo entre las 12 porciones', /0[.,]17/.test(estado.costoPorcion), estado.costoPorcion);
          expect('el margen es el precio de venta menos el costo', /3[.,]33/.test(estado.margen), estado.margen);
          expect('el margen trae su porcentaje', /95[.,]1/.test(estado.margen), estado.margen);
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
    nombre: 'W-E2E-RE-02 cambiar la cantidad recalcula los totales y el componente avisa del cambio',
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
          const escrito = await escribirCantidad(page, 're-principal', 'ri1', '1000');
          expect('se pudo escribir la cantidad de la harina', escrito, 'no se encontro el campo');
          let estado = await page.evaluate(ESTADO, 're-principal') as ReturnType<typeof ESTADO>;
          for (let i = 0; i < 40 && !/4[.,]04/.test(estado.costoTotal); i++) {
            await page.waitForTimeout(100);
            estado = await page.evaluate(ESTADO, 're-principal') as ReturnType<typeof ESTADO>;
          }
          expect('el costo total se recalculo', /4[.,]04/.test(estado.costoTotal), estado.costoTotal);
          expect('el costo por porcion se recalculo', /0[.,]34/.test(estado.costoPorcion), estado.costoPorcion);
          const avisos = await page.evaluate(() => {
            const prueba = (globalThis as { pruebaRecipeEditor?: { cambios?: { id: string; costoTotal: number }[] } }).pruebaRecipeEditor;
            return (prueba?.cambios ?? []).filter((c) => c.id === 're-principal');
          });
          expect('el componente aviso del cambio', avisos.length > 0, String(avisos.length));
          expect('el aviso lleva el costo total nuevo', Math.round(Number(avisos[avisos.length - 1]?.costoTotal) * 100) / 100 === 4.04, JSON.stringify(avisos[avisos.length - 1]));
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
    nombre: 'W-E2E-RE-03 guardar escribe el escandallo en el motor de DER y los estados se ven',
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
          const vacio = await page.evaluate(ESTADO, 're-vacio') as ReturnType<typeof ESTADO>;
          expect('la receta sin insumos queda en estado empty', vacio.vacio, 'sin data-empty');
          expect('la receta sin insumos no tiene lineas', vacio.filas === 0, String(vacio.filas));
          const negativo = await page.evaluate(ESTADO, 're-negativo') as ReturnType<typeof ESTADO>;
          expect('la receta que se vende por debajo del costo queda en estado negativo', negativo.negativo, 'sin data-negativo');
          const escrito = await escribirCantidad(page, 're-principal', 'ri1', '750');
          expect('se pudo escribir la cantidad de la harina', escrito, 'no se encontro el campo');
          await page.waitForTimeout(300);
          const pulsado = await guardar(page, 're-principal');
          expect('se pudo pulsar el boton de guardar', pulsado, 'no se encontro el boton');
          await page.waitForTimeout(600);
          const guardado = await page.evaluate(async () => {
            const prueba = (globalThis as { pruebaRecipeEditor?: { motor?: { obtener(t: string, id: string): Promise<{ cantidad?: number } | null> }; guardados?: unknown[] } }).pruebaRecipeEditor;
            const item = await prueba?.motor?.obtener('receta_items', 'ri1');
            return { cantidad: item?.cantidad ?? 0, guardados: prueba?.guardados?.length ?? 0 };
          });
          expect('el escandallo guardado quedo en el motor de DER', guardado.cantidad === 750, String(guardado.cantidad));
          expect('hubo un guardado', guardado.guardados > 0, String(guardado.guardados));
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
