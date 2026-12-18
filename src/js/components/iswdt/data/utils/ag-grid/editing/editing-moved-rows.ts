// @contexto INDICE.md · src/components/data/README.md
/**
 * ag-grid/edicion-filas-movidas — Reglas puras de filas fijadas y de row dragging.
 */
import type { DragCondition, PinnedSide, FixedPermission } from './editing.schemas.js';

/* ── Fijadas ──────────────────────────────────────────────────────────── */

export function allowedSide(permiso: FixedPermission, lado: PinnedSide): boolean {
  if (permiso === true) return true;
  return permiso === lado;
}

/** Separa en arriba/centro/abajo sin alterar el orden relativo: lo ya ordenado sigue ordenado. */
export function splitPinned<T>(filas: T[], ladoDe: (fila: T) => PinnedSide | null): { arriba: T[]; centro: T[]; abajo: T[] } {
  const arriba: T[] = [];
  const centro: T[] = [];
  const abajo: T[] = [];
  for (const fila of filas) {
    const lado = ladoDe(fila);
    if (lado === 'top') arriba.push(fila);
    else if (lado === 'bottom') abajo.push(fila);
    else centro.push(fila);
  }
  return { arriba, centro, abajo };
}

/* ── Arrastre ─────────────────────────────────────────────────────────── */

/** El arrastre gestionado no tiene sentido si lo mostrado no es el orden real de los datos. */
export function managedAvailable(c: DragCondition): boolean {
  return !c.ordenado && !c.filtrado && !c.paginado && c.modelo === 'clientSide';
}

/** Si la fila tomada esta seleccionada se mueven todas las seleccionadas; si no, solo ella. */
export function rowsToMove(id: string, seleccionadas: string[], multi: boolean, ordenados: string[]): string[] {
  if (!multi || !seleccionadas.includes(id)) return [id];
  return ordenados.filter((o) => seleccionadas.includes(o));
}

/** Nuevo orden al soltar `movidos` antes o despues de `destino`. Soltar sobre uno movido no cambia nada. */
export function reorder(ordenados: string[], movidos: string[], destino: string, despues: boolean): string[] {
  if (movidos.includes(destino)) return ordenados;
  const resto = ordenados.filter((id) => !movidos.includes(id));
  const posicion = resto.indexOf(destino);
  if (posicion < 0) return ordenados;
  const corte = despues ? posicion + 1 : posicion;
  return [...resto.slice(0, corte), ...movidos, ...resto.slice(corte)];
}
