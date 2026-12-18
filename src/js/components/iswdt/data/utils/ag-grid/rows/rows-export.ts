// @contexto INDICE.md · src/components/data/README.md
/**
 * ag-grid/filas-exportar — CSV desde una TablaExport. Logica pura.
 *
 * Como AG Grid: todo entre comillas salvo `suppressQuotes`, separador
 * configurable, grupos como `-> etiqueta` y contenido libre antes y despues.
 */
import type { ExportRow, ExportParams, ExportTable, ColExport, DuenoExport, FnExport, RawRow, EstiloExcel, FreeRow, ExcelSheet } from './rows.schemas.js';
import { createStyles, workbookEntries, sheetToXml, workbookToBlob, compressedWorkbookToBlob, sheetName } from './rows-export-excel.js';
import type { ColumnState, RowNode } from '../../../schemas/datagrid-types.schemas.ts';
import type { RowDisplay, GridHost } from '../core/contract.schemas.js';

const BOM = '\ufeff';

function citar(v: unknown, sinComillas: boolean): string {
  const t = v == null ? '' : String(v);
  if (sinComillas) return t;
  return `"${t.replaceAll('"', '""')}"`;
}

function contenidoLibre(v: unknown, sep: string, sinComillas: boolean): string[] {
  if (v == null || v === '') return [];
  if (typeof v === 'string') return [v];
  if (!Array.isArray(v)) return [];
  return v.map((fila) => {
    const celdas = (fila as { cells?: Array<{ data?: { value?: unknown } | null; mergeAcross?: number }> }).cells ?? [];
    const partes: string[] = [];
    for (const c of celdas) {
      partes.push(citar(c.data?.value, sinComillas));
      for (let i = 0; i < (c.mergeAcross ?? 0); i++) partes.push(citar('', sinComillas));
    }
    return partes.join(sep);
  });
}

function textoFila(f: ExportRow, sep: string, sinComillas: boolean): string {
  const celdas = new Array<string>(f.textos.length);
  for (let i = 0; i < f.textos.length; i++) celdas[i] = citar(f.textos[i], sinComillas);
  return celdas.join(sep);
}

export function tableToCsv(tabla: ExportTable, params: ExportParams = {}): string {
  const sep = params.columnSeparator ?? ',';
  const sinComillas = params.suppressQuotes === true;
  const lineas: string[] = [];
  for (const l of contenidoLibre(tabla.antes, sep, sinComillas)) lineas.push(l);
  if (!params.skipColumnHeaders) lineas.push(tabla.columnas.map((c) => citar(c.encabezado, sinComillas)).join(sep));
  for (let i = 0; i < tabla.filas.length; i++) lineas.push(textoFila(tabla.filas[i] as ExportRow, sep, sinComillas));
  for (const l of contenidoLibre(tabla.despues, sep, sinComillas)) lineas.push(l);
  return lineas.join('\r\n');
}

function csvABlob(csv: string): Blob {
  return new Blob([BOM, csv], { type: 'text/csv;charset=utf-8' });
}

// ── exportar ──
/**
 * ag-grid/filas-exportar — De la grilla a TablaExport, y de ahi a CSV o XLSX.
 *
 * Una sola ruta para los dos formatos: `tablaDe` resuelve columnas, filas y
 * callbacks de AG Grid; los escritores puros no saben de la grilla.
 */
const ID_AUTO = 'ag-Grid-AutoColumn';
const ANCHO_AUTO = 200;

function funcionDe(params: ExportParams, nombre: string): FnExport | null {
  const f = params[nombre];
  return typeof f === 'function' ? (f as FnExport) : null;
}

function columnasDe(grid: GridHost, params: ExportParams): ColumnState[] {
  const todas = grid.columnas();
  if (params.columnKeys?.length) return params.columnKeys.flatMap((id) => todas.filter((c) => c.colId === id));
  const base = params.allColumns ? todas : todas.filter((c) => !c.hide);
  const orden = (c: ColumnState): number => (c.pinned === 'left' ? 0 : c.pinned === 'right' ? 2 : 1);
  return base.slice().sort((a, b) => orden(a) - orden(b));
}

function colExport(grid: GridHost, c: ColumnState, params: ExportParams): ColExport {
  const def = grid.defDe(c);
  const proc = funcionDe(params, 'processHeaderCallback');
  const encabezado = proc ? String(proc({ column: c, api: grid.modelo(), context: grid.opcion('context') }) ?? '') : c.headerName;
  const clase = typeof def['cellClass'] === 'string' ? def['cellClass'] as string : undefined;
  const claseEncabezado = typeof def['headerClass'] === 'string' ? def['headerClass'] as string : undefined;
  return { colId: c.colId, encabezado, ancho: c.width, tipo: String(c.type), fijada: c.pinned === 'left', clase, claseEncabezado };
}

function usaFormato(grid: GridHost, c: ColumnState): boolean {
  return grid.defDe(c)['useValueFormatterForExport'] !== false;
}

function cell(grid: GridHost, c: ColumnState, node: RowNode, tipo: string, proc: FnExport | null, indice: number): [unknown, string] {
  const valor = grid.valor(c, node);
  if (proc) {
    const r = proc({ value: valor, node, column: c, api: grid.modelo(), context: grid.opcion('context'), type: tipo, accumulatedRowIndex: indice });
    return [r, r == null ? '' : String(r)];
  }
  const texto = usaFormato(grid, c) ? grid.textoCelda(c, node) : valor == null ? '' : String(valor);
  return [typeof valor === 'number' || typeof valor === 'boolean' || valor instanceof Date ? valor : texto, texto];
}

function celdaAgg(c: ColumnState, agg: Record<string, unknown>): [unknown, string] {
  const v = agg[c.colId];
  return [v ?? null, v == null ? '' : String(v)];
}

/** Traduce el arbol de cabeceras de pivote y las filas a la tabla comun. */
function tablaDe(grid: GridHost, dueno: DuenoExport, entrada: ExportParams, tipo: 'csv' | 'excel'): ExportTable {
  const predeterminado = grid.opcion<ExportParams>(tipo === 'csv' ? 'defaultCsvExportParams' : 'defaultExcelExportParams', {});
  const params: ExportParams = { ...predeterminado, ...entrada };
  const columnas = columnasDe(grid, params);
  const filas = dueno.filasExport(params);
  const hayGrupos = filas.some((f) => f.kind === 'group');
  const salida = columnas.map((c) => colExport(grid, c, params));
  const colsTabla: ColExport[] = hayGrupos ? [{ colId: ID_AUTO, encabezado: grid.texto('group', 'Grupo'), ancho: ANCHO_AUTO, tipo: 'text', fijada: true }, ...salida] : salida;
  const filasTabla = recorrer(grid, dueno, filas, columnas, hayGrupos, params, tipo);
  return { columnas: colsTabla, filas: filasTabla, antes: params['prependContent'] ?? params['customHeader'], despues: params['appendContent'] ?? params['customFooter'] };
}

function recorrer(grid: GridHost, dueno: DuenoExport, filas: readonly RowDisplay[], columnas: readonly ColumnState[], hayGrupos: boolean, params: ExportParams, tipo: string): ExportRow[] {
  const procCelda = funcionDe(params, 'processCellCallback');
  const procGrupo = funcionDe(params, 'processRowGroupCallback');
  const saltar = funcionDe(params, 'shouldRowBeSkipped');
  const seleccion = params.onlySelected || params.onlySelectedAllPages ? grid.estado()?.selection ?? new Set<string>() : null;
  const expandir = params.rowGroupExpandState ?? 'expanded';
  const contexto = grid.opcion('context');
  const api = grid.modelo();
  const salida: ExportRow[] = [];
  const ruta: string[] = [];
  let nivelCerrado = Infinity;
  for (let i = 0; i < filas.length; i++) {
    const f = filas[i] as RawRow;
    if (f.level <= nivelCerrado) nivelCerrado = Infinity;
    const oculta = expandir === 'collapsed' ? f.level > 0 : f.level > nivelCerrado;
    if (f.kind === 'detalle') continue;
    if (f.kind === 'group') {
      const id = String(f.id);
      ruta.length = f.level;
      ruta.push(String(f.label));
      if (f.nodo) {
        if (seleccion && !seleccion.has(f.nodo.id)) continue;
        salida.push(filaHoja(grid, f.nodo, columnas, `-> ${ruta.join(' -> ')}`, f.level, oculta, tipo, procCelda, salida.length));
        continue;
      }
      if (expandir === 'match' && nivelCerrado === Infinity && !dueno.abiertoPorId(id)) nivelCerrado = f.level;
      if (params.skipRowGroups) continue;
      if (seleccion && !seleccion.has(id)) continue;
      const etiqueta = procGrupo ? String(procGrupo({ node: f, api, context: contexto }) ?? '') : `-> ${ruta.join(' -> ')}`;
      salida.push(filaAgregada('grupo', f.level, etiqueta, f.agg ?? {}, columnas, oculta));
      continue;
    }
    if (f.kind === 'total') {
      if (seleccion) continue;
      salida.push(filaAgregada('total', f.level, String(f.etiqueta ?? ''), f.agg ?? {}, columnas, oculta));
      continue;
    }
    const node = f.node as RowNode | undefined;
    if (!node) continue;
    if (seleccion && !seleccion.has(node.id)) continue;
    if (saltar?.({ node, api, context: contexto })) continue;
    salida.push(filaHoja(grid, node, columnas, hayGrupos ? '' : null, f.level, oculta, tipo, procCelda, salida.length));
  }
  return salida;
}

function filaHoja(grid: GridHost, node: RowNode, columnas: readonly ColumnState[], primera: string | null, nivel: number, oculta: boolean, tipo: string, proc: FnExport | null, indice: number): ExportRow {
  const valores: unknown[] = primera === null ? [] : [primera || null];
  const textos: string[] = primera === null ? [] : [primera];
  for (const c of columnas) {
    const [v, t] = cell(grid, c, node, tipo, proc, indice);
    valores.push(v);
    textos.push(t);
  }
  return { tipo: 'hoja', nivel, valores, textos, contraida: oculta };
}

function filaAgregada(tipo: 'grupo' | 'total', nivel: number, etiqueta: string, agg: Record<string, unknown>, columnas: readonly ColumnState[], oculta: boolean): ExportRow {
  const valores: unknown[] = [etiqueta];
  const textos: string[] = [etiqueta];
  for (const c of columnas) {
    const [v, t] = celdaAgg(c, agg);
    valores.push(v);
    textos.push(t);
  }
  return { tipo, nivel, valores, textos, contraida: oculta };
}

/* ── Descarga ─────────────────────────────────────────────────────────── */

function descargar(grid: GridHost, blob: Blob, nombre: string): void {
  const url = URL.createObjectURL(blob);
  const a = grid.el.ownerDocument.createElement('a');
  a.href = url;
  a.download = nombre;
  a.hidden = true;
  grid.shadow.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

function nombreArchivo(params: ExportParams, extension: string): string {
  const base = params.fileName ?? 'export';
  return base.endsWith(`.${extension}`) ? base : `${base}.${extension}`;
}

/* ── API por formato ──────────────────────────────────────────────────── */

export function csvData(grid: GridHost, dueno: DuenoExport, params: ExportParams = {}): string {
  const fusion = { ...grid.opcion<ExportParams>('defaultCsvExportParams', {}), ...params };
  return tableToCsv(tablaDe(grid, dueno, params, 'csv'), fusion);
}

export function exportCsv(grid: GridHost, dueno: DuenoExport, params: ExportParams = {}): void {
  if (grid.opcion<boolean>('suppressCsvExport', false)) return;
  const fusion = { ...grid.opcion<ExportParams>('defaultCsvExportParams', {}), ...params };
  descargar(grid, csvABlob(csvData(grid, dueno, params)), nombreArchivo(fusion, 'csv'));
}

/** Traduce un `prependContent` a filas libres. Texto suelto = una celda. */
function filasLibres(v: unknown): FreeRow[] {
  if (v == null || v === '') return [];
  if (typeof v === 'string') return v.split(/\r?\n/).map((t) => ({ cells: [{ data: { value: t, type: 'String' } }] }));
  return Array.isArray(v) ? v as FreeRow[] : [];
}

function hojaDe(grid: GridHost, dueno: DuenoExport, params: ExportParams, indice: number): ExcelSheet {
  const fusion = { ...grid.opcion<ExportParams>('defaultExcelExportParams', {}), ...params };
  const tabla = tablaDe(grid, dueno, params, 'excel');
  return { nombre: sheetName(fusion.sheetName, indice), columnas: tabla.columnas, filas: tabla.filas, antes: filasLibres(tabla.antes), despues: filasLibres(tabla.despues), opciones: fusion };
}

/** Exportacion XLSX con el mismo estilo del libro para todas sus hojas. */
export class ExportadorExcel {
  #grid: GridHost;
  #dueno: DuenoExport;
  #nombres = new Map<string, string>();

  constructor(grid: GridHost, dueno: DuenoExport) {
    this.#grid = grid;
    this.#dueno = dueno;
  }

  #estilos(params: ExportParams): { xml: string; indice: Map<string, number> } {
    return createStyles(this.#grid.opcion<EstiloExcel[]>('excelStyles', []), params.fontSize ?? 11);
  }

  datosHoja(params: ExportParams = {}): string {
    const hoja = hojaDe(this.#grid, this.#dueno, params, this.#nombres.size);
    const xml = sheetToXml(hoja, this.#estilos(params).indice);
    this.#nombres.set(xml, hoja.nombre);
    return xml;
  }

  #entradas(params: ExportParams, hojas: readonly string[]) {
    const nombres = hojas.map((xml, i) => this.#nombres.get(xml) ?? sheetName(undefined, i));
    return workbookEntries(nombres, hojas, this.#estilos(params).xml, params.author);
  }

  /** Sincrono, como en AG Grid: sale sin comprimir. */
  blob(params: ExportParams = {}): Blob {
    return workbookToBlob(this.#entradas(params, [this.datosHoja(params)]));
  }

  async comprimido(params: ExportParams = {}): Promise<Blob> {
    return await compressedWorkbookToBlob(this.#entradas(params, [this.datosHoja(params)]));
  }

  variasHojas(params: ExportParams & { data?: string[] }): Blob {
    const blob = workbookToBlob(this.#entradas(params, params.data ?? []));
    this.#nombres.clear();
    return blob;
  }

  async exportar(params: ExportParams = {}): Promise<void> {
    if (this.#grid.opcion<boolean>('suppressExcelExport', false)) return;
    const fusion = { ...this.#grid.opcion<ExportParams>('defaultExcelExportParams', {}), ...params };
    descargar(this.#grid, await this.comprimido(fusion), nombreArchivo(fusion, 'xlsx'));
    this.#nombres.clear();
  }

  exportarVarias(params: ExportParams & { data?: string[] }): void {
    const nombre = nombreArchivo(params, 'xlsx');
    descargar(this.#grid, this.variasHojas(params), nombre);
  }
}
