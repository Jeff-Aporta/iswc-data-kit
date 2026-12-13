// @contexto INDICE.md · src/components/data/README.md
/**
 * audit-trail.schemas.ts — props y eventos de `<iswc-audit-trail>`.
 */
import { z } from "zod";

/** Un cambio de un movimiento: el campo, como estaba y como quedo. */
export const AuditCambioSchema = z.object({
  /** El nombre del campo que cambio. */
  campo: z.string().default(""),
  /** El valor anterior (vacio si el campo no existia). */
  antes: z.string().default(""),
  /** El valor nuevo (vacio si el campo se borro). */
  despues: z.string().default(""),
});
export type AuditCambio = z.infer<typeof AuditCambioSchema>;

/** Un movimiento auditado: quien lo hizo, cuando, que toco y desde que local. */
export const AuditMovimientoSchema = z.looseObject({
  /** El identificador del movimiento (lo usa el componente para abrirlo y cerrarlo). */
  id: z.string().default(""),
  /** La fecha y la hora en ISO (`2026-12-01T10:00:00.000Z`). */
  ts: z.string().default(""),
  /** Quien hizo el movimiento (el nombre del usuario). */
  usuario: z.string().default(""),
  /** Que hizo (crear, editar, eliminar, cerrar...). */
  accion: z.string().default(""),
  /** Sobre que lo hizo (la entidad o el recurso). */
  entidad: z.string().default(""),
  /** Desde que local se hizo (el local de la sesion). */
  local: z.string().default(""),
  /** Los cambios de cada campo (lo que se ve al desplegar el movimiento). */
  cambios: z.array(AuditCambioSchema).default([]),
});
export type AuditMovimiento = z.infer<typeof AuditMovimientoSchema>;

export const AuditTrailPropsSchema = z.object({
  /** El rotulo de la traza (el texto visible). */
  titulo: z.string(),
  /** Los movimientos auditados (los lee la app del DER del navegador y los pasa aqui). */
  movimientos: z.array(AuditMovimientoSchema),
  /** Los locales por los que se puede filtrar (si no, los que traen los movimientos). */
  locales: z.array(z.string()),
  /** El local del filtro (vacio: todos). */
  filtroLocal: z.string(),
  /** El usuario del filtro (vacio: todos). */
  filtroUsuario: z.string(),
  /** La accion del filtro (vacio: todas). */
  filtroAccion: z.string(),
});
export type AuditTrailProps = z.infer<typeof AuditTrailPropsSchema>;

/** Eventos del componente: `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type AuditTrailEventos = {
  /** Cada cambio de filtro (con cuantos movimientos quedan a la vista). */
  "iswc-audit-trail-filtro": {
    local: string;
    usuario: string;
    accion: string;
    visibles: number;
  };
  /** El movimiento que se abre o se cierra (con el movimiento entero). */
  "iswc-audit-trail-movimiento": {
    id: string;
    movimiento: AuditMovimiento;
    abierto: boolean;
  };
};
