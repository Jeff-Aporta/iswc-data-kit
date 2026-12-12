// @contexto INDICE.md · src/components/data/README.md
/**
 * transfer.schemas.ts — tipos de `<iswc-transfer>`.
 */

/** Filtros activos: atributo del item → valor elegido (vacío = todos). */
export type TransferFilters = Record<string, string>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type TransferEventos = {
  'iswc-transfer-change': { source: number; target: number; values: string[]; item?: HTMLElement; filters: TransferFilters; sourceLocal: string; targetLocal: string };
  'iswc-transfer-filter': { attributes: string[]; filters: TransferFilters; visible: number };
  'iswc-transfer-local-change': { source: string; target: string; panel: 'source' | 'target' };
  'iswc-transfer-send': { origen: string; destino: string; items: string[] };
};
