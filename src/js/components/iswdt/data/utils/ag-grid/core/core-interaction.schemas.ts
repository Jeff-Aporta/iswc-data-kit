// @contexto INDICE.md · src/components/data/README.md
/** Tipos de interaccion.ts. */
import type { CellHandler, KeyboardHandler } from './contract.schemas.js';
import type { SelectionModeLocal } from './core-types.schemas.js';

export type InteractionPorts = { modo: () => SelectionModeLocal; seleccionPropia: () => boolean; ordenar: (colId: string, ev: MouseEvent) => void; abrirFiltro: (colId: string, ancla: HTMLElement) => void; };

export type Manejadores = { teclado: KeyboardHandler[]; abajo: CellHandler[]; clic: CellHandler[]; dobleClic: CellHandler[]; };
