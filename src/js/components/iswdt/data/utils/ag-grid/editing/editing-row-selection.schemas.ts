// @contexto INDICE.md · src/components/data/README.md
/** Tipos de seleccion-filas.ts. */

export type Selectable = (id: string) => boolean;

export type RowsUniverse = { todas: string[]; filtradas: string[]; pagina: string[] };
