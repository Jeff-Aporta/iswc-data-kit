// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
/**
 * kpi-dashboard.test.ts — el QUÉ de `iswc-kpi-dashboard`: la fila de indicadores con la variación contra el
 * periodo anterior y el gráfico de cada uno. El componente se monta en jsdom (el DOM mínimo): no hace falta
 * red (el kit lo resuelve el import map).
 *
 *   W-KD-01  cada indicador es una celda con su cifra (iswc-stat) y su gráfico (iswc-sparkline).
 *   W-KD-02  cada indicador se compara contra el periodo anterior (variación, dirección y cifra previa).
 *   W-KD-03  el gráfico lleva la serie del indicador y el color de su variación.
 *   W-KD-04  el tablero respeta el filtro activo: solo se pintan los indicadores de ese filtro.
 *   W-KD-05  el filtro activo puede llegar por el evento `iswc-filtro-cambio` del documento (y el tablero avisa).
 *   W-KD-06  sin items el tablero pinta esqueletos (los datos aún no llegan).
 *   W-KD-07  con `comparacion="ninguna"` los indicadores salen sin variación (pero con su gráfico).
 */
import { JSDOM } from 'jsdom';
import { definirPruebas } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';

// El DOM mínimo: los web components del kit se montan en jsdom.
const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost/' });
const global = globalThis as unknown as Record<string, unknown>;
const CLAVES = [
  'window',
  'document',
  'customElements',
  'HTMLElement',
  'HTMLSlotElement',
  'Element',
  'Node',
  'CustomEvent',
  'Event',
  'ShadowRoot',
  'DocumentFragment',
  'CSSStyleSheet',
  'navigator',
  'getComputedStyle',
  'requestAnimationFrame',
  'cancelAnimationFrame',
];
for (const clave of CLAVES) {
  const valor = (dom.window as unknown as Record<string, unknown>)[clave];
  if (valor !== undefined) global[clave] = valor;
}
global['self'] = dom.window;
// jsdom no trae `ResizeObserver`: el gráfico del kit lo usa al connectedness (un observador que no hace nada).
global['ResizeObserver'] = class {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
};

// El módulo del componente (con el DOM ya en su sitio).
await import('../../../src/js/components/iswdt/data/kpi-dashboard.ts');

type Tablero = HTMLElement & { props: unknown };

/** Monta un tablero con los props indicados y devuelve su sombra. */
const montar = (props: unknown): ShadowRoot => {
  const tablero = document.createElement('iswc-kpi-dashboard') as Tablero;
  document.body.appendChild(tablero);
  tablero.props = props;
  return tablero.shadowRoot!;
};

const ITEMS = [
  { id: 'a', label: 'Ventas brutas', value: '100', actual: 100, previous: 80, previousValue: '80', filtroId: 'centro', serie: [10, 12, 11, 15, 20] },
  { id: 'b', label: 'Descuentos', value: '50', actual: 50, previous: 100, previousValue: '100', filtroId: 'centro', serie: [12, 11, 10, 9, 8] },
  { id: 'c', label: 'Otra local', value: '70', actual: 70, previous: 70, previousValue: '70', filtroId: 'norte', serie: [7, 7, 7, 7, 7] },
];

const CONTEXTO = {
  titulo: 'Ventas del mes',
  periodo: { actual: 'diciembre 2026', anterior: 'noviembre 2026' },
  filtro: { id: 'centro', etiqueta: 'Local', valor: 'Centro' },
  items: ITEMS,
};

export default definirPruebas([
  {
    nombre: 'W-KD-01 cada indicador es una celda con su cifra y su gráfico',
    categoria: 'what',
    async correr({ expect }) {
      const sombra = montar(CONTEXTO);
      const celdas = [...sombra.querySelectorAll<HTMLElement>('.celda')];
      expect('una celda por indicador del filtro', celdas.length === 2, `${celdas.length} celdas`);
      const stat = celdas[0]!.querySelector('iswc-stat');
      expect('la celda lleva la cifra del indicador', !!stat, 'sin iswc-stat');
      expect('la celda lleva el nombre del indicador', stat?.getAttribute('label') === 'Ventas brutas', stat?.getAttribute('label') ?? '');
      expect('la celda lleva el gráfico', !!celdas[0]!.querySelector('iswc-sparkline'), 'sin iswc-sparkline');
    },
  },
  {
    nombre: 'W-KD-02 cada indicador se compara contra el periodo anterior',
    categoria: 'what',
    async correr({ expect }) {
      const sombra = montar(CONTEXTO);
      const celdas = [...sombra.querySelectorAll<HTMLElement>('.celda')];
      const primero = celdas[0]!.querySelector('iswc-stat');
      expect('la variación contra el periodo anterior', primero?.getAttribute('trend') === '25%', primero?.getAttribute('trend') ?? '');
      expect('la dirección de la variación', primero?.getAttribute('trend-direction') === 'up', primero?.getAttribute('trend-direction') ?? '');
      expect('la cifra del periodo anterior', primero?.getAttribute('previous-value') === '80', primero?.getAttribute('previous-value') ?? '');
      expect('la etiqueta del periodo anterior', primero?.getAttribute('previous-label') === 'noviembre 2026', primero?.getAttribute('previous-label') ?? '');
      const segundo = celdas[1]!.querySelector('iswc-stat');
      expect('una bajada también se ve', segundo?.getAttribute('trend-direction') === 'down', segundo?.getAttribute('trend-direction') ?? '');
    },
  },
  {
    nombre: 'W-KD-03 el gráfico lleva la serie del indicador y el color de su variación',
    categoria: 'what',
    async correr({ expect }) {
      const sombra = montar(CONTEXTO);
      const graficos = [...sombra.querySelectorAll<HTMLElement>('iswc-sparkline')];
      expect('un gráfico por indicador', graficos.length === 2, `${graficos.length} gráficos`);
      expect('la serie del gráfico', graficos[0]?.getAttribute('data') === '10 12 11 15 20', graficos[0]?.getAttribute('data') ?? '');
      expect('el nombre accesible de la serie', graficos[0]?.getAttribute('label') === 'Ventas brutas', graficos[0]?.getAttribute('label') ?? '');
      expect('el color sigue a la variación (sube)', graficos[0]?.getAttribute('trend') === 'positive', graficos[0]?.getAttribute('trend') ?? '');
      expect('el color sigue a la variación (baja)', graficos[1]?.getAttribute('trend') === 'negative', graficos[1]?.getAttribute('trend') ?? '');
    },
  },
  {
    nombre: 'W-KD-04 el tablero respeta el filtro activo',
    categoria: 'what',
    async correr({ expect }) {
      const sombra = montar(CONTEXTO);
      const ids = [...sombra.querySelectorAll<HTMLElement>('.celda')].map((c) => c.dataset.id ?? '');
      expect('solo los indicadores del filtro', ids.join(',') === 'a,b', ids.join(','));
      expect('el filtro en el encabezado', (sombra.querySelector('.filtro')?.textContent ?? '').includes('Local: Centro'), sombra.querySelector('.filtro')?.textContent ?? '');
      expect('el periodo en el encabezado', (sombra.querySelector('.periodo')?.textContent ?? '').includes('diciembre 2026'), sombra.querySelector('.periodo')?.textContent ?? '');
    },
  },
  {
    nombre: 'W-KD-05 el filtro activo puede llegar por el evento del documento y el tablero avisa del cambio',
    categoria: 'what',
    async correr({ expect }) {
      const tablero = document.createElement('iswc-kpi-dashboard') as Tablero;
      const cambios: { filtro: { id: string } | null }[] = [];
      tablero.addEventListener('iswc-kpi-dashboard-cambio', (ev) => {
        cambios.push((ev as CustomEvent<{ filtro: { id: string } | null }>).detail);
      });
      document.body.appendChild(tablero);
      tablero.props = CONTEXTO;
      document.dispatchEvent(new CustomEvent('iswc-filtro-cambio', { detail: { id: 'norte', etiqueta: 'Local', valor: 'Norte' } }));
      await new Promise((r) => setTimeout(r, 50));
      const ids = [...tablero.shadowRoot!.querySelectorAll<HTMLElement>('.celda')].map((c) => c.dataset.id ?? '');
      expect('los indicadores del filtro nuevo', ids.join(',') === 'c', ids.join(','));
      expect('el filtro nuevo en el encabezado', (tablero.shadowRoot!.querySelector('.filtro')?.textContent ?? '').includes('Norte'), tablero.shadowRoot!.querySelector('.filtro')?.textContent ?? '');
      expect('el tablero avisa del cambio del filtro', cambios.length >= 1 && cambios[cambios.length - 1]!.filtro?.id === 'norte', JSON.stringify(cambios));
    },
  },
  {
    nombre: 'W-KD-06 sin items el tablero pinta esqueletos',
    categoria: 'what',
    async correr({ expect }) {
      const sombra = montar({ items: null, esqueletos: 3 });
      expect('los esqueletos', sombra.querySelectorAll('.esqueleto').length === 3, `${sombra.querySelectorAll('.esqueleto').length} esqueletos`);
      expect('la rejilla avisa de que carga', sombra.querySelector('.rejilla')?.getAttribute('aria-busy') === 'true', sombra.querySelector('.rejilla')?.getAttribute('aria-busy') ?? '');
    },
  },
  {
    nombre: 'W-KD-07 con comparacion="ninguna" los indicadores salen sin variación (pero con su gráfico)',
    categoria: 'what',
    async correr({ expect }) {
      const sombra = montar({ ...CONTEXTO, comparacion: 'ninguna' });
      const stat = sombra.querySelector('iswc-stat');
      expect('sin variación', !stat?.getAttribute('trend'), stat?.getAttribute('trend') ?? '');
      expect('sin cifra del periodo anterior', !stat?.getAttribute('previous-value'), stat?.getAttribute('previous-value') ?? '');
      expect('el gráfico sigue estando', !!sombra.querySelector('iswc-sparkline'), 'sin iswc-sparkline');
      expect('el gráfico sin color de variación', !sombra.querySelector('iswc-sparkline')?.getAttribute('trend'), sombra.querySelector('iswc-sparkline')?.getAttribute('trend') ?? '');
    },
  },
]);
