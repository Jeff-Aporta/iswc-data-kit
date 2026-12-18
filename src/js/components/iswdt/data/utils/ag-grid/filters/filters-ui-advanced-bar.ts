// @contexto INDICE.md · src/components/data/README.md
/**
 * ag-grid/filtros-ui-barra-avanzada — Input del Advanced Filter y constructor visual del modelo.
 */
import { advancedToText, parsearAvanzado } from './filters-advanced.js';
import { DEFAULT_OPTIONS } from './filters-conditions.js';
import { TEXTOS } from './filters-text.js';
import { buttonControl, iconButton, create, inputDe, selectDe } from './filters-ui-controls.js';
import type { AdvancedColumn, AdvancedCondition, AdvancedGroup, ModeloAvanzado } from './filters.schemas.js';
import type { FilterEngine } from './filters-engine.js';
import type { Flotante, GridHost } from '../core/contract.schemas.js';

function tipoDeColumna(tipo: unknown): string {
  if (tipo === 'number' || tipo === 'boolean') return tipo;
  if (tipo === 'date' || tipo === 'dateTime' || tipo === 'dateString') return 'date';
  return 'text';
}

export class AdvancedBar {
  #motor: FilterEngine;
  #grid: GridHost;
  #raiz = create('div', 'iswc-ag-avanzado');
  #entrada: HTMLElement & { value: string };
  #error = create('div', 'iswc-ag-avanzado__error');
  #flotante: Flotante | null = null;
  #borrador: AdvancedGroup = { filterType: 'join', type: 'AND', conditions: [] };

  constructor(motor: FilterEngine) {
    this.#motor = motor;
    this.#grid = motor.grid;
    this.#entrada = inputDe({ placeholder: this.#t('advancedFilterPlaceholder'), aria: this.#t('advancedFilterPlaceholder'), limpiable: true }, () => this.#validar());
    this.#entrada.addEventListener('iswc-enter', () => this.#aplicar());
    this.#error.hidden = true;
    this.#raiz.append(this.#entrada, buttonControl(this.#t('advancedFilterApply'), () => this.#aplicar(), 'soft'), buttonControl(this.#t('advancedFilterBuilder'), () => this.mostrarConstructor(), 'text', 'mdi:filter-cog-outline'), this.#error);
  }

  #t(clave: string): string {
    return this.#grid.texto(clave, TEXTOS[clave] ?? clave);
  }

  #columnas(): AdvancedColumn[] {
    return this.#grid.columnas().filter((c) => this.#grid.defDe(c)['filter'] !== false).map((c) => ({ colId: c.colId, nombre: c.headerName, tipo: tipoDeColumna(c.type) }));
  }

  configurar(activo: boolean): void {
    if (!activo) {
      this.#raiz.remove();
      return;
    }
    const zona = this.#grid.zona('cabecera');
    if (this.#raiz.parentElement !== zona) zona.prepend(this.#raiz);
    // El aviso de error entra en el DOM con la barra: su rol se escribe en este punto, no
    // en el constructor del componente (regla del kit: los atributos se ponen cuando el elemento está montado).
    this.#error.setAttribute('role', 'alert');
    this.refrescar();
  }

  #validar(): void {
    const { error } = parsearAvanzado(this.#entrada.value, this.#columnas());
    this.#error.hidden = !error;
    this.#error.textContent = error ? this.#t(error.mensaje) : '';
  }

  #aplicar(): void {
    const r = parsearAvanzado(this.#entrada.value, this.#columnas());
    this.#validar();
    if (!r.error) this.#motor.setAvanzado(r.modelo);
  }

  refrescar(): void {
    if (!this.#raiz.isConnected) return;
    const actual = parsearAvanzado(this.#entrada.value, this.#columnas());
    if (JSON.stringify(actual.modelo) === JSON.stringify(this.#motor.avanzado)) return;
    this.#entrada.value = advancedToText(this.#motor.avanzado, this.#columnas());
  }

  /* ── constructor visual ─────────────────────────────────────────────── */

  mostrarConstructor(): void {
    const actual = this.#motor.avanzado;
    this.#borrador = actual?.filterType === 'join' ? structuredClone(actual as AdvancedGroup) : { filterType: 'join', type: 'AND', conditions: actual ? [structuredClone(actual)] : [] };
    this.#flotante ??= this.#grid.flotante('filtro-avanzado');
    this.#pintarConstructor();
    this.#flotante.open(this.#raiz.isConnected ? this.#raiz : this.#grid.el);
  }

  ocultarConstructor(): void {
    this.#flotante?.cerrar();
  }

  #pintarConstructor(): void {
    const caja = create('div', 'iswc-ag-constructor');
    caja.setAttribute('role', 'dialog');
    caja.setAttribute('aria-label', this.#t('advancedFilterBuilderTitle'));
    // Panel no modal: lo dice explicitamente para que el lector de pantalla no lo
    // trate como una ventana modal.
    caja.setAttribute('aria-modal', 'false');
    caja.append(create('div', 'iswc-ag-constructor__titulo', this.#t('advancedFilterBuilderTitle')), this.#grupo(this.#borrador, null));
    const pie = create('div', 'iswc-ag-filtro__botones');
    pie.append(buttonControl(this.#t('advancedFilterCancel'), () => this.ocultarConstructor()), buttonControl(this.#t('advancedFilterApply'), () => this.#confirmar(), 'filled'));
    caja.append(pie);
    this.#flotante?.el.replaceChildren(caja);
  }

  #confirmar(): void {
    const limpio = this.#podar(this.#borrador);
    this.#motor.setAvanzado(limpio);
    this.#entrada.value = advancedToText(limpio, this.#columnas());
    this.ocultarConstructor();
  }

  /** Quita grupos vacios y colapsa el grupo raiz de un solo hijo. */
  #podar(g: AdvancedGroup): ModeloAvanzado | null {
    const conditions = g.conditions.flatMap((c) => {
      if (c.filterType !== 'join') return (c as AdvancedCondition).colId ? [c] : [];
      const dentro = this.#podar(c as AdvancedGroup);
      return dentro ? [dentro] : [];
    });
    if (!conditions.length) return null;
    return conditions.length === 1 ? conditions[0] as ModeloAvanzado : { ...g, conditions };
  }

  #grupo(g: AdvancedGroup, padre: AdvancedGroup | null): HTMLElement {
    const caja = create('div', 'iswc-ag-constructor__grupo');
    const cabeza = create('div', 'iswc-ag-constructor__fila');
    cabeza.append(selectDe([['AND', this.#t('advancedFilterJoinAnd')], ['OR', this.#t('advancedFilterJoinOr')]], g.type, this.#t('ariaFilteringOperator'), (v) => {
      g.type = v as 'AND' | 'OR';
    }));
    cabeza.append(buttonControl(this.#t('advancedFilterAddCondition'), () => this.#agregar(g, { filterType: 'text', colId: '', type: 'contains' }), 'text', 'mdi:plus'));
    cabeza.append(buttonControl(this.#t('advancedFilterAddGroup'), () => this.#agregar(g, { filterType: 'join', type: 'AND', conditions: [] }), 'text', 'mdi:plus-box-multiple-outline'));
    if (padre) cabeza.append(this.#quitar(padre, g));
    caja.append(cabeza);
    for (const c of g.conditions) caja.append(c.filterType === 'join' ? this.#grupo(c as AdvancedGroup, g) : this.#condicion(c as AdvancedCondition, g));
    return caja;
  }

  #agregar(g: AdvancedGroup, c: ModeloAvanzado): void {
    g.conditions.push(c);
    this.#pintarConstructor();
  }

  #quitar(g: AdvancedGroup, c: ModeloAvanzado): HTMLElement {
    return iconButton('mdi:close', this.#t('advancedFilterRemove'), () => {
      g.conditions = g.conditions.filter((x) => x !== c);
      this.#pintarConstructor();
    });
  }

  #mover(g: AdvancedGroup, c: ModeloAvanzado, delta: number): void {
    const i = g.conditions.indexOf(c);
    const j = i + delta;
    if (j < 0 || j >= g.conditions.length) return;
    g.conditions.splice(i, 1);
    g.conditions.splice(j, 0, c);
    this.#pintarConstructor();
  }

  #opciones(tipo: string): Array<[string, string]> {
    if (tipo === 'boolean') return [['true', this.#t('advancedFilterTrue')], ['false', this.#t('advancedFilterFalse')], ['blank', this.#t('blank')], ['notBlank', this.#t('notBlank')]];
    const claves = DEFAULT_OPTIONS[tipo === 'number' || tipo === 'date' ? tipo : 'text'].filter((o) => o !== 'inRange');
    return claves.map((o) => [o, this.#t(o)]);
  }

  #condicion(c: AdvancedCondition, g: AdvancedGroup): HTMLElement {
    const fila = create('div', 'iswc-ag-constructor__fila');
    const cols = this.#columnas();
    const colSel = selectDe(cols.map((x) => [x.colId, x.nombre]), c.colId, this.#t('advancedFilterSelectColumn'), (v) => {
      c.colId = v;
      const tipo = cols.find((x) => x.colId === v)?.tipo ?? 'text';
      if (tipo !== c.filterType) {
        c.filterType = tipo;
        c.type = this.#opciones(tipo)[0]?.[0] ?? 'equals';
        c.filter = null;
      }
      this.#pintarConstructor();
    });
    const opSel = selectDe(this.#opciones(c.filterType), c.type, this.#t('advancedFilterSelectOption'), (v) => {
      c.type = v;
      this.#pintarConstructor();
    });
    fila.append(colSel, opSel);
    if (!['blank', 'notBlank', 'true', 'false'].includes(c.type)) fila.append(this.#valor(c));
    fila.append(iconButton('mdi:arrow-up', this.#t('previousPage'), () => this.#mover(g, c, -1)), iconButton('mdi:arrow-down', this.#t('nextPage'), () => this.#mover(g, c, 1)), this.#quitar(g, c));
    return fila;
  }

  #valor(c: AdvancedCondition): HTMLElement {
    const tipo = c.filterType === 'number' ? 'number' : c.filterType === 'date' ? 'date' : 'text';
    return inputDe({ tipo, valor: c.filter == null ? '' : String(c.filter), aria: this.#t('advancedFilterValue'), placeholder: this.#t('advancedFilterValue') }, (v) => {
      c.filter = c.filterType === 'number' ? (v === '' ? null : Number(v)) : v;
    });
  }

  destruir(): void {
    this.#raiz.remove();
    this.#flotante?.cerrar();
  }
}
