// @contexto INDICE.md · src/js/components/iswdt/data/db-explorer.md
/** db-explorer.schemas.ts — los datos de `<iswc-db-explorer>`. */

/** Una columna: `secret` es una cuyo contenido no se enseña. */
export type DbColumn = { name: string; type: string; key: boolean; nullable: boolean; secret: boolean };
/** Una columna que apunta a otra tabla. `declared`: la base la hace cumplir; si no, solo se sabe por su nombre. */
export type DbRelation = { column: string; table: string; targetColumn: string; declared: boolean };
export type DbTable = { name: string; rows: number; bytes: number; columns: DbColumn[]; relations: DbRelation[] };
export type Database = { name: string; bytes: number; tables: DbTable[] };

/** Las tres maneras de mirar una tabla. */
export const DB_VIEWS = ['rows', 'columns', 'diagram'] as const;
export type DbView = (typeof DB_VIEWS)[number];
/** Las filas de la tabla abierta traídas hasta ahora. */
export type DbRows = { columns: string[]; rows: Record<string, unknown>[]; total: number };

/** Eventos del componente: `declare static events` en la clase. */
export type DbExplorerEventos = { /** Se abre una tabla, o cambia su orden o su búsqueda: hay que traer sus primeras filas. `sort` lleva `-` delante si es descendente. */ 'iswc-db-query': { database: string; table: string; sort: string; text: string }; /** Hacen falta más filas de la misma tabla. */ 'iswc-db-more': { database: string; table: string } };
