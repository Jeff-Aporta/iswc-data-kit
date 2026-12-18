// @contexto INDICE.md · src/components/data/README.md
/** Tipos de sesion.ts. */
import type { ColumnState, RowNode } from '../../../schemas/datagrid-types.schemas.ts';
import type { Flotante } from '../core/contract.schemas.js';
import type { Editor } from './editing-editors.schemas.js';

export type Montado = { col: ColumnState; editor: Editor; caja: HTMLElement; flotante: Flotante | null; antes: unknown; };

export type Session = { node: RowNode; indice: number; completa: boolean; montados: Map<string, Montado>; activa: string; };

export type Arranque = { tecla?: string | null; caracter?: string | null; };

export type OnClose = { rango: (valor: unknown, node: RowNode, colId: string) => void; anunciar: (texto: string) => void; };
