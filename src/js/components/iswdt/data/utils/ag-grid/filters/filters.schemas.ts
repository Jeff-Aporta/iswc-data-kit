// @contexto INDICE.md · src/components/data/README.md
/**
 * filtros.schemas — Modelos de filtro de <iswc-ag-grid> con los nombres de AG Grid.
 *
 * Los modelos que entran por api (setFilterModel, setAdvancedFilterModel) se validan
 * aqui; son `looseObject` porque el consumidor puede traer campos extra y porque las
 * opciones propias de filterOptions no son una lista cerrada.
 */
import { z } from 'zod';
import type { ColumnState, RowNode } from '../../../schemas/datagrid-types.schemas.ts';
import type { FilterPanel } from './filters-ui-filter-panel.js';

const OperadorUnionSchema = z.enum(['AND', 'OR']);
export type OperadorUnion = z.infer<typeof OperadorUnionSchema>;

const TipoFiltroSchema = z.enum(['text', 'number', 'date', 'set', 'multi', 'boolean']);
export type FilterType = z.infer<typeof TipoFiltroSchema>;

const TipoCondicionSchema = z.enum(['text', 'number', 'date']);
export type ConditionType = z.infer<typeof TipoCondicionSchema>;

const CondicionSchema = z.looseObject({ filterType: z.string().optional(), type: z.string().nullish(), filter: z.union([z.string(), z.number(), z.null()]).optional(), filterTo: z.union([z.string(), z.number(), z.null()]).optional(), dateFrom: z.string().nullish(), dateTo: z.string().nullish() });
export type Condicion = z.infer<typeof CondicionSchema>;

const ModeloCombinadoSchema = z.looseObject({ filterType: z.string().optional(), operator: OperadorUnionSchema, conditions: z.array(CondicionSchema) });

const ModeloSetSchema = z.looseObject({ filterType: z.literal('set'), values: z.array(z.union([z.string(), z.null()])) });
export type ModeloSet = z.infer<typeof ModeloSetSchema>;

const ModeloMultiSchema = z.looseObject({ filterType: z.literal('multi'), filterModels: z.array(z.unknown()) });
export type ModeloMulti = z.infer<typeof ModeloMultiSchema>;

const ModeloColumnaSchema = z.union([ModeloSetSchema, ModeloMultiSchema, ModeloCombinadoSchema, CondicionSchema]);
export type ColumnModel = z.infer<typeof ModeloColumnaSchema>;

export const FiltersModelSchema = z.record(z.string(), ModeloColumnaSchema);
export type FiltersModel = z.infer<typeof FiltersModelSchema>;

const CondicionAvanzadaSchema = z.looseObject({ filterType: z.string(), colId: z.string(), type: z.string(), filter: z.union([z.string(), z.number(), z.null()]).optional(), filterTo: z.union([z.string(), z.number(), z.null()]).optional() });
export type AdvancedCondition = z.infer<typeof CondicionAvanzadaSchema>;

export type AdvancedGroup = { filterType: 'join'; type: OperadorUnion; conditions: ModeloAvanzado[]; [extra: string]: unknown };
export type ModeloAvanzado = AdvancedCondition | AdvancedGroup;

const OpcionFiltroSchema = z.looseObject({ displayKey: z.string(), displayName: z.string().optional(), numberOfInputs: z.number().optional() });
export type FilterOptionDef = z.infer<typeof OpcionFiltroSchema> & { predicate?: (valores: unknown[], valorCelda: unknown) => boolean };
export type FilterOption = { clave: string; etiqueta: string; entradas: number; predicado?: (valores: unknown[], valorCelda: unknown) => boolean };

export type FilterParams = Record<string, unknown>;
export type ValueContext = { valor: unknown; texto: string; data: unknown; node: unknown; col: unknown; def: Record<string, unknown>; ahora: () => Date };

export type ItemSet = { clave: string | null; etiqueta: string; valor: unknown; ruta?: string[] };
export type SetTreeNode = { id: string; etiqueta: string; nivel: number; hijos: SetTreeNode[]; item: ItemSet | null };
export type CheckAll = 'all' | 'some' | 'none';

type ErrorAvanzado = { mensaje: string; posicion: number };
export type AdvancedResult = { modelo: ModeloAvanzado | null; error: ErrorAvanzado | null };
export type AdvancedColumn = { colId: string; nombre: string; tipo: string };
export type TokenAvanzado = { t: 'col' | 'texto' | 'pal' | 'op' | 'par'; v: string; pos: number };

export type SortDirection = 'asc' | 'desc' | null;
export type SortItem = { colId: string; dir: 'asc' | 'desc'; type?: 'default' | 'absolute' };
export type SortClickOptions = { multi: boolean; orden?: Array<string | null>; absoluto?: boolean };
export type SortColumn = { colId: string; tipo: string; comparador?: (a: unknown, b: unknown, nodoA: unknown, nodoB: unknown, desc: boolean) => number; valor: (node: unknown) => unknown };

export type PageSummary = { pagina: number; paginas: number; desde: number; hasta: number; total: number; tam: number };

export type AggregateFunction = 'count' | 'sum' | 'min' | 'max' | 'avg';
export type AggregatedResult = { count: number; sum: number | null; min: number | null; max: number | null; avg: number | null };

export type SidePanelDef = { id: string; labelDefault?: string; labelKey?: string; iconKey?: string; toolPanel?: unknown; toolPanelParams?: Record<string, unknown>; minWidth?: number; maxWidth?: number; width?: number };
export type SideBarDef = { toolPanels: SidePanelDef[]; defaultToolPanel: string | null; hiddenByDefault: boolean; position: 'left' | 'right'; hideButtons: boolean };

export type ColumnNode = { id: string; etiqueta: string; colId: string | null; hijos: ColumnNode[] };
export type MenuItemDef = Record<string, unknown>;

/* Tipos internos de los paneles */
export type WithValue = HTMLElement & { value: string };
export type ActiveFilter = { col: ColumnState; prueba: (node: RowNode) => boolean };
export type FilterPanelOptions = { tipo?: FilterType; params?: FilterParams; modelo?: ColumnModel | null; alCambiar?: (m: ColumnModel | null) => void; alCerrar?: () => void; sinBotones?: boolean };
export type SetRow = { nodo: SetTreeNode | null; item: ItemSet; nivel: number };
export type FloatingCell = { col: ColumnState; el: HTMLElement; entrada: WithValue | null };
export type ColumnsSection = 'grupos' | 'valores' | 'pivotes';
export type PanelInstance = { el: HTMLElement; refrescar?: (colIds?: string[]) => void };
export type MountedPanel = { def: SidePanelDef; instancia: PanelInstance; pestana: HTMLElement | null };
export type PanelStateDef = { statusPanel?: unknown; align?: string; key?: string; statusPanelParams?: Record<string, unknown> };
export type LiveStatePanel = { def: PanelStateDef; el: HTMLElement; pintar: () => void; instancia: unknown };
export type CellRange = { startRow?: { rowIndex: number }; endRow?: { rowIndex: number }; columns?: Array<{ colId?: string; getColId?: () => string }> };
export type OverlayState = 'loading' | 'noRows' | 'noMatchingRows' | null;
export type FilterPanelInput = { col: ColumnState; caja: HTMLElement; panel: FilterPanel | null; cuerpo: HTMLElement; flecha: HTMLElement; buttonControl: HTMLElement; punto: HTMLElement };
