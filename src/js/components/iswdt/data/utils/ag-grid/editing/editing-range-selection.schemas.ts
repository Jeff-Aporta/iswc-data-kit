// @contexto INDICE.md · src/components/data/README.md
/** Tipos de seleccion-rangos.ts. */
import type { EjeRelleno, Position, Range } from './editing.schemas.js';

export type HandleOptions = { mode?: string; direction?: EjeRelleno; suppressClearOnFillReduction?: boolean; setFillValue?: (p: Record<string, unknown>) => unknown; };

export type CellOptions = { suppressMultiRanges?: boolean; enableHeaderHighlight?: boolean; enableColumnSelection?: boolean; handle?: HandleOptions; };

export type Gesto = { ancla: Position; modo: 'nuevo' | 'quitar' | 'asa'; ultimo: Position; base: Range | null; };
