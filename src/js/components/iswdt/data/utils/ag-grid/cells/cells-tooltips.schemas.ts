// @contexto INDICE.md · src/components/data/README.md
/** Tipos de tooltips.ts. */
import type { CellParams } from './cells.schemas.js';

export type Fn = (params: CellParams) => unknown;

export type Clock = { programar: (fn: () => void, ms: number) => unknown; cancelar: (id: unknown) => void };

export type Fase = 'oculto' | 'esperando' | 'visible';
