// @contexto INDICE.md · src/js/components/iswd/charts/README.md
/**
 * chart-palette.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */
import { z } from "zod";
import { INTENT_VALUES } from '@jeff-aporta/iswc-base/core/attrs.min.mjs';

/** Nombre de una de las paletas del kit (src/styles/palettes.json). */
const PaletteKeySchema = z.string();
export type PaletteKey = z.infer<typeof PaletteKeySchema>;

const PaletteModeSchema = z.union([z.literal('dark'), z.literal('light')]);
export type PaletteMode = z.infer<typeof PaletteModeSchema>;

/** Estado de una serie: la familia sale del catalogo del nucleo (una sola fuente). */
const StatusSchema = z.enum(INTENT_VALUES);
export type Status = z.infer<typeof StatusSchema>;

