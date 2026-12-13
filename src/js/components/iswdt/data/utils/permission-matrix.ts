// @contexto INDICE.md · src/components/data/README.md
/**
 * permission-matrix.ts — los helpers de la matriz de permisos: como se leen sus datos y como se calcula
 * el estado de una celda.
 */
import type { Assignment, CellState, Permission, Role } from "../schemas/permission-matrix.schemas.js";
import { AssignmentsSchema, PermissionsSchema, RolesSchema } from "../schemas/permission-matrix.schemas.js";

/** La clave de una celda: el rol y el permiso que se cruzan. */
export const cellKey = (roleId: string, permissionId: string): string => `${roleId}|${permissionId}`;

/** Los roles (un JSON malo se trata como una lista vacia). */
export const parseRoles = (text: string): Role[] => {
  if (!text) return [];
  try {
    const parsed = RolesSchema.safeParse(JSON.parse(text));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
};

/** Los permisos (un JSON malo se trata como una lista vacia). */
export const parsePermissions = (text: string): Permission[] => {
  if (!text) return [];
  try {
    const parsed = PermissionsSchema.safeParse(JSON.parse(text));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
};

/** Las asignaciones (un JSON malo se trata como una lista vacia). */
export const parseAssignments = (text: string): Assignment[] => {
  if (!text) return [];
  try {
    const parsed = AssignmentsSchema.safeParse(JSON.parse(text));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
};

/**
 * El estado de una celda: el cambio local (el que acaba de hacer el usuario) manda sobre el dato que
 * llega de la app.
 */
export const stateFor = (
  assignments: Assignment[],
  overrides: Record<string, CellState>,
  roleId: string,
  permissionId: string,
): CellState => {
  const local = overrides[cellKey(roleId, permissionId)];
  if (local) return local;
  const found = assignments.find((a) => a.role_id === roleId && a.permission_id === permissionId);
  return found?.state ?? "denied";
};

/** Cuantos permisos tiene concedidos un rol (los cambios locales cuentan). */
export const grantedCount = (
  assignments: Assignment[],
  overrides: Record<string, CellState>,
  roleId: string,
  permissions: Permission[],
): number => permissions.filter((p) => stateFor(assignments, overrides, roleId, p.id) === "granted").length;
