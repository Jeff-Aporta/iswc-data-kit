// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
// export-bar.test.ts — e2e de la barra que exporta el conjunto filtrado a CSV y a Excel.
//
//   W-E2E-EB-01  la pagina siembra las ventas por DER y la barra pinta el conjunto filtrado;
//   W-E2E-EB-02  el boton de CSV baja el archivo del conjunto filtrado y la barra avisa que esta listo;
//   W-E2E-EB-03  la barra sin filas avisa que no hay nada que exportar.
//
// La pagina es la de prueba propia del componente (`view/export-bar/index.html`): sus datos los siembra el
// motor de navegador de DER (IndexedDB, con `localStorage` como respaldo). El kit y el motor de DER llegan por
// CDN: sin red, la prueba los sirve desde el clon local del repo, en su SHA pineado (`git show <sha>:<ruta>`).
// Si no hay clon local ni red, la prueba se salta con aviso: no es un fallo del codigo.
import { fileURLToPath } from 'node:url';
import { serveDir } from '@std/http/file-server';
import { definirPruebas } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';
import type { Browser, Page } from 'playwright';
import { cerrarChromium, hayNavegadorDePruebas, lanzarChromium } from '../_shared/navegador.ts';
import { CLON_DER, enrutarCdn, hayClones } from '../_shared/clones.ts';

const raizRepo = fileURLToPath(new URL('../../../', import.meta.url));
const RUTA = 'view/export-bar/index.html';

/** Los clones locales (kit, motor de DER y controles): con ellos la prueba funciona sin red. */
const hayClonesUtiles = hayClones && !!CLON_DER;

const hayNavegador = await hayNavegadorDePruebas();

/** Sirve el repo en un puerto libre (la pagina pide el kit al CDN). */
async function servir(): Promise<{ base: string; apagar: () => Promise<void> }> {
  const ac = new AbortController();
  const srv = Deno.serve({ port: 0, hostname: '127.0.0.1', signal: ac.signal, onListen: () => {} }, (req) =>
    serveDir(req, { fsRoot: raizRepo, quiet: true })
  );
  const puerto = (srv.addr as Deno.NetAddr).port;
  return { base: `http://127.0.0.1:${puerto}/`, apagar: async () => { ac.abort(); await srv.finished; } };
}

/** El estado de la pagina: las barras, sus filas y lo que han emitido. */
const ESTADO = () => {
  const prueba = (globalThis as {
    pruebaExportBar?: {
      motor?: { listar(t: string): Promise<unknown[]>; consultar(t: string, o?: unknown): Promise<unknown[]> };
      todas?: unknown[];
      filtradas?: unknown[];
      eventos?: { id: string; tipo: string; detalle: Record<string, unknown> }[];
    };
  }).pruebaExportBar;
  const barras = [...document.querySelectorAll('iswc-export-bar')].map((el) => {
    const sombra = (el as HTMLElement & { shadowRoot: ShadowRoot | null }).shadowRoot;
    let filas: unknown[] = [];
    try {
      filas = JSON.parse(el.getAttribute('filas') ?? '[]') as unknown[];
    } catch {
      filas = [];
    }
    return {
      id: el.id,
      filas: filas.length,
      estado: (sombra?.querySelector('.estado')?.textContent ?? '').trim(),
      filtros: (sombra?.querySelector('.filtros')?.textContent ?? '').trim(),
      botones: [...(sombra?.querySelectorAll('iswc-button') ?? [])].map((b) => b.getAttribute('data-formato') ?? ''),
    };
  });
  const eventos = prueba?.eventos ?? [];
  return {
    definido: Boolean(customElements.get('iswc-export-bar')),
    sembrado: prueba?.todas?.length ?? 0,
    filtrado: prueba?.filtradas?.length ?? 0,
    barras,
    eventos: eventos.length,
    ultimo: eventos.length ? eventos[eventos.length - 1]!.detalle : null,
  };
};

/**
 * Abre la pagina de prueba con el CDN servido desde los clones locales: devuelve el navegador y la pagina
 * (o un motivo para saltarse la prueba).
 */
async function abrirPagina(): Promise<{ browser: Browser; page: Page; errores: string[]; motivo: string }> {
  const browser = await lanzarChromium();
  const errores: string[] = [];
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errores.push(String(e).slice(0, 200)));
  page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text().slice(0, 200)); });
  if (hayClonesUtiles) {
    // El CDN se sirve desde los clones locales (el helper compartido enruta las peticiones al clon).
    await enrutarCdn(page);
  }
  const servidor = await servir();
  await page.goto(servidor.base + RUTA, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.documentElement.hasAttribute('data-app-ready'), null, { timeout: 60_000 });
  const definido = await page.evaluate(() => Boolean(customElements.get('iswc-export-bar')));
  if (!definido) {
    await ctx.close();
    await cerrarChromium(browser);
    await servidor.apagar();
    return { browser, page, errores, motivo: 'el kit no se pudo cargar (sin red hacia el CDN)' };
  }
  await page.waitForFunction(() => document.querySelectorAll('iswc-export-bar').length >= 3, null, { timeout: 60_000 });
  // Los botones del kit (los de la barra) llegan por el loader: se espera a que esten definidos.
  await page.waitForFunction(() => Boolean(customElements.get('iswc-button')), null, { timeout: 60_000 });
  return { browser, page, errores, motivo: '' };
}

export default definirPruebas([
  {
    nombre: 'W-E2E-EB-01 la pagina siembra las ventas por DER y la barra pinta el conjunto filtrado',
    categoria: 'what',
    timeoutMs: 240_000,
    async correr({ expect, saltar, diag }) {
      if (!hayNavegador) { saltar('sin navegador de pruebas en esta maquina'); return; }
      const { browser, page, errores, motivo } = await abrirPagina();
      try {
        if (motivo) { saltar(motivo); return; }
        if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
        const estado = await page.evaluate(ESTADO);
        expect('las ventas estan en la base de datos del navegador', estado.sembrado === 5, String(estado.sembrado));
        expect('el conjunto filtrado tiene las tres ventas del punto de venta', estado.filtrado === 3, String(estado.filtrado));
        const filtrada = estado.barras.find((b) => b.id === 'eb-filtrado');
        expect('la barra lleva el conjunto filtrado', filtrada?.filas === 3, String(filtrada?.filas));
        expect('la barra muestra el filtro', (filtrada?.filtros ?? '').includes('punto de venta'), filtrada?.filtros ?? '');
        expect('la barra tiene un boton por formato', JSON.stringify(filtrada?.botones) === JSON.stringify(['csv', 'excel']), JSON.stringify(filtrada?.botones));
      } finally {
        await browser.close();
      }
    },
  },
  {
    nombre: 'W-E2E-EB-02 el boton de CSV baja el archivo y la barra avisa que esta listo',
    categoria: 'what',
    timeoutMs: 240_000,
    async correr({ expect, saltar, diag }) {
      if (!hayNavegador) { saltar('sin navegador de pruebas en esta maquina'); return; }
      const { browser, page, errores, motivo } = await abrirPagina();
      try {
        if (motivo) { saltar(motivo); return; }
        if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
        const descarga = page.waitForEvent('download', { timeout: 30_000 });
        await page.locator('#eb-filtrado iswc-button[data-formato="csv"] button').click();
        const bajado = await descarga;
        expect('el archivo baja con el nombre de la barra', bajado.suggestedFilename() === 'ventas-pos.csv', bajado.suggestedFilename());
        await page.waitForFunction(() => {
          const barra = document.getElementById('eb-filtrado');
          const texto = (barra?.shadowRoot?.querySelector('.estado')?.textContent ?? '').trim();
          return texto.includes('Listo');
        }, null, { timeout: 30_000 });
        const estado = await page.evaluate(ESTADO);
        const filtrada = estado.barras.find((b) => b.id === 'eb-filtrado');
        expect('la barra avisa que el archivo esta listo', (filtrada?.estado ?? '').includes('ventas-pos.csv'), filtrada?.estado ?? '');
        expect('la barra dice cuantas filas se exportaron', (filtrada?.estado ?? '').includes('3 filas'), filtrada?.estado ?? '');
        expect('el componente avisa del estado', estado.eventos >= 2, String(estado.eventos));
        expect('el ultimo aviso es el del archivo', estado.ultimo?.formato === 'csv', JSON.stringify(estado.ultimo));
      } finally {
        await browser.close();
      }
    },
  },
  {
    nombre: 'W-E2E-EB-03 la barra sin filas avisa que no hay nada que exportar',
    categoria: 'what',
    timeoutMs: 240_000,
    async correr({ expect, saltar, diag }) {
      if (!hayNavegador) { saltar('sin navegador de pruebas en esta maquina'); return; }
      const { browser, page, errores, motivo } = await abrirPagina();
      try {
        if (motivo) { saltar(motivo); return; }
        if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
        await page.locator('#eb-vacio iswc-button[data-formato="csv"] button').click();
        await page.waitForFunction(() => {
          const barra = document.getElementById('eb-vacio');
          const texto = (barra?.shadowRoot?.querySelector('.estado')?.textContent ?? '').trim();
          return texto.includes('No hay filas');
        }, null, { timeout: 30_000 });
        const estado = await page.evaluate(ESTADO);
        const vacia = estado.barras.find((b) => b.id === 'eb-vacio');
        expect('la barra dice que no hay filas', (vacia?.estado ?? '').includes('No hay filas para exportar'), vacia?.estado ?? '');
      } finally {
        await browser.close();
      }
    },
  },
]);
