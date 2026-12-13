// @contexto INDICE.md · src/js/components/iswd/data-viz/README.md
/**
 * schemas.ts — los tipos y los schemas de `src/js/components/iswd/data-viz`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */

import { z } from '../../../base/zod.js';

/**
 * heatmap.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const HeatmapCfgSchema = z.object({
  xLabels: z.array(z.unknown()).optional(),
  yLabels: z.array(z.unknown()).optional(),
  data: z.array(z.unknown()).optional(),
  points: z.array(z.object({
  x: z.unknown(),
  y: z.unknown(),
  v: z.number(),
})).optional(),
});
export type HeatmapCfg = z.infer<typeof HeatmapCfgSchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type HeatmapEventos = { 'iswc-render': { svg: SVGElement }; 'iswc-cell-hover': { x: string; y: string; value: number } };

/**
 * maps.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const ViewportSchema = z.object({
  minLon: z.number(),
  minLat: z.number(),
  maxLon: z.number(),
  maxLat: z.number(),
});
export type Viewport = z.infer<typeof ViewportSchema>;

const DragStateSchema = z.object({
  x: z.number(),
  y: z.number(),
  start: ViewportSchema,
});
export type DragState = z.infer<typeof DragStateSchema>;

const TileCfgSchema = z.object({
  tileUrl: z.string().optional(),
  bbox: z.string().optional(),
  zoom: z.number().optional(),
  center: z.string().optional(),
  attribution: z.string().optional(),
});
export type TileCfg = z.infer<typeof TileCfgSchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type MapsEventos = {
  'iswc-marker-click': { marker: unknown };
  'iswc-marker-action': { id: string; label: string; url: string; point: [number, number] };
  'iswc-viewport': { minLon: number; minLat: number; maxLon: number; maxLat: number };
};
