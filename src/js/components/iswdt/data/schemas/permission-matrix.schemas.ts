// @contexto INDICE.md · src/components/data/README.md
/**
 * permission-matrix.schemas.ts — los datos de `<iswc-permission-matrix>`.
 */
import { z } from "zod";

/** Los dos estados de una celda: el permiso concedido o denegado al rol. */
export const CELL_STATES = ["granted", "denied"] as const;

/** Un rol de la matriz (la fila). */
export const RoleSchema = z.object({
  /** Identificador del rol: la celda se reconoce entre refrescos. */
  id: z.string(),
  /** Nombre del rol («Administrador»). */
  name: z.string(),
  /** Descripcion del rol (lo que hace el rol). */
  description: z.string().default(""),
});
export type Role = z.infer<typeof RoleSchema>;

/** Un permiso de la matriz (la columna). */
export const PermissionSchema = z.object({
  /** Identificador del permiso. */
  id: z.string(),
  /** Nombre del permiso («Ver ventas»). */
  name: z.string(),
  /** Grupo del permiso (la cabecera de la columna: «Ventas»). */
  group: z.string().default(""),
  /** El permiso no se puede cambiar (viene dado por el sistema). */
  locked: z.boolean().default(false),
});
export type Permission = z.infer<typeof PermissionSchema>;

/** La asignacion de un permiso a un rol (el estado de la celda). */
export const AssignmentSchema = z.object({
  /** Id del rol. */
  role_id: z.string(),
  /** Id del permiso. */
  permission_id: z.string(),
  /** Estado de la celda: `granted` (concedido) o `denied` (denegado). */
  state: z.enum(CELL_STATES).default("denied"),
});
export type Assignment = z.infer<typeof AssignmentSchema>;

/** El estado de una celda. */
export type CellState = (typeof CELL_STATES)[number];

export const RolesSchema = z.array(RoleSchema);
export const PermissionsSchema = z.array(PermissionSchema);
export const AssignmentsSchema = z.array(AssignmentSchema);

/** Eventos del componente: `declare static events` en la clase. */
export type PermissionMatrixEventos = {
  /** Cambio de una celda: la app lo guarda en su base de datos y lo audita. */
  "iswc-permission-matrix-change": {
    role_id: string;
    role: string;
    permission_id: string;
    permission: string;
    previous: CellState;
    state: CellState;
    actor: string;
    date: string;
  };
};
