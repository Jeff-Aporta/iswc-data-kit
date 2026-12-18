// @contexto INDICE.md · src/components/data/README.md
/**
 * ag-grid/edicion — Region viva para anuncios y atributos ARIA
 * del contenedor que dependen de las opciones: rol y multiseleccion.
 */
import { readOptions } from './editing-row-selection.js';
import type { Desinstalar, GridHost, CellRef } from '../core/contract.schemas.js';
import type { EditStart, ValueRead, PinnedSide } from './editing.schemas.js';
import { posDeRef, refDePos } from './editing-support.js';
import { RowDrag } from './editing-row-drag.js';
import { EDITORES } from './editing-editors.js';
import { Writer } from './editing-writer.js';
import { PinnedRows } from './editing-pinned-rows.js';
import { ClipboardController } from './editing-clipboard-ctl.js';
import { RowSelection } from './editing-row-selection-ctl.js';
import { RangeSelection } from './editing-range-selection.js';
import { EditSession } from './editing-session.js';
import { Keyboard } from './editing-keyboard.js';
import type { ColumnState, RowNode } from '../../../schemas/datagrid-types.schemas.ts';

const SELECTOR_GRILLA = '[role="grid"], [role="treegrid"]';

export class Accesibilidad {
  #grid: GridHost;
  #vivo: HTMLElement;
  #propias = new Map<string, string | null>();

  constructor(grid: GridHost) {
    this.#grid = grid;
    this.#vivo = document.createElement('div');
    this.#vivo.className = 'iswc-ag-solo-lector';
  }

  install(): Desinstalar {
    const grid = this.#grid;
    // La región viva entra en el DOM aquí: sus atributos se escriben en este punto, no en
    // el constructor del componente (regla del kit: los atributos se ponen cuando el elemento está montado).
    this.#vivo.setAttribute('role', 'status');
    this.#vivo.setAttribute('aria-live', 'polite');
    grid.shadow.append(this.#vivo);
    const quitar = grid.on('pintado', () => this.#sincronizar());
    return () => {
      quitar();
      this.#vivo.remove();
    };
  }

  anunciar(texto: string): void {
    this.#vivo.textContent = texto;
  }

  /** `setGridAriaProperty`: null quita el atributo. */
  fijarAtributo(nombre: string, valor: string | null): void {
    this.#propias.set(`aria-${nombre}`, valor);
    this.#sincronizar();
  }

  #sincronizar(): void {
    const grid = this.#grid;
    const raiz = grid.shadow.querySelector(SELECTOR_GRILLA);
    if (!raiz) return;
    const arbol = Boolean(grid.estado()?.rowGroupCols.length) || grid.opcion('treeData', false);
    // Sin columnas el grid esta vacio: pierde el rol (un grid sin filas rompe
    // aria-required-children) y los atributos que solo valen en un grid.
    if (raiz.querySelector('[role="columnheader"]')) raiz.setAttribute('role', arbol ? 'treegrid' : 'grid');
    else raiz.removeAttribute('role');
    const opciones = readOptions(grid.opcion('rowSelection'));
    // `aria-multiselectable` solo vale en un grid: sin columnas el contenedor pierde el rol
    // (un grid sin filas rompe aria-required-children) y tambien este atributo.
    if (raiz.getAttribute('role')) raiz.setAttribute('aria-multiselectable', opciones?.mode === 'multiRow' ? 'true' : 'false');
    else raiz.removeAttribute('aria-multiselectable');
    for (const [nombre, valor] of this.#propias) {
      if (valor == null) raiz.removeAttribute(nombre);
      else raiz.setAttribute(nombre, valor);
    }
  }
}

// ── index ──
/**
 * ag-grid/edicion — Plugin de edicion e interaccion de <iswc-ag-grid>:
 * cell editing, batch, validacion, undo/redo, seleccion de filas y celdas,
 * fill handle, portapapeles, teclado, accesibilidad, row dragging y row pinning.
 */
function idDeColumna(clave: string | ColumnState): string {
  return typeof clave === 'string' ? clave : clave.colId;
}

export function install(grid: GridHost): Desinstalar {
  const a11y = new Accesibilidad(grid);
  const escritor = new Writer(grid);
  const filas = new RowSelection(grid);
  const rangos = new RangeSelection(grid, escritor);
  const sesion = new EditSession(grid, escritor, { rango: (valor, node, colId) => rangos.asignar(valor, node, colId), anunciar: (texto) => a11y.anunciar(texto) });
  const portapapeles = new ClipboardController(grid, escritor, rangos, filas, sesion);
  const fijadas = new PinnedRows(grid);
  const arrastre = new RowDrag(grid, filas);
  const teclado = new Keyboard(grid, sesion, rangos, filas, escritor);

  for (const [nombre, create] of Object.entries(EDITORES)) grid.editor(nombre, create);

  const puedeClic = (colId: string): boolean => {
    if (grid.opcion('suppressClickEdit', false)) return false;
    const col = grid.columna(colId);
    if (!col) return false;
    return grid.opcion<boolean>('singleClickEdit', false) === true || grid.defDe(col)['singleClickEdit'] === true;
  };

  const salir = [
    a11y.install(),
    escritor.install(),
    filas.install(),
    rangos.install(),
    portapapeles.install(),
    fijadas.install(),
    arrastre.install(),
    teclado.install(),
    grid.on('pintado', () => sesion.reubicar()),
    grid.celdaAbajo((ev) => {
      if (sesion.activa && !sesion.incluye(ev.evento.target)) sesion.detener(false);
    }),
    grid.celdaClic((ev) => {
      if (puedeClic(ev.colId)) sesion.iniciar(ev, {});
    }),
    grid.celdaDobleClic((ev) => {
      if (!grid.opcion('suppressClickEdit', false)) sesion.iniciar(ev, {});
    }),
  ];

  grid.exponer({
    /* edicion */
    startEditingCell: (p: EditStart) => {
      const ref = { indice: p.rowIndex, colId: idDeColumna(p.colKey) };
      grid.enfocar(ref);
      const caracter = p.key && [...p.key].length === 1 ? p.key : null;
      return sesion.iniciar(ref, { tecla: p.key ?? null, caracter });
    },
    stopEditing: (cancelar?: boolean) => sesion.detener(cancelar === true),
    isEditing: () => sesion.activa,
    getEditingCells: () => sesion.celdas().map((c: CellRef) => ({ rowIndex: c.indice, column: grid.columna(c.colId), colKey: c.colId })),
    getEditRowValues: (node: RowNode) => sesion.valoresFila(node),
    getCellValue: (p: ValueRead) => {
      const col = grid.columna(idDeColumna(p.colKey));
      if (!col) return undefined;
      if (p.useFormatter) return grid.textoCelda(col, p.rowNode);
      const desde = p.from ?? 'edit';
      if (desde === 'data') return escritor.valorDatos(col, p.rowNode);
      const abierto = desde === 'edit' ? sesion.valorAbierto(p.rowNode.id, col.colId) : undefined;
      return abierto ? abierto.valor : escritor.valorVisible(col, p.rowNode);
    },
    tabToNextCell: () => {
      const foco = grid.foco();
      const pos = foco ? posDeRef(grid, foco) : null;
      const destino = pos ? teclado.tabular(pos, false) : null;
      const ref = destino ? refDePos(grid, destino) : null;
      if (ref) grid.enfocar(ref);
      return Boolean(ref);
    },
    tabToPreviousCell: () => {
      const foco = grid.foco();
      const pos = foco ? posDeRef(grid, foco) : null;
      const destino = pos ? teclado.tabular(pos, true) : null;
      const ref = destino ? refDePos(grid, destino) : null;
      if (ref) grid.enfocar(ref);
      return Boolean(ref);
    },
    /* lote */
    startBatchEdit: () => escritor.iniciarLote(),
    commitBatchEdit: () => {
      sesion.detener(false);
      escritor.confirmarLote();
    },
    cancelBatchEdit: () => {
      sesion.detener(true);
      escritor.cancelarLote();
    },
    isBatchEditing: () => escritor.enLote,
    /* deshacer */
    undoCellEditing: () => escritor.deshacer(),
    redoCellEditing: () => escritor.rehacer(),
    getCurrentUndoSize: () => escritor.tamanoDeshacer,
    getCurrentRedoSize: () => escritor.tamanoRehacer,
    /* seleccion de filas */
    setNodesSelected: (p: { nodes: RowNode[]; newValue: boolean }) => filas.fijarNodos(p.nodes, p.newValue),
    selectAll: () => filas.seleccionarAlcance('all'),
    deselectAll: () => filas.deseleccionarAlcance('all'),
    selectAllFiltered: () => filas.seleccionarAlcance('filtered'),
    deselectAllFiltered: () => filas.deseleccionarAlcance('filtered'),
    selectAllOnCurrentPage: () => filas.seleccionarAlcance('currentPage'),
    deselectAllOnCurrentPage: () => filas.deseleccionarAlcance('currentPage'),
    getSelectedNodes: () => filas.nodosSeleccionados(),
    getSelectedRows: () => filas.filasSeleccionadas(),
    /* rangos */
    getCellRanges: () => rangos.rangos.map((r) => rangos.aPublico(r)),
    addCellRange: (p: Record<string, unknown>) => {
      const nuevo = rangos.desdePublico(p);
      if (nuevo) rangos.fijar([...rangos.rangos, nuevo]);
    },
    clearCellSelection: () => rangos.limpiar(),
    clearRangeSelection: () => rangos.limpiar(),
    /* portapapeles */
    copyToClipboard: (p?: { includeHeaders?: boolean }) => portapapeles.copiarRango(p),
    copySelectedRangeToClipboard: (p?: { includeHeaders?: boolean }) => portapapeles.copiarRango(p),
    copySelectedRowsToClipboard: (p?: { includeHeaders?: boolean }) => portapapeles.copiarFilas(p),
    cutToClipboard: () => portapapeles.cortarRango(),
    pasteFromClipboard: () => portapapeles.pegarDesdeNavegador(),
    /* filas fijadas */
    getPinnedTopRowCount: () => fijadas.contar('top'),
    getPinnedBottomRowCount: () => fijadas.contar('bottom'),
    getPinnedTopRow: (i: number) => fijadas.en('top', i),
    getPinnedBottomRow: (i: number) => fijadas.en('bottom', i),
    setRowPinned: (node: RowNode, lado: PinnedSide | null) => fijadas.fijar(node, lado),
    getRowPinningState: () => fijadas.estado(),
    /* accesibilidad */
    setGridAriaProperty: (nombre: string, valor: string | null) => a11y.fijarAtributo(nombre, valor),
  });

  return () => {
    sesion.detener(true);
    for (const fn of salir) fn();
  };
}
