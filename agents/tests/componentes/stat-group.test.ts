// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
/**
 * stat-group.test.ts — el QUÉ de `iswc-stat-group` (la variante de dashboard): el periodo anterior y el filtro
 * activo. El componente se monta en jsdom (el DOM mínimo): no hace falta red (el kit lo resuelve el import map).
 *
 *   W-STAT-01  cada indicador se compara contra el periodo anterior (variación, dirección y cifra previa).
 *   W-STAT-02  el grupo respeta el filtro activo: solo se pintan los indicadores de ese filtro.
 *   W-STAT-03  el filtro activo también puede llegar por el evento `iswc-filtro-cambio` del documento.
 *   W-STAT-04  sin items el grupo pinta esqueletos (los datos aún no llegan).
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

// El módulo del componente (con el DOM ya en su sitio).
await import('../../../src/js/components/iswdt/data/stat-group.ts');

type Grupo = HTMLElement & { props: unknown };

/** Monta un grupo con los props indicados y devuelve su sombra. */
const montar = (props: unknown): ShadowRoot => {
  const grupo = document.createElement('iswc-stat-group') as Grupo;
  document.body.appendChild(grupo);
  grupo.props = props;
  return grupo.shadowRoot!;
};

const ITEMS = [
  { id: 'a', label: 'Ventas brutas', value: '100', actual: 100, previous: 80, previousValue: '80', filtroId: 'centro' },
  { id: 'b', label: 'Descuentos', value: '50', actual: 50, previous: 100, previousValue: '100', filtroId: 'centro' },
  { id: 'c', label: 'Otra local', value: '70', actual: 70, previous: 70, previousValue: '70', filtroId: 'norte' },
];

const CONTEXTO = {
  titulo: 'Ventas del mes',
  periodo: { actual: 'diciembre 2026', anterior: 'noviembre 2026' },
  filtro: { id: 'centro', etiqueta: 'Local', valor: 'Centro' },
  items: ITEMS,
};

export default definirPruebas([
  {
    nombre: 'W-STAT-01 cada indicador se compara contra el periodo anterior',
    categoria: 'what',
    async correr({ expect }) {
      const sombra = montar(CONTEXTO);
      const kpis = [...sombra.querySelectorAll<HTMLElement>('.kpi')];
      expect('los indicadores del filtro', kpis.length === 2, `${kpis.length} indicadores`);
      const primero = kpis[0]!;
      expect('la variación contra el periodo anterior', primero.getAttribute('trend') === '25%', primero.getAttribute('trend') ?? '');
      expect('la dirección de la variación', primero.getAttribute('trend-direction') === 'up', primero.getAttribute('trend-direction') ?? '');
      expect('la cifra del periodo anterior', primero.getAttribute('previous-value') === '80', primero.getAttribute('previous-value') ?? '');
      expect('la etiqueta del periodo anterior', primero.getAttribute('previous-label') === 'noviembre 2026', primero.getAttribute('previous-label') ?? '');
      const segundo = kpis[1]!;
      expect('una bajada también se ve', segundo.getAttribute('trend-direction') === 'down', segundo.getAttribute('trend-direction') ?? '');
      const texto = (segundo.shadowRoot?.textContent ?? '').replace(/\s+/g, ' ');
      expect('el indicador dice su periodo anterior', texto.includes('Anterior'), texto);
    },
  },
  {
    nombre: 'W-STAT-02 el grupo respeta el filtro activo',
    categoria: 'what',
    async correr({ expect }) {
      const sombra = montar(CONTEXTO);
      const ids = [...sombra.querySelectorAll<HTMLElement>('.kpi')].map((k) => k.dataset.id ?? '');
      expect('solo los indicadores del filtro', ids.join(',') === 'a,b', ids.join(','));
      expect('el filtro en el encabezado', (sombra.querySelector('.filtro')?.textContent ?? '').includes('Local: Centro'), sombra.querySelector('.filtro')?.textContent ?? '');
      expect('el periodo en el encabezado', (sombra.querySelector('.periodo')?.textContent ?? '').includes('diciembre 2026'), sombra.querySelector('.periodo')?.textContent ?? '');
    },
  },
  {
    nombre: 'W-STAT-03 el filtro activo puede llegar por el evento del documento',
    categoria: 'what',
    async correr({ expect }) {
      const sombra = montar(CONTEXTO);
      document.dispatchEvent(new CustomEvent('iswc-filtro-cambio', { detail: { id: 'norte', etiqueta: 'Local', valor: 'Norte' } }));
      await new Promise((r) => setTimeout(r, 50));
      const ids = [...sombra.querySelectorAll<HTMLElement>('.kpi')].map((k) => k.dataset.id ?? '');
      expect('los indicadores del filtro nuevo', ids.join(',') === 'c', ids.join(','));
      expect('el filtro nuevo en el encabezado', (sombra.querySelector('.filtro')?.textContent ?? '').includes('Norte'), sombra.querySelector('.filtro')?.textContent ?? '');
    },
  },
  {
    nombre: 'W-STAT-04 sin items el grupo pinta esqueletos',
    categoria: 'what',
    async correr({ expect }) {
      const sombra = montar({ items: null, esqueletos: 3 });
      expect('los esqueletos', sombra.querySelectorAll('.esqueleto').length === 3, `${sombra.querySelectorAll('.esqueleto').length} esqueletos`);
      expect('la rejilla avisa de que carga', sombra.querySelector('.rejilla')?.getAttribute('aria-busy') === 'true', sombra.querySelector('.rejilla')?.getAttribute('aria-busy') ?? '');
    },
  },
]);
