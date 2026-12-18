// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// transfer-filtros.test.ts — el filtro del traspaso (por turno y por tipo de movimiento).
//
//   W-TRF-01  cada atributo declarado en `filter-attributes` abre su desplegable, con su etiqueta;
//   W-TRF-02  filtrar por turno deja visibles solo los items de ese turno (en las dos listas);
//   W-TRF-03  filtrar por tipo (y por los dos a la vez) deja visibles los items esperados, y los contadores lo dicen;
//   W-TRF-04  el filtro avisa: el evento `iswc-transfer-filter` lleva los filtros y los items visibles;
//   W-TRF-05  los botones centrales mueven SOLO los items que pasan los filtros.
//
// El DOM se monta con jsdom (no hace falta navegador ni red): lo que se mira es lo QUE se ve.
import { JSDOM } from 'jsdom';
import { definirPruebas } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';

const raiz = new URL('../../../', import.meta.url);

// El DOM (jsdom) es el que define `HTMLElement`: el componente se importa con sus globals ya puestos.
const dom = new JSDOM('<!doctype html><body></body>', { pretendToBeVisual: true });
const globales = globalThis as unknown as Record<string, unknown>;
for (const clave of ['window', 'document', 'HTMLElement', 'Element', 'Node', 'customElements', 'CustomEvent', 'Event', 'CSSStyleSheet', 'ShadowRoot', 'MutationObserver', 'requestAnimationFrame', 'getComputedStyle', 'navigator', 'DocumentFragment']) {
  if (dom.window[clave] !== undefined) globales[clave] = dom.window[clave];
}
await import(new URL('src/js/components/iswdt/data/transfer.ts', raiz).href);

/** Un item del traspaso (el movimiento de caja, con su turno y su tipo). */
const item = (valor: string, turno: string, tipo: string, seleccionado = false): Element => {
  const el = dom.window.document.createElement('iswc-transfer-item');
  el.setAttribute('value', valor);
  el.setAttribute('turno', turno);
  el.setAttribute('tipo', tipo);
  el.textContent = valor;
  if (seleccionado) el.setAttribute('selected', '');
  return el;
};

const ITEMS = [
  item('m1', 't1', 'egreso'),
  item('m2', 't1', 'ingreso'),
  item('m3', 't2', 'egreso'),
  item('m4', 't2', 'ingreso'),
  item('m5', 't3', 'egreso', true),
];

/** Monta un traspaso con sus items (ya dentro: el componente los lee al pintarse). */
async function montar(atributos: Record<string, string>, items: Element[] = ITEMS) {
  const el = dom.window.document.createElement('iswc-transfer');
  for (const [nombre, valor] of Object.entries(atributos)) el.setAttribute(nombre, valor);
  for (const it of items) el.appendChild(it);
  dom.window.document.body.appendChild(el);
  await new Promise((r) => setTimeout(r, 0));
  const sombra = el.shadowRoot!;
  const visibles = (pane: 'source' | 'target'): string[] => [...sombra.querySelectorAll(`.pane.${pane} .item`)].map((d) => (d as HTMLElement).dataset.value ?? '');
  const mover = (destino: boolean): void => {
    (sombra.querySelector(destino ? '[data-action="to-target"]' : '[data-action="to-source"]') as HTMLElement).click();
  };
  return { el, sombra, visibles, mover };
}

export default definirPruebas([
  {
    nombre: 'W-TRF-01 cada atributo declarado abre su desplegable, con su etiqueta',
    categoria: 'what',
    async correr({ expect }) {
      const { sombra } = await montar({ 'filter-attributes': 'turno,tipo', 'filter-labels': 'Turno,Tipo de movimiento' });
      const selects = [...sombra.querySelectorAll('.filters iswc-select')];
      expect('hay un desplegable por atributo', selects.length === 2, String(selects.length));
      expect('el primero se llama Turno', selects[0]?.getAttribute('label') === 'Turno', String(selects[0]?.getAttribute('label')));
      expect('el segundo se llama Tipo de movimiento', selects[1]?.getAttribute('label') === 'Tipo de movimiento', String(selects[1]?.getAttribute('label')));
      expect('sin filtros no hay barra', (await montar({})).sombra.querySelectorAll('.filters iswc-select').length === 0);
    },
  },
  {
    nombre: 'W-TRF-02 filtrar por turno deja visibles solo los items de ese turno',
    categoria: 'what',
    async correr({ expect }) {
      const { el, visibles, sombra } = await montar({ 'filter-attributes': 'turno,tipo' });
      (el as unknown as { filterBy: (a: string, v: string) => void }).filterBy('turno', 't1');
      expect('en origen solo el turno t1', JSON.stringify(visibles('source')) === JSON.stringify(['m1', 'm2']), JSON.stringify(visibles('source')));
      expect('en destino solo el turno t1', JSON.stringify(visibles('target')) === JSON.stringify([]), JSON.stringify(visibles('target')));
      const valor = sombra.querySelectorAll('.filters iswc-select')[0]?.getAttribute('value');
      expect('el desplegable muestra el filtro activo', valor === 't1', String(valor));
      (el as unknown as { filterBy: (a: string, v: string) => void }).filterBy('turno', 't3');
      expect('el turno t3 deja su item en destino', JSON.stringify(visibles('target')) === JSON.stringify(['m5']), JSON.stringify(visibles('target')));
    },
  },
  {
    nombre: 'W-TRF-03 filtrar por tipo (y por los dos) deja los items esperados, y los contadores lo dicen',
    categoria: 'what',
    async correr({ expect }) {
      const { el, visibles, sombra } = await montar({ 'filter-attributes': 'turno,tipo' });
      const filtrar = (el as unknown as { filterBy: (a: string, v: string) => void }).filterBy.bind(el);
      filtrar('tipo', 'egreso');
      expect('solo los egresos', JSON.stringify(visibles('source')) === JSON.stringify(['m1', 'm3']), JSON.stringify(visibles('source')));
      filtrar('turno', 't2');
      expect('turno y tipo a la vez', JSON.stringify(visibles('source')) === JSON.stringify(['m3']), JSON.stringify(visibles('source')));
      const contador = sombra.querySelector('.pane.source .count')?.textContent ?? '';
      expect('el contador dice los visibles', contador === '1', contador);
    },
  },
  {
    nombre: 'W-TRF-04 el filtro avisa: el evento lleva los filtros y los items visibles',
    categoria: 'what',
    async correr({ expect }) {
      const { el } = await montar({ 'filter-attributes': 'turno,tipo' });
      const detalles: unknown[] = [];
      el.addEventListener('iswc-transfer-filter', (ev) => detalles.push((ev as CustomEvent<{ filters: Record<string, string>; visible: number }>).detail));
      (el as unknown as { filterBy: (a: string, v: string) => void }).filterBy('turno', 't1');
      const detalle = detalles[0] as { filters: Record<string, string>; visible: number } | undefined;
      expect('el evento se emite', detalles.length === 1, String(detalles.length));
      expect('lleva el filtro aplicado', detalle?.filters.turno === 't1', JSON.stringify(detalle?.filters));
      expect('lleva los items visibles', detalle?.visible === 2, String(detalle?.visible));
    },
  },
  {
    nombre: 'W-TRF-05 los botones centrales mueven SOLO los items que pasan los filtros',
    categoria: 'what',
    async correr({ expect }) {
      const { el, mover, visibles } = await montar({ 'filter-attributes': 'turno,tipo' });
      (el as unknown as { filterBy: (a: string, v: string) => void }).filterBy('turno', 't2');
      mover(true);
      expect('solo se movieron los del turno t2', JSON.stringify(visibles('target')) === JSON.stringify(['m3', 'm4']), JSON.stringify(visibles('target')));
      const selected = (valor: string): boolean => el.querySelector(`iswc-transfer-item[value="${valor}"]`)?.hasAttribute('selected') ?? false;
      expect('los de otros turnos no se movieron', !selected('m1') && !selected('m2'), `m1=${selected('m1')} m2=${selected('m2')}`);
    },
  },
]);
