// @contexto INDICE.md · src/components/data/README.md
/**
 * trace-log.schemas.ts — props de `<iswc-trace-log>`.
 */
import { z } from "zod";

const TraceNivelSchema = z.enum(["debug", "info", "warn", "error"]);
export type TraceNivel = z.infer<typeof TraceNivelSchema>;

/** La respuesta de un webhook: el estado HTTP, su cuerpo (si lo devolvió) y cuánto tardó. */
const TraceResultadoSchema = z.object({
  estado: z.number().int(),
  cuerpo: z.json().optional(),
  ms: z.number().int().nonnegative().optional(),
});
export type TraceResultado = z.infer<typeof TraceResultadoSchema>;

/** Un paso del proceso: `ms` desde el inicio, nivel, etapa, mensaje y, si los hay, su duración y sus datos. */
const TraceEventoSchema = z.object({
  seq: z.number().int().nonnegative(),
  ts: z.string(),
  ms: z.number().int().nonnegative(),
  nivel: TraceNivelSchema,
  etapa: z.string().min(1),
  mensaje: z.string(),
  dur: z.number().int().nonnegative().optional(),
  datos: z.record(z.string(), z.json()).optional(),
  /** `webhook`: el paso es una llamada saliente y lleva carga útil y resultado. */
  tipo: z.enum(["paso", "webhook"]).optional(),
  /** A dónde va el webhook (URL o nombre de la integración). */
  destino: z.string().optional(),
  /** La carga útil que se envió. */
  carga: z.json().optional(),
  /** La respuesta que volvió. */
  resultado: TraceResultadoSchema.optional(),
});
export type TraceEvento = z.infer<typeof TraceEventoSchema>;

const TraceFiltroSchema = z.enum(["todo", "info", "warn", "error"]);
export type TraceFiltro = z.infer<typeof TraceFiltroSchema>;

/** Textos visibles; cada clave reemplaza la de por defecto. */
const TraceTextosSchema = z.object({
  evento: z.string(),
  eventos: z.string(),
  aviso: z.string(),
  avisos: z.string(),
  error: z.string(),
  errores: z.string(),
  enVivo: z.string(),
  filtrar: z.string(),
  todo: z.string(),
  info: z.string(),
  warn: z.string(),
  soloErrores: z.string(),
  copiar: z.string(),
  listado: z.string(),
  datos: z.string(),
  carga: z.string(),
  resultado: z.string(),
  webhook: z.string(),
  vacio: z.string(),
});
export type TraceTextos = z.infer<typeof TraceTextosSchema>;

export const TraceLogPropsSchema = z.object({
  eventos: z.array(TraceEventoSchema),
  /** Título de la cabecera. */
  titulo: z.string(),
  filtro: TraceFiltroSchema,
  /** Nace desplegada. */
  abierto: z.boolean(),
  /** El proceso sigue en curso: despliega la traza y marca el último paso. */
  enVivo: z.boolean(),
  textos: TraceTextosSchema.partial(),
});
export type TraceLogProps = z.infer<typeof TraceLogPropsSchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type TraceLogEventos = { 'iswc-trace-copy': { json: string } };
