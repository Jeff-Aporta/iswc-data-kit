// @contexto INDICE.md · src/components/data/README.md
/**
 * ag-grid/celdas-tooltips — Tooltips de celda y de cabecera.
 *
 * `<iswc-tooltip>` se ancla a un elemento con `for`, uno por disparador; en una
 * grilla virtualizada eso seria una instancia por celda. Aqui hay un solo
 * flotante del host y un listener delegado, con los tokens del kit para verse igual.
 */
import type { Fn, Clock, Fase } from './cells-tooltips.schemas.js';
import type { ColumnState, RowNode } from '../../../schemas/datagrid-types.schemas.ts';
import type { ColDefAg, Flotante, GridHost, Rect, CellRef } from '../core/contract.schemas.js';
import { escaparHtml } from './cells-html.js';
import type { CellParams } from './cells.schemas.js';
import { cellContext } from './cells-context.js';
import { readPath, cellParams } from './cells-values.js';

const SHOW_MS = 2000;
const SWITCH_MS = 200;
const HIDE_MS = 10000;
const GRACIA_MS = 300;

/** Contenido segun precedencia de AG: `tooltip`, luego `tooltipValueGetter`, luego `tooltipField`. */
export function tooltipContent(def: ColDefAg, params: CellParams): unknown {
  const tooltip = def['tooltip'];
  if (tooltip === false) return undefined;
  if (tooltip === true) return params.valueFormatted ?? params.value;
  if (typeof tooltip === 'function') return (tooltip as Fn)(params);
  if (tooltip != null) return tooltip;
  const getter = def['tooltipValueGetter'];
  if (typeof getter === 'function') return (getter as Fn)(params);
  const campo = def['tooltipField'];
  if (typeof campo === 'string') return readPath(params.data, campo);
  return undefined;
}

export function headerContent(def: ColDefAg, params: CellParams): unknown {
  const tooltip = def['headerTooltip'];
  if (tooltip === false || tooltip == null) return undefined;
  if (tooltip === true) return def.headerName ?? def.field;
  if (typeof tooltip === 'function') return (tooltip as Fn)(params);
  return tooltip;
}

/** Decide cuanto esperar y cuando cerrar. Sin DOM: se prueba con un reloj falso. */
export class TooltipSchedule {
  #fase: Fase = 'oculto';
  #espera: unknown = null;
  #cierre: unknown = null;
  #clock: Clock;
  #mostrar: () => void;
  #ocultar: () => void;

  constructor(clock: Clock, mostrar: () => void, ocultar: () => void) {
    this.#clock = clock;
    this.#mostrar = mostrar;
    this.#ocultar = ocultar;
  }

  get fase(): Fase {
    return this.#fase;
  }

  #limpiar(): void {
    if (this.#espera != null) this.#clock.cancelar(this.#espera);
    if (this.#cierre != null) this.#clock.cancelar(this.#cierre);
    this.#espera = null;
    this.#cierre = null;
  }

  /** Entrar a otra celda: con un tooltip ya abierto se usa la espera corta de cambio. */
  entrar(showMs: number, switchMs: number, hideMs: number): void {
    const eraVisible = this.#fase === 'visible';
    this.#limpiar();
    this.#fase = 'esperando';
    this.#espera = this.#clock.programar(() => {
      this.#espera = null;
      this.#fase = 'visible';
      this.#mostrar();
      if (hideMs > 0) this.#cierre = this.#clock.programar(() => this.cerrar(), hideMs);
    }, eraVisible ? switchMs : showMs);
  }

  /** Salir de la celda. `graciaMs` deja llegar el puntero al tooltip si es interactivo. */
  salir(graciaMs = 0): void {
    if (this.#fase !== 'visible' || graciaMs <= 0) {
      this.cerrar();
      return;
    }
    if (this.#cierre != null) this.#clock.cancelar(this.#cierre);
    this.#cierre = this.#clock.programar(() => this.cerrar(), graciaMs);
  }

  /** El puntero entro al tooltip interactivo: no se cierra mientras siga adentro. */
  sostener(): void {
    if (this.#cierre != null) this.#clock.cancelar(this.#cierre);
    this.#cierre = null;
  }

  cerrar(): void {
    const eraVisible = this.#fase === 'visible';
    this.#limpiar();
    this.#fase = 'oculto';
    if (eraVisible) this.#ocultar();
  }
}

function esTruncado(el: HTMLElement): boolean {
  return el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight;
}

export class TooltipsGrid {
  #grid: GridHost;
  #agenda: TooltipSchedule;
  #flotante: Flotante | null = null;
  #ancla: HTMLElement | null = null;
  #html = '';
  #texto = '';
  #params: CellParams | null = null;
  #raton = { x: 0, y: 0 };

  constructor(grid: GridHost) {
    this.#grid = grid;
    const clock: Clock = { programar: (fn, ms) => setTimeout(fn, ms), cancelar: (id) => clearTimeout(id as number) };
    this.#agenda = new TooltipSchedule(clock, () => this.#open(), () => this.#cerrar());
  }

  conectar(): () => void {
    const raiz = this.#grid.shadow;
    const sobre = (e: Event) => this.#alEntrar(e as PointerEvent);
    const fuera = (e: Event) => this.#alSalir(e as PointerEvent);
    const mover = (e: Event) => this.#alMover(e as PointerEvent);
    const tecla = (e: Event) => {
      if ((e as KeyboardEvent).key === 'Escape') this.#agenda.cerrar();
    };
    const bajar = () => this.#agenda.cerrar();
    raiz.addEventListener('pointerover', sobre);
    raiz.addEventListener('pointerout', fuera);
    raiz.addEventListener('pointermove', mover);
    raiz.addEventListener('keydown', tecla);
    raiz.addEventListener('pointerdown', bajar);
    return () => {
      raiz.removeEventListener('pointerover', sobre);
      raiz.removeEventListener('pointerout', fuera);
      raiz.removeEventListener('pointermove', mover);
      raiz.removeEventListener('keydown', tecla);
      raiz.removeEventListener('pointerdown', bajar);
      this.#agenda.cerrar();
    };
  }

  #objetivo(destino: EventTarget | null): HTMLElement | null {
    if (!(destino instanceof Element)) return null;
    if (destino.closest('.iswc-ag-tooltip')) return null;
    return destino.closest<HTMLElement>('[data-col-id]');
  }

  #alEntrar(e: PointerEvent): void {
    this.#raton = { x: e.clientX, y: e.clientY };
    if (e.target instanceof Element && e.target.closest('.iswc-ag-tooltip')) {
      this.#agenda.sostener();
      return;
    }
    const cell = this.#objetivo(e.target);
    if (!cell || cell === this.#ancla) return;
    this.mostrarEn(cell);
  }

  #alSalir(e: PointerEvent): void {
    const cell = this.#objetivo(e.target);
    const interactivo = this.#grid.opcion<boolean>('tooltipInteraction', false);
    if (e.target instanceof Element && e.target.closest('.iswc-ag-tooltip')) {
      this.#agenda.salir(GRACIA_MS);
      return;
    }
    if (!cell || cell !== this.#ancla) return;
    if (this.#objetivo(e.relatedTarget) === cell) return;
    this.#ancla = null;
    this.#agenda.salir(interactivo ? GRACIA_MS : 0);
  }

  #alMover(e: PointerEvent): void {
    this.#raton = { x: e.clientX, y: e.clientY };
    if (this.#agenda.fase === 'visible' && this.#grid.opcion<boolean>('tooltipMouseTrack', false)) this.#flotante?.open(this.#rectRaton());
  }

  /** El contrato pide Rect en unidades logicas y relativo a la capa; el raton llega en px de pantalla. */
  #rectRaton(): Rect {
    const capa = this.#grid.capa('rango').getBoundingClientRect();
    const escala = 16 / (Number.parseFloat(getComputedStyle(this.#grid.el).fontSize) || 16);
    return { arriba: (this.#raton.y - capa.top + 14) * escala, izquierda: (this.#raton.x - capa.left + 10) * escala, ancho: 0, alto: 0 };
  }

  #resolve(cell: HTMLElement): { params: CellParams; contenido: unknown; def: ColDefAg } | null {
    const grid = this.#grid;
    const colId = cell.dataset['colId'];
    if (!colId) return null;
    const col = grid.columna(colId);
    if (!col) return null;
    const def = grid.defDe(col);
    const filaId = cell.closest<HTMLElement>('[data-row-id]')?.dataset['rowId'];
    if (filaId == null) {
      const params = this.#paramsCabecera(col, def);
      return { params, contenido: headerContent(def, params), def };
    }
    const node = grid.nodo(filaId);
    if (!node) return null;
    const params = this.#paramsFila(col, node, cell);
    return { params, contenido: tooltipContent(def, params), def };
  }

  #paramsCabecera(col: ColumnState, def: ColDefAg): CellParams {
    const grid = this.#grid;
    return { location: 'header', value: def.headerName, valueFormatted: def.headerName ?? null, data: undefined, node: undefined, colDef: def, column: col, api: grid.modelo(), context: grid.opcion('context') };
  }

  #paramsFila(col: ColumnState, node: RowNode, cell: HTMLElement): CellParams {
    const indice = Number(cell.closest<HTMLElement>('[data-row-index]')?.dataset['rowIndex'] ?? node.index);
    return { ...cellParams(cellContext(this.#grid, col, node, indice)), location: 'cell' };
  }

  /** Programa el tooltip de `celda`. Tambien lo usa el disparador por foco. */
  mostrarEn(cell: HTMLElement): void {
    const grid = this.#grid;
    if (grid.opcion<boolean>('enableBrowserTooltips', false)) return;
    const r = this.#resolve(cell);
    if (!r || r.contenido == null || r.contenido === '') {
      if (this.#agenda.fase !== 'oculto') this.#agenda.cerrar();
      return;
    }
    if (grid.opcion('tooltipShowMode') === 'whenTruncated' && !esTruncado(cell)) return;
    this.#ancla = cell;
    this.#params = r.params;
    this.#texto = String(r.contenido);
    this.#html = this.#contenidoHtml(r.def, r.params, r.contenido);
    this.#agenda.entrar(grid.opcion('tooltipShowDelay', SHOW_MS), grid.opcion('tooltipSwitchShowDelay', SWITCH_MS), grid.opcion('tooltipHideDelay', HIDE_MS));
  }

  #contenidoHtml(def: ColDefAg, params: CellParams, contenido: unknown): string {
    const component = def['tooltipComponent'];
    if (typeof component !== 'function') return escaparHtml(contenido);
    const extra = def['tooltipComponentParams'] as Record<string, unknown> | undefined;
    const salida = (component as Fn)({ ...params, ...extra, value: contenido, hideTooltipCallback: () => this.#agenda.cerrar() });
    return typeof salida === 'string' ? salida : escaparHtml(contenido);
  }

  #open(): void {
    const grid = this.#grid;
    this.#flotante ??= grid.flotante('tooltip');
    const el = this.#flotante.el;
    el.classList.add('iswc-ag-tooltip');
    el.classList.toggle('iswc-ag-tooltip-interactivo', grid.opcion<boolean>('tooltipInteraction', false));
    el.innerHTML = this.#html;
    const seguir = grid.opcion<boolean>('tooltipMouseTrack', false);
    if (seguir || !this.#ancla) this.#flotante.open(this.#rectRaton());
    else this.#flotante.open(this.#ancla);
    grid.emitir('tooltipShow', { texto: this.#texto, params: this.#params });
  }

  #cerrar(): void {
    this.#flotante?.cerrar();
    this.#ancla = null;
    this.#grid.emitir('tooltipHide', { params: this.#params });
  }

  ocultar(): void {
    this.#agenda.cerrar();
  }

  /** Disparador por foco (`tooltipTrigger: 'focus'`). */
  alFoco(ref: CellRef): void {
    const cell = this.#grid.celdaDe(ref);
    if (cell) this.mostrarEn(cell);
  }
}
