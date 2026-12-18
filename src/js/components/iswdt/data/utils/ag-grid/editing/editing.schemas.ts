// @contexto INDICE.md · src/components/data/README.md
/** Tipos de index.ts. */
import type { ColumnState, RowNode } from '../../../schemas/datagrid-types.schemas.ts';
import { z } from 'zod';

export type EditStart = { rowIndex: number; colKey: string | ColumnState; key?: string; };

export type ValueRead = { rowNode: RowNode; colKey: string | ColumnState; from?: string; useFormatter?: boolean; };

// ── edicion.schemas ──
/**
 * ag-grid/edicion — Schemas de la parcela de edicion e interaccion.
 *
 * Los modulos solo importan los tipos (`import type`): el zod no viaja al
 * bundle del componente. Los nombres de opciones son los de AG Grid.
 */
/* ── Posiciones y rangos ──────────────────────────────────────────────── */

const PosicionSchema = z.object({ fila: z.number(), col: z.number() });
export type Position = z.infer<typeof PosicionSchema>;

/** Rango rectangular inclusivo, siempre normalizado (desde <= hasta). */
const RangoSchema = z.object({ filaDesde: z.number(), filaHasta: z.number(), colDesde: z.number(), colHasta: z.number() });
export type Range = z.infer<typeof RangoSchema>;

const DireccionSchema = z.enum(['arriba', 'abajo', 'izquierda', 'derecha']);
export type Direction = z.infer<typeof DireccionSchema>;

/* ── Relleno ──────────────────────────────────────────────────────────── */

const EjeRellenoSchema = z.enum(['x', 'y', 'xy']);
export type EjeRelleno = z.infer<typeof EjeRellenoSchema>;

const PlanRellenoSchema = z.object({ eje: z.enum(['x', 'y']).nullable(), inverso: z.boolean(), final: RangoSchema, nuevas: RangoSchema.nullable(), reducidas: RangoSchema.nullable() });
export type PlanRelleno = z.infer<typeof PlanRellenoSchema>;

/* ── Historial y lote ─────────────────────────────────────────────────── */

const CambioCeldaSchema = z.object({ nodoId: z.string(), colId: z.string(), antes: z.unknown(), despues: z.unknown() });
export type CellChange = z.infer<typeof CambioCeldaSchema>;

const ActionHistorySchema = z.object({ cambios: z.array(CambioCeldaSchema) });
export type ActionHistory = z.infer<typeof ActionHistorySchema>;

const PendienteSchema = z.object({ nodoId: z.string(), colId: z.string(), valor: z.unknown() });
export type PendingEdit = z.infer<typeof PendienteSchema>;

/* ── Validacion ───────────────────────────────────────────────────────── */

const TipoValidacionSchema = z.enum(['texto', 'numero', 'fecha']);
export type ValidationType = z.infer<typeof TipoValidacionSchema>;

const ReglasValidacionSchema = z.object({ maxLength: z.number().optional(), min: z.union([z.number(), z.string(), z.date()]).optional(), max: z.union([z.number(), z.string(), z.date()]).optional() });
export type ValidationRules = z.infer<typeof ReglasValidacionSchema>;

const TextosValidacionSchema = z.object({ muyLargo: z.string(), menorQue: z.string(), mayorQue: z.string(), noNumero: z.string(), noFecha: z.string() });
export type ValidationTexts = z.infer<typeof TextosValidacionSchema>;

/* ── Seleccion de filas ───────────────────────────────────────────────── */

const ModoFilasSchema = z.enum(['singleRow', 'multiRow']);

const ClicSeleccionSchema = z.union([z.boolean(), z.literal('enableSelection'), z.literal('enableDeselection')]);

const AlcanceTodoSchema = z.enum(['all', 'filtered', 'currentPage']);
export type AlcanceTodo = z.infer<typeof AlcanceTodoSchema>;

const OpcionesFilasSchema = z.object({ mode: ModoFilasSchema, checkboxes: z.unknown(), headerCheckbox: z.boolean(), enableClickSelection: ClicSeleccionSchema, enableSelectionWithoutKeys: z.boolean(), hideDisabledCheckboxes: z.boolean(), selectAll: AlcanceTodoSchema, copySelectedRows: z.boolean(), ctrlASelectsRows: z.boolean(), isRowSelectable: z.unknown() });
export type RowsOptions = z.infer<typeof OpcionesFilasSchema>;

const GestoFilaSchema = z.object({ id: z.string(), ctrl: z.boolean(), shift: z.boolean(), ancla: z.string().nullable(), ordenados: z.array(z.string()) });
export type RowGesture = z.infer<typeof GestoFilaSchema>;

/* ── Filas fijadas y arrastre ─────────────────────────────────────────── */

const LadoFijadoSchema = z.enum(['top', 'bottom']);
export type PinnedSide = z.infer<typeof LadoFijadoSchema>;

const PermisoFijadoSchema = z.union([z.boolean(), LadoFijadoSchema]);
export type FixedPermission = z.infer<typeof PermisoFijadoSchema>;

const CondicionArrastreSchema = z.object({ ordenado: z.boolean(), filtrado: z.boolean(), paginado: z.boolean(), modelo: z.string() });
export type DragCondition = z.infer<typeof CondicionArrastreSchema>;

/* ── Navegacion ───────────────────────────────────────────────────────── */

/** Lo que la navegacion necesita saber de la grilla, sin tocar el DOM. */
const MapaNavegacionSchema = z.object({ totalFilas: z.number(), totalCols: z.number(), navegable: z.function({ input: [z.number(), z.number()], output: z.boolean() }) });
export type NavigationMap = z.infer<typeof MapaNavegacionSchema>;

/* ── Editores ─────────────────────────────────────────────────────────── */

const OpcionListaSchema = z.object({ valor: z.unknown(), texto: z.string() });
export type ListOption = z.infer<typeof OpcionListaSchema>;

const BusquedaListaSchema = z.enum(['match', 'matchAny', 'fuzzyMatch']);
export type ListSearch = z.infer<typeof BusquedaListaSchema>;
