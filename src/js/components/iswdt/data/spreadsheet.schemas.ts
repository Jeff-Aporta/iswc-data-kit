// @contexto INDICE.md · src/components/data/README.md
// spreadsheet.schemas.ts: contratos de tipos de spreadsheet.ts.
import type { Rect } from './utils/spreadsheet/core/address.schemas.js';
import type { Sheet } from './utils/spreadsheet/core/engine.js';
import type { ChartDef } from './schemas/spreadsheet.schemas.js';
import type { ClipBlock } from './utils/spreadsheet/core/document.schemas.js';

/** Estado de la selección. */
export type Selection = { r: number; c: number; ranges: Rect[] }

/** Edición en curso. */
export type Edit = { sheet: Sheet; r: number; c: number; input: HTMLInputElement; original: string; quick: boolean; source: 'cell' | 'bar' }

/** Referencia que se está apuntando. */
export type Pointing = { start: number; end: number; anchor: { r: number; c: number } }

/** Arrastre en curso. */
export type Drag = { kind: 'select' | 'fill' | 'point' | 'col' | 'row' | 'resize-col' | 'resize-row' | 'chart-move' | 'chart-size'; index?: number; start?: number; origin?: { x: number; y: number }; chart?: ChartDef; add?: boolean; target?: Rect; alternate?: boolean; pos?: { r: number; c: number } }

/** Contenido del portapapeles propio. */
export type Clip = { block: ClipBlock; cut: boolean; text: string }

/** Elemento con valor (controles del kit). */
export type ValueEl = HTMLElement & { value: string; checked?: boolean; swatches?: string[]; show?: () => void; hide?: () => void; config?: unknown };
