// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * component-pack.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */
import type { Caja, Componente, Paquete } from './diagram-uml.schemas.js';
import { z } from "zod";

const ClusterColumnSchema = z.object({
  items: z.array(z.custom<Componente>(() => true)),
});
export type ClusterColumn = z.infer<typeof ClusterColumnSchema>;

const GroupConvSchema = z.object({
  xs: z.array(z.number()),
  ys: z.array(z.number()),
  occ: z.array(z.array(z.boolean())),
});
export type GroupConv = z.infer<typeof GroupConvSchema>;


/** Un grupo de componentes con su contorno ya calculado (el empaque de un paquete). */
export type GrupoPaquete = { p: Paquete; kids: Componente[]; padded: Caja[]; conv: GroupConv };
