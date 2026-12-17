// @contexto INDICE.md · src/components/data/README.md
/**
 * stat-group.schemas.ts — props de `<iswc-stat-group>`.
 */
import { z } from "zod";
import { DEFAULT_INTENT, INTENT_VALUES } from '@jeff-aporta/iswc-base/core/attrs.min.mjs';

/** El filtro activo de la vista: qué datos se están mirando. */
export const StatGroupFiltroSchema = z.object({
  /** Identificador del filtro: los indicadores con otro `filtroId` no se pintan. */
  id: z.string().default(""),
  /** Nombre del filtro («Local», «Canal»…). */
  etiqueta: z.string().default(""),
  /** Valor activo del filtro («Centro», «Delivery»…). */
  valor: z.string().default(""),
});
export type StatGroupFiltro = z.infer<typeof StatGroupFiltroSchema>;

/** Los dos periodos que se comparan: el actual y el anterior. */
export const StatGroupPeriodoSchema = z.object({
  /** Etiqueta del periodo actual («diciembre 2026»). */
  actual: z.string().default(""),
  /** Etiqueta del periodo anterior («noviembre 2026»). */
  anterior: z.string().default(""),
});
export type StatGroupPeriodo = z.infer<typeof StatGroupPeriodoSchema>;

/** Un indicador: lo que pinta un `iswc-stat`. El `id` identifica la celda entre refrescos. */
export const StatGroupItemSchema = z.object({
  id: z.string(),
  label: z.string(),
  value: z.string(),
  /** Valor del periodo anterior, ya formateado por la app («1.250.000»). */
  previousValue: z.string().default(""),
  /** Valor actual en número: con `previous` el grupo calcula la variación. */
  actual: z.number().nullable().default(null),
  /** Valor del periodo anterior en número: con `actual` el grupo calcula la variación. */
  previous: z.number().nullable().default(null),
  helper: z.string().default(""),
  icon: z.string().default(""),
  /** Tono del indicador: la familia sale del catálogo del núcleo (una sola fuente). */
  color: z.enum(INTENT_VALUES).default(DEFAULT_INTENT),
  trend: z.string().default(""),
  trendDirection: z.enum(["up", "down", "flat", ""]).default(""),
  /** A qué filtro pertenece el indicador: vacío = sirve para todos los filtros. */
  filtroId: z.string().default(""),
});
export type StatGroupItem = z.infer<typeof StatGroupItemSchema>;

export const StatGroupPropsSchema = z.object({
  /** `null` pinta esqueletos: los datos aún no llegan. */
  items: z.array(StatGroupItemSchema).nullable(),
  esqueletos: z.number().int().nonnegative(),
  /** `auto` compara solo los indicadores que tienen periodo anterior; `periodo` lo exige; `ninguna` no compara. */
  comparacion: z.enum(["auto", "periodo", "ninguna"]).default("auto"),
  /** Etiquetas de los dos periodos que se comparan. */
  periodo: StatGroupPeriodoSchema.nullable().default(null),
  /** El filtro activo: el grupo solo pinta los indicadores de ese filtro. */
  filtro: StatGroupFiltroSchema.nullable().default(null),
  /** Título del grupo (encabezado). */
  titulo: z.string().default(""),
});
export type StatGroupProps = z.infer<typeof StatGroupPropsSchema>;
