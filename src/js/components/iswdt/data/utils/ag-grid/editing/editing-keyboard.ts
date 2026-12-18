// @contexto INDICE.md · src/components/data/README.md
/**
 * ag-grid/edicion-teclado — Teclado de la grilla fuera de un editor: navegacion,
 * extension de rangos, atajos de edicion y seleccion.
 */
import { colsVisibles, navigationMap, rowNode, cellParams, posDeRef, refDePos, resolve } from './editing-support.js';
import { keyDirection, extremo, extremeRow, moveArrow, perPage, tabular } from './editing-navigation.js';
import { normalizar } from './editing-ranges.js';
import { esImprimible } from './editing-values.js';
import type { Desinstalar, GridHost, CellRef } from '../core/contract.schemas.js';
import type { Writer } from './editing-writer.js';
import type { Direction, NavigationMap, Position } from './editing.schemas.js';
import type { RowSelection } from './editing-row-selection-ctl.js';
import type { RangeSelection } from './editing-range-selection.js';
import type { EditSession } from './editing-session.js';

const FILAS_POR_PAGINA = 10;

export class Keyboard {
  #grid: GridHost;
  #sesion: EditSession;
  #rangos: RangeSelection;
  #filas: RowSelection;
  #escritor: Writer;
  /** Esquina movil de Shift+flechas; el foco queda quieto como ancla. */
  #extremoRango: Position | null = null;

  constructor(grid: GridHost, sesion: EditSession, rangos: RangeSelection, filas: RowSelection, escritor: Writer) {
    this.#grid = grid;
    this.#sesion = sesion;
    this.#rangos = rangos;
    this.#filas = filas;
    this.#escritor = escritor;
  }

  install(): Desinstalar {
    return this.#grid.teclado((e, foco) => this.#tecla(e, foco));
  }

  #tecla(e: KeyboardEvent, foco: CellRef | null): boolean | void {
    const grid = this.#grid;
    if (this.#sesion.activa) {
      this.#sesion.tecla(e);
      return true;
    }
    if (!foco) return;
    const col = grid.columna(foco.colId);
    const node = rowNode(grid.filaEn(foco.indice));
    if (col) {
      const params = cellParams(grid, col, node, foco.indice);
      const suprimir = grid.defDe(col)['suppressKeyboardEvent'];
      if (typeof suprimir === 'function' && resolve<boolean>(suprimir, { ...params, event: e, editing: false }) === true) return true;
    }
    const hecho = this.#atajo(e, foco) || this.#navegar(e, foco) || this.#editar(e, foco);
    if (hecho) e.preventDefault();
    return hecho || undefined;
  }

  #atajo(e: KeyboardEvent, foco: CellRef): boolean {
    if (!(e.ctrlKey || e.metaKey)) return this.#sinCtrl(e, foco);
    const letra = e.key.toLowerCase();
    if (letra === 'z' && e.shiftKey) return this.#hacer(() => this.#escritor.rehacer());
    if (letra === 'z') return this.#hacer(() => this.#escritor.deshacer());
    if (letra === 'y') return this.#hacer(() => this.#escritor.rehacer());
    if (letra === 'd') return this.#rangos.rellenarAbajo();
    if (letra === 'a') return this.#ctrlA();
    return false;
  }

  #hacer(fn: () => void): boolean {
    if (!this.#grid.opcion('undoRedoCellEditing', false)) return false;
    fn();
    return true;
  }

  #ctrlA(): boolean {
    if (this.#filas.ctrlA()) return true;
    if (!this.#rangos.activo) return false;
    const mapa = navigationMap(this.#grid);
    this.#rangos.fijar([{ filaDesde: 0, filaHasta: mapa.totalFilas - 1, colDesde: 0, colHasta: mapa.totalCols - 1 }]);
    return true;
  }

  #sinCtrl(e: KeyboardEvent, foco: CellRef): boolean {
    const node = rowNode(this.#grid.filaEn(foco.indice));
    if (e.key === ' ' && node && this.#filas.espacio(node, e)) return true;
    if (e.key === 'Delete' && this.#rangos.rangos.length) return this.#rangos.borrarSeleccion();
    if (e.key === 'Escape' && this.#rangos.rangos.length) {
      this.#rangos.limpiar();
      return true;
    }
    return false;
  }

  /* ── Navegacion ────────────────────────────────────────────────────── */

  #irA(pos: Position | null): boolean {
    const grid = this.#grid;
    if (!pos) return false;
    const ref = refDePos(grid, pos);
    if (!ref) return false;
    this.#extremoRango = null;
    this.#rangos.limpiar();
    grid.enfocar(ref);
    grid.asegurarVisible(ref);
    return true;
  }

  #extender(desde: Position, hasta: Position | null): boolean {
    if (!hasta) return false;
    const conservados = this.#rangos.rangos.slice(0, -1);
    this.#extremoRango = hasta;
    this.#rangos.fijar([...conservados, normalizar(desde, hasta)]);
    const ref = refDePos(this.#grid, hasta);
    if (ref) this.#grid.asegurarVisible(ref);
    return true;
  }

  /** `navigateToNextCell` puede redirigir o cancelar. */
  #conCallback(pos: Position, siguiente: Position | null, tecla: string): Position | null {
    const grid = this.#grid;
    const fn = grid.opcion<unknown>('navigateToNextCell');
    if (typeof fn !== 'function') return siguiente;
    const cols = colsVisibles(grid);
    const publica = (p: Position | null): unknown => (p ? { rowIndex: p.fila, column: cols[p.col] } : null);
    const salida = fn({ key: tecla, previousCellPosition: publica(pos), nextCellPosition: publica(siguiente) });
    if (!salida) return null;
    const col = cols.findIndex((c) => c === salida.column || c.colId === salida.column?.colId);
    return col >= 0 ? { fila: salida.rowIndex, col } : null;
  }

  #flecha(e: KeyboardEvent, pos: Position, direccion: Direction, mapa: NavigationMap): boolean {
    const ctrl = e.ctrlKey || e.metaKey;
    if (e.shiftKey && this.#rangos.activo) {
      const desde = this.#extremoRango ?? pos;
      const hasta = ctrl ? extremo(desde, direccion, mapa) : moveArrow(desde, direccion, mapa);
      return this.#extender(pos, hasta);
    }
    const siguiente = ctrl ? extremo(pos, direccion, mapa) : moveArrow(pos, direccion, mapa);
    return this.#irA(this.#conCallback(pos, siguiente, e.key));
  }

  /** Tab con destino propio, `tabToNextCell`, o null para que el foco salga de la grilla. */
  tabular(pos: Position, atras: boolean): Position | null {
    const grid = this.#grid;
    const siguiente = tabular(pos, atras, navigationMap(grid));
    const fn = grid.opcion<unknown>('tabToNextCell');
    if (typeof fn !== 'function') return siguiente;
    const cols = colsVisibles(grid);
    const publica = (p: Position | null): unknown => (p ? { rowIndex: p.fila, column: cols[p.col] } : null);
    const salida = fn({ backwards: atras, previousCellPosition: publica(pos), nextCellPosition: publica(siguiente) });
    if (!salida) return null;
    const col = cols.findIndex((c) => c === salida.column || c.colId === salida.column?.colId);
    return col >= 0 ? { fila: salida.rowIndex, col } : null;
  }

  #navegar(e: KeyboardEvent, foco: CellRef): boolean {
    const grid = this.#grid;
    const pos = posDeRef(grid, foco);
    if (!pos) return false;
    const mapa = navigationMap(grid);
    const direccion = keyDirection(e.key);
    if (direccion) return this.#flecha(e, pos, direccion, mapa);
    if (e.key === 'Tab') return this.#irA(this.tabular(pos, e.shiftKey));
    if (e.key === 'PageDown' || e.key === 'PageUp') return this.#irA(perPage(pos, e.key === 'PageDown' ? 1 : -1, this.#filasPorPagina(foco), mapa));
    if (e.key === 'Home' || e.key === 'End') return this.#irA(extremeRow(pos, e.key === 'End', mapa));
    return false;
  }

  #filasPorPagina(foco: CellRef): number {
    const alto = this.#grid.celdaDe(foco)?.offsetHeight;
    const ventana = this.#grid.el.clientHeight;
    if (!alto || !ventana) return FILAS_POR_PAGINA;
    return Math.max(1, Math.floor(ventana / alto) - 1);
  }

  /* ── Edicion ───────────────────────────────────────────────────────── */

  #editar(e: KeyboardEvent, foco: CellRef): boolean {
    const grid = this.#grid;
    const fila = grid.filaEn(foco.indice);
    if (e.key === 'Enter') return this.#enter(e, foco, fila?.kind === 'group' ? fila.id : null);
    if (e.key === 'F2') return this.#sesion.iniciar(foco, { tecla: 'F2' });
    if (e.key === 'Backspace' || e.key === 'Delete') return this.#sesion.iniciar(foco, { tecla: e.key });
    if (esImprimible(e)) return this.#sesion.iniciar(foco, { tecla: e.key, caracter: e.key });
    return false;
  }

  #enter(e: KeyboardEvent, foco: CellRef, grupo: string | null): boolean {
    const grid = this.#grid;
    if (grupo) {
      grid.modelo()?.toggleGroup(grupo);
      return true;
    }
    if (grid.opcion('enterNavigatesVertically', false)) {
      const pos = posDeRef(grid, foco);
      return this.#irA(pos ? moveArrow(pos, e.shiftKey ? 'arriba' : 'abajo', navigationMap(grid)) : null);
    }
    return this.#sesion.iniciar(foco, { tecla: 'Enter' });
  }
}
