// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * panel.schemas.ts — los datos de la vista `panel`: el QUÉ que pinta el shell `<iswdt-panel>`.
 *
 * Los schemas de las piezas que compone (los indicadores, las columnas, las filas y los grupos de
 * metadatos) son los de la LIB: se IMPORTAN, no se re-declaran aqui. Lo que se parsea con Zod es
 * lo que llega de fuera (la prop `datos` o el `<script type="application/json">` hijo): nunca se
 * castea con `as`.
 */
import { z } from '../../base/zod.js';
import { StatGroupItemSchema } from '../../components/iswdt/data/schemas/stat-group.schemas.js';
import { MetaGroupSchema } from '../../components/iswdt/data/schemas/meta-list.schemas.js';
import { ColumnDefSchema, RowSchema } from '../../components/iswdt/data/schemas/grid-types.schemas.js';

/** Los datos del panel: el titulo, los indicadores, la tabla y los metadatos. */
export const PanelDatosSchema = z.object({
  titulo: z.string().default(''),
  kpis: z.array(StatGroupItemSchema).default([]),
  columnas: z.array(ColumnDefSchema).default([]),
  filas: z.array(RowSchema).default([]),
  meta: z.array(MetaGroupSchema).default([]),
});
export type PanelDatos = z.infer<typeof PanelDatosSchema>;

/** Los datos TAL COMO LOS DA EL CONSUMIDOR (sin los valores por defecto): lo que se escribe a mano. */
export type PanelDatosCrudos = z.input<typeof PanelDatosSchema>;

/** Las props del shell `<iswdt-panel>`: el titulo y los datos (o `null`, si todavia no llegan). */
export const PanelPropsSchema = z.object({
  titulo: z.string(),
  datos: PanelDatosSchema.nullable(),
});
export type PanelProps = z.infer<typeof PanelPropsSchema>;
