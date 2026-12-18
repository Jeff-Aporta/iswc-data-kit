// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// pivot.test.ts — la tabla dinamica: el modo `pivot` de `<iswc-data-grid>`.
//
// Grupo 12 del plan del ecosistema (11-dic-2026): las tablas son UNA. `iswc-pivot-table` queda como
// puente y la tabla dinamica la calcula el data-grid. Aqui se mira lo QUE:
//
//   W-PIVOT-01  el cruce de filas x columnas agrega la medida y deja vacio el cruce sin datos;
//   W-PIVOT-02  sin medida, la tabla cuenta filas;
//   W-PIVOT-03  los totales se calculan sobre los valores de origen (no sobre los ya agregados);
//   W-PIVOT-04  el puente `iswc-pivot-table` no trae su propia tabla (una sola implementacion).
import { definirPruebas } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';
import { computePivotTable, pivotCellKey } from '../../../src/js/components/iswdt/data/utils/datagrid-core/pivot-table.ts';

type Fila = Record<string, unknown>;

const VENTAS: Fila[] = [
  { region: 'Norte', trimestre: 'Q1', ventas: 320 },
  { region: 'Norte', trimestre: 'Q2', ventas: 410 },
  { region: 'Sur', trimestre: 'Q1', ventas: 220 },
  { region: 'Sur', trimestre: 'Q2', ventas: 280 },
];

export default definirPruebas([
  {
    nombre: 'W-PIVOT-01 el cruce de filas x columnas agrega la medida',
    categoria: 'what',
    async correr({ expect }) {
      const tabla = computePivotTable(VENTAS, { rowsField: 'region', colsField: 'trimestre', measure: 'ventas', agg: 'sum' });
      expect('filas', tabla.rows.join(',') === 'Norte,Sur', tabla.rows.join(','));
      expect('columnas', tabla.cols.join(',') === 'Q1,Q2', tabla.cols.join(','));
      expect('celda Norte/Q1', tabla.cells.get(pivotCellKey('Norte', 'Q1')) === 320);
      expect('celda Sur/Q2', tabla.cells.get(pivotCellKey('Sur', 'Q2')) === 280);
      expect('total por fila', tabla.rowTotals['Norte'] === 730, String(tabla.rowTotals['Norte']));
      expect('total por columna', tabla.colTotals['Q1'] === 540, String(tabla.colTotals['Q1']));
      expect('gran total', tabla.grandTotal === 1230, String(tabla.grandTotal));
      const conHueco = computePivotTable(
        [...VENTAS, { region: 'Este', trimestre: 'Q1', ventas: 100 }],
        { rowsField: 'region', colsField: 'trimestre', measure: 'ventas', agg: 'sum' },
      );
      expect('cruce sin datos', conHueco.cells.get(pivotCellKey('Este', 'Q2')) === null);
    },
  },
  {
    nombre: 'W-PIVOT-02 sin medida la tabla cuenta filas',
    categoria: 'what',
    async correr({ expect }) {
      const tabla = computePivotTable(VENTAS, { rowsField: 'region', colsField: 'trimestre', measure: null, agg: 'sum' });
      expect('celda Norte/Q1', tabla.cells.get(pivotCellKey('Norte', 'Q1')) === 1);
      expect('total por fila', tabla.rowTotals['Norte'] === 2, String(tabla.rowTotals['Norte']));
      expect('gran total', tabla.grandTotal === 4, String(tabla.grandTotal));
    },
  },
  {
    nombre: 'W-PIVOT-03 los totales se calculan sobre los valores de origen',
    categoria: 'what',
    async correr({ expect }) {
      // Norte/Q1 tiene dos filas (100 y 100) y Norte/Q2 una (300): el total de Norte con `avg`
      // es la media de los tres valores (166.67), no la media de las celdas (200).
      const datos: Fila[] = [
        { region: 'Norte', trimestre: 'Q1', ventas: 100 },
        { region: 'Norte', trimestre: 'Q1', ventas: 100 },
        { region: 'Norte', trimestre: 'Q2', ventas: 300 },
      ];
      const tabla = computePivotTable(datos, { rowsField: 'region', colsField: 'trimestre', measure: 'ventas', agg: 'avg' });
      const total = tabla.rowTotals['Norte'] ?? 0;
      expect('total de la fila', Math.abs(total - 500 / 3) < 1e-9, String(total));
      expect('celda Q1', tabla.cells.get(pivotCellKey('Norte', 'Q1')) === 100);
    },
  },
  {
    nombre: 'W-PIVOT-04 el puente iswc-pivot-table no trae su propia tabla',
    categoria: 'what',
    async correr({ expect }) {
      const modulo = await Deno.readTextFile(
        new URL('../../../src/js/components/iswdt/data/pivot-table.ts', import.meta.url),
      );
      const codigo = modulo.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
      expect('sin tabla propia', !/Intl\.NumberFormat|createElement\('table'\)|<table/.test(codigo));
      expect('usa el data-grid', /iswc-data-grid/.test(codigo) && /mode/.test(codigo));
    },
  },
]);
