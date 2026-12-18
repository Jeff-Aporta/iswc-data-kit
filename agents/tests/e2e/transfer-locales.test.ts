// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// transfer-locales.test.ts — e2e del traspaso entre locales (origen y destino en locales distintos).
//
//   W-TRL-E2E-01  la pagina de prueba siembra los locales y las existencias por DER y el traspaso pinta sus desplegables;
//   W-TRL-E2E-02  cada lista muestra las existencias de su local (el de origen y el de destino);
//   W-TRL-E2E-03  elegir otro local en el destino repinta la lista con las existencias de ese local;
//   W-TRL-E2E-04  mover una existencia la cambia de local y el boton de enviar emite el traspaso entre locales.
//
// La pagina es la del propio componente (`view/transfer/index.html`): sus datos salen del motor de
// navegador de DER (IndexedDB, con `localStorage` de respaldo).
//
// El kit, el plugin de UI y el motor de DER llegan por CDN. Sin red, se sirven desde el clon local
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

let browser: Browser | null = null;
let ctx: BrowserContext | null = null;
let page: Page | null = null;
let servidor: { base: string; apagar: () => Promise<void> } | null = null;
let errores: string[] = [];
let listo = false;

/** Los items visibles de una lista del traspaso (los que quedan tras los filtros), ordenados. */
const visibles = async (page: Page, pane: 'source' | 'target'): Promise<string[]> => {
  const lista = await page.evaluate((p: string) => {
    const tr = document.getElementById('tr-locales') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const sombra = tr?.shadowRoot;
    if (!sombra) return [] as string[];
    return [...sombra.querySelectorAll(`.pane.${p} .item`)].map((d) => (d as HTMLElement).dataset.value ?? '');
  }, pane);
  return [...lista].sort();
};

/** Espera a que el traspaso y sus desplegables esten definidos (el loader los trae por tag). */
const esperarListo = async (page: Page): Promise<boolean> => {
  for (let i = 0; i < 60; i++) {
    const listo = await page.evaluate(() => {
      const tr = document.getElementById('tr-locales') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
      const sombra = tr?.shadowRoot;
      if (!sombra) return false;
      const selects = [...sombra.querySelectorAll('.locals iswc-select')];
      return selects.length === 2 && selects.every((s) => !!(s as HTMLElement & { shadowRoot: ShadowRoot | null }).shadowRoot);
    });
    if (listo) return true;
    await new Promise((r) => setTimeout(r, 200));
  }
  return false;
};

/** Elige un local en el desplegable del panel (por el nombre visible del local). */
const elegirLocal = async (page: Page, panel: 'source' | 'target', etiqueta: string): Promise<boolean> => {
  await esperarListo(page);
  return page.evaluate(({ panel, etiqueta }) => {
  const tr = document.getElementById('tr-locales') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
  const sombra = tr?.shadowRoot;
  const select = [...(sombra?.querySelectorAll('.locals iswc-select') ?? [])].find((el) => el.getAttribute('name') === `local-${panel}`);
  const sombraSelect = select?.shadowRoot;
  if (!sombraSelect) return false;
  sombraSelect.querySelector('.base')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  const fila = [...sombraSelect.querySelectorAll('.listbox .option')].find((o) => (o.textContent ?? '').trim() === etiqueta);
  if (!fila) return false;
  fila.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  return true;
}, { panel, etiqueta });
};

/** Espera a que una lista tenga los items esperados (el componente repinta de inmediato). */
const esperarItems = async (page: Page, pane: 'source' | 'target', esperados: string[]): Promise<boolean> => {
  for (let i = 0; i < 40; i++) {
    const lista = await visibles(page, pane);
    if (JSON.stringify(lista) === JSON.stringify([...esperados].sort())) return true;
    await new Promise((r) => setTimeout(r, 100));
  }
  return false;
};

export default definirPruebas([
  {
    nombre: 'W-TRL-E2E-01 la pagina siembra los locales y las existencias por DER y el traspaso pinta sus desplegables',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect, saltar, diag }) {
      if (!hayEdge) { saltar('sin navegador de pruebas en esta maquina'); return; }
      if (!hayClonesUtiles) { saltar('sin el clon local del kit y del motor de DER (y sin red hacia el CDN)'); return; }
      if (!listo || !page) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
      if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
      expect('el traspaso y sus desplegables estan listos', await esperarListo(page), 'el componente no se definio');
      const sembrado = await page.evaluate(async () => {
        const prueba = (globalThis as { pruebaTransfer?: { motor?: { listar(t: string): Promise<unknown[]> } } }).pruebaTransfer;
        return {
          locales: (await prueba?.motor?.listar('locales'))?.length ?? 0,
          existencias: (await prueba?.motor?.listar('existencias'))?.length ?? 0,
        };
      });
      expect('los locales estan en la base de datos del navegador', sembrado.locales === 3, String(sembrado.locales));
      expect('las existencias estan en la base de datos del navegador', sembrado.existencias === 4, String(sembrado.existencias));
      const desplegables = await page.evaluate(() => {
        const tr = document.getElementById('tr-locales') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const sombra = tr?.shadowRoot;
        return [...(sombra?.querySelectorAll('.locals iswc-select') ?? [])].map((el) => el.getAttribute('name') ?? '');
      });
      expect('hay un desplegable de local por panel', JSON.stringify(desplegables) === JSON.stringify(['local-source', 'local-target']), JSON.stringify(desplegables));
    },
  },
  {
    nombre: 'W-TRL-E2E-02 cada lista muestra las existencias de su local',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect, saltar }) {
      if (!hayEdge) { saltar('sin navegador de pruebas en esta maquina'); return; }
      if (!hayClonesUtiles) { saltar('sin el clon local del kit y del motor de DER (y sin red hacia el CDN)'); return; }
      if (!listo || !page) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
      expect('el origen muestra las del local de origen', await esperarItems(page, 'source', ['e1', 'e2']), JSON.stringify(await visibles(page, 'source')));
      expect('el destino muestra las del local de destino', await esperarItems(page, 'target', ['e3']), JSON.stringify(await visibles(page, 'target')));
    },
  },
  {
    nombre: 'W-TRL-E2E-03 elegir otro local en el destino repinta la lista con las existencias de ese local',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect, saltar }) {
      if (!hayEdge) { saltar('sin navegador de pruebas en esta maquina'); return; }
      if (!hayClonesUtiles) { saltar('sin el clon local del kit y del motor de DER (y sin red hacia el CDN)'); return; }
      if (!listo || !page) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
      const elegido = await elegirLocal(page, 'target', 'Local Sur');
      expect('el desplegable acepto el local', elegido, 'no se pudo elegir Local Sur');
      expect('el destino muestra las existencias de ese local', await esperarItems(page, 'target', ['e4']), JSON.stringify(await visibles(page, 'target')));
      expect('el origen no cambia', await esperarItems(page, 'source', ['e1', 'e2']), JSON.stringify(await visibles(page, 'source')));
    },
  },
  {
    nombre: 'W-TRL-E2E-04 mover una existencia la cambia de local y el boton de enviar emite el traspaso',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect, saltar }) {
      if (!hayEdge) { saltar('sin navegador de pruebas en esta maquina'); return; }
      if (!hayClonesUtiles) { saltar('sin el clon local del kit y del motor de DER (y sin red hacia el CDN)'); return; }
      if (!listo || !page) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
      // Se vuelve al local de destino del principio para que el envio sea entre dos locales distintos.
      await elegirLocal(page, 'target', 'Local Norte');
      expect('el destino vuelve a su local', await esperarItems(page, 'target', ['e3']), JSON.stringify(await visibles(page, 'target')));
      await page.evaluate(() => {
        const tr = document.getElementById('tr-locales') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const item = tr?.shadowRoot?.querySelector('.pane.source .item') as HTMLElement | undefined;
        item?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      });
      expect('la existencia movida entra en el destino', await esperarItems(page, 'target', ['e1', 'e3']), JSON.stringify(await visibles(page, 'target')));
      const local = await page.evaluate(() => {
        const tr = document.getElementById('tr-locales');
        return tr?.querySelector('iswc-transfer-item[value="e1"]')?.getAttribute('local') ?? '';
      });
      expect('la existencia cambia al local del destino', local === 'l2', local);
      const enviado = await page.evaluate(() => {
        const tr = document.getElementById('tr-locales') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const boton = tr?.shadowRoot?.querySelector('[data-action="send"]') as HTMLElement | undefined;
        if (!boton || boton.hasAttribute('hidden')) return null;
        boton.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        const prueba = (globalThis as { pruebaTransfer?: { envios?: { origen: string; destino: string; items: string[] }[] } }).pruebaTransfer;
        return prueba?.envios?.[0] ?? null;
      });
      expect('el boton de enviar avisa del traspaso', enviado?.origen === 'l1' && enviado?.destino === 'l2', JSON.stringify(enviado));
      expect('el traspaso lleva los items del destino', JSON.stringify(enviado?.items?.sort()) === JSON.stringify(['e1', 'e3']), JSON.stringify(enviado?.items));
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
