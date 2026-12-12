// @contexto INDICE.md · src/components/data/README.md
/**
 * datagrid-core/pivot-view.ts — el DOM de la tabla dinamica (el modo `pivot` de `<iswc-data-grid>`).
 *
 * Monta la tabla (cabecera, cuerpo con los cruces y pie con los totales) dentro del contenedor que le
 * dan. El calculo vive en `pivot-table.ts`; aqui solo se pinta y se avisa del clic en una celda.
 */
import { computePivotTable, pivotCellKey } from './pivot-table.js';
import type { PivotAgg } from '../../schemas/pivot-tabla.schemas.js';

type Row = Record<string, unknown>;

/** Una celda de datos: la fila, la columna, el valor y el indice de la fila. */
export type PivotCellClick = { row: string; col: string; value: number | null; index: number };

/** Lo que hace falta para pintar la tabla dinamica. */
export type PivotViewOptions = {
  data: readonly Row[];
  rowsField: string;
  colsField: string;
  measure: string | null;
  agg: PivotAgg;
  locale: string;
  decimals: number;
  onCellClick?: (cell: PivotCellClick) => void;
};

/** Pinta la tabla dinamica dentro del contenedor (lo vacia antes). */
export function renderPivotView(container: HTMLElement, options: PivotViewOptions): void {
  container.innerHTML = '';
  const { rowsField, colsField, measure, agg, locale, decimals } = options;
  const table = document.createElement('table');
  table.className = 'pivot-table';
  table.setAttribute('role', 'table');
  if (!rowsField || !colsField) {
    table.appendChild(emptyRow('Faltan `rows` o `cols`'));
    container.appendChild(table);
    return;
  }
  if (!options.data.length) {
    table.appendChild(emptyRow('Sin datos'));
    container.appendChild(table);
    return;
  }
  const fmt = new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals || 2,
  });
  const pivot = computePivotTable(options.data, { rowsField, colsField, measure, agg });

  const head = document.createElement('thead');
  head.setAttribute('role', 'rowgroup');
  const headRow = document.createElement('tr');
  headRow.setAttribute('role', 'row');
  headRow.appendChild(headCell(rowsField, 'corner'));
  for (const col of pivot.cols) headRow.appendChild(headCell(col));
  headRow.appendChild(headCell('Total', 'total'));
  head.appendChild(headRow);
  table.appendChild(head);

  const body = document.createElement('tbody');
  body.setAttribute('role', 'rowgroup');
  pivot.rows.forEach((rowLabel, index) => {
    const tr = document.createElement('tr');
    tr.setAttribute('role', 'row');
    tr.appendChild(cell(rowLabel, '', rowLabel, null, 'row-head', index, fmt, options.onCellClick));
    for (const colLabel of pivot.cols) {
      const value = pivot.cells.get(pivotCellKey(rowLabel, colLabel)) ?? null;
      tr.appendChild(cell(rowLabel, colLabel, '', value, 'cell', index, fmt, options.onCellClick));
    }
    tr.appendChild(cell(rowLabel, 'Total', '', pivot.rowTotals[rowLabel] ?? null, 'total', index, fmt, options.onCellClick));
    body.appendChild(tr);
  });
  table.appendChild(body);

  const foot = document.createElement('tfoot');
  foot.setAttribute('role', 'rowgroup');
  const footRow = document.createElement('tr');
  footRow.setAttribute('role', 'row');
  footRow.appendChild(cell('Total', '', 'Total', null, 'row-head', -1, fmt, options.onCellClick));
  for (const colLabel of pivot.cols) {
    footRow.appendChild(cell('Total', colLabel, '', pivot.colTotals[colLabel] ?? null, 'total', -1, fmt, options.onCellClick));
  }
  footRow.appendChild(cell('Total', 'Total', '', pivot.grandTotal, 'total', -1, fmt, options.onCellClick));
  foot.appendChild(footRow);
  table.appendChild(foot);

  table.setAttribute('aria-rowcount', String(pivot.rows.length + 2));
  table.setAttribute('aria-colcount', String(pivot.cols.length + 2));
  table.setAttribute('aria-label', `Tabla pivote de ${pivot.rows.length} filas por ${pivot.cols.length} columnas, agregación ${agg} de ${measure ?? 'filas'}`);
  container.appendChild(table);
}

/** La fila de aviso (sin datos o sin dimensiones). */
function emptyRow(text: string): HTMLElement {
  const foot = document.createElement('tfoot');
  const tr = document.createElement('tr');
  const td = document.createElement('td');
  td.className = 'empty';
  td.textContent = text;
  tr.appendChild(td);
  foot.appendChild(tr);
  return foot;
}

/** Una celda de cabecera. */
function headCell(text: string, cls = ''): HTMLElement {
  const th = document.createElement('th');
  th.setAttribute('role', 'columnheader');
  th.textContent = text;
  if (cls) th.className = cls;
  return th;
}

/** Una celda de la tabla (las de datos avisan del clic). */
function cell(rowLabel: string, colLabel: string, text: string, value: number | null, cls: string, index: number, fmt: Intl.NumberFormat, onCellClick?: (cell: PivotCellClick) => void): HTMLElement {
  const td = document.createElement('td');
  td.className = cls;
  td.dataset.row = rowLabel;
  td.dataset.col = colLabel;
  td.dataset.value = value == null ? '' : String(value);
  const shown = value == null ? '—' : fmt.format(value);
  td.textContent = cls === 'row-head' ? text : shown;
  if (cls === 'cell' && value != null) td.setAttribute('aria-label', `${rowLabel}, ${colLabel}: ${shown}`);
  if (cls === 'cell' && onCellClick) {
    td.addEventListener('click', () => onCellClick({ row: rowLabel, col: colLabel, value, index }));
  }
  return td;
}
