// @contexto INDICE.md · src/components/data/README.md
/** Tipos de editores.ts. */
import type { ColDefAg, GridHost } from '../core/contract.schemas.js';
import type { Parameters } from './editing-support.schemas.js';
import type { ListOption } from './editing.schemas.js';

/** Contrato interno de un editor montado en la capa de edicion. */
export type Editor = { el: HTMLElement; popup: boolean; valor: () => unknown; enfocar: (seleccionar: boolean) => void; errores: () => string[]; destruir?: () => void; cancelarAntes?: () => boolean; cancelarDespues?: () => boolean; alEntrar?: () => void; alSalir?: () => void; retieneEnter?: (e: KeyboardEvent) => boolean; };

export type EntornoEditor = { grid: GridHost; def: ColDefAg; params: Parameters; extra: Parameters; inicial: unknown; caracter: string | null; borrar: boolean; terminar: (cancelar: boolean) => void; };

export type CreateEditor = (entorno: EntornoEditor) => Editor;

export type WithValue = HTMLElement & { value: string; focus: () => void; select?: () => void };

export type WithChecked = HTMLElement & { checked: boolean };

export type RichState = { opciones: ListOption[]; visibles: ListOption[]; activo: number; marcadas: unknown[] };

export type EditorPropio = { init?: (p: Parameters) => void; getGui?: () => HTMLElement; getValue?: () => unknown; afterGuiAttached?: () => void; destroy?: () => void; isPopup?: () => boolean; isCancelBeforeStart?: () => boolean; isCancelAfterEnd?: () => boolean; focusIn?: () => void; focusOut?: () => void; getValidationErrors?: () => string[] | null; };
