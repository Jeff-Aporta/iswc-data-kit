// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
// pedidos.test.ts — e2e de la vista de pedidos (Edge headless: el navegador de pruebas del repo).
//
//   W-E2E-PED-01  al pulsar el repartidor sale su ficha: «actualizado hace X» y el botón de info con los
//                 dos enlaces a Google Maps (el repartidor y el destino). También en el mapa del modal.
//   W-E2E-PED-02  cancelar un plato pide confirmación, lo saca del flujo y lo deja en la franja gris del
//                 pie de la tarjeta (tachado); al recargar sigue cancelado.
//   W-E2E-PED-03  un plato con más de 2 minutos en preparación sale con el botón deshabilitado y el motivo.
//   W-E2E-PED-04  el botón «siguiente» solo se habilita cuando TODOS los platos están en «Listo»; en modo
//                 «mesa» cada plato avanza solo.
//   W-E2E-PED-05  un plato cancelado no cuenta para habilitar el «siguiente».
//   W-E2E-PED-06  el paso rutinario pide solo «Continuar / Cancelar»; el de entrega pide notas y adjuntos.
//   W-E2E-PED-07  todas las columnas del tablero miden lo mismo.
//
// El servidor: si el repo está dentro del monorepo (al lado de is-webcomponents), se sirve el monorepo
// (la demo usa los dist locales del kit); si no, el repo mismo (el kit llega del CDN con SHA fijo).
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import { serveDir } from '@std/http/file-server';
import type { Page } from 'playwright';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { cerrarChromium, hayNavegadorDePruebas, lanzarChromium } from '../_shared/navegador.ts';
import { enrutarCdn, hayClones } from '../_shared/clones.ts';

const raizRepo = fileURLToPath(new URL('../../../', import.meta.url));
const raizMonorepo = fileURLToPath(new URL('../', new URL('../../../', import.meta.url)));
const hayMonorepo = existsSync(raizMonorepo + '/is-webcomponents/dist/cdn/is-base.min.css');
/** La demo de pedidos vive en `view/demo/pedidos/`. */
const RUTA_DEMO = 'view/demo/pedidos/';
/** Nombre de la carpeta del repo (sirve también cuando el repo está en un worktree). */
const NOMBRE_REPO = raizRepo.split(/[\\/]/).filter(Boolean).pop() ?? 'iswc-data-kit';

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
  // Qué recurso falló (la consola solo dice «404»): sin la URL el rojo no se puede diagnosticar.
  page.on('response', (r) => { if (r.status() >= 400) errores.push(`${r.status()} ${r.url()}`); });
  page.on('requestfailed', (r) => errores.push(`falló ${r.url()}`));
  const servidor = await servir(hayMonorepo ? raizMonorepo : raizRepo);
  const url = servidor.base + (hayMonorepo ? NOMBRE_REPO + '/' + RUTA_DEMO : RUTA_DEMO);
  // Sin red, el CDN (kit, plugin de UI y motor de DER) se sirve desde los clones locales: el helper
  // compartido enruta las peticiones (mismo contenido, mismo SHA pineado).
  if (hayClones) await enrutarCdn(page);
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  try {
    await page.waitForFunction(() => !!(window as unknown as { demoPedidos?: unknown }).demoPedidos, null, { timeout: 60_000 });
  } catch {
    throw new Error('la demo no arrancó: ' + errores.slice(0, 5).join(' | '));
  }
  return { ctx, page, servidor, errores };
}

/** Timeout de estas pruebas: Edge real, mapa de Leaflet por CDN y varias esperas. */
const TIMEOUT_E2E = 240_000;

/** Mueve los platos de una etapa a la siguiente sin abrir el diálogo (la regla la pone la app). */
async function settledMarker(page: Page): Promise<void> {
  // El mapa se encuadra solo al llegar los puntos y la moto sale de encima del restaurante: se espera a que el encuadre
  // pare (lo dice el restaurante, que no se mueve) y a que sea la moto quien recibe el clic.
  await page.locator('iswc-kanban-card .entrega iswc-maps').first().scrollIntoViewIfNeeded();
  await page.waitForFunction(() => {
    const root = document.querySelector('iswc-kanban-card .entrega iswc-maps')?.shadowRoot;
    const mark = root?.querySelector('#iswc-maps-mk-moto');
    const fixed = root?.querySelector('#iswc-maps-mk-restaurante')?.getBoundingClientRect();
    const box = mark?.getBoundingClientRect();
    if (!root || !mark || !box?.width || !fixed) return false;
    const at = `${Math.round(fixed.x)},${Math.round(fixed.y)}`;
    const seen = window as unknown as { __marker?: { at: string; since: number } };
    if (seen.__marker?.at !== at) seen.__marker = { at, since: performance.now() };
    if (performance.now() - seen.__marker.since < 700) return false;
    const top = root.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
    return !!top && mark.contains(top);
  }, null, { timeout: 30_000 });
}
async function moverSinDialogo(page: Page, etapa: string, dejar = 0): Promise<void> {
  await page.evaluate(async ([et, quantos]) => {
    const d = (window as unknown as { demoPedidos: { tablero: { beforeMove: unknown; columnOf(s: string): { querySelectorAll(s: string): HTMLElement[] }; next(c: HTMLElement): Promise<boolean> } } }).demoPedidos;
    const t = d.tablero;
    const antes = t.beforeMove;
    t.beforeMove = async () => true;
    try {
      const cards = [...t.columnOf(et).querySelectorAll('iswc-kanban-card')];
      for (const c of cards.slice(0, Math.max(0, cards.length - (quantos as number)))) await t.next(c);
    } finally {
      t.beforeMove = antes;
    }
  }, [etapa, dejar]);
}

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
          // Leaflet viene de un CDN (npm): sin red el mapa no puede montarse y la prueba se salta
          // con aviso (es el entorno, no el código).
          const hayLeaflet = await page.waitForFunction(() => typeof (window as unknown as { L?: unknown }).L !== 'undefined', null, { timeout: 20_000 })
            .then(() => true)
            .catch(() => false);
          if (!hayLeaflet) { saltar('sin red: Leaflet (CDN) no se pudo cargar'); return; }
          const mapa = page.locator('iswc-kanban-card .entrega iswc-maps').first();
          await mapa.waitFor({ state: 'attached', timeout: 60_000 });
          // Leaflet tarda (CDN): espera a los marcadores.
          await page.waitForFunction(() => {
            const m = document.querySelector('iswc-kanban-card .entrega iswc-maps');
            return !!m?.shadowRoot?.querySelector('#iswc-maps-mk-moto');
          }, null, { timeout: 90_000 });

          // Pulsar el repartidor: sale su ficha con «actualizado hace X».
          await settledMarker(page);
          const layers = await page.evaluate(() => {
            const root = document.querySelector('iswc-kanban-card .entrega iswc-maps')!.shadowRoot!;
            return ['moto', 'restaurante', 'cliente'].map((id) => Number(getComputedStyle(root.querySelector(`#iswc-maps-mk-${id}`)!).zIndex));
          });
          expect('el repartidor va encima de los puntos fijos', layers[0]! > layers[1]! && layers[0]! > layers[2]!, `capas: ${layers.join(', ')}`);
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
  {
    nombre: 'W-E2E-PED-04 el siguiente solo se habilita cuando todos los platos estan en Listo',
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
          const enPreparacion = page.locator('iswc-kanban-column[stage="preparacion"] iswc-kanban-card');
          await enPreparacion.first().waitFor({ state: 'attached', timeout: 30_000 });
          const n = await enPreparacion.count();
          expect('hay platos', n >= 2, `debe haber varios platos (${n})`);

          // Todos menos uno pasan a «Listo»: el que se queda en preparación bloquea el avance.
          await moverSinDialogo(page, 'preparacion', 1);
          await page.waitForTimeout(1600);
          const listos = page.locator('iswc-kanban-column[stage="listo"] iswc-kanban-card');
          await listos.first().waitFor({ state: 'attached', timeout: 30_000 });
          const boton = listos.first().locator('iswc-button.siguiente');
          const deshabilitado = await boton.getAttribute('disabled');
          expect('deshabilitado', deshabilitado !== null, 'el «siguiente» debe quedar deshabilitado mientras falte un plato');
          const motivo = (await boton.getAttribute('title')) ?? '';
          expect('motivo', /Listo/.test(motivo), `el motivo va en el tooltip: "${motivo}"`);

          // El último plato pasa a «Listo»: ahora el «siguiente» se habilita.
          await moverSinDialogo(page, 'preparacion', 0);
          await page.waitForTimeout(1600);
          const habilitado = await boton.getAttribute('disabled');
          expect('habilitado', habilitado === null, 'con todos los platos en «Listo» el «siguiente» se habilita');

          // Modo «mesa»: cada plato avanza solo (el interruptor cambia de oficio, no de tablero).
          await page.evaluate(() => {
            const sw = document.getElementById('sw-domicilio') as HTMLElement & { checked: boolean };
            sw.checked = false;
            sw.dispatchEvent(new Event('change', { bubbles: true }));
          });
          await page.waitForTimeout(1600);
          const enMesa = await boton.getAttribute('disabled');
          expect('mesa sin espera', enMesa === null, 'en modo mesa el plato avanza solo: no espera a los demás');
          const titulo = await page.locator('iswc-kanban-column[stage="entregado"]').getAttribute('title');
          expect('titulo mesa', /mesa/i.test(titulo ?? ''), `la última columna es la de la mesa: "${titulo}"`);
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
    nombre: 'W-E2E-PED-05 un plato cancelado no cuenta para habilitar el siguiente',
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
          const enPreparacion = page.locator('iswc-kanban-column[stage="preparacion"] iswc-kanban-card');
          await enPreparacion.first().waitFor({ state: 'attached', timeout: 30_000 });
          // Todos menos uno pasan a «Listo».
          await moverSinDialogo(page, 'preparacion', 1);
          await page.waitForTimeout(1600);
          const listos = page.locator('iswc-kanban-column[stage="listo"] iswc-kanban-card');
          const boton = listos.first().locator('iswc-button.siguiente');
          expect('bloqueado', (await boton.getAttribute('disabled')) !== null, 'con un plato en preparación el «siguiente» está bloqueado');

          // Se cancela el que se quedó en «En preparación» (sigue sin atender: se puede).
          const botonCancelar = enPreparacion.first().locator('iswc-button.cancelar');
          await botonCancelar.waitFor({ state: 'visible', timeout: 20_000 });
          await botonCancelar.click();
          const ok = page.locator('iswc-dialog .kb-ok');
          await ok.waitFor({ state: 'visible', timeout: 20_000 });
          await ok.click();
          await page.waitForTimeout(1800);

          // El cancelado sale del flujo y no cuenta: el «siguiente» se habilita.
          const quedan = await enPreparacion.count();
          expect('fuera del flujo', quedan === 0, `no queda ningún plato en preparación (${quedan})`);
          const chip = page.locator('iswc-kanban-card .cancelados .cx');
          expect('franja gris', (await chip.count()) >= 1, 'el cancelado queda en la franja gris, tachado');
          const tachado = await chip.first().evaluate((el) => getComputedStyle(el).textDecorationLine);
          expect('tachado', tachado.includes('line-through'), `el cancelado va tachado (${tachado})`);
          const habilitado = await boton.getAttribute('disabled');
          expect('habilitado', habilitado === null, 'el cancelado no cuenta: el «siguiente» se habilita');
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
    nombre: 'W-E2E-PED-06 el paso rutinario pide solo continuar y el de entrega pide notas y adjuntos',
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
          const enPreparacion = page.locator('iswc-kanban-column[stage="preparacion"] iswc-kanban-card');
          await enPreparacion.first().waitFor({ state: 'attached', timeout: 30_000 });

          // Paso rutinario («Listo»): solo «Continuar / Cancelar».
          await enPreparacion.first().locator('iswc-button.siguiente').click();
          const dlg = page.locator('iswc-dialog');
          await dlg.first().waitFor({ state: 'visible', timeout: 20_000 });
          const textos = await dlg.first().locator('iswc-button').allTextContents();
          expect('continuar', textos.some((t) => /continuar/i.test(t)), `los botones del diálogo: ${textos.join(' | ')}`);
          expect('cancelar', textos.some((t) => /cancelar/i.test(t)), `los botones del diálogo: ${textos.join(' | ')}`);
          expect('sin notas', (await dlg.first().locator('iswc-textarea').count()) === 0, 'el paso rutinario no pide notas');
          expect('sin adjuntos', (await dlg.first().locator('iswc-file-input').count()) === 0, 'el paso rutinario no pide adjuntos');
          await dlg.first().locator('iswc-button.kb-ok').click();
          await page.waitForTimeout(600);

          // Paso con evidencia (entregar al cliente): notas y adjuntos, siempre opcionales.
          await page.evaluate(async () => {
            const d = (window as unknown as { demoPedidos: { prepararEntrega(): Promise<unknown> } }).demoPedidos;
            await d.prepararEntrega();
          });
          const entregando = page.locator('iswc-kanban-column[stage="entregando"] iswc-kanban-card');
          await entregando.first().waitFor({ state: 'attached', timeout: 60_000 });
          await entregando.first().locator('iswc-button.siguiente').click();
          const dlg2 = page.locator('iswc-dialog');
          await dlg2.first().waitFor({ state: 'visible', timeout: 20_000 });
          const nota = dlg2.first().locator('iswc-textarea.nota');
          expect('notas', (await nota.count()) === 1, 'el paso con evidencia pide «Notas»');
          const etiqueta = (await nota.getAttribute('label')) ?? '';
          expect('notas opcionales', /opcional/i.test(etiqueta), `las notas son opcionales: "${etiqueta}"`);
          expect('adjuntos', (await dlg2.first().locator('iswc-file-input.foto').count()) === 1, 'el paso con evidencia pide adjuntos');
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
    nombre: 'W-E2E-PED-07 todas las columnas del tablero miden lo mismo',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect, saltar, diag }) {
      if (!hayEdge) { saltar('sin Edge en esta maquina'); return; }
      const browser = await lanzarChromium();
      try {
        const { ctx, page, servidor, errores } = await abrirVista(browser);
        try {
          if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
          const anchos = await page.evaluate(() =>
            [...document.querySelectorAll('iswc-kanban-column')].map((c) => {
              const r = c.getBoundingClientRect();
              return Math.round(r.width * 100) / 100;
            })
          );
          expect('hay columnas', anchos.length >= 4, `el tablero tiene columnas: ${anchos.length}`);
          const distintos = [...new Set(anchos)];
          expect('mismo ancho', distintos.length === 1, `todas las columnas deben medir lo mismo: ${anchos.join(', ')}`);
          const token = await page.evaluate(() => {
            const t = document.querySelector('iswc-kanban');
            return t ? getComputedStyle(t).getPropertyValue('--iswc-kanban-column-width').trim() : '';
          });
          expect('token', token.length > 0, `el ancho viene del token: "${token}"`);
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
