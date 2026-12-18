// @contexto INDICE.md · src/components/data/README.md
/**
 * ag-grid/filtros-ui-panel-filtros — Filters Tool Panel: un acordeon con el filtro de cada columna.
 */
import { columnTree, filterColumnTree, columnSheets } from './filters-summary.js';
import { TEXTOS } from './filters-text.js';
import { iconButton, create, icono, inputDe } from './filters-ui-controls.js';
import { FilterPanel } from './filters-ui-filter-panel.js';
import type { FilterPanelInput, ColumnNode } from './filters.schemas.js';
import type { FilterEngine } from './filters-engine.js';
import type { ColumnState } from '../../../schemas/datagrid-types.schemas.ts';

export class FiltersPanel {
  el = create('div', 'iswc-ag-panel iswc-ag-filtros');
  #motor: FilterEngine;
  #p: Record<string, unknown>;
  #busca = '';
  #lista = create('div', 'iswc-ag-filtros__lista');
  #entradas = new Map<string, FilterPanelInput>();
  #abiertos = new Set<string>();
  #diseno: ColumnNode[] | null = null;
  #firma = '';

  constructor(motor: FilterEngine, parametros: Record<string, unknown> = {}) {
    this.#motor = motor;
    this.#p = parametros;
    const barra = create('div', 'iswc-ag-panel__barra');
    if (parametros['suppressExpandAll'] !== true) barra.append(iconButton('mdi:unfold-more-horizontal', this.#t('expandAllColumns'), () => this.expandFilters()), iconButton('mdi:unfold-less-horizontal', this.#t('collapseAllColumns'), () => this.collapseFilters()));
    if (parametros['suppressFilterSearch'] !== true) {
      barra.append(inputDe({ tipo: 'search', placeholder: this.#t('filterColumnsOoo'), aria: this.#t('filterColumnsOoo'), limpiable: true }, (v) => {
        this.#busca = v;
        this.#pintar();
      }));
    }
    if (barra.childElementCount) this.el.append(barra);
    this.el.append(this.#lista);
    this.refrescar();
  }

  #t(clave: string): string {
    return this.#motor.texto(clave, TEXTOS[clave] ?? clave);
  }

  #cols(): ColumnState[] {
    const grid = this.#motor.grid;
    return grid.columnas().filter((c) => this.#motor.typeOf(c) !== null && grid.defDe(c)['suppressFiltersToolPanel'] !== true);
  }

  #ids(): string[] {
    const cols = this.#cols();
    const validas = new Set(cols.map((c) => c.colId));
    const arbol = this.#diseno ?? cols.map((c) => ({ id: c.colId, etiqueta: c.headerName, colId: c.colId, hijos: [] }));
    const etiquetado = this.#diseno ? this.#conEtiquetas(arbol) : arbol;
    return columnSheets(filterColumnTree(etiquetado, this.#busca)).filter((id) => validas.has(id));
  }

  #conEtiquetas(nodos: ColumnNode[]): ColumnNode[] {
    return nodos.map((n) => ({ ...n, etiqueta: n.colId ? this.#motor.grid.columna(n.colId)?.headerName ?? n.etiqueta : n.etiqueta, hijos: this.#conEtiquetas(n.hijos) }));
  }

  #entrada(col: ColumnState): FilterPanelInput {
    const guardada = this.#entradas.get(col.colId);
    if (guardada) return guardada;
    const caja = create('section', 'iswc-ag-filtros__item');
    const buttonControl = create('button', 'iswc-ag-filtro__acordeon-boton');
    buttonControl.setAttribute('type', 'button');
    const flecha = icono('mdi:chevron-right');
    const punto = icono('mdi:filter');
    punto.classList.add('iswc-ag-filtros__punto');
    buttonControl.append(flecha, create('span', 'iswc-ag-filtros__nombre', col.headerName), punto);
    const cuerpo = create('div', 'iswc-ag-filtros__cuerpo');
    const e: FilterPanelInput = { col, caja, panel: null, cuerpo, flecha, buttonControl, punto };
    buttonControl.addEventListener('click', () => this.#fijarAbierto(e, !this.#abiertos.has(col.colId)));
    caja.append(buttonControl, cuerpo);
    this.#entradas.set(col.colId, e);
    this.#sincronizar(e);
    return e;
  }

  /** El PanelFiltro nace al abrir: leer el set de miles de filas por columna de golpe no escala. */
  #fijarAbierto(e: FilterPanelInput, abierto: boolean): void {
    if (abierto) this.#abiertos.add(e.col.colId);
    else this.#abiertos.delete(e.col.colId);
    if (abierto && !e.panel) {
      e.panel = new FilterPanel(this.#motor, e.col);
      e.cuerpo.replaceChildren(e.panel.el);
    }
    this.#sincronizar(e);
    if (abierto) e.panel?.alAbrir();
  }

  #sincronizar(e: FilterPanelInput): void {
    const abierto = this.#abiertos.has(e.col.colId);
    e.cuerpo.hidden = !abierto;
    e.buttonControl.setAttribute('aria-expanded', String(abierto));
    e.flecha.setAttribute('icon', abierto ? 'mdi:chevron-down' : 'mdi:chevron-right');
    e.punto.hidden = this.#motor.modeloDe(e.col.colId) === null;
  }

  #pintar(): void {
    const ids = this.#ids();
    if (!ids.length) {
      this.#lista.replaceChildren(create('div', 'iswc-ag-seccion__vacio', this.#t('noFiltersToolPanel')));
      return;
    }
    const cols = ids.flatMap((id) => this.#motor.grid.columna(id) ?? []);
    this.#lista.replaceChildren(...cols.map((c) => this.#entrada(c).caja));
  }

  refrescar(colIds?: string[]): void {
    const firma = this.#cols().map((c) => `${c.colId}:${c.headerName}`).join('|');
    if (firma !== this.#firma) {
      this.#firma = firma;
      this.#entradas.clear();
      this.#pintar();
    }
    for (const e of this.#entradas.values()) {
      if (colIds && !colIds.includes(e.col.colId)) continue;
      this.#sincronizar(e);
      e.panel?.fijar(this.#motor.modeloDe(e.col.colId));
    }
  }

  /* ── api de instancia ───────────────────────────────────────────────── */

  expandFilters(ids?: string[]): void {
    for (const c of this.#cols()) {
      if (ids && !ids.includes(c.colId)) continue;
      this.#fijarAbierto(this.#entrada(c), true);
    }
  }

  collapseFilters(ids?: string[]): void {
    for (const c of this.#cols()) {
      if (ids && !ids.includes(c.colId)) continue;
      this.#fijarAbierto(this.#entrada(c), false);
    }
  }

  setFilterLayout(defs: unknown[]): void {
    this.#diseno = columnTree(defs);
    this.#pintar();
  }
}
