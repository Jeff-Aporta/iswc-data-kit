// @contexto INDICE.md · src/components/data/README.md
// conditional.schemas.ts: contratos de tipos de conditional.ts.
import type { CfStyle } from '../../../schemas/spreadsheet.schemas.ts';

/** Efecto visual de las reglas sobre una celda. */
export type CfEffect = CfStyle & { bar?: { pct: number; color: string }; icon?: string; iconColor?: string }

/** Estadísticas de un rango. */
export type RangeStats = { nums: number[]; min: number; max: number; avg: number; counts: Map<string, number> }
