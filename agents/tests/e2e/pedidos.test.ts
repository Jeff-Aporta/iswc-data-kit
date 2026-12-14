// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
// pedidos.test.ts — e2e de la vista de pedidos (Edge headless: el navegador de pruebas del repo).
//
//   W-E2E-PED-01  al pulsar el repartidor sale su ficha: «actualizado hace X» y el botón de info con los
//                 dos enlaces a Google Maps (el repartidor y el destino). También en el mapa del modal.
//   W-E2E-PED-02  cancelar un plato pide confirmación, lo saca del flujo y lo deja en la franja gris del
//                 pie de la tarjeta (tachado); al recargar sigue cancelado.
//   W-E2E-PED-03  un plato con más de 2 minutos en preparación sale con el botón deshabilitado y el motivo.
//
// El servidor: si el repo está dentro del monorepo (al lado de is-webcomponents), se sirve el monorepo
// (la demo usa los dist locales del kit); si no, el repo mismo (el kit llega del CDN con SHA fijo).
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import { serveDir } from '@std/http/file-server';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { cerrarChromium, hayNavegadorDePruebas, lanzarChromium } from '../_shared/navegador.ts';

const raizRepo = fileURLToPath(new URL('../../../', import.meta.url));
const raizMonorepo = fileURLToPath(new URL('../', new URL('../../../', import.meta.url)));
const hayMonorepo = existsSync(raizMonorepo + '/is-webcomponents/dist/cdn/is-base.min.css');
/** La demo de pedidos vive en `view/demo/pedidos/`. */
const RUTA_DEMO = 'view/demo/pedidos/';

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

/** Abre la vista de pedidos en un contexto limpio (sin datos guardados de otras pruebas). */
async function abrirVista(browser: Awaited<ReturnType<typeof lanzarChromium>>) {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const errores: string[] = [];
  page.on('pageerror', (e) => errores.push(String(e).slice(0, 200)));
  page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text().slice(0, 200)); });
  const servidor = await servir(hayMonorepo ? raizMonorepo : raizRepo);
  const url = servidor.base + (hayMonorepo ? 'iswc-data-kit/' + RUTA_DEMO : RUTA_DEMO);
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!(window as unknown as { demoPedidos?: unknown }).demoPedidos, null, { timeout: 60_000 });
  return { ctx, page, servidor, errores };
}

/** Timeout de estas pruebas: Edge real, mapa de Leaflet por CDN y varias esperas. */
const TIMEOUT_E2E = 240_000;

export default definirPruebas([
  {
    nombre: 'W-E2E-PED-01 la ficha del repartidor: actualizado hace X y los enlaces a Google Maps',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect, saltar, diag }) {
      if (!hayEdge) { saltar('sin Edge en esta maquina'); return; }
      const browser = await lanzarChromium();
      try {
        const { ctx, page, servidor, errores } = await abrirVista(browser);
        try {
          if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
          // El pedido llega a reparto: el mapa aparece en la tarjeta de «Entregando».
          await page.evaluate(async () => {
            const d = (window as unknown as { demoPedidos: { prepararEntrega(): Promise<unknown> } }).demoPedidos;
            await d.prepararEntrega();
          });
          const mapa = page.locator('iswc-kanban-card .entrega iswc-maps').first();
          await mapa.waitFor({ state: 'attached', timeout: 60_000 });
          // Leaflet tarda (CDN): espera a los marcadores.
          await page.waitForFunction(() => {
            const m = document.querySelector('iswc-kanban-card .entrega iswc-maps');
            return !!m?.shadowRoot?.querySelector('#iswc-maps-mk-moto');
          }, null, { timeout: 90_000 });

          // Pulsar el repartidor: sale su ficha con «actualizado hace X».
          await page.locator('#iswc-maps-mk-moto').first().click({ force: true });
          const ficha = page.locator('iswc-kanban-card .entrega iswc-maps iswc-tooltip .mk-info').first();
          await ficha.waitFor({ state: 'visible', timeout: 20_000 });
          const texto = (await ficha.textContent()) ?? '';
          expect('ficha', /Repartidor/.test(texto), `la ficha debe nombrar el rol: "${texto}"`);
          expect('actualizado', /actualizado hace/.test(texto), `la ficha debe decir cuándo se actualizó: "${texto}"`);

          // El botón de info abre el menú con los dos enlaces.
          await ficha.locator('.mk-boton').click();
          const items = page.locator('iswc-kanban-card .entrega iswc-maps iswc-tooltip iswc-dropdown-item');
          await items.first().waitFor({ state: 'visible', timeout: 20_000 });
          const n = await items.count();
          expect('acciones', n >= 2, `el menú debe traer repartidor y destino (${n})`);
          const textos = await items.allTextContents();
          expect('repartidor', textos.some((t) => /repartidor/i.test(t)), `acciones: ${textos.join(' | ')}`);
          expect('destino', textos.some((t) => /destino/i.test(t)), `acciones: ${textos.join(' | ')}`);
          const enlaces = await items.evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.href ?? ''));
          for (const u of enlaces) expect('enlace google maps', u.startsWith('https://www.google.com/maps/search/?api=1&query='), `enlace: ${u}`);

          // Al elegir la acción se abre el enlace en pestaña nueva (rel=noopener).
          await page.evaluate(() => {
            (window as unknown as { __enlaces?: unknown[] }).__enlaces = [];
            const orig = HTMLAnchorElement.prototype.click;
            HTMLAnchorElement.prototype.click = function (this: HTMLAnchorElement) {
              (window as unknown as { __enlaces: unknown[] }).__enlaces.push({ href: this.href, target: this.target, rel: this.rel });
            };
            void orig;
          });
          await items.first().click();
          const abiertos = await page.evaluate(() => (window as unknown as { __enlaces: { href: string; target: string; rel: string }[] }).__enlaces);
          expect('enlace abierto', abiertos.length === 1, `se abre un enlace: ${JSON.stringify(abiertos)}`);
          expect('pestaña nueva', abiertos[0]?.target === '_blank', `target: ${abiertos[0]?.target}`);
          expect('noopener', /noopener/.test(abiertos[0]?.rel ?? ''), `rel: ${abiertos[0]?.rel}`);

          // El mapa grande del modal también tiene la ficha.
          await page.locator('iswc-kanban-column[stage="entregando"] iswc-kanban-card').first().dblclick();
          await page.waitForTimeout(800);
          const enModal = await page.locator('iswc-dialog .entrega iswc-maps iswc-tooltip .mk-info').count();
          expect('ficha en el modal', enModal >= 1, 'el mapa del modal también monta la ficha');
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
    nombre: 'W-E2E-PED-02 cancelar un plato lo saca del flujo y lo deja en la franja gris',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect, saltar, diag }) {
      if (!hayEdge) { saltar('sin Edge en esta maquina'); return; }
      const browser = await lanzarChromium();
      try {
        const { ctx, page, servidor, errores } = await abrirVista(browser);
        try {
          if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
          // El pedido se abre: los platos quedan sueltos en «En preparación».
          await page.evaluate(async () => {
            const d = (window as unknown as { demoPedidos: { abrirPedido(): Promise<unknown> } }).demoPedidos;
            await d.abrirPedido();
          });
          const tarjetas = page.locator('iswc-kanban-column[stage="preparacion"] iswc-kanban-card');
          await tarjetas.first().waitFor({ state: 'attached', timeout: 30_000 });
          const antes = await tarjetas.count();
          expect('hay platos', antes >= 2, `debe haber varios platos (${antes})`);
          const titulo = (await tarjetas.first().getAttribute('heading')) ?? '';

          // El botón de cancelar está; al pulsarlo pide confirmación.
          const boton = tarjetas.first().locator('iswc-button.cancelar');
          await boton.waitFor({ state: 'visible', timeout: 20_000 });
          await boton.click();
          const dlg = page.locator('iswc-dialog .kb-ok');
          await dlg.waitFor({ state: 'visible', timeout: 20_000 });
          await dlg.click();

          // El plato sale del flujo y queda como dato muerto en la franja gris del pie de una tarjeta.
          await page.waitForTimeout(500);
          const despues = await tarjetas.count();
          expect('fuera del flujo', despues === antes - 1, `quedan ${despues} de ${antes} platos`);
          const chip = page.locator('iswc-kanban-card .cancelados .cx');
          const nChips = await chip.count();
          expect('franja gris', nChips >= 1, 'debe quedar el cancelado en la franja gris');
          const textoChip = (await chip.first().textContent()) ?? '';
          expect('el cancelado', textoChip.includes(titulo.replace(/^\S+\s/, '')) || textoChip.length > 0, `chip: "${textoChip}"`);
          const tachado = await chip.first().evaluate((el) => getComputedStyle(el).textDecorationLine);
          expect('tachado', tachado.includes('line-through'), `el cancelado va tachado (${tachado})`);

          // Persiste: al recargar sigue cancelado.
          await page.reload({ waitUntil: 'domcontentloaded' });
          await page.waitForFunction(() => !!(window as unknown as { demoPedidos?: unknown }).demoPedidos, null, { timeout: 60_000 });
          await page.waitForTimeout(800);
          const nChips2 = await page.locator('iswc-kanban-card .cancelados .cx').count();
          expect('persiste', nChips2 >= 1, 'la cancelación se guarda con el resto de la demo');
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
    nombre: 'W-E2E-PED-03 un plato con mas de 2 minutos en preparacion no se puede cancelar',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect, saltar, diag }) {
      if (!hayEdge) { saltar('sin Edge en esta maquina'); return; }
      const browser = await lanzarChromium();
      try {
        const { ctx, page, servidor, errores } = await abrirVista(browser);
        try {
          if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
          await page.evaluate(async () => {
            const d = (window as unknown as { demoPedidos: { abrirPedido(): Promise<unknown> } }).demoPedidos;
            await d.abrirPedido();
          });
          const tarjetas = page.locator('iswc-kanban-column[stage="preparacion"] iswc-kanban-card');
          await tarjetas.first().waitFor({ state: 'attached', timeout: 30_000 });
          // El plato lleva 3 minutos en preparación: la regla lo veta.
          await page.evaluate(() => {
            const t = (window as unknown as { demoPedidos: { tablero: { columnOf(s: string): { querySelector(s: string): { track: { enter: number }[] } | null } } } }).demoPedidos.tablero;
            const c = t.columnOf('preparacion').querySelector('iswc-kanban-card');
            const tramo = c?.track.at(-1);
            if (tramo) tramo.enter = Date.now() - 3 * 60 * 1000;
          });
          await page.waitForTimeout(1600); // el tablero repinta los controles cada segundo
          const boton = tarjetas.first().locator('iswc-button.cancelar');
          await boton.waitFor({ state: 'attached', timeout: 20_000 });
          const deshabilitado = await boton.getAttribute('disabled');
          expect('deshabilitado', deshabilitado !== null, 'el botón de cancelar debe quedar deshabilitado');
          const motivo = (await boton.getAttribute('title')) ?? '';
          expect('motivo', /2 minutos/.test(motivo), `el motivo va en el tooltip: "${motivo}"`);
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
