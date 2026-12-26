// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// transfer-filtros.test.ts — e2e del filtro del traspaso (por turno y por tipo de movimiento).
//
//   W-TRF-E2E-01  la pagina de prueba siembra los movimientos por DER y el traspaso pinta los filtros;
//   W-TRF-E2E-02  elegir un turno en su desplegable deja visibles solo los movimientos de ese turno;
//   W-TRF-E2E-03  elegir un tipo de movimiento encima deja solo los de ese tipo y ese turno;
//   W-TRF-E2E-04  mover todo a destino se lleva solo lo que pasa los filtros.
//
// La pagina es la del propio componente (`view/transfer/index.html`): sus datos salen del motor de
// navegador de DER (IndexedDB, con `localStorage` de respaldo).
//
// El kit, el plugin de UI y el motor de DER llegan por CDN. Sin red, se sirven desde el clon local
// (el helper compartido enruta el CDN): si no hay clon local, la prueba se salta con aviso.
import { fileURLToPath } from 'node:url';
import type { Browser, BrowserContext, Page } from 'playwright';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { abrirVista, cerrarChromium, hayNavegadorDePruebas, lanzarChromium, servir } from '../_shared/navegador.ts';
import { CLON_DER, CLON_UI, hayClones } from '../_shared/clones.ts';

const raizRepo = fileURLToPath(new URL('../../../', import.meta.url));
/** Timeout de estas pruebas: Edge real y la carga del kit. */
const TIMEOUT_E2E = 240_000;

const hayEdge = await hayNavegadorDePruebas();
/** Sin los clones locales no hay kit ni motor de DER (el CDN no es alcanzable en esta maquina). */
const hayClonesUtiles = hayClones && !!CLON_DER && !!CLON_UI;

let browser: Browser | null = null;
let ctx: BrowserContext | null = null;
let page: Page | null = null;
let servidor: { base: string; apagar: () => Promise<void> } | null = null;
let errores: string[] = [];
let listo = false;

/** Los items visibles de una lista del traspaso (los que quedan tras los filtros), ordenados. */
const visibles = async (page: Page, pane: 'source' | 'target'): Promise<string[]> => {
  const lista = await page.evaluate((p: string) => {
    const tr = document.getElementById('tr-filtros') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const sombra = tr?.shadowRoot;
    if (!sombra) return [] as string[];
    return [...sombra.querySelectorAll(`.pane.${p} .item`)].map((d) => (d as HTMLElement).dataset.value ?? '');
  }, pane);
  return [...lista].sort();
};

/** Elige un valor en uno de los desplegables del filtro (por su etiqueta visible). */
const elegir = (page: Page, indice: number, valor: string): Promise<boolean> => page.evaluate(({ indice, valor }) => {
  const tr = document.getElementById('tr-filtros') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
  const sombra = tr?.shadowRoot;
  const select = sombra?.querySelectorAll('.filters iswc-select')[indice] as (HTMLElement & { shadowRoot: ShadowRoot | null }) | undefined;
  const sombraSelect = select?.shadowRoot;
  if (!sombraSelect) return false;
  sombraSelect.querySelector('.base')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  const fila = [...sombraSelect.querySelectorAll('.listbox .option')].find((o) => (o.textContent ?? '').trim() === valor);
  if (!fila) return false;
  fila.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  return true;
}, { indice, valor });

/** Espera a que una lista tenga los items esperados (el filtro repinta de inmediato). */
const esperarItems = async (page: Page, pane: 'source' | 'target', esperados: string[]): Promise<boolean> => {
  for (let i = 0; i < 40; i++) {
    const lista = await visibles(page, pane);
    if (JSON.stringify(lista) === JSON.stringify([...esperados].sort())) return true;
    await new Promise((r) => setTimeout(r, 100));
  }
  return false;
};

/** Los contadores de las dos listas (lo que ve el usuario). */
const contadores = (page: Page): Promise<{ source: string; target: string }> => page.evaluate(() => {
  const tr = document.getElementById('tr-filtros') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
  const sombra = tr?.shadowRoot;
  return {
    source: sombra?.querySelector('.pane.source .count')?.textContent ?? '',
    target: sombra?.querySelector('.pane.target .count')?.textContent ?? '',
  };
});

export default definirPruebas([
  {
    nombre: 'W-TRF-E2E-01 la pagina siembra los movimientos por DER y el traspaso pinta sus filtros',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect, saltar, diag }) {
      if (!hayEdge) { saltar('sin navegador de pruebas en esta maquina'); return; }
      if (!hayClonesUtiles) { saltar('sin el clon local del kit y del motor de DER (y sin red hacia el CDN)'); return; }
      if (!listo || !page) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
      if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
      const filas = await page.evaluate(async () => {
        const motor = (globalThis as { pruebaTransfer?: { motor?: { listar(t: string): Promise<unknown[]> } } }).pruebaTransfer?.motor;
        return (await motor?.listar('movimientos'))?.length ?? 0;
      });
      expect('los movimientos estan en la base de datos del navegador', filas === 6, String(filas));
      const filtros = await page.evaluate(() => {
        const tr = document.getElementById('tr-filtros') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const sombra = tr?.shadowRoot;
        return [...(sombra?.querySelectorAll('.filters iswc-select') ?? [])].map((el) => el.getAttribute('label') ?? '');
      });
      expect('hay un desplegable por filtro', filtros.length === 2, JSON.stringify(filtros));
      expect('el primero es el turno', filtros[0] === 'Turno', JSON.stringify(filtros));
      expect('el segundo es el tipo de movimiento', filtros[1] === 'Tipo de movimiento', JSON.stringify(filtros));
      expect('sin filtro se ven todos los movimientos', (await visibles(page, 'source')).length === 5, JSON.stringify(await visibles(page, 'source')));
    },
  },
  {
    nombre: 'W-TRF-E2E-02 elegir un turno deja visibles solo los movimientos de ese turno',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect, saltar }) {
      if (!hayEdge) { saltar('sin navegador de pruebas en esta maquina'); return; }
      if (!hayClonesUtiles) { saltar('sin el clon local del kit y del motor de DER (y sin red hacia el CDN)'); return; }
      if (!listo || !page) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
      const elegido = await elegir(page, 0, 'Mañana');
      expect('el desplegable acepto el turno', elegido, 'no se pudo elegir Mañana');
      expect('solo quedan los del turno elegido', await esperarItems(page, 'source', ['m1', 'm2']), JSON.stringify(await visibles(page, 'source')));
      const cuenta = await contadores(page);
      expect('el contador lo dice', cuenta.source === '2', JSON.stringify(cuenta));
    },
  },
  {
    nombre: 'W-TRF-E2E-03 elegir el tipo de movimiento encima deja solo los de ese tipo y ese turno',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect, saltar }) {
      if (!hayEdge) { saltar('sin navegador de pruebas en esta maquina'); return; }
      if (!hayClonesUtiles) { saltar('sin el clon local del kit y del motor de DER (y sin red hacia el CDN)'); return; }
      if (!listo || !page) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
      // Pone tambien el turno: si la prueba anterior quedo en cooldown, la pagina llega sin filtrar.
      await elegir(page, 0, 'Mañana');
      const elegido = await elegir(page, 1, 'Egreso');
      expect('el desplegable acepto el tipo', elegido, 'no se pudo elegir Egreso');
      expect('solo el egreso del turno elegido', await esperarItems(page, 'source', ['m1']), JSON.stringify(await visibles(page, 'source')));
    },
  },
  {
    nombre: 'W-TRF-E2E-04 mover todo a destino se lleva solo lo que pasa los filtros',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect, saltar }) {
      if (!hayEdge) { saltar('sin navegador de pruebas en esta maquina'); return; }
      if (!hayClonesUtiles) { saltar('sin el clon local del kit y del motor de DER (y sin red hacia el CDN)'); return; }
      if (!listo || !page) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
      await elegir(page, 0, 'Mañana');
      await elegir(page, 1, 'Egreso');
      expect('la lista de origen quedo filtrada', await esperarItems(page, 'source', ['m1']), JSON.stringify(await visibles(page, 'source')));
      await page.evaluate(() => {
        const tr = document.getElementById('tr-filtros') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        tr?.shadowRoot?.querySelector('[data-action="to-target"]')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      });
      expect('solo se movio lo que pasaba los filtros', await esperarItems(page, 'target', ['m1']), JSON.stringify(await visibles(page, 'target')));
      const sinMover = await page.evaluate(() => {
        const tr = document.getElementById('tr-filtros');
        return ['m3', 'm4', 'm6'].every((v) => !tr?.querySelector(`iswc-transfer-item[value="${v}"]`)?.hasAttribute('selected'));
      });
      expect('los demas siguen donde estaban', sinMover, 'se movieron movimientos de otros turnos');
    },
  },
], {
  antes: async () => {
    if (!hayEdge || !hayClonesUtiles) return;
    browser = await lanzarChromium();
    ctx = await browser.newContext();
    page = await ctx.newPage();
    servidor = await servir(raizRepo);
    const vista = await abrirVista(page, servidor.base + 'view/transfer/index.html');
    errores = vista.errores;
    listo = vista.listo;
    // La pagina siembra por DER despues de arrancar: cualquier prueba puede ser la primera (cooldown, --solo).
    for (let i = 0; listo && i < 200 && (await visibles(page, 'source')).length < 5; i++) await new Promise((r) => setTimeout(r, 100));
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
