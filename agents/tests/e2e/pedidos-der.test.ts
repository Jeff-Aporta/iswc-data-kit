// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// pedidos.test.ts — e2e del tablero de pedidos: la demo guarda con el motor de navegador de DER
// (IndexedDB, con `localStorage` como respaldo), así que el pedido, sus estados y sus reglas siguen
// igual, pero ahora viven en entidades DER.
//
//   W-PED-01  el pedido entra (el motor de DER le da el id) y el tablero lo pinta
//   W-PED-02  el pedido cambia de etapa (el tablero avisa y la demo guarda en el motor)
//   W-PED-03  tras recargar, el pedido y su etapa siguen ahí (la base de datos del navegador)
//
// La demo se sirve desde la raíz del repo (los componentes propios salen de su `dist/cdn` relativo);
// el kit, el plugin de UI y el motor de DER llegan por CDN: sin red, se sirven desde el clon local
// (el helper compartido enruta el CDN): si no hay clon local, la prueba se salta con aviso.
import { fileURLToPath } from 'node:url';
import type { Browser, BrowserContext, Page } from 'playwright';
import { definirPruebas } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';
import { abrirVista, cerrarChromium, hayNavegadorDePruebas, lanzarChromium, servir } from '../_shared/navegador.ts';
import { CLON_DER, CLON_UI, hayClones } from '../_shared/clones.ts';

const raizRepo = fileURLToPath(new URL('../../../', import.meta.url));
/** Timeout de estas pruebas: Edge real y la carga del kit. */
const TIMEOUT_E2E = 240_000;

const hayEdge = await hayNavegadorDePruebas();
/** Sin los clones locales no hay kit ni motor de DER (el CDN no es alcanzable en esta maquina). */
const hayClonesUtiles = hayClones && !!CLON_DER && !!CLON_UI;

const RUTA_PAGINA = 'view/demo/pedidos/index.html';

let browser: Browser | null = null;
let ctx: BrowserContext | null = null;
let page: Page | null = null;
let servidor: { base: string; apagar: () => Promise<void> } | null = null;
let errores: string[] = [];
let listo = false;

/** Espera a que el motor de DER tenga las tarjetas en la etapa dada (el guardado es asíncrono). */
async function esperarGuardado(page: Page, etapa: string): Promise<boolean> {
  for (let i = 0; i < 60; i++) {
    const hay = await page.evaluate(async (e: string) => {
      const motor = (globalThis as { demoPedidos?: { motor?: { listar(t: string): Promise<{ stage?: string }[]> } } }).demoPedidos?.motor;
      if (!motor) return false;
      const tarjetas = await motor.listar('tarjetas');
      return tarjetas.some((t) => t.stage === e);
    }, etapa);
    if (hay) return true;
    await new Promise((r) => setTimeout(r, 200));
  }
  return false;
}

/** Las etapas del tablero con las tarjetas que tiene cada una. */
function etapas(page: Page): Promise<{ stage: string; n: number }[]> {
  return page.evaluate(() => {
    const t = document.getElementById('tablero');
    return [...(t?.querySelectorAll('iswc-kanban-column') ?? [])].map((c) => ({ stage: c.getAttribute('stage') ?? '', n: c.querySelectorAll('iswc-kanban-card').length }));
  });
}

export default definirPruebas([
  {
    nombre: 'W-PED-01 el pedido entra con el id que da el motor de DER',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect, saltar, diag }) {
      if (!hayEdge) { saltar('sin navegador de pruebas en esta maquina'); return; }
      if (!hayClonesUtiles) { saltar('sin el clon local del kit y del motor de DER (y sin red hacia el CDN)'); return; }
      if (!listo || !page) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
      if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
      const id = await page.evaluate(() => (globalThis as { demoPedidos?: { pedido?: { id?: string } } }).demoPedidos?.pedido?.id ?? '');
      expect('el motor de DER generó el id del pedido', id !== '', `id="${id}"`);
      const info = await page.evaluate(() => document.getElementById('info-pedido')?.textContent ?? '');
      expect('el tablero pinta el pedido', info.includes(`Pedido #${id}`), info);
      const guardado = await page.evaluate(async () => {
        const motor = (globalThis as { demoPedidos?: { motor?: { obtener(p: string, pk: string): Promise<{ id?: string } | null> } } }).demoPedidos?.motor;
        const id = (globalThis as { demoPedidos?: { pedido?: { id?: string } } }).demoPedidos?.pedido?.id ?? '';
        return (await motor?.obtener('pedidos', id))?.id ?? '';
      });
      expect('el pedido está en la base de datos del navegador', guardado === id, `guardado="${guardado}"`);
    },
  },
  {
    nombre: 'W-PED-02 el pedido cambia de etapa (de pendiente a preparación)',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect, saltar }) {
      if (!hayEdge) { saltar('sin navegador de pruebas en esta maquina'); return; }
      if (!hayClonesUtiles) { saltar('sin el clon local del kit y del motor de DER (y sin red hacia el CDN)'); return; }
      if (!listo || !page) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
      // El tablero abre su diálogo de nota: se confirma para que la tarjeta cambie de etapa.
      await page.evaluate(() => {
        const t = document.getElementById('tablero') as (HTMLElement & { move?: (c: HTMLElement[], e: string, o: object) => Promise<boolean> }) | null;
        const card = t?.querySelector('iswc-kanban-card') as HTMLElement | null;
        if (!t || !card) throw new Error('no hay tablero ni tarjetas');
        (globalThis as { __mover?: Promise<boolean> }).__mover = t.move?.([card], 'preparacion', { via: 'api' });
      });
      await page.waitForFunction(
        () => Boolean(document.getElementById('tablero')?.shadowRoot?.querySelector('iswc-dialog .kb-ok')),
        null,
        { timeout: 10_000 }
      );
      await page.evaluate(() => {
        const t = document.getElementById('tablero');
        const ok = t?.shadowRoot?.querySelector('iswc-dialog .kb-ok') as HTMLElement | null;
        ok?.click();
      });
      const movido = await page.evaluate(async () => await (globalThis as { __mover?: Promise<boolean> }).__mover);
      expect('la tarjeta cambió de etapa', movido === true, String(movido));
      const lasEtapas = await etapas(page);
      expect('la etapa de preparación tiene la tarjeta', (lasEtapas.find((e) => e.stage === 'preparacion')?.n ?? 0) > 0, JSON.stringify(lasEtapas));
      expect('el motor guardó la etapa nueva', await esperarGuardado(page, 'preparacion'), 'las tarjetas guardadas no están en preparación');
    },
  },
  {
    nombre: 'W-PED-03 tras recargar, el pedido y su etapa siguen ahí',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect, saltar }) {
      if (!hayEdge) { saltar('sin navegador de pruebas en esta maquina'); return; }
      if (!hayClonesUtiles) { saltar('sin el clon local del kit y del motor de DER (y sin red hacia el CDN)'); return; }
      if (!listo || !page || !servidor) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
      const antes = await page.evaluate(() => (globalThis as { demoPedidos?: { pedido?: { id?: string } } }).demoPedidos?.pedido?.id ?? '');
      await page.goto(servidor.base + RUTA_PAGINA, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => document.documentElement.hasAttribute('data-app-ready'), null, { timeout: 60_000 });
      const despues = await page.evaluate(() => (globalThis as { demoPedidos?: { pedido?: { id?: string } } }).demoPedidos?.pedido?.id ?? '');
      expect('el pedido es el mismo tras recargar', despues === antes && despues !== '', `antes=${antes} después=${despues}`);
      const lasEtapas = await etapas(page);
      expect('la etapa se conservó', (lasEtapas.find((e) => e.stage === 'preparacion')?.n ?? 0) > 0, JSON.stringify(lasEtapas));
    },
  },
], {
  antes: async () => {
    if (!hayEdge || !hayClonesUtiles) return;
    browser = await lanzarChromium();
    ctx = await browser.newContext();
    page = await ctx.newPage();
    servidor = await servir(raizRepo);
    const vista = await abrirVista(page, servidor.base + RUTA_PAGINA);
    errores = vista.errores;
    listo = vista.listo;
  },
  despues: async () => {
    await ctx?.close();
    if (browser) await cerrarChromium(browser);
    await servidor?.apagar();
    ctx = null;
    browser = null;
    page = null;
    servidor = null;
  },
});
