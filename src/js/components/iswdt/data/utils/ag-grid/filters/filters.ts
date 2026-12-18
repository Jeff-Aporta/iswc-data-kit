// @contexto INDICE.md · src/components/data/README.md
/**
 * filtros — Plugin de <iswc-ag-grid>: filtros de columna, quick, externo y avanzado,
 * orden, side bar, status bar, overlays, menus y api de paginacion.
 *
 * `instalar` corre en el constructor del host, antes de que haya modelo: lo que toca zonas
 * o estado espera al primer `pintado`. Desde ahi se escucha el modelo directamente.
 */
import { sortRows, esClicMulti, modeloTrasClic, initialSort } from './filters-sort.js';
import { pageSummary } from './filters-summary.js';
import { FilterEngine } from './filters-engine.js';
import { menuProvider } from './filters-menus.js';
import { AdvancedBar } from './filters-ui-advanced-bar.js';
import { SideBar } from './filters-ui-side-bar.js';
import { FloatingRow, FilterPopup } from './filters-ui-floating.js';
import { StatusBar, Overlays } from './filters-ui-footer-layers.js';
import { ColumnsPanel } from './filters-ui-columns-panel.js';
import type { SortColumn, SortItem, ModeloAvanzado, ColumnModel, FiltersModel } from './filters.schemas.js';
import type { ColumnState, RowNode } from '../../../schemas/datagrid-types.schemas.ts';
import type { Desinstalar, Flotante, GridHost } from '../core/contract.schemas.js';

function necesitaOrden(grid: GridHost, modelo: SortItem[]): boolean {
  if (grid.opcion('accentedSort') === true) return true;
  return modelo.some((s) => {
    if (s.type === 'absolute') return true;
    const col = grid.columna(s.colId);
    return col ? typeof grid.defDe(col)['comparator'] === 'function' : false;
  });
}

function columnaOrden(grid: GridHost, col: ColumnState): SortColumn {
  const comparador = grid.defDe(col)['comparator'] as SortColumn['comparador'];
  return { colId: col.colId, tipo: String(col.type ?? 'text'), comparador, valor: (n) => grid.valor(col, n as RowNode) };
}

/** Etapa `ordenar`: core ya ordeno; aqui lo que core no sabe, mas postSortRows. */
function aplicarOrden(grid: GridHost, filas: RowNode[]): RowNode[] {
  const modelo = (grid.estado()?.sortModel ?? []) as SortItem[];
  const acentos = grid.opcion('accentedSort') === true;
  const columnas = new Map(grid.columnas().map((c) => [c.colId, columnaOrden(grid, c)]));
  const ordenadas = necesitaOrden(grid, modelo) ? sortRows(filas, modelo, columnas, acentos) : filas;
  const post = grid.opcion<((p: { nodes: RowNode[] }) => void) | undefined>('postSortRows');
  if (typeof post !== 'function') return ordenadas;
  const nodes = [...ordenadas];
  post({ nodes });
  return nodes;
}

function ordenarPorClic(grid: GridHost, colId: string, evento: Partial<MouseEvent> = {}): void {
  const col = grid.columna(colId);
  const m = grid.modelo();
  if (!col?.sortable || !m) return;
  const opciones = { multiSortKey: grid.opcion('multiSortKey'), suppressMultiSort: grid.opcion('suppressMultiSort'), alwaysMultiSort: grid.opcion('alwaysMultiSort') };
  const orden = (grid.defDe(col)['sortingOrder'] ?? grid.opcion('sortingOrder')) as Array<string | null> | undefined;
  const actual = (grid.estado()?.sortModel ?? []) as SortItem[];
  m.setSortModel(modeloTrasClic(actual, colId, { multi: esClicMulti(evento, opciones), orden }));
  grid.recomputar('orden');
  grid.emitir('sortChanged', { source: 'uiColumnSorted', columns: [col] });
}

function exponerPaginacion(grid: GridHost): void {
  const resumen = (): ReturnType<typeof pageSummary> => {
    const e = grid.estado();
    return pageSummary(e?.page ?? 0, e?.pageSize ?? 1, e?.displayRows.length ?? 0);
  };
  const ir = (n: number): void => {
    grid.modelo()?.setPage(Math.max(0, Math.min(n, Math.max(0, resumen().paginas - 1))));
    grid.emitir('paginationChanged', { newPage: true, newPageSize: false, newData: false, animate: false });
  };
  grid.exponer({
    paginationGoToPage: ir,
    paginationGoToFirstPage: () => ir(0),
    paginationGoToLastPage: () => ir(resumen().paginas - 1),
    paginationGoToNextPage: () => ir(resumen().pagina + 1),
    paginationGoToPreviousPage: () => ir(resumen().pagina - 1),
    paginationGetCurrentPage: () => resumen().pagina,
    paginationGetTotalPages: () => resumen().paginas,
    paginationGetPageSize: () => resumen().tam,
    paginationGetRowCount: () => resumen().total,
    paginationIsLastPageFound: () => true,
  });
}

function exponerFiltros(motor: FilterEngine, avanzada: AdvancedBar, popup: FilterPopup): void {
  const instancia = (clave: unknown): unknown => {
    const col = motor.col(clave);
    return col ? motor.instancia(col) : null;
  };
  motor.grid.exponer({
    getFilterModel: () => motor.getFilterModel(),
    setFilterModel: (m: FiltersModel | null) => motor.setFilterModel(m),
    getColumnFilterModel: (clave: unknown) => {
      const col = motor.col(clave);
      return col ? motor.modeloDe(col.colId) : null;
    },
    setColumnFilterModel: (clave: unknown, m: ColumnModel | null) => {
      const col = motor.col(clave);
      if (col) motor.setColumna(col.colId, m, 'api');
      return Promise.resolve();
    },
    getColumnFilterInstance: (clave: unknown) => Promise.resolve(instancia(clave)),
    isColumnFilterPresent: () => motor.isColumnFilterPresent(),
    isAnyFilterPresent: () => motor.isAnyFilterPresent(),
    destroyFilter: (clave: unknown) => {
      const col = motor.col(clave);
      if (col) motor.setColumna(col.colId, null, 'api');
    },
    onFilterChanged: () => motor.avisar([], 'api'),
    showColumnFilter: (clave: unknown) => {
      const col = motor.col(clave);
      if (col) popup.open(col.colId);
    },
    hideColumnFilter: () => popup.cerrar(),
    setQuickFilter: (t: string) => motor.setQuick(t),
    isQuickFilterPresent: () => motor.isQuickPresent(),
    getQuickFilter: () => motor.quick,
    resetQuickFilter: () => motor.resetCacheQuick(),
    getAdvancedFilterModel: () => motor.avanzado,
    setAdvancedFilterModel: (m: ModeloAvanzado | null) => {
      motor.setAvanzado(m);
      avanzada.refrescar();
    },
    showAdvancedFilterBuilder: () => avanzada.mostrarConstructor(),
    hideAdvancedFilterBuilder: () => avanzada.ocultarConstructor(),
  });
}

function exponerPaneles(grid: GridHost, lateral: SideBar, estado: StatusBar, overlays: Overlays): void {
  grid.exponer({
    isSideBarVisible: () => lateral.isSideBarVisible(),
    setSideBarVisible: (v: boolean) => lateral.setSideBarVisible(v),
    setSideBarPosition: (p: 'left' | 'right') => lateral.setSideBarPosition(p),
    openToolPanel: (id: string) => lateral.openToolPanel(id),
    closeToolPanel: () => lateral.closeToolPanel(),
    getOpenedToolPanel: () => lateral.getOpenedToolPanel(),
    isToolPanelShowing: () => lateral.isToolPanelShowing(),
    refreshToolPanel: () => lateral.refreshToolPanel(),
    getToolPanelInstance: (id: string) => lateral.getToolPanelInstance(id),
    getSideBar: () => lateral.getSideBar(),
    registrarPanelLateral: (p: Parameters<SideBar['registrar']>[0]) => lateral.registrar(p),
    registrarPanelEstado: (p: Parameters<StatusBar['registrar']>[0]) => estado.registrar(p),
    getStatusPanel: (key: string) => estado.getStatusPanel(key),
    showLoadingOverlay: () => overlays.showLoadingOverlay(),
    showNoRowsOverlay: () => overlays.showNoRowsOverlay(),
    hideOverlay: () => overlays.hideOverlay(),
  });
}

/** Column Chooser: el panel de columnas en un flotante junto al encabezado. */
function creadorChooser(grid: GridHost): (col: ColumnState) => void {
  let flotante: Flotante | null = null;
  return (col) => {
    // Si el grid expone el modal de columnas, se usa: el flotante queda como respaldo.
    const api = (grid.el as unknown as { api: Record<string, unknown> }).api;
    if (typeof api['abrirModalColumnas'] === 'function') {
      (api['abrirModalColumnas'] as () => void)();
      return;
    }
    flotante ??= grid.flotante('column-chooser');
    const panel = new ColumnsPanel(grid, { suppressRowGroups: true, suppressValues: true, suppressPivots: true, suppressPivotMode: true });
    flotante.el.replaceChildren(panel.el);
    flotante.open(grid.shadow.querySelector(`[role="columnheader"][data-col-id="${CSS.escape(col.colId)}"]`) ?? grid.el);
  };
}

/** Instala el plugin. Devuelve la limpieza. */
export function install(grid: GridHost): Desinstalar {
  const motor = new FilterEngine(grid);
  const popup = new FilterPopup(motor);
  const flotantes = new FloatingRow(motor, popup);
  const avanzada = new AdvancedBar(motor);
  const lateral = new SideBar(motor);
  const estado = new StatusBar(motor);
  const overlays = new Overlays(motor);
  const limpiar: Desinstalar[] = [];
  let arrancado = false;
  let pendiente = false;

  motor.abrirFiltro = (colId, ancla) => popup.open(colId, ancla);
  motor.alCambiar.add((colIds) => {
    popup.refrescar(colIds);
    lateral.refreshToolPanel(colIds);
  });
  limpiar.push(grid.transformador({ etapa: 'filtrar', depende: ['filtros'], aplicar: (filas) => motor.aplicar(filas as RowNode[]), activo: () => { const api = (grid.el as unknown as { api: Record<string, () => boolean> }).api; return api['isAnyFilterPresent']!() || api['isQuickFilterPresent']!(); } }));
  limpiar.push(grid.transformador({ etapa: 'ordenar', depende: ['orden'], aplicar: (filas) => aplicarOrden(grid, filas as RowNode[]), activo: () => false }));
  limpiar.push(grid.menu(menuProvider(motor, creadorChooser(grid))));
  exponerFiltros(motor, avanzada, popup);
  exponerPaneles(grid, lateral, estado, overlays);
  exponerPaginacion(grid);
  grid.exponer({ ordenarPorClic: (colId: string, ev: MouseEvent) => ordenarPorClic(grid, colId, ev) });

  const refrescar = (): void => {
    if (pendiente) return;
    pendiente = true;
    queueMicrotask(() => {
      pendiente = false;
      flotantes.pintar();
      estado.pintar();
      overlays.actualizar();
      lateral.refreshToolPanel();
    });
  };

  const arrancar = (): void => {
    const m = grid.modelo();
    if (arrancado || !m) return;
    arrancado = true;
    if (!grid.estado()?.sortModel.length) {
      const inicial = initialSort(grid.columnas().map((c) => ({ ...grid.defDe(c), colId: c.colId })));
      if (inicial.length) m.setSortModel(inicial);
    }
    const quick = grid.opcion('quickFilterText', '');
    if (quick) motor.setQuick(String(quick));
    limpiar.push(m.subscribe((_s: unknown, razon?: string) => { if (razon !== 'selection') refrescar(); else estado.pintar(); }));
    lateral.configurar(grid.opcion('sideBar'));
    estado.configurar(grid.opcion('statusBar'));
    avanzada.configurar(grid.opcion('enableAdvancedFilter') === true);
    refrescar();
  };

  limpiar.push(grid.on('pintado', () => {
    arrancar();
    flotantes.pintar();
  }));
  limpiar.push(grid.on('cellSelectionChanged', () => estado.pintar()));
  limpiar.push(grid.on('rangeSelectionChanged', () => estado.pintar()));
  limpiar.push(grid.alCambiarOpcion('sideBar', (v) => lateral.configurar(v)));
  limpiar.push(grid.alCambiarOpcion('statusBar', (v) => estado.configurar(v)));
  limpiar.push(grid.alCambiarOpcion('enableAdvancedFilter', (v) => avanzada.configurar(v === true)));
  limpiar.push(grid.alCambiarOpcion('quickFilterText', (v) => motor.setQuick(String(v ?? ''))));
  limpiar.push(grid.alCambiarOpcion('loading', () => overlays.actualizar()));
  limpiar.push(grid.alCambiarOpcion('floatingFilters', () => flotantes.pintar()));
  limpiar.push(grid.alCambiarOpcion('isExternalFilterPresent', () => grid.recomputar('filtros')));
  limpiar.push(grid.alCambiarOpcion('doesExternalFilterPass', () => grid.recomputar('filtros')));
  limpiar.push(grid.alCambiarOpcion('accentedSort', () => grid.recomputar('orden')));
  limpiar.push(grid.alCambiarOpcion('postSortRows', () => grid.recomputar('orden')));
  arrancar();

  return () => {
    for (const fn of limpiar) fn();
    popup.cerrar();
    flotantes.destruir();
    avanzada.destruir();
    lateral.destruir();
    estado.destruir();
    overlays.destruir();
  };
}
