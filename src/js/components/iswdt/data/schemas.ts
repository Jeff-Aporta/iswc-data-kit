// @contexto INDICE.md · src/js/components/iswdt/data/README.md
/**
 * schemas.ts — los tipos y los schemas de `src/js/components/iswdt/data`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */

import { z } from '../../../base/zod.js';

/**
 * ag-grid.preview.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const AgGridApiSchema = z.object({
  selectAll: z.function({ input: [], output: z.void() }).optional(),
  exportCSV: z.function({ input: [z.string()], output: z.void() }).optional(),
  goToPage: z.function({ input: [z.number()], output: z.void() }).optional(),
  setDensity: z.function({ input: [z.union([z.literal('compact'), z.literal('normal'), z.literal('comfortable')])], output: z.void() }).optional(),
  resetPersistedState: z.function({ input: [], output: z.void() }).optional(),
});

const IswcAgGridElSchema = z.intersection(z.custom<HTMLElement>(), z.object({
  api: AgGridApiSchema.optional(),
}));
export type IswcAgGridEl = z.infer<typeof IswcAgGridElSchema>;

/**
 * ag-grid.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const PageChangeDetailSchema = z.object({
  page: z.number(),
  pageSize: z.number(),
});
export type PageChangeDetail = z.infer<typeof PageChangeDetailSchema>;

const StateSavedDetailSchema = z.object({
  key: z.string(),
  state: z.unknown(),
});
export type StateSavedDetail = z.infer<typeof StateSavedDetailSchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type AgGridEventos = { 'iswc-quick-filter': { value: string }; 'iswc-state-saved': StateSavedDetail; 'iswc-page-change': PageChangeDetail; 'iswc-state-loaded': unknown; 'iswc-state-reset': { key: string }; 'iswc-row-menu': { row: string; anchor: HTMLElement } };

/**
 * bulk-clone-progress.schemas.ts — los tipos de la clonación masiva (Zod) y el tipo de sus eventos.
 *
 * Una clonación masiva copia datos de un local a otro (productos, proveedores o ingredientes) y
 * se sigue por su progreso: cuanto se ha clonado, cuanto falta y en qué estado está.
 */

/** El tipo de datos que se clona. */
export const TIPOS_CLONACION = ['productos', 'proveedores', 'ingredientes'] as const;
export type TipoClonacion = (typeof TIPOS_CLONACION)[number];

/** El estado de una clonación. */
export const ESTADOS_CLONACION = ['pendiente', 'en-proceso', 'completada', 'error', 'cancelada'] as const;
export type EstadoClonacion = (typeof ESTADOS_CLONACION)[number];

/** Una clonación: de qué local a cuál, qué se clona, cuánto va y en qué estado. */
export const ClonacionSchema = z.object({
  id: z.string().min(1),
  origen: z.string().default(''),
  destino: z.string().default(''),
  tipo: z.enum(TIPOS_CLONACION).default('productos'),
  estado: z.enum(ESTADOS_CLONACION).default('pendiente'),
  total: z.number().default(0),
  completados: z.number().default(0),
  errores: z.number().default(0),
  fecha: z.string().default(''),
  mensaje: z.string().default(''),
});
export type Clonacion = z.infer<typeof ClonacionSchema>;

/** Las clonaciones (la que va en curso y el historial). */
export const ClonacionesSchema = z.array(ClonacionSchema);

/** Los eventos de la clonación masiva. */
export type BulkCloneProgressEventos = {
  /** Se eligió una clonación del historial (quien escucha la abre). */
  'iswc-bulk-clone-progress-select': {
    id: string;
    origen: string;
    destino: string;
    tipo: TipoClonacion;
    estado: EstadoClonacion;
  };
  /** Se pidió cancelar una clonación en curso. */
  'iswc-bulk-clone-progress-cancel': {
    id: string;
    origen: string;
    destino: string;
    completados: number;
    total: number;
  };
  /** Se pidió reintentar una clonación que fallo. */
  'iswc-bulk-clone-progress-retry': {
    id: string;
    origen: string;
    destino: string;
    tipo: TipoClonacion;
  };
};

/**
 * grid-types.schemas.ts — Tipos del data grid (superficie MUI X Data Grid):
 * valor de celda, fila, definición de columna, tipo de columna, operador de
 * filtro y función de agregación.
 *
 * Los esquemas son la fuente de la verdad: los consumidores heredan el tipo de
 * aquí (regla W54). Los callbacks con firma propia (`test`, `valueGetter`,
 * `renderCell`…) no se pueden expresar en zod, así que se declaran con
 * `z.custom` o como miembros de la interfaz — mismo patrón que
 * `datagrid-types.schemas.ts` (`GridApi`) y que `ag-grid/celdas.schemas.ts`.
 */

/** El valor de una celda lo pone el consumidor: aqui no se supone nada de el. */
const CellValueSchema = z.unknown();
export type CellValue = z.infer<typeof CellValueSchema>;

/** Una fila: mapa columna -> valor. */
export const RowSchema = z.record(z.string(), CellValueSchema);
export type Row = z.infer<typeof RowSchema>;

/**
 * El valor tecleado en un filtro, ya preparado por `prepareFilterValue`.
 * Escalar por defecto, lista si el operador declara `multiple`, par si declara
 * `range`.
 */
const FilterValueSchema = z.union([
  z.string(),
  z.number(),
  z.boolean(),
  z.array(z.string()),
  z.array(z.number()),
]);
export type FilterValue = z.infer<typeof FilterValueSchema>;

/** Comparador de ordenacion: mismo contrato que `Array.prototype.sort`. */
const ComparatorSchema = z.custom<(a: CellValue, b: CellValue) => number>();
export type Comparator = z.infer<typeof ComparatorSchema>;

const ColumnTypeNameSchema = z.enum([
  'string',
  'number',
  'date',
  'dateTime',
  'boolean',
  'singleSelect',
  'actions',
]);
export type ColumnTypeName = z.infer<typeof ColumnTypeNameSchema>;

/**
 * Operador de filtro.
 *
 * `test` se declara con sintaxis de método a proposito: cada operador narrowa
 * el valor a su forma (texto, numero, lista, rango) y asi conviven en la misma
 * lista sin `any` ni casts. Los métodos son bivalentes en TypeScript, que es
 * justo lo que hace falta aqui.
 */
export type Operator = {
  value: string;
  label: string;
  input?: boolean;
  multiple?: boolean;
  range?: boolean;
  inputType?: string;
  test(value: CellValue, filter: FilterValue): boolean;
};

/** Forma en runtime de un operador (validación de configuraciones JSON). */
const OperatorSchema = z.custom<Operator>();

/** Contenido que puede devolver un render: nodo, texto o `{ html }`. */
type RenderContent = Node | string | { html?: string } | null | undefined;

/** Parámetros que recibe `renderCell`. */
type CellRenderParams = {
  value: CellValue;
  row: Row;
  id: CellValue;
  colDef: ColumnDef;
  field: string;
  api?: unknown;
  tabIndex?: number;
  hasFocus?: boolean;
};

/** Parámetros que recibe `cellClassName` cuando es función. */
type CellClassParams = {
  value: CellValue;
  row: Row;
  id: CellValue;
  colDef: ColumnDef;
};

/** Parámetros que recibe `renderHeader`. */
type HeaderRenderParams = {
  field: string;
  colDef: ColumnDef;
};

/** Parámetros que recibe `getActions`. */
type ActionParams = {
  row: Row;
  id: CellValue;
  colDef: ColumnDef;
};

/**
 * Acción por fila expuesta por `getActions`. El tipo de `api` lo fija quien
 * lo consume: el kit usa `IswcDataGrid`, el consumidor ve `unknown`.
 */
type RowAction<TApi = unknown> = {
  label?: string;
  icon?: string;
  onClick?: (params: { id: CellValue; row: Row; api: TApi }) => void;
  showInMenu?: boolean;
  disabled?: boolean;
};

/** Resultado de `preProcessEditCellProps`. */
type EditCellProps = {
  value?: CellValue;
  error?: unknown;
};

/** Parámetros que recibe `preProcessEditCellProps`. */
type PreProcessEditParams = {
  props: { value: CellValue };
  row: Row;
  id: CellValue;
  field: string;
};

/**
 * Columna tal y como la declara el consumidor del grid: los campos que el
 * esquema puede describir. Los callbacks van en la interfaz de abajo porque
 * se refers a la propia columna (y zod no puede expresar esa recursion).
 */
export const ColumnDefSchema = z.object({
  field: z.string().optional(),
  type: ColumnTypeNameSchema.optional(),
  headerName: z.string().optional(),
  description: z.string().optional(),
  align: z.string().optional(),
  headerAlign: z.string().optional(),
  headerClassName: z.string().optional(),
  showTooltip: z.boolean().optional(),
  width: z.number().optional(),
  minWidth: z.number().optional(),
  maxWidth: z.number().optional(),
  flex: z.number().optional(),
  sortable: z.boolean().optional(),
  filterable: z.boolean().optional(),
  editable: z.boolean().optional(),
  resizable: z.boolean().optional(),
  hideable: z.boolean().optional(),
  groupable: z.boolean().optional(),
  aggregable: z.boolean().optional(),
  disableColumnMenu: z.boolean().optional(),
  /** Columna interna del grid (checkbox, grupo): no la ve el consumidor. */
  system: z.boolean().optional(),
  valueOptions: z.array(CellValueSchema).optional(),
  comparator: ComparatorSchema.optional(),
  sortComparator: ComparatorSchema.optional(),
  editor: z.string().optional(),
  operators: z.array(OperatorSchema).optional(),
  filterOperators: z.array(OperatorSchema).optional(),
  /** Columna de agrupamiento que el grid pinta él. */
  group: z.boolean().optional(),
});
type ColumnDefBase = z.infer<typeof ColumnDefSchema>;

/**
 * Columna tal y como la declara el consumidor del grid.
 *
 * Casi todo es opcional a proposito: solo `field` identifica la columna, y el
 * resto son anulaciones sobre lo que ya aporta su `type`. La forma esta sacada
 * de lo que data-grid y grid-data leen de verdad, no de la API de MUI X
 * completa, para que el tipo no prometa mas de lo que el kit soporta.
 */
export type ColumnDef = ColumnDefBase & {
  cellClassName?: string | ((params: CellClassParams) => string | undefined);
  colSpan?: number | ((value: CellValue, row: Row, col: ColumnDef, ctx: unknown) => number);
  valueGetter?: (value: CellValue, row: Row, col: ColumnDef, ctx: unknown) => CellValue;
  valueFormatter?: (v: CellValue, row: Row, col: ColumnDef, ctx: unknown) => string;
  valueParser?: (v: CellValue, row: Row, col: ColumnDef) => CellValue;
  format?: (v: CellValue) => string;
  renderCell?: (params: CellRenderParams) => RenderContent;
  renderHeader?: (params: HeaderRenderParams) => RenderContent;
  getActions?: (params: ActionParams) => RowAction[];
  preProcessEditCellProps?: (
    params: PreProcessEditParams,
  ) => EditCellProps | Promise<EditCellProps | undefined> | undefined;
};

/** Defaults del tipo de columna: los que se aplican si la columna no los pisa. */
const ColumnTypeSchema = z.object({
  align: z.string().optional(),
  headerAlign: z.string().optional(),
  comparator: ComparatorSchema.optional(),
  operators: z.array(OperatorSchema).optional(),
  editor: z.string().optional(),
  format: z.custom<(v: CellValue) => string>().optional(),
  sortable: z.boolean().optional(),
  filterable: z.boolean().optional(),
  editable: z.boolean().optional(),
  resizable: z.boolean().optional(),
  hideable: z.boolean().optional(),
  groupable: z.boolean().optional(),
  aggregable: z.boolean().optional(),
  disableColumnMenu: z.boolean().optional(),
  width: z.number().optional(),
});
export type ColumnType = z.infer<typeof ColumnTypeSchema>;

/** Regla de filtro: sobre qué columna, con qué operador y qué valor. */
const FilterRuleSchema = z.object({
  field: z.string().optional(),
  operator: z.string().optional(),
  value: CellValueSchema.optional(),
});
export type FilterRule = z.infer<typeof FilterRuleSchema>;

/** Agregación por columna: `sum`, `avg`, `min`, `max`, `size`. */
const AggregationFnSchema = z.object({
  label: z.string(),
  types: z.array(z.string()).nullable().optional(),
  apply: z.custom<(values: readonly CellValue[], type?: string) => CellValue>(),
});
export type AggregationFn = z.infer<typeof AggregationFnSchema>;

/**
 * data-grid.preview.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

/** La columna y la fila del data grid: los tipos viven en `grid-types.schemas.ts`. */
const DataGridPreviewColumnDefSchema = z.custom<ColumnDef>();
const DataGridPreviewRowSchema = z.custom<Row>();

const DataGridElementSchema = z.intersection(z.custom<HTMLElement>(), z.object({
  columns: z.array(DataGridPreviewColumnDefSchema),
  rows: z.array(DataGridPreviewRowSchema),
  pinnedRows: z.object({
  top: z.array(DataGridPreviewRowSchema),
  bottom: z.array(DataGridPreviewRowSchema),
}),
  sortModel: z.array(z.object({
  field: z.string(),
  sort: z.union([z.string(), z.null()]),
})),
  filterModel: z.object({
  items: z.array(z.object({
  field: z.string().optional(),
  operator: z.string().optional(),
  value: z.unknown().optional(),
})),
  logicOperator: z.string(),
}),
  quickFilterValue: z.string(),
  columnVisibilityModel: z.record(z.string(), z.boolean()),
  pinnedColumns: z.object({
  left: z.array(z.string()),
  right: z.array(z.string()),
}),
  columnOrder: z.array(z.string()),
  columnGroupingModel: z.array(z.record(z.string(), z.unknown())),
  rowGroupingModel: z.array(z.string()),
  aggregationModel: z.record(z.string(), z.string()),
  pivotModel: z.union([z.object({
  rows: z.array(z.string()),
  columns: z.array(z.string()),
  values: z.array(z.object({
  field: z.string(),
  fn: z.string(),
})),
}), z.null()]),
  listViewColumn: z.union([DataGridPreviewColumnDefSchema, z.null()]),
  paginationModel: z.object({
  page: z.number(),
  pageSize: z.number(),
}),
  rowSelectionModel: z.array(z.unknown()),
  selectedRows: z.array(DataGridPreviewRowSchema),
  selectedIndices: z.array(z.number()),
  cellSelectionModel: z.union([z.object({
  start: z.object({
  id: z.unknown(),
  field: z.string(),
}),
  end: z.object({
  id: z.unknown(),
  field: z.string(),
}),
}), z.null()]),
  hooks: z.record(z.string(), z.unknown()),
  density: z.string(),
  editMode: z.union([z.literal('cell'), z.literal('row')]),
  listView: z.boolean(),
  loading: z.boolean(),
  setSortModel: z.function({ input: [z.array(z.object({
  field: z.string(),
  sort: z.union([z.string(), z.null()]),
}))], output: z.void() }),
  setFilterModel: z.function({ input: [z.object({
  items: z.array(z.object({
  field: z.string().optional(),
  operator: z.string().optional(),
  value: z.unknown().optional(),
})).optional(),
  logicOperator: z.string().optional(),
})], output: z.void() }),
  pinColumn: z.function({ input: [z.string(), z.union([z.literal('left'), z.literal('right'), z.null()])], output: z.void() }),
  autosizeColumns: z.function({ input: [], output: z.void() }),
  setColumnVisibility: z.function({ input: [z.string(), z.boolean()], output: z.void() }),
  setRowGroupingModel: z.function({ input: [z.array(z.string())], output: z.void() }),
  setDensity: z.function({ input: [z.string()], output: z.void() }),
  expandAll: z.function({ input: [], output: z.void() }),
  collapseAll: z.function({ input: [], output: z.void() }),
  setQuickFilter: z.function({ input: [z.string()], output: z.void() }),
  setPage: z.function({ input: [z.number()], output: z.void() }),
  setPageSize: z.function({ input: [z.number()], output: z.void() }),
  selectAll: z.function({ input: [z.boolean()], output: z.void() }),
  copySelectionToClipboard: z.function({ input: [], output: z.string() }),
  undo: z.function({ input: [], output: z.void() }),
  redo: z.function({ input: [], output: z.void() }),
  exportDataAsCsv: z.function({ input: [z.object({
  fileName: z.string().optional(),
})], output: z.void() }),
  exportDataAsExcel: z.function({ input: [z.object({
  fileName: z.string().optional(),
})], output: z.void() }),
  exportDataAsPrint: z.function({ input: [], output: z.void() }),
}));
export type DataGridElement = z.infer<typeof DataGridElementSchema>;

/**
 * data-grid.schemas.ts — tipos de `<iswc-data-grid>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type DataGridEventos = { 'iswc-sort-change': { sortModel: unknown; field?: string; sort?: string }; 'iswc-filter-change': { filterModel: unknown }; 'iswc-quick-filter': { value: string }; 'iswc-column-hide': { columnVisibilityModel: unknown; field?: string; visible?: boolean }; 'iswc-column-resize': { field: string; width: number }; 'iswc-column-pin': { field: string; side: string | null; pinnedColumns: string[] }; 'iswc-density': { density: string }; 'iswc-group-model': { rowGroupingModel: unknown }; 'iswc-aggregation': { aggregationModel: unknown }; 'iswc-export': { format: string; rows: number }; 'iswc-select': unknown; 'iswc-cell-select': unknown; 'iswc-edit-start': { id: string; field: string; row: number }; 'iswc-edit-stop': { id: string; field: string; saved: boolean; error?: unknown }; 'iswc-row-update': { id: string; row: number; before: unknown }; 'iswc-copy': { text?: string; rows: number }; 'iswc-paste': { rows: number }; 'iswc-column-reorder': { field: string; targetField: string; columnOrder: string[] }; 'iswc-cell-click': { id: string; field: string; row: number; rowLabel?: string; colLabel?: string; value?: unknown }; 'iswc-row-click': { id: string; row: number }; 'iswc-row-double-click': { id: string; row: number }; 'iswc-cell-double-click': { id: string; field: string; row: number }; 'iswc-row-reorder': { id: string; from: number; to: number }; 'iswc-group-toggle': { id: string; expanded: boolean }; 'iswc-detail-toggle': { id: string; open: boolean }; 'iswc-rows-scroll-end': { rows: number }; 'iswc-page-change': unknown };

/**
 * csv-export.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const CsvOptionsSchema = z.object({
  separator: z.string().optional(),
  onlySelected: z.boolean().optional(),
  selection: z.set(z.string()).optional(),
});
export type CsvOptions = z.infer<typeof CsvOptionsSchema>;

/**
 * types.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const TextFilterOpSchema = z.union([z.literal('contains'), z.literal('notContains'), z.literal('equals'), z.literal('notEqual'), z.literal('startsWith'), z.literal('endsWith'), z.literal('blank'), z.literal('notBlank')]);
export type TextFilterOp = z.infer<typeof TextFilterOpSchema>;

const NumberFilterOpSchema = z.union([z.literal('eq'), z.literal('neq'), z.literal('gt'), z.literal('gte'), z.literal('lt'), z.literal('lte'), z.literal('inRange'), z.literal('blank'), z.literal('notBlank')]);

const DateFilterOpSchema = z.union([z.literal('eq'), z.literal('before'), z.literal('after'), z.literal('inRange')]);

const TextFilterSchema = z.object({
  type: z.literal('text'),
  op: TextFilterOpSchema,
  value: z.string(),
});
export type TextFilter = z.infer<typeof TextFilterSchema>;

const NumberFilterSchema = z.object({
  type: z.literal('number'),
  op: NumberFilterOpSchema,
  value: z.union([z.number(), z.null()]),
  to: z.union([z.number(), z.null()]).optional(),
});
export type NumberFilter = z.infer<typeof NumberFilterSchema>;

const DateFilterSchema = z.object({
  type: z.literal('date'),
  op: DateFilterOpSchema,
  value: z.string(),
  to: z.string().optional(),
});
export type DateFilter = z.infer<typeof DateFilterSchema>;

const SetFilterSchema = z.object({
  type: z.literal('set'),
  values: z.array(z.string()),
});
export type SetFilter = z.infer<typeof SetFilterSchema>;

/** Condicion simple: los filtros combinados (A y/o B) anidan estas. */
const FilterCondSchema = z.union([TextFilterSchema, NumberFilterSchema, DateFilterSchema, SetFilterSchema]);

const CombinedFilterSchema = z.object({
  type: z.literal('combined'),
  op: z.union([z.literal('AND'), z.literal('OR')]),
  conditions: z.array(FilterCondSchema),
});

const ColumnFilterSchema = z.union([FilterCondSchema, CombinedFilterSchema]);
export type ColumnFilter = z.infer<typeof ColumnFilterSchema>;

const FilterModelSchema = z.record(z.string(), ColumnFilterSchema);
export type FilterModel = z.infer<typeof FilterModelSchema>;

/** Tipos de columna del motor: los que trae de serie `ColumnType`. */
const DatagridColumnTypeNameSchema = z.enum(['text', 'number', 'date', 'boolean']);

const AggFuncNameSchema = z.unknown() /* TODO: cannot convert */;

const SortDirNameSchema = z.unknown() /* TODO: cannot convert */;
export type SortDirName = z.infer<typeof SortDirNameSchema>;

const PinSideNameSchema = z.unknown() /* TODO: cannot convert */;
export type PinSideName = z.infer<typeof PinSideNameSchema>;

/** Alineación de la celda y de la cabecera. */
const AlignNameSchema = z.enum(['left', 'center', 'right']);
export type AlignName = z.infer<typeof AlignNameSchema>;

const DensityNameSchema = z.unknown() /* TODO: cannot convert */;
export type DensityName = z.infer<typeof DensityNameSchema>;

const SelectionModeNameSchema = z.unknown() /* TODO: cannot convert */;
export type SelectionModeName = z.infer<typeof SelectionModeNameSchema>;

/** Tipos de filtro que el motor sabe aplicar. */
const FilterTypeNameSchema = z.enum(['text', 'number', 'date', 'set']);

const RowDataSchema = z.record(z.string(), z.unknown());
export type RowData = z.infer<typeof RowDataSchema>;

const RowNodeSchema = z.object({
  id: z.string(),
  index: z.number(),
  data: RowDataSchema,
});
export type RowNode = z.infer<typeof RowNodeSchema>;

const GroupRowSchema = z.object({
  kind: z.literal('group'),
  id: z.string(),
  colId: z.string(),
  field: z.string(),
  value: z.unknown(),
  label: z.string(),
  level: z.number(),
  count: z.number(),
  expanded: z.boolean(),
  agg: z.record(z.string(), z.unknown()),
  leafIds: z.array(z.string()),
});

const LeafRowSchema = z.object({
  kind: z.literal('leaf'),
  level: z.number(),
  node: RowNodeSchema,
});

const DisplayRowSchema = z.union([GroupRowSchema, LeafRowSchema]);
export type DisplayRow = z.infer<typeof DisplayRowSchema>;

const DatagridColumnDefSchema = z.object({
  field: z.string(),
  colId: z.string().optional(),
  headerName: z.string().optional(),
  header: z.string().optional(),
  caption: z.string().optional(),
  type: z.union([DatagridColumnTypeNameSchema, z.literal('currency'), z.literal('dateTime')]).optional(),
  width: z.number().optional(),
  minWidth: z.number().optional(),
  maxWidth: z.number().optional(),
  flex: z.number().optional(),
  sortable: z.boolean().optional(),
  resizable: z.boolean().optional(),
  filter: z.union([z.boolean(), FilterTypeNameSchema]).optional(),
  pinned: z.union([PinSideNameSchema, z.null()]).optional(),
  hide: z.boolean().optional(),
  align: AlignNameSchema.optional(),
  rowGroup: z.boolean().optional(),
  enableRowGroup: z.boolean().optional(),
  aggFunc: AggFuncNameSchema.optional(),
  checkboxSelection: z.boolean().optional(),
  valueGetter: z.function({ input: [z.unknown() /* TODO: ref RowData */], output: z.unknown() }).optional(),
  valueFormatter: z.function({ input: [z.unknown(), z.unknown() /* TODO: ref RowData */], output: z.string() }).optional(),
  comparator: z.function({ input: [z.unknown(), z.unknown(), z.unknown() /* TODO: ref RowData */, z.unknown() /* TODO: ref RowData */], output: z.number() }).optional(),
  cellClass: z.string().optional(),
  headerClass: z.string().optional(),
  editable: z.boolean().optional(),
  format: z.union([z.string(), z.function({ input: [z.unknown()], output: z.string() })]).optional(),
});
export type DatagridColumnDef = z.infer<typeof DatagridColumnDefSchema>;

const ColumnStateSchema = z.object({
  colId: z.string(),
  field: z.string(),
  headerName: z.string(),
  type: z.union([DatagridColumnTypeNameSchema, z.literal('currency'), z.literal('dateTime')]),
  width: z.number(),
  minWidth: z.number(),
  maxWidth: z.number(),
  flex: z.number().optional(),
  sortable: z.boolean(),
  resizable: z.boolean(),
  filterType: z.union([FilterTypeNameSchema, z.null()]),
  pinned: z.union([PinSideNameSchema, z.null()]),
  hide: z.boolean(),
  align: AlignNameSchema,
  enableRowGroup: z.boolean(),
  aggFunc: z.union([AggFuncNameSchema, z.null()]),
  checkboxSelection: z.boolean(),
  def: DatagridColumnDefSchema,
});
export type ColumnState = z.infer<typeof ColumnStateSchema>;

const DatagridSortModelItemSchema = z.object({
  colId: z.string(),
  dir: SortDirNameSchema,
});

const SortModelSchema = z.array(DatagridSortModelItemSchema);
export type SortModel = z.infer<typeof SortModelSchema>;

const GridOptionsSchema = z.object({
  columns: z.array(DatagridColumnDefSchema),
  rows: z.array(RowDataSchema),
  getRowId: z.function({ input: [z.unknown() /* TODO: ref RowData */, z.number()], output: z.string() }).optional(),
  rowHeight: z.number().optional(),
  headerHeight: z.number().optional(),
  selectionMode: SelectionModeNameSchema.optional(),
  pagination: z.boolean().optional(),
  pageSize: z.number().optional(),
  quickFilter: z.string().optional(),
  density: DensityNameSchema.optional(),
  defaultColWidth: z.number().optional(),
  rowGroupCols: z.array(z.string()).optional(),
  groupDefaultExpanded: z.number().optional(),
});
export type GridOptions = z.infer<typeof GridOptionsSchema>;

const GridStateSchema = z.object({
  columns: z.array(ColumnStateSchema),
  sortModel: SortModelSchema,
  filterModel: FilterModelSchema,
  quickFilter: z.string(),
  selection: z.set(z.string()),
  density: DensityNameSchema,
  pagination: z.boolean(),
  page: z.number(),
  pageSize: z.number(),
  displayedRows: z.array(RowNodeSchema),
  pageRows: z.array(RowNodeSchema),
  rowGroupCols: z.array(z.string()),
  expandedGroups: z.set(z.string()),
  displayRows: z.array(DisplayRowSchema),
  pageDisplayRows: z.array(DisplayRowSchema),
  totalRows: z.number(),
});
export type GridState = z.infer<typeof GridStateSchema>;

const RowTransactionSchema = z.object({
  add: z.array(RowDataSchema).optional(),
  update: z.array(RowDataSchema).optional(),
  remove: z.array(RowDataSchema).optional(),
  addIndex: z.number().optional(),
  /** Actualiza por referencia de nodo: no depende de getRowId. */
  nodos: z.array(z.object({ node: RowNodeSchema, data: RowDataSchema })).optional(),
});
export type RowTransaction = z.infer<typeof RowTransactionSchema>;

const TransactionResultSchema = z.object({
  add: z.array(RowNodeSchema),
  update: z.array(RowNodeSchema),
  remove: z.array(RowNodeSchema),
});
export type TransactionResult = z.infer<typeof TransactionResultSchema>;

const TransformadorModeloSchema = z.object({
  etapa: z.string(),
  aplicar: z.function({ input: [z.array(z.unknown())], output: z.array(z.unknown()) }),
  activo: z.function({ input: [], output: z.boolean() }).optional(),
});
export type TransformadorModelo = { etapa: string; aplicar: (filas: unknown[]) => unknown[]; activo?: () => boolean };

export type GridListener = (state: GridState, reason?: string) => void;

const GridApiSchema = z.object({
  getState: z.function({ input: [], output: z.unknown() /* TODO: ref GridState */ }),
  subscribe: z.function({ input: [z.unknown() /* TODO: ref GridListener */], output: z.function({ input: [], output: z.void() }) }),
  setRows: z.function({ input: [z.union([z.array(z.unknown() /* TODO: ref RowData */), z.null(), z.undefined()])], output: z.void() }),
  setColumnDefs: z.function({ input: [z.union([z.array(z.unknown() /* TODO: ref DatagridColumnDef */), z.null(), z.undefined()])], output: z.void() }),
  setSortModel: z.function({ input: [z.unknown() /* TODO: ref SortModel */], output: z.void() }),
  toggleSort: z.function({ input: [z.string(), z.boolean()], output: z.void() }),
  setFilter: z.function({ input: [z.string(), z.union([z.unknown() /* TODO: ref ColumnFilter */, z.null()])], output: z.void() }),
  setQuickFilter: z.function({ input: [z.string()], output: z.void() }),
  setSelection: z.function({ input: [z.unknown() /* TODO: ref Iterable<...> */], output: z.void() }),
  setDensity: z.function({ input: [z.unknown() /* TODO: ref DensityName */], output: z.void() }),
  setPage: z.function({ input: [z.number()], output: z.void() }),
  setPageSize: z.function({ input: [z.number()], output: z.void() }),
  resizeColumn: z.function({ input: [z.string(), z.number()], output: z.void() }),
  pinColumn: z.function({ input: [z.string(), z.union([z.unknown() /* TODO: ref PinSideName */, z.null()])], output: z.void() }),
  hideColumn: z.function({ input: [z.string(), z.boolean()], output: z.void() }),
  reorderColumn: z.function({ input: [z.string(), z.number()], output: z.void() }),
  autosizeColumn: z.function({ input: [z.string()], output: z.void() }),
  setRowGroupCols: z.function({ input: [z.array(z.string())], output: z.void() }),
  addRowGroupCol: z.function({ input: [z.string(), z.number()], output: z.void() }),
  removeRowGroupCol: z.function({ input: [z.string()], output: z.void() }),
  toggleGroup: z.function({ input: [z.string()], output: z.void() }),
  expandAllGroups: z.function({ input: [], output: z.void() }),
  collapseAllGroups: z.function({ input: [], output: z.void() }),
  getColumns: z.function({ input: [], output: z.array(z.unknown() /* TODO: ref ColumnState */) }),
  getDisplayedRows: z.function({ input: [], output: z.array(z.unknown() /* TODO: ref RowNode */) }),
  getAllRows: z.function({ input: [], output: z.array(z.unknown() /* TODO: ref RowNode */) }),
  serializeState: z.function({ input: [], output: z.string() }),
  loadState: z.function({ input: [z.string()], output: z.void() }),
  getRowNode: z.function({ input: [z.string()], output: z.unknown() /* RowNode | null */ }),
  applyTransaction: z.function({ input: [RowTransactionSchema], output: TransactionResultSchema }),
  moveRow: z.function({ input: [z.string(), z.number()], output: z.void() }),
  setTransforms: z.function({ input: [z.array(TransformadorModeloSchema)], output: z.void() }),
  setFilterEvaluators: z.function({ input: [z.unknown()], output: z.void() }),
  setExternalFilter: z.function({ input: [z.unknown()], output: z.void() }),
  invalidate: z.function({ input: [z.string()], output: z.void() }),
  setPagination: z.function({ input: [z.boolean()], output: z.void() }),
  aggregate: z.function({ input: [z.array(RowNodeSchema)], output: z.record(z.string(), z.unknown()) }),
});
/** Los campos con referencias circulares quedan como `unknown` en el schema: aqui llevan su tipo real. */
export type GridApi = Omit<z.infer<typeof GridApiSchema>, 'getState' | 'subscribe' | 'setRows' | 'setColumnDefs' | 'setSortModel' | 'toggleSort' | 'setFilter' | 'setSelection' | 'setDensity' | 'pinColumn' | 'addRowGroupCol' | 'getColumns' | 'getDisplayedRows' | 'getAllRows' | 'getRowNode' | 'setTransforms' | 'setFilterEvaluators' | 'setExternalFilter' | 'invalidate' | 'loadState'> & { getState(): GridState; subscribe(fn: (state: GridState, reason?: string) => void): () => void; setRows(rows: RowData[] | null | undefined): void; setColumnDefs(defs: DatagridColumnDef[] | null | undefined): void; setSortModel(model: SortModel): void; toggleSort(colId: string, additive?: boolean): void; setFilter(colId: string, filter: ColumnFilter | null): void; setSelection(ids: Iterable<string>): void; setDensity(d: DensityName): void; pinColumn(colId: string, side: PinSideName | null): void; addRowGroupCol(colId: string, index?: number): void; getColumns(): ColumnState[]; getDisplayedRows(): RowNode[]; getAllRows(): RowNode[]; getRowNode(id: string): RowNode | null; setTransforms(lista: { etapa: string; aplicar: (filas: unknown[]) => unknown[]; activo?: () => boolean }[]): void; setFilterEvaluators(mapa: EvaluadoresFiltro): void; setExternalFilter(fn: FiltroExterno | null): void; invalidate(desde?: 'filtrar' | 'ordenar' | 'agrupar'): void; loadState(json: string): void; };

/** Evaluadores por `type` de filtro que aportan los plugins; ganan al nativo. */
export type EvaluadoresFiltro = Map<string, (f: unknown, valor: unknown, texto: string, node: RowNode, col: ColumnState) => boolean>;
export type FiltroExterno = (node: RowNode) => boolean;
/** Lectores que inyecta la capa de render para que motor y celda lean igual. */
export type Lectora = { __leer?: { valor: (col: ColumnState, node: RowNode) => unknown; texto: (col: ColumnState, node: RowNode) => string } };

/**
 * pipeline-grouping.schema.ts — esquemas Zod para tipos locales del pipeline.
 */

/** Un valor distinto de la columna, con las hojas que lo comparten. */
const CuboSchema = z.object({
  value: z.unknown(),
  label: z.string(),
  leaves: z.array(z.custom<RowNode>()),
});
export type Cubo = z.infer<typeof CuboSchema>;

/**
 * viewport.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const ColLayoutSchema = z.object({
  positions: z.array(z.number()),
  totalWidth: z.number(),
  leftWidth: z.number(),
  rightWidth: z.number(),
});
export type ColLayout = z.infer<typeof ColLayoutSchema>;

/**
 * export-bar.schemas.ts — props y eventos de `<iswc-export-bar>`.
 */

/** Los formatos de la exportación: CSV o Excel (hoja XML que Excel abre). */
export const ExportFormatoSchema = z.enum(["csv", "excel"]);
export type ExportFormato = z.infer<typeof ExportFormatoSchema>;

/** El estado de la barra: quieta, preparando la descarga, lista, sin filas o con error. */
export const ExportEstadoSchema = z.enum(["inactivo", "preparando", "listo", "vacio", "error"]);
export type ExportEstado = z.infer<typeof ExportEstadoSchema>;

export const ExportBarPropsSchema = z.object({
  /** El rótulo de la barra (el texto visible). */
  titulo: z.string(),
  /** El conjunto filtrado que se exporta: una lista de registros (objetos). */
  filas: z.array(z.looseObject({})),
  /** Las columnas que se exportan, separadas por comas (si no, todas las que traen las filas). */
  columnas: z.string(),
  /** El nombre del archivo (sin extensión): `exportacion` por defecto. */
  nombre: z.string(),
  /** La descripción del filtro aplicado (lo que se ve al lado del rótulo). */
  filtros: z.string(),
  /** Si la barra dispara la descarga del navegador (si no, solo prepara el archivo). */
  descargar: z.boolean(),
});
export type ExportBarProps = z.infer<typeof ExportBarPropsSchema>;

/** Lo que devuelve una exportación (y lo que lleva el evento de exportación). */
export type ExportDetalle = {
  /** El formato del archivo (`csv` o `excel`). */
  formato: ExportFormato;
  /** Cuántas filas se exportaron. */
  filas: number;
  /** Las columnas del archivo, en orden. */
  columnas: string[];
  /** El nombre del archivo (con extensión). */
  nombre: string;
  /** El contenido del archivo (el texto del CSV o el XML de Excel). */
  contenido: string;
  /** El tamaño del contenido, en caracteres. */
  tamano: number;
  /** El motivo del fallo (si lo hubo). */
  error?: string;
};

/** Eventos del componente: `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type ExportBarEventos = {
  /** Cada cambio de estado de la descarga (preparando, listo, sin filas o con error). */
  "iswc-export-bar-estado": {
    estado: ExportEstado;
    mensaje: string;
    formato: ExportFormato;
    filas: number;
  };
  /** El archivo que se ha preparado (con su contenido). */
  "iswc-export-bar-export": ExportDetalle;
};

/**
 * grid-data.schemas.ts — Tipos del pipeline de datos del data grid: columnas
 * resueltas, modelos de filtro, orden, agrupación, árbol y pivot.
 *
 * Los tipos que secledan entre si (árbol, columna) se declaran a mano: zod no
 * puede expresar esa recursion (mismo criterio que `GridApi` en
 * `datagrid-types.schemas.ts`).
 */

/** Normalización de columnas: defaults del grid. */
const NormalizeOptionsSchema = z.object({
  defaultWidth: z.number().optional(),
  editableAll: z.boolean().optional(),
});
export type NormalizeOptions = z.infer<typeof NormalizeOptionsSchema>;

/**
 * Columna con los defaults aplicados: misma forma que `ColumnDef` pero con
 * los campos que el grid siempre necesita ya resueltos.
 */
export type ResolvedColumn = ColumnDef & {
  field: string;
  type: ColumnTypeName;
  headerName: string;
  align: string;
  headerAlign: string;
  width: number;
  minWidth: number;
  maxWidth: number;
  flex: number;
  sortable: boolean;
  filterable: boolean;
  editable: boolean;
  resizable: boolean;
  hideable: boolean;
  groupable: boolean;
  aggregable: boolean;
  comparator: Comparator;
  operators: Operator[];
};

/** Reglas de filtro del grid: lista de reglas + operador lógico. */
export type GridDataFilterModel = {
  items: FilterRule[];
  logicOperator?: 'and' | 'or';
};

/** Una entrada de ordenación: la columna y el sentido (`asc` / `desc`). */
const SortModelItemSchema = z.object({
  field: z.string(),
  sort: z.string().nullable(),
});
export type SortModelItem = z.infer<typeof SortModelItemSchema>;

/** Modelo de pivot: qué columnas van en filas, en columnas y qué se agrega. */
export type PivotModel = {
  rows?: string[];
  columns?: string[];
  values?: Array<{ field: string; fn: string }>;
};

const AggregationModelSchema = z.record(z.string(), z.string());
export type AggregationModel = z.infer<typeof AggregationModelSchema>;

/** Contexto que se pasa a los callbacks de celda. */
const FilterCtxSchema = z.unknown();
export type FilterCtx = z.infer<typeof FilterCtxSchema>;

/** Opciones para construir el árbol de filas. */
export type BuildTreeOpts = {
  paths: (row: Row, index: number) => readonly (string | number)[];
  getRowId: (row: Row, index: number) => CellValue;
};

/** Opciones de `applyFilters`. */
export type ApplyFiltersOpts = {
  model?: GridDataFilterModel;
  quick?: string;
  columns: ResolvedColumn[];
  ctx: FilterCtx;
  quickLogic?: 'and' | 'or';
};

/** Nodo del árbol de filas. */
export type TreeNode = {
  kind: 'leaf' | 'group';
  id: CellValue;
  key?: string | number;
  depth: number;
  path: readonly (string | number)[];
  parent: TreeNode | null;
  children: TreeNode[];
  rows: Row[];
  row?: Row;
  leafRow?: Row | null;
  aggregates?: Record<string, { value: CellValue; fn: string }>;
};

/** Resultado de `pivotData`. */
export type PivotResult = { rows: Row[]; columns: ColumnDef[]; colKeys: string[] };

/**
 * grid-ui.schemas.ts — Tipos de la capa de UI del data grid: popover, menú,
 * panel de columnas y panel de filtros.
 */

/**
 * Popover del grid: un `div` normal que, si el navegador soporta la Popover
 * API, se abre en el top layer. `popover` es opcional porque la API todavia
 * no esta en todos los navegadores.
 */
export type GridPopoverEl = HTMLElement & { popover?: string };

/** Item de menú que se renderiza con `renderMenu`. */
const MenuItemSchema = z.object({
  label: z.string().optional(),
  icon: z.string().optional(),
  action: z.string().optional(),
  value: z.union([z.string(), z.number(), z.null()]).optional(),
  disabled: z.boolean().optional(),
  checked: z.boolean().optional(),
  separator: z.boolean().optional(),
});
export type MenuItem = z.infer<typeof MenuItemSchema>;

/** Columnas del panel de visibilidad. */
export type RenderColumnsPanelOpts = {
  columns: ColumnDef[];
  isVisible: (field: string) => boolean;
  search?: string;
};

/** Reglas de filtro del panel: lista de reglas + operador lógico. */
export type FilterPanelModel = {
  items: FilterRule[];
  logicOperator?: 'and' | 'or';
};

/** Columnas y modelo con los que se pinta el panel de filtros. */
export type RenderFilterPanelOpts = {
  columns: ColumnDef[];
  model: FilterPanelModel;
};

/**
 * kanban.schemas.ts — tipos de `<iswc-kanban>`, `<iswc-kanban-column>` y `<iswc-kanban-card>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type KanbanColumnEventos = { 'iswc-kanban-move': { card: HTMLElement; from: number; to: HTMLElement } };

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type KanbanCardEventos = {
  'iswc-kanban-card-click': { card: HTMLElement; column: HTMLElement };
  'iswc-kanban-item-change': { card: HTMLElement; index: number; nombre: string; hecho: boolean };
};

/** Eventos del tablero: la cancelación se puede interceptar (el evento es cancelable). */
export type KanbanEventos = {
  'iswc-kanban-cancel': { card: HTMLElement; by: string; reason: string; at: number };
  'iswc-kanban-cancelled': { card: HTMLElement; host: HTMLElement; by: string; reason: string; at: number };
  'iswc-kanban-blocked': { cards: HTMLElement[]; to: string; missing: HTMLElement[]; reason: string };
};

/**
 * Un ítem de la comanda (un plato): su nombre, cuántas unidades, la nota de cocción y si ya
 * está terminado. Lo que no encaja se descarta (nunca se inventa).
 */
export const ItemComandaSchema = z.object({
  nombre: z.string().min(1),
  cantidad: z.number().int().positive().optional(),
  nota: z.string().optional(),
  hecho: z.boolean().optional(),
});

/** Los ítems de una tarjeta (los de la comanda). */
export const ItemsComandaSchema = z.array(ItemComandaSchema).max(50);

/** Un ítem de comanda ya validado. */
export type ItemComanda = z.infer<typeof ItemComandaSchema>;

/**
 * kpi-dashboard.schemas.ts — props de `<iswc-kpi-dashboard>`.
 */

/** El filtro activo de la vista: qué datos se están mirando. */
export const KpiDashboardFiltroSchema = z.object({
  /** Identificador del filtro: los indicadores con otro `filtroId` no se pintan. */
  id: z.string().default(""),
  /** Nombre del filtro («Local», «Canal»…). */
  etiqueta: z.string().default(""),
  /** Valor activo del filtro («Centro», «Delivery»…). */
  valor: z.string().default(""),
});
export type KpiDashboardFiltro = z.infer<typeof KpiDashboardFiltroSchema>;

/** Los dos periodos que se comparan: el actual y el anterior. */
export const KpiDashboardPeriodoSchema = z.object({
  /** Etiqueta del periodo actual («diciembre 2026»). */
  actual: z.string().default(""),
  /** Etiqueta del periodo anterior («noviembre 2026»). */
  anterior: z.string().default(""),
});
export type KpiDashboardPeriodo = z.infer<typeof KpiDashboardPeriodoSchema>;

/** Un indicador del tablero: la cifra, su variación y la serie del gráfico. */
export const KpiDashboardItemSchema = z.object({
  /** Identificador del indicador: la celda se reconoce entre refrescos. */
  id: z.string(),
  /** Nombre del indicador («Ventas brutas»). */
  label: z.string(),
  /** Cifra ya formateada por la app («$ 31.780.000»). */
  value: z.string(),
  /** Valor actual en número: con `previous` el tablero calcula la variación. */
  actual: z.number().nullable().default(null),
  /** Valor del periodo anterior en número: con `actual` el tablero calcula la variación. */
  previous: z.number().nullable().default(null),
  /** Valor del periodo anterior, ya formateado por la app («$ 28.000.000»). */
  previousValue: z.string().default(""),
  /** Texto de apoyo («vs. mes anterior»). */
  helper: z.string().default(""),
  /** Ícono del indicador (id de iconify). */
  icon: z.string().default(""),
  /** Tono del indicador. */
  color: z.enum(["brand", "neutral", "success", "warning", "danger"]).default("brand"),
  /** Variación ya calculada por la app (manda sobre la calculada por el tablero). */
  trend: z.string().default(""),
  /** Dirección de la variación: `up`, `down` o `flat`. */
  trendDirection: z.enum(["up", "down", "flat", ""]).default(""),
  /** A qué filtro pertenece el indicador: vacío = sirve para todos los filtros. */
  filtroId: z.string().default(""),
  /** La serie del gráfico del indicador (los valores del periodo, del mas antiguo al mas nuevo). */
  serie: z.array(z.number()).default([]),
  /** Nombre accesible de la serie (lo lee el lector de pantalla). */
  serieLabel: z.string().default(""),
});
export type KpiDashboardItem = z.infer<typeof KpiDashboardItemSchema>;

export const KpiDashboardPropsSchema = z.object({
  /** `null` pinta esqueletos: los datos aún no llegan. */
  items: z.array(KpiDashboardItemSchema).nullable(),
  /** Cuántos esqueletos se pintan mientras cargan los datos. */
  esqueletos: z.number().int().nonnegative(),
  /** `auto` compara solo los indicadores que tienen periodo anterior; `periodo` lo exige; `ninguna` no compara. */
  comparacion: z.enum(["auto", "periodo", "ninguna"]).default("auto"),
  /** Etiquetas de los dos periodos que se comparan. */
  periodo: KpiDashboardPeriodoSchema.nullable().default(null),
  /** El filtro activo: el tablero solo pinta los indicadores de ese filtro. */
  filtro: KpiDashboardFiltroSchema.nullable().default(null),
  /** El gráfico de cada indicador: `sparkline` (línea), `bar` (barras) o `ninguno`. */
  grafico: z.enum(["sparkline", "bar", "ninguno"]).default("sparkline"),
  /** Título del tablero (encabezado). */
  titulo: z.string().default(""),
});
export type KpiDashboardProps = z.infer<typeof KpiDashboardPropsSchema>;

/** Eventos del componente: `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type KpiDashboardEventos = {
  /** El filtro o el periodo cambiaron: quien muestra los datos los recarga. */
  "iswc-kpi-dashboard-cambio": {
    filtro: KpiDashboardFiltro | null;
    periodo: KpiDashboardPeriodo | null;
    comparacion: KpiDashboardProps["comparacion"];
  };
};

/**
 * meta-list.schemas.ts — tipos de `<iswc-meta-list>` (lista de metadatos clave → valor por grupos).
 */

/** Una fila: etiqueta y valor (texto, código o etiquetas). */
const MetaRowSchema = z.object({
  /** Clave visible (columna izquierda). */
  label: z.string(),
  /** Valor en texto plano. */
  value: z.string().optional(),
  /** Pinta el valor en monoespaciado (rutas, ids, código). */
  mono: z.boolean().optional(),
  /** Valor como etiquetas `iswc-tag` (pill). */
  tags: z.array(z.string()).optional(),
  /** Texto atenuado si la fila no trae valor; sin él, la fila vacía no se pinta. */
  empty: z.string().optional(),
});
export type MetaRow = z.infer<typeof MetaRowSchema>;

/** Un grupo de filas con título opcional. Un grupo sin filas visibles no se pinta. */
export const MetaGroupSchema = z.object({
  title: z.string().optional(),
  rows: z.array(MetaRowSchema),
});
export type MetaGroup = z.infer<typeof MetaGroupSchema>;

/** Disposición: `grid` (clave | valor en columnas) o `stacked` (clave sobre valor). */
const MetaListLayoutSchema = z.enum(["grid", "stacked"]);
export type MetaListLayout = z.infer<typeof MetaListLayoutSchema>;

/**
 * permission-matrix.schemas.ts — los datos de `<iswc-permission-matrix>`.
 */

/** Los dos estados de una celda: el permiso concedido o denegado al rol. */
export const CELL_STATES = ["granted", "denied"] as const;

/** Un rol de la matriz (la fila). */
export const RoleSchema = z.object({
  /** Identificador del rol: la celda se reconoce entre refrescos. */
  id: z.string(),
  /** Nombre del rol («Administrador»). */
  name: z.string(),
  /** Descripcion del rol (lo que hace el rol). */
  description: z.string().default(""),
});
export type Role = z.infer<typeof RoleSchema>;

/** Un permiso de la matriz (la columna). */
export const PermissionSchema = z.object({
  /** Identificador del permiso. */
  id: z.string(),
  /** Nombre del permiso («Ver ventas»). */
  name: z.string(),
  /** Grupo del permiso (la cabecera de la columna: «Ventas»). */
  group: z.string().default(""),
  /** El permiso no se puede cambiar (viene dado por el sistema). */
  locked: z.boolean().default(false),
});
export type Permission = z.infer<typeof PermissionSchema>;

/** La asignacion de un permiso a un rol (el estado de la celda). */
export const AssignmentSchema = z.object({
  /** Id del rol. */
  role_id: z.string(),
  /** Id del permiso. */
  permission_id: z.string(),
  /** Estado de la celda: `granted` (concedido) o `denied` (denegado). */
  state: z.enum(CELL_STATES).default("denied"),
});
export type Assignment = z.infer<typeof AssignmentSchema>;

/** El estado de una celda. */
export type CellState = (typeof CELL_STATES)[number];

export const RolesSchema = z.array(RoleSchema);
export const PermissionsSchema = z.array(PermissionSchema);
export const AssignmentsSchema = z.array(AssignmentSchema);

/** Eventos del componente: `declare static events` en la clase. */
export type PermissionMatrixEventos = {
  /** Cambio de una celda: la app lo guarda en su base de datos y lo audita. */
  "iswc-permission-matrix-change": {
    role_id: string;
    role: string;
    permission_id: string;
    permission: string;
    previous: CellState;
    state: CellState;
    actor: string;
    date: string;
  };
};

/**
 * pivot-tabla.schemas.ts — tipos de la tabla dinamica (el modo `pivot` de `<iswc-data-grid>`).
 */

/** Agregaciones de la tabla dinamica. */
export type PivotAgg = 'sum' | 'avg' | 'count' | 'min' | 'max';

/** Opciones del calculo: que campo es la fila, que campo es la columna y que medida se agrega. */
export type PivotTableOptions = {
  rowsField: string;
  colsField: string;
  measure: string | null;
  agg: PivotAgg;
};

/** Una celda de la tabla dinamica (el valor agregado del cruce, o `null` si ese cruce no tiene filas). */
export type PivotCell = { row: string; col: string; value: number | null };

/** El resultado del calculo: las dimensiones, las celdas y los totales. */
export type PivotTable = {
  rows: string[];
  cols: string[];
  cells: Map<string, number | null>;
  rowTotals: Record<string, number | null>;
  colTotals: Record<string, number | null>;
  grandTotal: number | null;
};

/**
 * pivot-table.preview.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const CellClickDetailSchema = z.object({
  row: z.string(),
  col: z.string(),
  value: z.unknown(),
});
export type CellClickDetail = z.infer<typeof CellClickDetailSchema>;

/**
 * pivot-table.schemas.ts — tipos de `<iswc-pivot-table>` (el puente de `<iswc-data-grid mode="pivot">`).
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type PivotTableEventos = { 'iswc-cell-click': { row: string; col: string; value: unknown } };

/**
 * purchase-order.schemas.ts — los tipos de la orden de compra (Zod) y el tipo de sus eventos.
 *
 * Una orden de compra es un proveedor, una fecha, un estado y sus lineas (el insumo, la cantidad,
 * el precio unitario y la unidad). El total es la suma de las lineas (cantidad x precio unitario).
 */

/** Un proveedor (a quien se le compra). */
export const ProveedorSchema = z.object({
  id: z.string().min(1),
  nombre: z.string().default(''),
  contacto: z.string().default(''),
  nit: z.string().default(''),
});

/** Los proveedores (los que se pueden elegir en la orden). */
export const ProveedoresSchema = z.array(ProveedorSchema);

/** Una linea de la orden (el insumo y cuanto se pide). */
export const LineaOrdenSchema = z.object({
  id: z.string().default(''),
  insumo: z.string().min(1),
  cantidad: z.number().default(0),
  precio: z.number().default(0),
  unidad: z.string().default(''),
});

/** Los estados de una orden de compra. */
export const ESTADOS_ORDEN = ['borrador', 'enviada', 'recibida'] as const;

/** Una orden de compra (con sus lineas y su total). */
export const OrdenCompraSchema = z.object({
  id: z.string().default(''),
  proveedor_id: z.string().default(''),
  proveedor: z.string().default(''),
  fecha: z.string().default(''),
  estado: z.enum(ESTADOS_ORDEN).default('borrador'),
  lineas: z.array(LineaOrdenSchema).default([]),
  total: z.number().default(0),
});

/** Las ordenes de compra (la lista). */
export const OrdenesCompraSchema = z.array(OrdenCompraSchema);

export type Proveedor = z.infer<typeof ProveedorSchema>;
export type LineaOrden = z.infer<typeof LineaOrdenSchema>;
export type OrdenCompra = z.infer<typeof OrdenCompraSchema>;

/** Los eventos de la orden de compra. */
export type PurchaseOrderEventos = {
  /** Se guardo una orden (quien escucha la guarda en la base de datos). */
  'iswc-purchase-order-save': {
    id: string;
    proveedor_id: string;
    proveedor: string;
    fecha: string;
    estado: string;
    lineas: LineaOrden[];
    total: number;
  };
  /** No se pudo guardar la orden (y por que). */
  'iswc-purchase-order-error': { motivo: string };
  /** Se abrio una orden de la lista. */
  'iswc-purchase-order-select': { id: string; orden: OrdenCompra };
};

/**
 * recipe-editor.schemas.ts — los tipos del escandallo (Zod) y el tipo de sus eventos.
 *
 * Una linea del escandallo es un insumo de la receta: cuanto se usa, en que unidad y a que costo
 * unitario. El `costo_unitario` es el costo de UNA unidad del insumo (la misma unidad de la linea),
 * de modo que el subtotal de la linea es `cantidad x costo_unitario`.
 */

/** Una linea del escandallo (un insumo de la receta). */
export const LineaEscandalloSchema = z.object({
  id: z.string().default(''),
  insumo_id: z.string().default(''),
  nombre: z.string().default(''),
  unidad: z.string().default(''),
  cantidad: z.number().default(0),
  costo_unitario: z.number().default(0),
});

/** El catalogo de insumos (lo que se puede agregar al escandallo). */
export const InsumoCatalogoSchema = z.object({
  id: z.string().min(1),
  nombre: z.string().default(''),
  unidad: z.string().default(''),
  costo_unitario: z.number().default(0),
});

/** Las lineas del escandallo (la lista que edita el componente). */
export const LineasEscandalloSchema = z.array(LineaEscandalloSchema);

/** El catalogo de insumos (la lista para elegir). */
export const CatalogoInsumosSchema = z.array(InsumoCatalogoSchema);

export type Linea = z.infer<typeof LineaEscandalloSchema>;
export type InsumoCatalogo = z.infer<typeof InsumoCatalogoSchema>;

/** El escandallo completo: las lineas y los totales que calcula el componente. */
export type Escandallo = {
  lineas: Linea[];
  rendimiento: number;
  precioVenta: number;
  costoTotal: number;
  costoPorcion: number;
  margen: number;
  margenPorcentaje: number;
};

/** Los eventos del editor de recetas: el cambio y el guardado. */
export type RecipeEditorEventos = {
  'iswc-recipe-change': Escandallo;
  'iswc-recipe-save': Escandallo;
};

/**
 * report-filters.schemas.ts — props de `<iswc-report-filters>`.
 */

/** Los periodos cortos que calcula el propio componente (el rango por defecto). */
export const REPORT_PERIODOS = ["hoy", "7d", "30d", "mes", "anio", "personal"] as const;
const ReportPeriodoSchema = z.enum(REPORT_PERIODOS);
export type ReportPeriodo = z.infer<typeof ReportPeriodoSchema>;

/** Una opción de un filtro (local, canal, usuario o turno): su id y su nombre visible. */
export const ReportOpcionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
});
export type ReportOpcion = z.infer<typeof ReportOpcionSchema>;

/** El rango de fechas aplicado. */
export const ReportRangoSchema = z.object({
  desde: z.string(),
  hasta: z.string(),
});
export type ReportRango = z.infer<typeof ReportRangoSchema>;

/** Un filtro aplicado: su clave, su etiqueta y el valor (con su texto visible). */
export const ReportAplicadoSchema = z.object({
  clave: z.enum(["rango", "local", "canal", "usuario", "turno"]),
  etiqueta: z.string(),
  valor: z.string(),
  texto: z.string(),
});
export type ReportAplicado = z.infer<typeof ReportAplicadoSchema>;

export const ReportFiltersPropsSchema = z.object({
  /** Título del grupo de filtros (lo lee el `aria-label`). */
  titulo: z.string(),
  /** Periodo corto: el componente calcula el rango (salvo `personal`). */
  periodo: ReportPeriodoSchema,
  /** Inicio del rango (ISO `aaaa-mm-dd`); con `periodo: personal` manda sobre el periodo. */
  desde: z.string(),
  /** Fin del rango (ISO `aaaa-mm-dd`). */
  hasta: z.string(),
  /** Ids de los locales (separados por comas). */
  locales: z.string(),
  /** Nombres visibles de los locales (mismo orden que `locales`). */
  localLabels: z.string(),
  /** Ids de los canales (separados por comas). */
  canales: z.string(),
  /** Nombres visibles de los canales (mismo orden que `canales`). */
  canalLabels: z.string(),
  /** Ids de los usuarios (separados por comas). */
  usuarios: z.string(),
  /** Nombres visibles de los usuarios (mismo orden que `usuarios`). */
  usuarioLabels: z.string(),
  /** Ids de los turnos (separados por comas). */
  turnos: z.string(),
  /** Nombres visibles de los turnos (mismo orden que `turnos`). */
  turnoLabels: z.string(),
  /** Valores iniciales de los filtros (`"local=l1,canal=pos"`). */
  valores: z.string(),
});
export type ReportFiltersProps = z.infer<typeof ReportFiltersPropsSchema>;

/** El conjunto de filtros aplicados (lo que emite el componente). */
export const ReportFiltrosSchema = z.object({
  rango: ReportRangoSchema,
  periodo: ReportPeriodoSchema,
  local: z.string(),
  canal: z.string(),
  usuario: z.string(),
  turno: z.string(),
});
export type ReportFiltros = z.infer<typeof ReportFiltrosSchema>;

/** Eventos del componente: `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type ReportFiltersEventos = {
  "iswc-report-filters-change": {
    rango: ReportRango;
    periodo: ReportPeriodo;
    local: string;
    canal: string;
    usuario: string;
    turno: string;
    filtros: ReportFiltros;
    aplicados: ReportAplicado[];
    resumen: string;
  };
};

/**
 * spreadsheet.schemas.ts — contrato de datos de <iswc-spreadsheet>: documento persistible
 * (`iswc-spreadsheet/v1`), estilos, reglas y detalles de eventos.
 *
 * Los tipos del árbol de fórmulas viven en utils/spreadsheet/parser.ts porque son internos
 * y recursivos; aquí solo está lo que cruza la frontera del componente.
 */

const BorderSideSchema = z.object({ style: z.enum(['thin', 'medium', 'thick', 'dashed', 'dotted', 'double']), color: z.string().optional() });
export type BorderSide = z.infer<typeof BorderSideSchema>;

const CellStyleSchema = z.object({
  bold: z.boolean(), italic: z.boolean(), underline: z.boolean(), strike: z.boolean(),
  color: z.string(), bg: z.string(), font: z.string(), size: z.number(),
  align: z.enum(['left', 'center', 'right']), valign: z.enum(['top', 'middle', 'bottom']),
  wrap: z.boolean(), indent: z.number(), numFmt: z.string(),
  borderTop: BorderSideSchema, borderRight: BorderSideSchema, borderBottom: BorderSideSchema, borderLeft: BorderSideSchema,
}).partial();
export type CellStyle = z.infer<typeof CellStyleSchema>;

const CellDocSchema = z.object({
  v: z.union([z.number(), z.string(), z.boolean()]).optional(),
  f: z.string().optional(),
  s: CellStyleSchema.optional(),
  c: z.string().optional(),
  l: z.string().optional(),
});
export type CellDoc = z.infer<typeof CellDocSchema>;

const CfStyleSchema = z.object({ color: z.string(), bg: z.string(), bold: z.boolean(), italic: z.boolean() }).partial();
export type CfStyle = z.infer<typeof CfStyleSchema>;

const CfRuleSchema = z.object({
  id: z.string(),
  range: z.string(),
  type: z.enum(['cell', 'text', 'formula', 'top', 'bottom', 'aboveAverage', 'belowAverage', 'duplicate', 'unique', 'blank', 'colorScale', 'dataBar', 'iconSet']),
  op: z.enum(['gt', 'lt', 'gte', 'lte', 'eq', 'ne', 'between']).optional(),
  a: z.string().optional(),
  b: z.string().optional(),
  rank: z.number().optional(),
  colors: z.array(z.string()).optional(),
  icons: z.enum(['arrows', 'dots', 'flags']).optional(),
  style: CfStyleSchema.optional(),
  stop: z.boolean().optional(),
});
export type CfRule = z.infer<typeof CfRuleSchema>;

const ValidationRuleSchema = z.object({
  id: z.string(),
  range: z.string(),
  type: z.enum(['list', 'whole', 'decimal', 'date', 'textLength', 'custom']),
  op: z.enum(['between', 'notBetween', 'eq', 'ne', 'gt', 'lt', 'gte', 'lte']).optional(),
  a: z.string().optional(),
  b: z.string().optional(),
  allowBlank: z.boolean().optional(),
  severity: z.enum(['stop', 'warning', 'info']).optional(),
  message: z.string().optional(),
  prompt: z.string().optional(),
});
export type ValidationRule = z.infer<typeof ValidationRuleSchema>;

const FilterColumnSchema = z.object({
  values: z.array(z.string()).optional(),
  op: z.enum(['contains', 'notContains', 'eq', 'ne', 'gt', 'lt', 'gte', 'lte', 'begins', 'ends', 'blank', 'notBlank']).optional(),
  a: z.string().optional(),
});
export type FilterColumn = z.infer<typeof FilterColumnSchema>;

const AutoFilterSchema = z.object({ range: z.string(), columns: z.record(z.string(), FilterColumnSchema) });
export type AutoFilter = z.infer<typeof AutoFilterSchema>;

const ChartDefSchema = z.object({
  id: z.string(),
  type: z.enum(['bar', 'line', 'pie', 'doughnut', 'scatter', 'radar']),
  range: z.string(),
  title: z.string().optional(),
  x: z.number(), y: z.number(), w: z.number(), h: z.number(),
  horizontal: z.boolean().optional(),
  stacked: z.boolean().optional(),
});
export type ChartDef = z.infer<typeof ChartDefSchema>;

const SheetDocSchema = z.object({
  name: z.string(),
  rows: z.number().optional(),
  cols: z.number().optional(),
  cells: z.record(z.string(), CellDocSchema).optional(),
  colWidths: z.record(z.string(), z.number()).optional(),
  rowHeights: z.record(z.string(), z.number()).optional(),
  hiddenRows: z.array(z.number()).optional(),
  hiddenCols: z.array(z.number()).optional(),
  merges: z.array(z.string()).optional(),
  freeze: z.object({ rows: z.number(), cols: z.number() }).optional(),
  cf: z.array(CfRuleSchema).optional(),
  validations: z.array(ValidationRuleSchema).optional(),
  filter: AutoFilterSchema.optional(),
  charts: z.array(ChartDefSchema).optional(),
  tabColor: z.string().optional(),
  hidden: z.boolean().optional(),
  gridlines: z.boolean().optional(),
});
export type SheetDoc = z.infer<typeof SheetDocSchema>;

const MacroDefSchema = z.object({ name: z.string(), code: z.string(), shortcut: z.string().optional(), button: z.boolean().optional() });
export type MacroDef = z.infer<typeof MacroDefSchema>;

const NameDocSchema = z.object({ name: z.string(), ref: z.string() });

const WorkbookDocSchema = z.object({
  $schema: z.literal('iswc-spreadsheet/v1').optional(),
  sheets: z.array(SheetDocSchema).min(1),
  names: z.array(NameDocSchema).optional(),
  macros: z.array(MacroDefSchema).optional(),
  active: z.number().optional(),
});
export type WorkbookDoc = z.infer<typeof WorkbookDocSchema>;

const SpreadsheetChangeDetailSchema = z.object({
  row: z.number(), col: z.number(), raw: z.union([z.string(), z.number()]), value: z.union([z.string(), z.number()]),
  sheet: z.string().optional(), cells: z.number().optional(),
});
export type SpreadsheetChangeDetail = z.infer<typeof SpreadsheetChangeDetailSchema>;

const SpreadsheetSelectDetailSchema = z.object({
  row: z.number(), col: z.number(), value: z.union([z.string(), z.number()]),
  range: z.string().optional(), sheet: z.string().optional(),
});
export type SpreadsheetSelectDetail = z.infer<typeof SpreadsheetSelectDetailSchema>;

/** Valida un documento externo. Devuelve el documento o null si no cumple el contrato. */
export function parseWorkbookDoc(input: unknown): WorkbookDoc | null {
  const r = WorkbookDocSchema.safeParse(input);
  return r.success ? r.data : null;
}

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type SpreadsheetEventos = { 'iswc-change': SpreadsheetChangeDetail; 'iswc-select': SpreadsheetSelectDetail };

/**
 * stat-group.schemas.ts — props de `<iswc-stat-group>`.
 */

/** El filtro activo de la vista: qué datos se están mirando. */
export const StatGroupFiltroSchema = z.object({
  /** Identificador del filtro: los indicadores con otro `filtroId` no se pintan. */
  id: z.string().default(""),
  /** Nombre del filtro («Local», «Canal»…). */
  etiqueta: z.string().default(""),
  /** Valor activo del filtro («Centro», «Delivery»…). */
  valor: z.string().default(""),
});
export type StatGroupFiltro = z.infer<typeof StatGroupFiltroSchema>;

/** Los dos periodos que se comparan: el actual y el anterior. */
export const StatGroupPeriodoSchema = z.object({
  /** Etiqueta del periodo actual («diciembre 2026»). */
  actual: z.string().default(""),
  /** Etiqueta del periodo anterior («noviembre 2026»). */
  anterior: z.string().default(""),
});
export type StatGroupPeriodo = z.infer<typeof StatGroupPeriodoSchema>;

/** Un indicador: lo que pinta un `iswc-stat`. El `id` identifica la celda entre refrescos. */
export const StatGroupItemSchema = z.object({
  id: z.string(),
  label: z.string(),
  value: z.string(),
  /** Valor del periodo anterior, ya formateado por la app («1.250.000»). */
  previousValue: z.string().default(""),
  /** Valor actual en número: con `previous` el grupo calcula la variación. */
  actual: z.number().nullable().default(null),
  /** Valor del periodo anterior en número: con `actual` el grupo calcula la variación. */
  previous: z.number().nullable().default(null),
  helper: z.string().default(""),
  icon: z.string().default(""),
  color: z.enum(["brand", "neutral", "success", "warning", "danger"]).default("brand"),
  trend: z.string().default(""),
  trendDirection: z.enum(["up", "down", "flat", ""]).default(""),
  /** A qué filtro pertenece el indicador: vacío = sirve para todos los filtros. */
  filtroId: z.string().default(""),
});
export type StatGroupItem = z.infer<typeof StatGroupItemSchema>;

export const StatGroupPropsSchema = z.object({
  /** `null` pinta esqueletos: los datos aún no llegan. */
  items: z.array(StatGroupItemSchema).nullable(),
  esqueletos: z.number().int().nonnegative(),
  /** `auto` compara solo los indicadores que tienen periodo anterior; `periodo` lo exige; `ninguna` no compara. */
  comparacion: z.enum(["auto", "periodo", "ninguna"]).default("auto"),
  /** Etiquetas de los dos periodos que se comparan. */
  periodo: StatGroupPeriodoSchema.nullable().default(null),
  /** El filtro activo: el grupo solo pinta los indicadores de ese filtro. */
  filtro: StatGroupFiltroSchema.nullable().default(null),
  /** Título del grupo (encabezado). */
  titulo: z.string().default(""),
});
export type StatGroupProps = z.infer<typeof StatGroupPropsSchema>;

/**
 * stat.schemas.ts — props de `<iswc-stat>`.
 */

export const StatPropsSchema = z.object({
  label: z.string().default(""),
  /** Texto de la cifra principal. */
  value: z.string().default(""),
  helper: z.string().default(""),
  /** Texto de la variación («+12,5 %»). */
  trend: z.string().default(""),
  trendDirection: z.enum(["up", "down", "flat", ""]).default(""),
  icon: z.string().default(""),
  color: z.enum(["brand", "neutral", "text", "success", "warning", "danger"]).default("brand"),
  /** Cifra del periodo anterior («1.250.000»). */
  previousValue: z.string().default(""),
  /** Etiqueta del periodo anterior («noviembre 2026»). */
  previousLabel: z.string().default(""),
});
export type StatProps = z.infer<typeof StatPropsSchema>;

/**
 * stock-count.schemas.ts — los tipos de la toma de inventario (Zod) y el tipo de sus eventos.
 *
 * Una toma de inventario es una bodega, una fecha y sus lineas (el insumo, la existencia, el conteo
 * y la diferencia). La diferencia es el conteo menos la existencia: si es negativa falta mercaderia
 * (faltante) y si es positiva sobra (sobrante).
 */

/** Una existencia: lo que hay de un insumo en la bodega que se cuenta. */
export const ExistenciaSchema = z.object({
  id: z.string().min(1),
  nombre: z.string().default(''),
  unidad: z.string().default(''),
  cantidad: z.number().default(0),
});
export type Existencia = z.infer<typeof ExistenciaSchema>;

/** Las existencias (una por insumo). */
export const ExistenciasSchema = z.array(ExistenciaSchema);

/** Un conteo ya tomado (el insumo y lo que se conto). */
export const ConteoSchema = z.object({
  id: z.string().min(1),
  conteo: z.number().default(0),
});
export type Conteo = z.infer<typeof ConteoSchema>;

/** Los conteos ya tomados. */
export const ConteosSchema = z.array(ConteoSchema);

/** El tipo de una linea: sin contar, contada, faltante o sobrante. */
export const TIPOS_LINEA = ['sin-contar', 'contado', 'faltante', 'sobrante'] as const;
export type TipoLinea = (typeof TIPOS_LINEA)[number];

/** Una linea de la toma: el insumo, la existencia, el conteo y la diferencia. */
export const LineaTomaSchema = z.object({
  id: z.string().min(1),
  nombre: z.string().default(''),
  unidad: z.string().default(''),
  existencia: z.number().default(0),
  conteo: z.number().default(0),
  diferencia: z.number().default(0),
  tipo: z.enum(TIPOS_LINEA).default('sin-contar'),
});
export type LineaToma = z.infer<typeof LineaTomaSchema>;

/** Las lineas de la toma (las que van al ajuste). */
export const LineasTomaSchema = z.array(LineaTomaSchema);

/** Los eventos de la toma de inventario. */
export type StockCountEventos = {
  /** Se conto un insumo (quien escucha lo guarda en la base de datos). */
  'iswc-stock-count-count': {
    insumo_id: string;
    insumo: string;
    conteo: number;
    diferencia: number;
  };
  /** Se genero el ajuste (quien escucha lo guarda en la base de datos). */
  'iswc-stock-count-adjust': {
    id: string;
    fecha: string;
    bodega: string;
    lineas: LineaToma[];
    total_lineas: number;
    faltantes: number;
    sobrantes: number;
    diferencia_neta: number;
  };
  /** No se pudo generar el ajuste (y por que). */
  'iswc-stock-count-error': { motivo: string };
};

/**
 * stock-level.schemas.ts — props y eventos de `<iswc-stock-level>`.
 */

/** El estado del nivel: por debajo del mínimo (bajo), por debajo del aviso (alerta) o correcto (ok). */
export const StockLevelEstadoSchema = z.enum(["ok", "alerta", "bajo"]);
export type StockLevelEstado = z.infer<typeof StockLevelEstadoSchema>;

export const StockLevelPropsSchema = z.object({
  /** Nombre del insumo (la etiqueta visible). */
  etiqueta: z.string(),
  /** Nivel actual de existencias. */
  cantidad: z.number(),
  /** Nivel mínimo: por debajo de él el estado es `bajo`. */
  minimo: z.number(),
  /** Nivel de aviso: por debajo de él el estado es `alerta` (si es mayor que el mínimo). */
  alerta: z.number(),
  /** Unidad de medida (`kg`, `u`, `L`…). */
  unidad: z.string(),
  /** Decimales con los que se muestra el nivel. */
  decimales: z.number(),
});
export type StockLevelProps = z.infer<typeof StockLevelPropsSchema>;

/** Eventos del componente: `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type StockLevelEventos = {
  "iswc-stock-level-change": {
    etiqueta: string;
    cantidad: number;
    minimo: number;
    alerta: number;
    unidad: string;
    estado: StockLevelEstado;
    estadoTexto: string;
  };
};

/**
 * trace-log.schemas.ts — props de `<iswc-trace-log>`.
 */

const TraceNivelSchema = z.enum(["debug", "info", "warn", "error"]);
export type TraceNivel = z.infer<typeof TraceNivelSchema>;

/** La respuesta de un webhook: el estado HTTP, su cuerpo (si lo devolvió) y cuánto tardó. */
const TraceResultadoSchema = z.object({
  estado: z.number().int(),
  cuerpo: z.json().optional(),
  ms: z.number().int().nonnegative().optional(),
});
export type TraceResultado = z.infer<typeof TraceResultadoSchema>;

/** Un paso del proceso: `ms` desde el inicio, nivel, etapa, mensaje y, si los hay, su duración y sus datos. */
const TraceEventoSchema = z.object({
  seq: z.number().int().nonnegative(),
  ts: z.string(),
  ms: z.number().int().nonnegative(),
  nivel: TraceNivelSchema,
  etapa: z.string().min(1),
  mensaje: z.string(),
  dur: z.number().int().nonnegative().optional(),
  datos: z.record(z.string(), z.json()).optional(),
  /** `webhook`: el paso es una llamada saliente y lleva carga útil y resultado. */
  tipo: z.enum(["paso", "webhook"]).optional(),
  /** A dónde va el webhook (URL o nombre de la integración). */
  destino: z.string().optional(),
  /** La carga útil que se envió. */
  carga: z.json().optional(),
  /** La respuesta que volvió. */
  resultado: TraceResultadoSchema.optional(),
});
export type TraceEvento = z.infer<typeof TraceEventoSchema>;

const TraceFiltroSchema = z.enum(["todo", "info", "warn", "error"]);
export type TraceFiltro = z.infer<typeof TraceFiltroSchema>;

/** Textos visibles; cada clave reemplaza la de por defecto. */
const TraceTextosSchema = z.object({
  evento: z.string(),
  eventos: z.string(),
  aviso: z.string(),
  avisos: z.string(),
  error: z.string(),
  errores: z.string(),
  enVivo: z.string(),
  filtrar: z.string(),
  todo: z.string(),
  info: z.string(),
  warn: z.string(),
  soloErrores: z.string(),
  copiar: z.string(),
  listado: z.string(),
  datos: z.string(),
  carga: z.string(),
  resultado: z.string(),
  webhook: z.string(),
  vacio: z.string(),
});
export type TraceTextos = z.infer<typeof TraceTextosSchema>;

export const TraceLogPropsSchema = z.object({
  eventos: z.array(TraceEventoSchema),
  /** Título de la cabecera. */
  titulo: z.string(),
  filtro: TraceFiltroSchema,
  /** Nace desplegada. */
  abierto: z.boolean(),
  /** El proceso sigue en curso: despliega la traza y marca el último paso. */
  enVivo: z.boolean(),
  textos: TraceTextosSchema.partial(),
});
export type TraceLogProps = z.infer<typeof TraceLogPropsSchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type TraceLogEventos = { 'iswc-trace-copy': { json: string } };

/**
 * transfer.schemas.ts — tipos de `<iswc-transfer>`.
 */

/** Filtros activos: atributo del item → valor elegido (vacío = todos). */
export type TransferFilters = Record<string, string>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type TransferEventos = {
  'iswc-transfer-change': { source: number; target: number; values: string[]; item?: HTMLElement; filters: TransferFilters; sourceLocal: string; targetLocal: string };
  'iswc-transfer-filter': { attributes: string[]; filters: TransferFilters; visible: number };
  'iswc-transfer-local-change': { source: string; target: string; panel: 'source' | 'target' };
  'iswc-transfer-send': { origen: string; destino: string; items: string[] };
};

/**
 * unit-converter.schemas.ts — los tipos del convertidor de unidades (Zod) y el tipo de sus eventos.
 *
 * Una unidad de medida es la de un insumo: su `factor` dice cuántas unidades BASE representa una de
 * ella (1 kg son 1000 g: el factor del kg es 1000 y el de la unidad base, 1).
 */

/** La unidad de medida de un insumo. */
export const UnidadSchema = z.object({
  id: z.string().min(1),
  nombre: z.string().default(''),
  abreviatura: z.string().default(''),
  factor: z.number().positive(),
});

/** Las unidades de un mismo insumo (la lista que convierte el componente). */
export const UnidadesSchema = z.array(UnidadSchema);

export type Unidad = z.infer<typeof UnidadSchema>;

/** La conversión que avisa el componente: la cantidad, sus unidades y el resultado. */
export type UnitConverterEventos = {
  'iswc-unit-convert': {
    value: number;
    from: string;
    to: string;
    result: number;
    factor: number;
    rendimiento: number;
    porRendimiento: number | null;
  };
};

/**
 * warehouse-tree.schemas.ts — los tipos del arbol de bodegas (Zod) y el tipo de sus eventos.
 *
 * Una bodega puede estar dentro de otra (`padre`: el id de la bodega que la contiene). El stock
 * son las existencias de un insumo en una bodega (`bodega_id`, `insumo_id`, `cantidad`, `unidad`
 * y el `minimo` que avisa cuando la existencia se queda corta).
 */

/** Una bodega (una hoja del arbol). */
export const BodegaSchema = z.object({
  id: z.string().min(1),
  nombre: z.string().default(''),
  /** El id de la bodega que la contiene (vacio = bodega raiz). */
  padre: z.string().default(''),
  orden: z.number().default(0),
  tipo: z.string().default(''),
  activo: z.boolean().default(true),
});

/** Las bodegas (el arbol, en plano: cada una dice quien es su padre). */
export const BodegasSchema = z.array(BodegaSchema);

/** Las existencias de un insumo en una bodega. */
export const StockSchema = z.object({
  id: z.string().min(1),
  bodega_id: z.string().default(''),
  insumo_id: z.string().default(''),
  insumo: z.string().default(''),
  cantidad: z.number().default(0),
  unidad: z.string().default(''),
  /** La existencia minima: por debajo de ella la bodega queda en corto. */
  minimo: z.number().default(0),
});

/** Las existencias (las de todas las bodegas). */
export const StockSchemaLista = z.array(StockSchema);

export type Bodega = z.infer<typeof BodegaSchema>;
export type Stock = z.infer<typeof StockSchema>;

/** Los eventos del arbol de bodegas. */
export type WarehouseTreeEventos = {
  /** Se eligio una bodega del arbol. */
  'iswc-warehouse-select': { id: string; nombre: string; bodega: Bodega };
  /** Se pidio un traspaso entre dos bodegas (quien escucha lo guarda en la base de datos). */
  'iswc-warehouse-transfer': {
    origen: string;
    destino: string;
    insumo_id: string;
    insumo: string;
    cantidad: number;
    unidad: string;
  };
  /** El traspaso no se pudo hacer (y por que). */
  'iswc-warehouse-error': { motivo: string };
};
