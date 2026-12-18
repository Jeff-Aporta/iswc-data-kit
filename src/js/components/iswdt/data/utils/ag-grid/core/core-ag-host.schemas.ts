// @contexto INDICE.md · src/components/data/README.md
/** Tipos de host.ts. */
import type { Layer, Zone } from './contract.schemas.js';
import type { GridApi } from '../../../schemas/datagrid-types.schemas.ts';
import type { SelectionModeLocal } from './core-types.schemas.js';
import type { createCore } from './core-ag-host.js';

export type CoreParts = { viewport: HTMLElement; cuerpo: HTMLElement; zonaArriba: HTMLElement; zonaAbajo: HTMLElement; cabecera: HTMLElement; grupos: HTMLElement; filaCabecera: HTMLElement; sondaFila: HTMLElement; capas: Record<Layer, HTMLElement>; zonas: Record<Zone, HTMLElement>; };

export type CorePorts = { modelo: () => GridApi | null; modoSeleccion: () => SelectionModeLocal; };

export type Core = ReturnType<typeof createCore>;
