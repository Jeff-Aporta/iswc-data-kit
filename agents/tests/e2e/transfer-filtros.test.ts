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
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { abrir } from '../../scripts/gate/e2e/harness.ts';

const RUTA_PAGINA = '/view/transfer/index.html';

type Sesion = Awaited<ReturnType<typeof abrir>>;
let s: Sesion;

/** Los items visibles de una lista del traspaso (los que quedan tras los filtros), ordenados. */
const visibles = async (pane: 'source' | 'target'): Promise<string[]> => {
  const lista = await s.page.evaluate((p: string) => {
    const tr = document.getElementById('tr-filtros') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const sombra = tr?.shadowRoot;
    if (!sombra) return [] as string[];
    return [...sombra.querySelectorAll(`.pane.${p} .item`)].map((d) => (d as HTMLElement).dataset.value ?? '');
  }, pane);
  return [...lista].sort();
};

/** Elige un valor en uno de los desplegables del filtro (por su etiqueta visible). */
const elegir = (indice: number, valor: string): Promise<boolean> => s.page.evaluate(({ indice, valor }) => {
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
const esperarItems = async (pane: 'source' | 'target', esperados: string[]): Promise<boolean> => {
  for (let i = 0; i < 40; i++) {
    const lista = await visibles(pane);
    if (JSON.stringify(lista) === JSON.stringify([...esperados].sort())) return true;
    await new Promise((r) => setTimeout(r, 100));
  }
  return false;
};

/** Los contadores de las dos listas (lo que ve el usuario). */
const contadores = (): Promise<{ source: string; target: string }> => s.page.evaluate(() => {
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
    async correr({ expect }) {
      const filas = await s.page.evaluate(async () => {
        const motor = (globalThis as { pruebaTransfer?: { motor?: { listar(t: string): Promise<unknown[]> } } }).pruebaTransfer?.motor;
        return (await motor?.listar('movimientos'))?.length ?? 0;
      });
      expect('los movimientos estan en la base de datos del navegador', filas === 6, String(filas));
      const filtros = await s.page.evaluate(() => {
        const tr = document.getElementById('tr-filtros') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const sombra = tr?.shadowRoot;
        return [...(sombra?.querySelectorAll('.filters iswc-select') ?? [])].map((el) => el.getAttribute('label') ?? '');
      });
      expect('hay un desplegable por filtro', filtros.length === 2, JSON.stringify(filtros));
      expect('el primero es el turno', filtros[0] === 'Turno', JSON.stringify(filtros));
      expect('el segundo es el tipo de movimiento', filtros[1] === 'Tipo de movimiento', JSON.stringify(filtros));
      expect('sin filtro se ven todos los movimientos', (await visibles('source')).length === 5, JSON.stringify(await visibles('source')));
    },
  },
  {
    nombre: 'W-TRF-E2E-02 elegir un turno deja visibles solo los movimientos de ese turno',
    categoria: 'what',
    async correr({ expect }) {
      const elegido = await elegir(0, 'Mañana');
      expect('el desplegable acepto el turno', elegido, 'no se pudo elegir Mañana');
      expect('solo quedan los del turno elegido', await esperarItems('source', ['m1', 'm2']), JSON.stringify(await visibles('source')));
      const cuenta = await contadores();
      expect('el contador lo dice', cuenta.source === '2', JSON.stringify(cuenta));
    },
  },
  {
    nombre: 'W-TRF-E2E-03 elegir el tipo de movimiento encima deja solo los de ese tipo y ese turno',
    categoria: 'what',
    async correr({ expect }) {
      const elegido = await elegir(1, 'Egreso');
      expect('el desplegable acepto el tipo', elegido, 'no se pudo elegir Egreso');
      expect('solo el egreso del turno elegido', await esperarItems('source', ['m1']), JSON.stringify(await visibles('source')));
    },
  },
  {
    nombre: 'W-TRF-E2E-04 mover todo a destino se lleva solo lo que pasa los filtros',
    categoria: 'what',
    async correr({ expect }) {
      await s.page.evaluate(() => {
        const tr = document.getElementById('tr-filtros') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        tr?.shadowRoot?.querySelector('[data-action="to-target"]')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      });
      expect('solo se movio lo que pasaba los filtros', await esperarItems('target', ['m1']), JSON.stringify(await visibles('target')));
      const sinMover = await s.page.evaluate(() => {
        const tr = document.getElementById('tr-filtros');
        return ['m3', 'm4', 'm6'].every((v) => !tr?.querySelector(`iswc-transfer-item[value="${v}"]`)?.hasAttribute('selected'));
      });
      expect('los demas siguen donde estaban', sinMover, 'se movieron movimientos de otros turnos');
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
