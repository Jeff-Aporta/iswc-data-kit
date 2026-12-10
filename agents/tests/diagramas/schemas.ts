/**
 * Tipos compartidos por las pruebas de `agents/tests/diagramas/`.
 * (Estandar TIPADO-FUERTE: los tipos solo se declaran en ficheros `schemas.ts`.)
 */

/** Caja de un nodo ya colocado (coordenadas en píxeles). */
export type Caja = { x: number; y: number; w: number; h: number };

/** Caja con id, para las pruebas que identifican el nodo por su id. */
export type CajaConId = { id: string; x: number; y: number; w: number; h: number };

/** Punto del layout. */
export type P = { x: number; y: number };

/** Nodo mínimo de entrada del flowchart. */
export type N = { id: string; label?: string; shape?: string };

/** El layout de componentes con el campo interno `_routeViolations` que reporta el router. */
export interface LayoutConViolaciones {
  components: CajaConId[];
  _routeViolations?: Array<{ id: string; rules: string[] }>;
}
