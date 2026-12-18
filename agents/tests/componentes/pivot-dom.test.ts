// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// pivot-dom.test.ts — el DOM de la tabla dinamica (el modo `pivot` de `<iswc-data-grid>`).
//
//   W-PIVOT-DOM-01  la tabla se pinta con cabecera, cuerpo y pie de totales;
//   W-PIVOT-DOM-02  sin `rows` o sin `cols` se avisa; sin datos, se avisa;
//   W-PIVOT-DOM-03  al pulsar una celda de datos se avisa del cruce (y solo de las de datos).
//
// El DOM se monta con jsdom (no hace falta navegador ni red): lo que se mira es lo QUE se ve.
import { JSDOM } from 'jsdom';
import { definirPruebas } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';
import type { PivotAgg } from '../../../src/js/components/iswdt/data/schemas/pivot-tabla.schemas.ts';

const raiz = new URL('../../../', import.meta.url);

type Fila = Record<string, unknown>;

type Clic = { row: string; col: string; value: number | null; index: number };

const VENTAS: Fila[] = [
  { region: 'Norte', trimestre: 'Q1', ventas: 320 },
  { region: 'Norte', trimestre: 'Q2', ventas: 410 },
  { region: 'Sur', trimestre: 'Q1', ventas: 220 },
];

/** Monta el DOM (jsdom) y pinta la tabla dinamica. */
async function pintar(options: {
  data: readonly Fila[];
  rowsField?: string;
  colsField?: string;
  measure?: string | null;
  agg?: PivotAgg;
  onCellClick?: (cell: Clic) => void;
}): Promise<{ tabla: Element | null; texto: string; clic: (el: Element) => void }> {
  const dom = new JSDOM('<!doctype html><body><div id="c"></div></body>');
  (globalThis as unknown as { document: Document }).document = dom.window.document;
  const { renderPivotView } = await import(new URL('src/js/components/iswdt/data/utils/datagrid-core/pivot-view.ts', raiz).href);
  const contenedor = dom.window.document.getElementById('c') as HTMLElement;
  renderPivotView(contenedor, {
    data: options.data,
    rowsField: options.rowsField ?? 'region',
    colsField: options.colsField ?? 'trimestre',
    measure: options.measure === undefined ? 'ventas' : options.measure,
    agg: options.agg ?? 'sum',
    locale: 'es-CO',
    decimals: 0,
    onCellClick: options.onCellClick,
  });
  return {
    tabla: contenedor.querySelector('table'),
    texto: contenedor.textContent ?? '',
    clic: (el: Element) => el.dispatchEvent(new dom.window.Event('click')),
  };
}

export default definirPruebas([
  {
    nombre: 'W-PIVOT-DOM-01 la tabla se pinta con cabecera, cuerpo y pie de totales',
    categoria: 'what',
    async correr({ expect }) {
      const { tabla, texto } = await pintar({ data: VENTAS });
      expect('hay tabla', tabla !== null);
      expect('cabecera', tabla?.querySelectorAll('thead th').length === 4, String(tabla?.querySelectorAll('thead th').length));
      expect('cuerpo', tabla?.querySelectorAll('tbody tr').length === 2, String(tabla?.querySelectorAll('tbody tr').length));
      expect('pie', tabla?.querySelectorAll('tfoot tr').length === 1);
      expect('total de Norte', texto.includes('730'), texto.slice(0, 120));
      expect('gran total', texto.includes('950'), texto.slice(0, 120));
    },
  },
  {
    nombre: 'W-PIVOT-DOM-02 sin rows o sin cols se avisa; sin datos, se avisa',
    categoria: 'what',
    async correr({ expect }) {
      const sinCols = await pintar({ data: VENTAS, colsField: '' });
      expect('aviso de dimensiones', sinCols.texto.includes('Faltan'), sinCols.texto.slice(0, 80));
      const sinDatos = await pintar({ data: [] });
      expect('aviso de datos', sinDatos.texto.includes('Sin datos'), sinDatos.texto.slice(0, 80));
    },
  },
  {
    nombre: 'W-PIVOT-DOM-03 al pulsar una celda de datos se avisa del cruce',
    categoria: 'what',
    async correr({ expect }) {
      const clics: Clic[] = [];
      const { tabla, clic } = await pintar({ data: VENTAS, onCellClick: (cell) => clics.push(cell) });
      const celda = tabla?.querySelector('tbody tr td.cell');
      expect('hay celda', celda !== null);
      if (celda) clic(celda);
      expect('un solo aviso', clics.length === 1, String(clics.length));
      expect('el cruce', clics[0]?.row === 'Norte' && clics[0]?.col === 'Q1' && clics[0]?.value === 320, JSON.stringify(clics[0] ?? null));
      expect('el indice de la fila', clics[0]?.index === 0, String(clics[0]?.index));
    },
  },
]);
