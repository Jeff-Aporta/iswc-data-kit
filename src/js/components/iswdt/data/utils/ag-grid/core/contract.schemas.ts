// @contexto INDICE.md · src/components/data/README.md
/** Tipos de contrato.ts. */

import type { ColumnFilter, ColumnState, DisplayRow, GridApi, GridState, RowData, RowNode } from '../../../schemas/datagrid-types.schemas.ts';

export type Desinstalar = () => void;

type InstalarPlugin = (grid: GridHost) => Desinstalar | void;

export type GridPlugin = { nombre: string; install: InstalarPlugin };

/** Nombres de AG Grid tal cual (columnDefs, rowData, defaultColDef, ...); el host los normaliza. */
export type GridOptions = Record<string, unknown>;

/** ColDef con nombres de AG Grid; siempre leer via `grid.defDe(col)`, ya fusionado con defaultColDef y columnTypes. */
export type ColDefAg = Record<string, unknown> & { field?: string; colId?: string; headerName?: string; };

export type CellContext = { grid: GridHost; col: ColumnState; def: ColDefAg; node: RowNode | null; data: RowData | null; value: unknown; texto: string; rowIndex: number; params: Record<string, unknown>; };

/** Devuelve HTML ya escapado. `grid.escapar()` para valores del usuario. */
export type CellRenderer = (ctx: CellContext) => string;

/** Variante con ciclo de vida: `montar` se llama con la celda ya en el DOM; devuelve limpieza opcional. */
export type RendererMontable = { html: CellRenderer; montar?: (cell: HTMLElement, ctx: CellContext) => Desinstalar | void; };

/** Filtro de columna: `filtro` es el del FilterModel; `valor` ya pasa por filterValueGetter. */
export type FilterEvaluator = { tipo: string; coincide: (filtro: ColumnFilter | Record<string, unknown>, valor: unknown, texto: string, node: RowNode, col: ColumnState) => boolean; activo?: (filtro: unknown) => boolean; etiqueta?: (filtro: unknown, col: ColumnState) => string; };

type EtapaPipeline = 'filtrar' | 'ordenar' | 'agrupar' | 'aplanar';

/** `activo`: si devuelve false, una transaccion que solo actualiza filas no repite el pipeline por este transformador. */
export type RowsTransformer = { etapa: EtapaPipeline; depende: string[]; aplicar: (filas: unknown[], grid: GridHost) => unknown[]; activo?: () => boolean; };

/** Fila de display extra que aportan los plugins, ademas de group/leaf. */
export type ExtraRow = { kind: string; id: string; level: number; node?: RowNode; alto?: number; html?: string; montar?: (fila: HTMLElement) => Desinstalar | void; pegar?: 'arriba' | 'abajo'; };

/** `pegar`: fila siempre renderizada y sticky; el transformador `aplanar` la deja al inicio/final de la lista. */
export type RowDisplay = (DisplayRow & { pegar?: 'arriba' | 'abajo' }) | ExtraRow;

/** Modelo externo (infinite, serverSide, viewport). `filaEn` puede devolver null: el host pinta esqueleto y la pide con `asegurar`. */
export type RowsModel = { tipo: string; total: () => number; filaEn: (indice: number) => RowDisplay | null; asegurar: (desde: number, hasta: number) => void; refrescar?: (motivo: string) => void; destruir?: Desinstalar; };

export type MenuItem = { id?: string; texto?: string; icono?: string; atajo?: string; marcado?: boolean; deshabilitado?: boolean; separador?: boolean; hijos?: MenuItem[]; accion?: () => void; };

export type MenuContext = { tipo: 'columna' | 'contexto'; col: ColumnState | null; node: RowNode | null; value?: unknown; };

export type MenuProvider = (ctx: MenuContext) => MenuItem[];

export type SidePanel = { id: string; texto: string; icono: string; create: (grid: GridHost) => HTMLElement; alMostrar?: () => void; };

export type StatePanel = { id: string; alinear?: 'left' | 'center' | 'right'; create: (grid: GridHost) => HTMLElement; };

export type Exportador = { formato: string; texto: string; icono?: string; generar: (params: Record<string, unknown>) => Blob | Promise<Blob>; extension: string; };

export type Rect = { arriba: number; izquierda: number; ancho: number; alto: number; };

export type Flotante = { el: HTMLElement; open: (ancla: Element | Rect) => void; cerrar: () => void; };

export type Layer = 'rango' | 'edicion' | 'arrastre';

/** Zonas de montaje estables: `cabecera` (sticky, tras la fila de encabezados), `principal` (junto al viewport), `pie` y `estado` (dentro del pie). */
export type Zone = 'cabecera' | 'principal' | 'pie' | 'estado';

export type Decoracion = { clase?: string; prefijo?: string; titulo?: string; };

export type CellPresentation = { clases: string; estilo: string; titulo?: string; atributos?: string; };

export type RowPresentation = { clases: string; estilo: string; };

/** Celda direccionada: `indice` es de la lista de display, no del dato. */
export type CellRef = { indice: number; colId: string; };

export type CellEvent = CellRef & { evento: Event; node: RowNode | null; col: ColumnState; };

/** Devolver true detiene el procesamiento (el host no hace su comportamiento por defecto). */
export type KeyboardHandler = (e: KeyboardEvent, foco: CellRef | null) => boolean | void;

export type CellHandler = (ev: CellEvent) => boolean | void;

/** Lo unico que un plugin ve de la grilla. */
export type GridHost = { el: HTMLElement; shadow: ShadowRoot; /* opciones */ opcion: <T = unknown>(nombre: string, porDefecto?: T) => T; fijarOpcion: (nombre: string, valor: unknown) => void; alCambiarOpcion: (nombre: string, fn: (valor: unknown) => void) => Desinstalar; /* modelo */ modelo: () => GridApi | null; estado: () => GridState | null; columnas: () => ColumnState[]; columna: (colId: string) => ColumnState | null; defDe: (col: ColumnState) => ColDefAg; valor: (col: ColumnState, node: RowNode) => unknown; texto: (clave: string, porDefecto: string) => string; textoCelda: (col: ColumnState, node: RowNode) => string; filaEn: (indice: number) => RowDisplay | null; totalFilas: () => number; nodo: (id: string) => RowNode | null; /* rango de celdas (estilo Excel) */ fijarRangoCeldas: (ancla: { fila: string; col: string } | null, foco: { fila: string; col: string } | null) => void; rangoCeldas: () => { filas: string[]; columnas: string[]; celdas: { fila: string; col: string }[] }; enRangoCeldas: (fila: string, col: string) => boolean; fijarValor: (node: RowNode, colId: string, valor: unknown, origen?: string) => boolean; /* eventos */ emitir: (evento: string, detalle?: Record<string, unknown>) => void; on: (evento: string, fn: (detalle: Record<string, unknown>) => void) => Desinstalar; /* api publica */ exponer: (metodos: Record<string, (...args: never[]) => unknown>) => void; /* registros */ renderer: (nombre: string, r: CellRenderer | RendererMontable) => void; /** Valor solo para pintar (batch edit); nunca para ordenar, filtrar ni agrupar. */ fuenteValor: (fn: (col: ColumnState, node: RowNode) => { valor: unknown } | undefined) => Desinstalar; decorarCelda: (fn: (ctx: CellContext) => Decoracion | void) => Desinstalar; editor: (nombre: string, create: unknown) => void; filtro: (e: FilterEvaluator) => void; transformador: (t: RowsTransformer) => Desinstalar; modeloFilas: (tipo: string, create: (grid: GridHost) => RowsModel) => void; menu: (p: MenuProvider) => Desinstalar; panel: (p: SidePanel) => void; panelEstado: (p: StatePanel) => void; exportador: (e: Exportador) => void; /* interaccion */ teclado: (fn: KeyboardHandler) => Desinstalar; celdaAbajo: (fn: CellHandler) => Desinstalar; celdaClic: (fn: CellHandler) => Desinstalar; celdaDobleClic: (fn: CellHandler) => Desinstalar; foco: () => CellRef | null; enfocar: (ref: CellRef | null) => void; /* render */ em: (unidades: number) => string; escapar: (s: unknown) => string; capa: (nombre: Layer) => HTMLElement; zona: (nombre: Zone) => HTMLElement; flotante: (rol?: string) => Flotante; rectCelda: (ref: CellRef) => Rect | null; celdaDe: (ref: CellRef) => HTMLElement | null; asegurarVisible: (ref: CellRef) => void; pedirRender: () => void; recomputar: (dep?: string) => void; refrescarCeldas: (ids?: string[], colIds?: string[]) => void; alturaFila: (id: string, unidades: number) => void; };
