/**
 * Tipos compartidos por las pruebas de `agents/tests/diagrams/`.
 * (Estandar TIPADO-FUERTE: los tipos solo se declaran en ficheros `schemas.ts`.)
 */

/** Caja de un nodo ya colocado (coordenadas en píxeles). */
export type Box = { x: number; y: number; w: number; h: number };

/** Caja con id, para las pruebas que identifican el nodo por su id. */
export type BoxWithId = { id: string; x: number; y: number; w: number; h: number };

/** Punto del layout. */
export type P = { x: number; y: number };

/** Nodo mínimo de entrada del flowchart. */
export type N = { id: string; label?: string; shape?: string };

/** El layout de componentes con el campo interno `_routeViolations` que reporta el router. */
export type LayoutWithViolations = { components: BoxWithId[]; _routeViolations?: Array<{ id: string; rules: string[] }>; }
