import type { RouterBox } from "../../consts/schemas/component-router/schemas.js";
import type { Lado, Componente } from "../../consts/schemas/diagram-uml/schemas.js";
import type { SpecEdge } from "../../consts/schemas/component-spec/schemas.js";
import type { FlowLayoutNode } from "../../consts/schemas/flowchart-spec/schemas.js";

/** Bloque medido: tamaño natural y colocación con tamaño impuesto (≥ natural). */
export interface Bloque { w: number; h: number; place: (x: number, y: number, w: number, h: number) => void }

export type End = { i: number; end: 'from' | 'to'; box: RouterBox; side: Lado; other: RouterBox };

export type Pending = { e: SpecEdge; fromC: Componente; toC: Componente };

export interface SubLayout { nodes: Array<{ id: string; x: number; y: number; w: number; h: number; layer: number; order: number }>; width: number; height: number; }

export type Uso = { clave: string; rol: 'entra' | 'sale'; otro: FlowLayoutNode };

/** El `<iswd-diagram-lightbox>` propio: lo que este módulo usa de él. */
export interface VisorPropio extends HTMLElement {
  payload: unknown;
  open: boolean;
}

declare global {
  interface HTMLElementTagNameMap {
    'iswd-diagram-lightbox': VisorPropio;
  }
}
