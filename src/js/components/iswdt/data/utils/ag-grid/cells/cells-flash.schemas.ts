// @contexto INDICE.md · src/components/data/README.md
/** Tipos de flash.ts. */

export type Clock = () => number;

export type Programar = (fn: () => void, ms: number) => unknown;

export type Cancel = (id: unknown) => void;

export type Alcance = { filas: Set<string> | null; columnas: Set<string> | null; flash: number; fade: number; desde: number; direccion?: 'up' | 'down' };

export type Vencimiento = (alcance: { filas: string[] | null; columnas: string[] | null }) => void;

export type FlashOptions = { clock?: Clock; programar?: Programar; cancelar?: Cancel; alVencer?: Vencimiento };
