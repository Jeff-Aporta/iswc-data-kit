// @contexto INDICE.md · src/components/data/README.md
/** Tipos de cabecera.ts. */
import type { ColumnState } from '../../../schemas/datagrid-types.schemas.ts';

export type HeaderActions = { ordenar: (colId: string, ev: MouseEvent) => void; abrirMenu: (col: ColumnState, buttonControl: HTMLElement) => void; abrirFiltro: (col: ColumnState, buttonControl: HTMLElement) => void; alternarTodo: () => void; estadoTodo: () => 'all' | 'some' | 'none'; columnaSeleccion: () => boolean; multiple: () => boolean; };
