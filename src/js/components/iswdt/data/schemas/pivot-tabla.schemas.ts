// @contexto INDICE.md · src/components/data/README.md
/**
 * pivot-tabla.schemas.ts — tipos de la tabla dinamica (el modo `pivot` de `<iswc-data-grid>`).
 */

/** Agregaciones de la tabla dinamica. */
export type PivotAgg = 'sum' | 'avg' | 'count' | 'min' | 'max';

/** Opciones del calculo: que campo es la fila, que campo es la columna y que medida se agrega. */
export type PivotTableOptions = {
  rowsField: string;
  colsField: string;
  measure: string | null;
  agg: PivotAgg;
};

/** Una celda de la tabla dinamica (el valor agregado del cruce, o `null` si ese cruce no tiene filas). */
export type PivotCell = { row: string; col: string; value: number | null };

/** El resultado del calculo: las dimensiones, las celdas y los totales. */
export type PivotTable = {
  rows: string[];
  cols: string[];
  cells: Map<string, number | null>;
  rowTotals: Record<string, number | null>;
  colTotals: Record<string, number | null>;
  grandTotal: number | null;
};
