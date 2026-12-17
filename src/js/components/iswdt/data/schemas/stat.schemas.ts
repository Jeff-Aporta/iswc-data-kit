// @contexto INDICE.md · src/components/data/README.md
/**
 * stat.schemas.ts — props de `<iswc-stat>`.
 */
import { z } from "zod";
import { DEFAULT_INTENT, INTENT_VALUES } from '@jeff-aporta/iswc-base/core/attrs.min.mjs';

export const StatPropsSchema = z.object({
  label: z.string().default(""),
  /** Texto de la cifra principal. */
  value: z.string().default(""),
  helper: z.string().default(""),
  /** Texto de la variación («+12,5 %»). */
  trend: z.string().default(""),
  trendDirection: z.enum(["up", "down", "flat", ""]).default(""),
  icon: z.string().default(""),
  /** Tono del indicador: la familia sale del catálogo del núcleo (una sola fuente). */
  color: z.enum(INTENT_VALUES).default(DEFAULT_INTENT),
  /** Cifra del periodo anterior («1.250.000»). */
  previousValue: z.string().default(""),
  /** Etiqueta del periodo anterior («noviembre 2026»). */
  previousLabel: z.string().default(""),
});
export type StatProps = z.infer<typeof StatPropsSchema>;
