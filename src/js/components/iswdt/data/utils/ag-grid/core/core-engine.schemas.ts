// @contexto INDICE.md · src/components/data/README.md
import type { ColumnState, RowNode } from '../../../schemas/datagrid-types.schemas.ts';
import type { CellContext, Decoracion, Desinstalar, RowDisplay, CellPresentation, RowPresentation, RendererMontable } from './contract.schemas.js';
import type { createEngine } from './core-engine.js';

/** Tipos de alturas.ts. */

export type RowsWindow = { inicio: number; fin: number; total: number; };

// ── motor.schemas ──
/** Tipos de motor.ts. */
export type ColPos = { col: ColumnState; x: number; ancho: number; aria: number; };

export type Diseno = { izq: ColPos[]; centro: ColPos[]; der: ColPos[]; anchoIzq: number; anchoCentro: number; anchoDer: number; anchoTotal: number; total: number; };

export type EngineParts = { viewport: HTMLElement; cuerpo: HTMLElement; zonaArriba: HTMLElement; zonaAbajo: HTMLElement; cabecera: HTMLElement; sondaFila: HTMLElement; };

export type EngineInternals = { resolve: (ctx: CellContext) => RendererMontable; presentarCelda: (ctx: CellContext) => CellPresentation | null; presentarFila: (node: RowNode, indice: number) => RowPresentation | null; decorar: (ctx: CellContext) => Decoracion[]; columnaSeleccion: () => boolean; multiple: () => boolean; seleccionados: () => Set<string>; enRango: (fila: string, col: string) => boolean; expuesto: (nombre: string) => unknown; ocupado: () => boolean; };

export type CellRec = { el: HTMLElement; html: string; clase: string; estilo: string; limpiar: Desinstalar | null; };

export type RowRecord = { el: HTMLElement; tipo: string; clave: string; indice: number; gen: number; ventana: string; top: number; celdas: Map<string, CellRec>; secs: HTMLElement[]; limpiar: Desinstalar | null; medido: boolean; };

export type RowGroup = Extract<RowDisplay, { kind: 'group' }>;

export type Engine = ReturnType<typeof createEngine>;
