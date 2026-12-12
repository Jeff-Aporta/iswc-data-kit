// @contexto INDICE.md · src/components/data/README.md
/**
 * datagrid-core/pivot-table.ts — el calculo de la tabla dinamica (el modo `pivot` de `<iswc-data-grid>`).
 *
 * Logica pura: recibe las filas y devuelve la matriz con sus totales. El DOM lo pone el componente.
 * Los totales agregan los VALORES DE ORIGEN de cada fila, de cada columna y de toda la tabla (no los
 * valores ya agregados): asi el total de un `avg` es la media de lo que hay debajo, no la media de medias.
 */
import type { PivotAgg, PivotTable, PivotTableOptions } from '../../schemas/pivot-tabla.schemas.js';

type Row = Record<string, unknown>;

/** Separador de las claves de celda: no puede aparecer en una etiqueta de dimension. */
const SEP = '\u0002';

/** La etiqueta de una dimension: `null` y `''` son el mismo grupo (sin grupo). */
export function pivotLabel(value: unknown): string {
  return value == null ? '' : String(value);
}

/** La clave de una celda (fila + columna). */
export function pivotCellKey(row: string, col: string): string {
  return `${row}${SEP}${col}`;
}

/** Las agregaciones: la medida se lleva a numero y `count` cuenta filas. */
const AGGS: Record<PivotAgg, (values: readonly number[]) => number> = {
  sum: (values) => values.reduce((a, b) => a + b, 0),
  avg: (values) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0),
  count: (values) => values.length,
  min: (values) => (values.length ? Math.min(...values) : 0),
  max: (values) => (values.length ? Math.max(...values) : 0),
};

/** Agregar con la funcion pedida; si el nombre no existe, se suma. */
export function pivotAggregate(agg: PivotAgg, values: readonly number[]): number {
  const fn = AGGS[agg] || AGGS.sum;
  return fn(values);
}

/**
 * Calcula la tabla dinamica: agrupa las filas por `rowsField` y `colsField` y agrega la medida.
 * Sin medida (`measure` vacio) cuenta filas.
 */
export function computePivotTable(rows: readonly Row[], options: PivotTableOptions): PivotTable {
  const { rowsField, colsField, measure, agg } = options;
  const rowLabels: string[] = [];
  const colLabels: string[] = [];
  const seenRows = new Set<string>();
  const seenCols = new Set<string>();
  const buckets = new Map<string, number[]>();
  const valuesByRow = new Map<string, number[]>();
  const valuesByCol = new Map<string, number[]>();
  const all: number[] = [];

  for (const row of rows) {
    const rowLabel = pivotLabel(row[rowsField]);
    const colLabel = pivotLabel(row[colsField]);
    if (!seenRows.has(rowLabel)) {
      seenRows.add(rowLabel);
      rowLabels.push(rowLabel);
    }
    if (!seenCols.has(colLabel)) {
      seenCols.add(colLabel);
      colLabels.push(colLabel);
    }
    const value = measure == null ? 1 : (Number(row[measure]) || 0);
    const key = pivotCellKey(rowLabel, colLabel);
    const bucket = buckets.get(key);
    if (bucket) bucket.push(value);
    else buckets.set(key, [value]);
    const rowValues = valuesByRow.get(rowLabel);
    if (rowValues) rowValues.push(value);
    else valuesByRow.set(rowLabel, [value]);
    const colValues = valuesByCol.get(colLabel);
    if (colValues) colValues.push(value);
    else valuesByCol.set(colLabel, [value]);
    all.push(value);
  }

  const cells = new Map<string, number | null>();
  for (const rowLabel of rowLabels) {
    for (const colLabel of colLabels) {
      const bucket = buckets.get(pivotCellKey(rowLabel, colLabel));
      cells.set(pivotCellKey(rowLabel, colLabel), bucket ? pivotAggregate(agg, bucket) : null);
    }
  }

  const rowTotals: Record<string, number | null> = {};
  for (const rowLabel of rowLabels) rowTotals[rowLabel] = pivotAggregate(agg, valuesByRow.get(rowLabel) ?? []);
  const colTotals: Record<string, number | null> = {};
  for (const colLabel of colLabels) colTotals[colLabel] = pivotAggregate(agg, valuesByCol.get(colLabel) ?? []);

  return {
    rows: rowLabels,
    cols: colLabels,
    cells,
    rowTotals,
    colTotals,
    grandTotal: pivotAggregate(agg, all),
  };
}
