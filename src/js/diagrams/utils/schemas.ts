import { type RouterBox, type Lado, type Componente, type SpecEdge, type FlowLayoutNode } from '../../consts/schemas.js';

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
