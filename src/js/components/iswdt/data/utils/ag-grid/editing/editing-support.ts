// @contexto INDICE.md · src/components/data/README.md
/**
 * ag-grid/edicion-apoyo — Lecturas comunes de los controladores sobre el host.
 */
import type { Parameters } from './editing-support.schemas.js';
import type { ColDefAg, RowDisplay, GridHost, CellRef } from '../core/contract.schemas.js';
import type { ColumnState, RowNode } from '../../../schemas/datagrid-types.schemas.ts';
import type { NavigationMap, Position, ValidationTexts } from './editing.schemas.js';

export function rowNode(fila: RowDisplay | null): RowNode | null {
  if (!fila || fila.kind === 'group') return null;
  if (!('node' in fila)) return null;
  return fila.node ?? null;
}

export function colsVisibles(grid: GridHost): ColumnState[] {
  return grid.columnas().filter((c) => !c.hide);
}

export function publicApi(grid: GridHost): unknown {
  return (grid.el as HTMLElement & { api?: unknown }).api;
}

export function cellParams(grid: GridHost, col: ColumnState, node: RowNode | null, indice: number): Parameters {
  const value = node ? grid.valor(col, node) : undefined;
  const colDef = grid.defDe(col);
  return { api: publicApi(grid), context: grid.opcion('context'), node, data: node?.data ?? null, column: col, colDef, value, rowIndex: indice };
}

/** Opcion que AG Grid acepta como valor fijo o como callback con params. */
export function resolve<T>(valor: unknown, params: Parameters): T {
  return (typeof valor === 'function' ? valor(params) : valor) as T;
}

export function esEditable(grid: GridHost, col: ColumnState, node: RowNode | null, indice: number): boolean {
  if (!node) return false;
  const def = grid.defDe(col);
  return resolve<boolean>(def['editable'], cellParams(grid, col, node, indice)) === true;
}

export function posDeRef(grid: GridHost, ref: CellRef): Position | null {
  const col = colsVisibles(grid).findIndex((c) => c.colId === ref.colId);
  if (col < 0) return null;
  return { fila: ref.indice, col };
}

export function refDePos(grid: GridHost, pos: Position): CellRef | null {
  const col = colsVisibles(grid)[pos.col];
  return col ? { indice: pos.fila, colId: col.colId } : null;
}

export function navigationMap(grid: GridHost): NavigationMap {
  const cols = colsVisibles(grid);
  const navegable = (fila: number, c: number): boolean => {
    const col = cols[c];
    if (!col) return false;
    const def = grid.defDe(col);
    const valor = def['suppressNavigable'];
    if (valor == null) return true;
    const node = rowNode(grid.filaEn(fila));
    return resolve<boolean>(valor, cellParams(grid, col, node, fila)) !== true;
  };
  return { totalFilas: grid.totalFilas(), totalCols: cols.length, navegable };
}

export function validationTexts(grid: GridHost): ValidationTexts {
  return {
    muyLargo: grid.texto('editorMuyLargo', 'Maximo {n} caracteres'),
    menorQue: grid.texto('editorMenorQue', 'Debe ser como maximo {n}'),
    mayorQue: grid.texto('editorMayorQue', 'Debe ser como minimo {n}'),
    noNumero: grid.texto('editorNoNumero', 'No es un numero'),
    noFecha: grid.texto('editorNoFecha', 'No es una fecha'),
  };
}

/** Valor nulo de una celda borrada: con valueParser, el parser recibe cadena vacia. */
export function clearedValue(def: ColDefAg, params: Parameters): unknown {
  const parser = def['valueParser'];
  if (typeof parser !== 'function') return null;
  return parser({ ...params, oldValue: params['value'], newValue: '' });
}

/** Devuelve el foco real al viewport: el teclado de la grilla escucha ahi. */
export function enfocarGrilla(grid: GridHost): void {
  grid.shadow.querySelector<HTMLElement>('[role="grid"], [role="treegrid"]')?.focus({ preventScroll: true });
}

/** Lleva px medidos a em del elemento: los estilos nunca salen en px. */
export function pxAEm(px: number, el: Element): string {
  const base = parseFloat(getComputedStyle(el).fontSize) || 16;
  return `${px / base}em`;
}
