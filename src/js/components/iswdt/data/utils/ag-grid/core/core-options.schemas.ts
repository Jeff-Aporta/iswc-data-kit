// @contexto INDICE.md · src/components/data/README.md
/** Tipos de opciones.ts. */
import type { ColDefAg } from './contract.schemas.js';

export type DefAplanada = ColDefAg & { __grupos?: HeaderGroup[] };

export type HeaderGroup = { id: string; headerName: string; marryChildren?: boolean; headerClass?: string; };
