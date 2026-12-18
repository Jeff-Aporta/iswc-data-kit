// @contexto INDICE.md · src/components/data/README.md
/**
 * ag-grid/filtros-ui-flotantes — Fila de filtros flotantes bajo el encabezado y popup del filtro de columna.
 */
import { conditionsOf, esCondicional, conditionSummary } from './filters-conditions.js';
import { TEXTOS } from './filters-text.js';
import { iconButton, create, inputDe, retardo } from './filters-ui-controls.js';
import { FilterPanel } from './filters-ui-filter-panel.js';
import type { FloatingCell, Condicion, WithValue, ColumnModel, ModeloMulti, ModeloSet, ConditionType } from './filters.schemas.js';
import type { FilterEngine } from './filters-engine.js';
import type { ColumnState } from '../../../schemas/datagrid-types.schemas.ts';
import type { Desinstalar, Flotante, GridHost } from '../core/contract.schemas.js';

/** Popup unico: abrir el de otra columna cierra el anterior. */
export class FilterPopup {
  #motor: FilterEngine;
  #flotante: Flotante | null = null;
  #panel: FilterPanel | null = null;
  #colId = '';

  constructor(motor: FilterEngine) {
    this.#motor = motor;
  }

  #ancla(colId: string): Element {
    const grid = this.#motor.grid;
    return grid.shadow.querySelector(`[role="columnheader"][data-col-id="${CSS.escape(colId)}"]`) ?? grid.el;
  }

  open(colId: string, ancla?: Element): void {
    const col = this.#motor.grid.columna(colId);
    if (!col || !this.#motor.typeOf(col)) return;
    this.cerrar();
    this.#flotante ??= this.#motor.grid.flotante('filtro');
    this.#colId = colId;
    this.#panel = new FilterPanel(this.#motor, col, { alCerrar: () => this.cerrar() });
    this.#flotante.el.replaceChildren(this.#panel.el);
    this.#flotante.open(ancla ?? this.#ancla(colId));
    this.#panel.alAbrir();
    this.#motor.grid.emitir('filterOpened', { column: col, source: 'COLUMN_MENU', eGui: this.#panel.el });
    this.#motor.grid.emitir('columnMenuVisibleChanged', { visible: true, key: 'columnFilter', column: col });
  }

  cerrar(): void {
    if (!this.#panel) return;
    this.#flotante?.cerrar();
    this.#panel = null;
    this.#motor.grid.emitir('columnMenuVisibleChanged', { visible: false, key: 'columnFilter', column: this.#motor.grid.columna(this.#colId) });
  }

  /** Mantiene el popup al dia si el filtro cambia por fuera (flotante, api). */
  refrescar(colIds: string[]): void {
    if (this.#panel && colIds.includes(this.#colId)) this.#panel.fijar(this.#motor.modeloDe(this.#colId));
  }
}

export class FloatingRow {
  #motor: FilterEngine;
  #popup: FilterPopup;
  #grid: GridHost;
  #fila = create('div', 'iswc-ag-flotantes');
  #celdas = new Map<string, FloatingCell>();
  #firma = '';
  /** Posiciones de la ultima vez que hubo filas: `rectCelda` no responde con cero filas. */
  #rectos = new Map<string, { x: number; ancho: number }>();

  constructor(motor: FilterEngine, popup: FilterPopup) {
    this.#motor = motor;
    this.#popup = popup;
    this.#grid = motor.grid;
  }

  #conFlotante(col: ColumnState): boolean {
    if (!this.#motor.typeOf(col)) return false;
    const propio = this.#grid.defDe(col)['floatingFilter'];
    return propio === true || (propio === undefined && this.#grid.opcion('floatingFilters') === true);
  }

  #geometria(col: ColumnState): { x: number; ancho: number } {
    const r = this.#grid.rectCelda({ indice: 0, colId: col.colId });
    if (r) this.#rectos.set(col.colId, { x: r.izquierda, ancho: r.ancho });
    return this.#rectos.get(col.colId) ?? { x: 0, ancho: col.width };
  }

  /** Reconstruye solo si cambian columnas; si no, solo ajusta anchos y valores. */
  pintar(): void {
    const cols = this.#grid.columnas().filter((c) => !c.hide);
    const hay = cols.some((c) => this.#conFlotante(c));
    this.#fila.hidden = !hay;
    if (!hay) {
      this.#fila.remove();
      return;
    }
    if (!this.#fila.isConnected) {
      // La fila de filtros entra en el DOM aquí: su rol se escribe en este punto, no en
      // el constructor del componente (regla del kit: los atributos se ponen cuando el elemento está montado).
      this.#fila.setAttribute('role', 'row');
      this.#grid.zona('cabecera').append(this.#fila);
    }
    const orden = [...cols.filter((c) => c.pinned === 'left'), ...cols.filter((c) => !c.pinned), ...cols.filter((c) => c.pinned === 'right')];
    const firma = orden.map((c) => `${c.colId}:${String(c.pinned)}`).join('|');
    if (firma !== this.#firma) {
      this.#firma = firma;
      this.#celdas = new Map(orden.map((c) => [c.colId, this.#cell(c)]));
      this.#fila.replaceChildren(...[...this.#celdas.values()].map((c) => c.el));
    }
    let derecha = orden.filter((c) => c.pinned === 'right').reduce((s, c) => s + this.#geometria(c).ancho, 0);
    // La columna de seleccion del host no es de usuario: se reserva su espacio.
    const seleccion = this.#grid.shadow.querySelector('.mim-dg__header-row .mim-dg__cell--check') ? 44 : 0;
    this.#fila.style.paddingInlineStart = this.#grid.em(seleccion);
    let izquierda = seleccion;
    let total = seleccion;
    for (const col of orden) {
      const cell = this.#celdas.get(col.colId) as FloatingCell;
      const { ancho } = this.#geometria(col);
      total += ancho;
      cell.el.style.inlineSize = this.#grid.em(ancho);
      if (col.pinned === 'left') {
        cell.el.style.insetInlineStart = this.#grid.em(izquierda);
        izquierda += ancho;
      }
      if (col.pinned === 'right') {
        derecha -= ancho;
        cell.el.style.insetInlineEnd = this.#grid.em(derecha);
      }
    }
    this.#fila.style.inlineSize = this.#grid.em(total);
    this.refrescar();
  }

  #cell(col: ColumnState): FloatingCell {
    const el = create('div', 'iswc-ag-flotantes__celda');
    if (col.pinned) el.classList.add('iswc-ag-flotantes__celda--fija');
    el.setAttribute('role', 'columnheader');
    if (!this.#conFlotante(col)) return { col, el, entrada: null };
    const entrada = this.#entrada(col);
    el.append(entrada);
    if (this.#grid.defDe(col)['suppressFloatingFilterButton'] !== true) {
      el.append(iconButton('mdi:filter-outline', this.#motor.texto('ariaColumnFilter', TEXTOS['ariaColumnFilter'] as string), () => this.#popup.open(col.colId, el)));
    }
    return { col, el, entrada };
  }

  #entrada(col: ColumnState): WithValue {
    const tipo = this.#motor.typeOf(col);
    const editable = tipo !== null && esCondicional(tipo);
    const debounce = retardo(typeof this.#motor.paramsDe(col)['debounceMs'] === 'number' ? this.#motor.paramsDe(col)['debounceMs'] as number : 500);
    const tipoHtml = tipo === 'date' ? 'date' : tipo === 'number' ? 'number' : 'text';
    return inputDe({ tipo: tipoHtml, aria: `${this.#motor.texto('ariaColumnFilter', TEXTOS['ariaColumnFilter'] as string)} ${col.headerName}`, soloLectura: !editable }, (v) => {
      if (this.#soloLectura(col)) return;
      debounce(() => this.#escribir(col, v));
    });
  }

  /** Solo se escribe sobre una condicion simple con una entrada; lo demas se edita en el popup. */
  #soloLectura(col: ColumnState): boolean {
    const m = this.#motor.modeloDe(col.colId);
    const conds = conditionsOf(m);
    return conds.length > 1 || conds[0]?.type === 'inRange' || conds[0]?.type === 'blank' || conds[0]?.type === 'notBlank';
  }

  #escribir(col: ColumnState, v: string): void {
    const tipo = this.#motor.typeOf(col) as ConditionType;
    if (v === '') {
      this.#motor.setColumna(col.colId, null);
      return;
    }
    const previa = conditionsOf(this.#motor.modeloDe(col.colId))[0];
    const type = previa?.type ?? (tipo === 'text' ? 'contains' : 'equals');
    if (tipo === 'date') this.#motor.setColumna(col.colId, { filterType: 'date', type, dateFrom: v, dateTo: null });
    else if (tipo === 'number') this.#motor.setColumna(col.colId, { filterType: 'number', type, filter: Number(v) });
    else this.#motor.setColumna(col.colId, { filterType: 'text', type, filter: v });
  }

  #resumen(col: ColumnState, modelo: ColumnModel | null): string {
    if (!modelo) return '';
    const tipo = (modelo as { filterType?: string }).filterType ?? this.#motor.typeOf(col);
    if (tipo === 'set') return this.#resumenSet(modelo as ModeloSet);
    if (tipo === 'multi') {
      const activo = (modelo as ModeloMulti).filterModels.filter(Boolean).pop() as ColumnModel | undefined;
      return activo ? this.#resumen(col, activo) : '';
    }
    const etiqueta = (c: string): string => this.#motor.texto(c, TEXTOS[c] ?? c);
    const conds = conditionsOf(modelo);
    return conds.map((c: Condicion) => conditionSummary(tipo as ConditionType, c, etiqueta)).join(` ${etiqueta((modelo as { operator?: string }).operator === 'OR' ? 'orCondition' : 'andCondition')} `);
  }

  #resumenSet(m: ModeloSet): string {
    const nombres = m.values.map((v) => v ?? this.#motor.texto('blanks', TEXTOS['blanks'] as string));
    return `(${nombres.length}) ${nombres.join(', ')}`;
  }

  /** Lleva el modelo a los campos; el que tiene el foco no se toca. */
  refrescar(): void {
    for (const c of this.#celdas.values()) {
      if (!c.entrada) continue;
      const editando = this.#grid.shadow.activeElement === c.entrada;
      if (editando) continue;
      const m = this.#motor.modeloDe(c.col.colId);
      const unico = conditionsOf(m).length === 1 && !this.#soloLectura(c.col);
      const tipo = this.#motor.typeOf(c.col);
      const crudo = unico && tipo === 'date' ? conditionsOf(m)[0]?.dateFrom ?? '' : this.#resumen(c.col, m);
      c.entrada.toggleAttribute('readonly', !(tipo !== null && esCondicional(tipo)) || this.#soloLectura(c.col));
      const base = tipo === 'date' || tipo === 'number' ? tipo : 'text';
      const tipoHtml = !m || unico ? base : 'text';
      if (c.entrada.getAttribute('type') !== tipoHtml) c.entrada.setAttribute('type', tipoHtml);
      if (c.entrada.value !== crudo) c.entrada.value = crudo;
    }
  }

  destruir: Desinstalar = () => {
    this.#fila.remove();
  };
}
