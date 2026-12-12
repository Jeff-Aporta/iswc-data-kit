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
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { abrir } from '../../scripts/gate/e2e/harness.ts';

const RUTA_PAGINA = '/view/transfer/index.html';

type Sesion = Awaited<ReturnType<typeof abrir>>;
let s: Sesion;

/** Los items visibles de una lista del traspaso (los que quedan tras los filtros), ordenados. */
const visibles = async (pane: 'source' | 'target'): Promise<string[]> => {
  const lista = await s.page.evaluate((p: string) => {
    const tr = document.getElementById('tr-locales') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const sombra = tr?.shadowRoot;
    if (!sombra) return [] as string[];
    return [...sombra.querySelectorAll(`.pane.${p} .item`)].map((d) => (d as HTMLElement).dataset.value ?? '');
  }, pane);
  return [...lista].sort();
};

/** Espera a que el traspaso y sus desplegables esten definidos (el loader los trae por tag). */
const esperarListo = async (): Promise<boolean> => {
  for (let i = 0; i < 60; i++) {
    const listo = await s.page.evaluate(() => {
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
const elegirLocal = async (panel: 'source' | 'target', etiqueta: string): Promise<boolean> => {
  await esperarListo();
  return s.page.evaluate(({ panel, etiqueta }) => {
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
const esperarItems = async (pane: 'source' | 'target', esperados: string[]): Promise<boolean> => {
  for (let i = 0; i < 40; i++) {
    const lista = await visibles(pane);
    if (JSON.stringify(lista) === JSON.stringify([...esperados].sort())) return true;
    await new Promise((r) => setTimeout(r, 100));
  }
  return false;
};

export default definirPruebas([
  {
    nombre: 'W-TRL-E2E-01 la pagina siembra los locales y las existencias por DER y el traspaso pinta sus desplegables',
    categoria: 'what',
    async correr({ expect }) {
      expect('el traspaso y sus desplegables estan listos', await esperarListo(), 'el componente no se definio');
      const sembrado = await s.page.evaluate(async () => {
        const prueba = (globalThis as { pruebaTransfer?: { motor?: { listar(t: string): Promise<unknown[]> } } }).pruebaTransfer;
        return {
          locales: (await prueba?.motor?.listar('locales'))?.length ?? 0,
          existencias: (await prueba?.motor?.listar('existencias'))?.length ?? 0,
        };
      });
      expect('los locales estan en la base de datos del navegador', sembrado.locales === 3, String(sembrado.locales));
      expect('las existencias estan en la base de datos del navegador', sembrado.existencias === 4, String(sembrado.existencias));
      const desplegables = await s.page.evaluate(() => {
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
    async correr({ expect }) {
      expect('el origen muestra las del local de origen', await esperarItems('source', ['e1', 'e2']), JSON.stringify(await visibles('source')));
      expect('el destino muestra las del local de destino', await esperarItems('target', ['e3']), JSON.stringify(await visibles('target')));
    },
  },
  {
    nombre: 'W-TRL-E2E-03 elegir otro local en el destino repinta la lista con las existencias de ese local',
    categoria: 'what',
    async correr({ expect }) {
      const elegido = await elegirLocal('target', 'Local Sur');
      expect('el desplegable acepto el local', elegido, 'no se pudo elegir Local Sur');
      expect('el destino muestra las existencias de ese local', await esperarItems('target', ['e4']), JSON.stringify(await visibles('target')));
      expect('el origen no cambia', await esperarItems('source', ['e1', 'e2']), JSON.stringify(await visibles('source')));
    },
  },
  {
    nombre: 'W-TRL-E2E-04 mover una existencia la cambia de local y el boton de enviar emite el traspaso',
    categoria: 'what',
    async correr({ expect }) {
      // Se vuelve al local de destino del principio para que el envio sea entre dos locales distintos.
      await elegirLocal('target', 'Local Norte');
      expect('el destino vuelve a su local', await esperarItems('target', ['e3']), JSON.stringify(await visibles('target')));
      await s.page.evaluate(() => {
        const tr = document.getElementById('tr-locales') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const item = tr?.shadowRoot?.querySelector('.pane.source .item') as HTMLElement | undefined;
        item?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      });
      expect('la existencia movida entra en el destino', await esperarItems('target', ['e1', 'e3']), JSON.stringify(await visibles('target')));
      const local = await s.page.evaluate(() => {
        const tr = document.getElementById('tr-locales');
        return tr?.querySelector('iswc-transfer-item[value="e1"]')?.getAttribute('local') ?? '';
      });
      expect('la existencia cambia al local del destino', local === 'l2', local);
      const enviado = await s.page.evaluate(() => {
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
    s = await abrir(RUTA_PAGINA);
  },
  despues: async () => {
    await s?.cerrar();
  },
});
