// @contexto INDICE.md · src/components/data/README.md
/** Tipos de valores.ts. */
import type { TypeDefinition, CellParams } from './cells.schemas.js';

export type Fn = (params: CellParams) => unknown;

export type Definitions = Record<string, TypeDefinition>;
