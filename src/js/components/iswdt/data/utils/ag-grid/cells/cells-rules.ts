// @contexto INDICE.md · src/components/data/README.md
/**
 * ag-grid/celdas-reglas — cellClass, cellClassRules, cellStyle y sus pares de
 * fila, evaluados a strings para el render. Puro.
 *
 * Diferencia con AG: cada repintado parte de cero, asi que una clase o estilo
 * que ya no aplica desaparece solo, sin el "se acumulan" que AG documenta.
 */
import type { ColDefAg } from '../core/contract.schemas.js';
import { claseSegura, escaparHtml, limpiarCss, unirClases } from './cells-html.js';
import type { CellParams } from './cells.schemas.js';
import { ambitoDe } from './cells-values.js';
import { evaluateExpression } from './cells-expression.js';

const kebabs = new Map<string, string>();

function aKebab(nombre: string): string {
  let k = kebabs.get(nombre);
  if (k == null) {
    k = nombre.startsWith('--') ? nombre : nombre.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
    kebabs.set(nombre, k);
  }
  return k;
}

export function styleToText(estilo: unknown): string {
  if (estilo == null || typeof estilo !== 'object') return '';
  let salida = '';
  for (const [nombre, valor] of Object.entries(estilo)) {
    const limpio = limpiarCss(valor);
    if (limpio === '') continue;
    salida += `${aKebab(nombre)}:${escaparHtml(limpio)};`;
  }
  return salida;
}

function aClases(valor: unknown): string {
  if (Array.isArray(valor)) return valor.map(claseSegura).filter(Boolean).join(' ');
  return claseSegura(valor);
}

function reglaCumple(regla: unknown, params: CellParams): boolean {
  if (typeof regla === 'function') return Boolean(regla(params));
  if (typeof regla === 'string') return Boolean(evaluateExpression(regla, ambitoDe(params)));
  return Boolean(regla);
}

function clasesPorReglas(reglas: unknown, params: CellParams): string {
  if (reglas == null || typeof reglas !== 'object') return '';
  let salida = '';
  for (const [clase, regla] of Object.entries(reglas)) {
    if (reglaCumple(regla, params)) salida = unirClases(salida, claseSegura(clase));
  }
  return salida;
}

/** `cellClass` admite string, arreglo o funcion. Un string es nombre de clase, nunca expresion. */
function clasesDe(opcion: unknown, params: CellParams): string {
  if (typeof opcion === 'function') return aClases(opcion(params));
  return aClases(opcion);
}

export function cellClasses(def: ColDefAg, params: CellParams): string {
  const fija = def['cellClass'];
  const reglas = def['cellClassRules'];
  if (fija == null && reglas == null) return '';
  return unirClases(clasesDe(fija, params), clasesPorReglas(reglas, params));
}

export function cellStyle(def: ColDefAg, params: CellParams): string {
  const estilo = def['cellStyle'];
  if (estilo == null) return '';
  return styleToText(typeof estilo === 'function' ? estilo(params) : estilo);
}

export function optionsToRowClasses(rowClass: unknown, getRowClass: unknown, rowClassRules: unknown, params: CellParams): string {
  const fija = aClases(rowClass);
  const calculada = typeof getRowClass === 'function' ? aClases(getRowClass(params)) : '';
  return unirClases(fija, calculada, clasesPorReglas(rowClassRules, params));
}

export function optionsToRowStyle(rowStyle: unknown, getRowStyle: unknown, params: CellParams): string {
  const fijo = styleToText(rowStyle);
  return typeof getRowStyle === 'function' ? fijo + styleToText(getRowStyle(params)) : fijo;
}

/** Clases estructurales que AG agrega por posicion. */
export function rowPositionClasses(indice: number, total: number): string {
  return unirClases(indice % 2 ? 'iswc-ag-row-odd' : 'iswc-ag-row-even', indice === 0 && 'iswc-ag-row-first', indice === total - 1 && 'iswc-ag-row-last');
}

/** Clases por la forma de la columna: alineacion, ajuste de texto. */
export function columnClasses(def: ColDefAg): string {
  const tipo = def['type'];
  const tipos = Array.isArray(tipo) ? tipo : [tipo];
  const derecha = tipos.includes('rightAligned') || tipos.includes('numericColumn');
  return unirClases(derecha && 'iswc-ag-right', def['wrapText'] === true && 'iswc-ag-wrap', def['autoHeight'] === true && 'iswc-ag-auto-alto');
}
