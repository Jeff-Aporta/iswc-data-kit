// @contexto INDICE.md · src/js/components/iswd/charts/README.md
/**
 * chart-palette.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */
import { z } from "zod";
import { INTENT_VALUES } from '@jeff-aporta/iswc-base/core/attrs.min.mjs';

/** Estado de una serie: la familia sale del catalogo del nucleo (una sola fuente). */
const StatusSchema = z.enum(INTENT_VALUES);
export type Status = z.infer<typeof StatusSchema>;

