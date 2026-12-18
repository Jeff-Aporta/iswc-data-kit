// @contexto INDICE.md · src/components/data/README.md
/** Tipos de tipos.ts. */
import type { GridHost as GridHostPublico, CellRef } from './contract.schemas.js';

export type SelectionModeLocal = 'none' | 'single' | 'multiple';

export type GridHost = GridHostPublico & { enfocarSinScroll?: (ref: CellRef) => void };
