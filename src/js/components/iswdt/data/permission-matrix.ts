// @contexto INDICE.md · src/components/data/permission-matrix.md
import { define, emit } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, state, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { pedirTag } from '@jeff-aporta/iswc-base/core/pedir-tag.min.mjs';
import type { Assignment, CellState, Permission, PermissionMatrixEventos, Role } from './schemas/permission-matrix.schemas.js';
import { cellKey, grantedCount, parseAssignments, parsePermissions, parseRoles, stateFor } from './utils/permission-matrix.js';
import css from 'iswc:css';

// El interruptor de la celda vive en la LIB iswc-ui (protocolo 17): se pide por tag al loader.
void Promise.all(['iswc-switch'].map((t) => pedirTag(t)));

// Los textos del componente, en su propio diccionario (el del kit los resuelve por idioma).
registrarTerminos('es', {
  permissionMatrixTitle: 'Matriz de permisos',
  permissionMatrixRole: 'Rol',
  permissionMatrixPermission: 'Permiso',
  permissionMatrixCell: (role: unknown, permission: unknown) => `Permitir ${String(permission)} al rol ${String(role)}`,
  permissionMatrixGranted: (granted: unknown, total: unknown) => `${String(granted)} de ${String(total)} permisos concedidos`,
  permissionMatrixEmpty: 'No hay roles ni permisos que mostrar',
  permissionMatrixReadOnly: 'La matriz es de solo lectura',
  permissionMatrixChanged: (role: unknown, permission: unknown, state: unknown) =>
    `${String(role)}: ${String(permission)} ${String(state) === 'granted' ? 'concedido' : 'denegado'}`,
});

/**
 * <iswc-permission-matrix> — la matriz de roles por permiso: cada fila es un rol y cada columna un
 * permiso; la celda dice si ese rol tiene ese permiso.
 *
 *   <iswc-permission-matrix
 *     roles='[{"id":"admin","name":"Administrador"}]'
 *     permissions='[{"id":"ventas","name":"Ver ventas","group":"Ventas"}]'
 *     assignments='[{"role_id":"admin","permission_id":"ventas","state":"granted"}]'
 *     editable
 *     actor="Jeff Aporta">
 *   </iswc-permission-matrix>
 *
 * La celda es un `iswc-switch`: con `editable` se puede cambiar y el componente avisa con
 * `iswc-permission-matrix-change` (el rol, el permiso, el estado anterior y el nuevo, quien cambia y
 * cuando). Quien escucha lo guarda en su base de datos (el motor de navegador de DER) y escribe la
 * fila de auditoria.
 *
 * CSS parts: base, title, readonly, scroll, matrix, head-row, group-head, role-head, permission-head,
 * role-row, role-name, role-count, cell, toggle, empty, announcement.
 * CSS custom properties: --iswc-permission-matrix-radius, --iswc-permission-matrix-border,
 *   --iswc-permission-matrix-gap.
 */
class IswcPermissionMatrix extends IswcReactive {
  static override tag = 'iswc-permission-matrix';
  static override css = css;
  static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };
  static override deps = ['iswc-switch'];
  declare static events: PermissionMatrixEventos;

  /** The roles (JSON): one per row. */
  @prop() accessor roles = '';
  /** The permissions (JSON): one per column. */
  @prop() accessor permissions = '';
  /** The assignments (JSON): the state of every cell. */
  @prop() accessor assignments = '';
  /** Whether the cells can be changed. */
  @prop({ type: 'bool' }) accessor editable = false;
  /** Who is making the change (it travels in the notice). */
  @prop() accessor actor = '';
  /** The heading of the matrix. */
  @prop() accessor heading = '';
  /** The local changes: they win over the assignments that come from the app. */
  @state() accessor overrides: Record<string, CellState> = {};
  /** What is announced to the screen readers. */
  @state() accessor announcement = '';

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('keydown', this.#onKeyDown);
  }

  override disconnectedCallback(): void {
    this.removeEventListener('keydown', this.#onKeyDown);
    super.disconnectedCallback();
  }

  /** The data changed: the local changes that no longer apply are dropped. */
  @watch(['roles', 'permissions', 'assignments'])
  onDataChanged(): void {
    this.#pruneOverrides();
  }

  override render() {
    const roles = parseRoles(this.roles);
    // LAS COLUMNAS VAN JUNTAS POR GRUPO (auditoría de Claude, 13-dic-2026): la cabecera de cada familia de permisos
    // sale UNA sola vez con su colspan. Los grupos conservan el orden en que aparecen por primera vez y, dentro de cada
    // uno, los permisos su orden original (el sort de JS es estable).
    const crudos = parsePermissions(this.permissions);
    const ordenGrupo = new Map<string, number>();
    for (const p of crudos) if (!ordenGrupo.has(p.group ?? '')) ordenGrupo.set(p.group ?? '', ordenGrupo.size);
    const permissions = [...crudos].sort((a, b) => ordenGrupo.get(a.group ?? '')! - ordenGrupo.get(b.group ?? '')!);
    const assignments = parseAssignments(this.assignments);
    const title = this.heading || this.t('permissionMatrixTitle');
    if (!roles.length || !permissions.length) {
      return html`<div class="base" part="base">
        <h3 class="title" part="title">${title}</h3>
        <p class="empty" part="empty">${this.t('permissionMatrixEmpty')}</p>
        <span class="sr" part="announcement" aria-live="polite" aria-atomic="true">${this.announcement}</span>
      </div>`;
    }
    return html`<div class="base" part="base">
      <h3 class="title" part="title">${title}</h3>
      ${this.editable ? '' : html`<p class="readonly" part="readonly">${this.t('permissionMatrixReadOnly')}</p>`}
      <div class="scroll" tabindex="0" part="scroll">
        <table class="matrix" part="matrix">
          <caption class="sr">${title}</caption>
          <thead>
            ${this.#groupRow(permissions)}
            <tr class="head-row" part="head-row">
              <th scope="col" class="role-head" part="role-head">${this.t('permissionMatrixRole')}</th>
              ${repetir(permissions, (p) => p.id, (p) => html`<th scope="col" class="permission-head" part="permission-head">${p.name}</th>`)}
            </tr>
          </thead>
          <tbody>
            ${repetir(roles, (r) => r.id, (r) => this.#roleRow(r, permissions, assignments))}
          </tbody>
        </table>
      </div>
      <span class="sr" part="announcement" aria-live="polite" aria-atomic="true">${this.announcement}</span>
    </div>`;
  }

  /** The header of the groups: one column for every group of permissions (only if they have a group). */
  #groupRow(permissions: Permission[]): ReturnType<typeof html> | '' {
    if (!permissions.some((p) => p.group)) return '';
    const celdas: ReturnType<typeof html>[] = [];
    let grupo = '';
    let cuenta = 0;
    const cerrar = (): void => {
      if (!cuenta) return;
      celdas.push(html`<th scope="colgroup" class="group-head" part="group-head" colspan=${cuenta}>${grupo}</th>`);
    };
    for (const permiso of permissions) {
      if (permiso.group !== grupo) {
        cerrar();
        grupo = permiso.group;
        cuenta = 0;
      }
      cuenta++;
    }
    cerrar();
    return html`<tr class="group-row" part="group-row"><th class="group-corner" part="group-corner"></th>${celdas}</tr>`;
  }

  /** A row of the matrix: the role and one cell per permission. */
  #roleRow(role: Role, permissions: Permission[], assignments: Assignment[]): ReturnType<typeof html> {
    const granted = grantedCount(assignments, this.overrides, role.id, permissions);
    return html`<tr class="role-row" part="role-row" data-role=${role.id}>
      <th scope="row" class="role-head" part="role-head">
        <span class="role-name" part="role-name">${role.name}</span>
        <span class="role-count" part="role-count">${this.t('permissionMatrixGranted', granted, permissions.length)}</span>
      </th>
      ${repetir(permissions, (p) => p.id, (p) => this.#cell(role, p, assignments))}
    </tr>`;
  }

  /** A cell of the matrix: the switch of that permission for that role. */
  #cell(role: Role, permission: Permission, assignments: Assignment[]): ReturnType<typeof html> {
    const state = stateFor(assignments, this.overrides, role.id, permission.id);
    const bloqueado = permission.locked || !this.editable;
    return html`<td class="cell" part="cell" data-role=${role.id} data-permission=${permission.id}>
      <iswc-switch
        class="toggle"
        part="toggle"
        ?checked=${state === 'granted'}
        ?disabled=${bloqueado}
        aria-label=${this.t('permissionMatrixCell', role.name, permission.name)}
        @iswc-change=${(evento: Event) => this.#onToggle(role, permission, evento)}
      ></iswc-switch>
    </td>`;
  }

  /** The user changed a cell: the change is kept and the app is told about it. */
  #onToggle(role: Role, permission: Permission, evento: Event): void {
    if (!this.editable || permission.locked) return;
    const detail = (evento as CustomEvent<{ checked?: boolean }>).detail;
    const anterior = stateFor(parseAssignments(this.assignments), this.overrides, role.id, permission.id);
    const siguiente: CellState = detail?.checked ? 'granted' : 'denied';
    if (anterior === siguiente) return;
    this.overrides = { ...this.overrides, [cellKey(role.id, permission.id)]: siguiente };
    this.announcement = this.t('permissionMatrixChanged', role.name, permission.name, siguiente);
    emit(this, 'iswc-permission-matrix-change', {
      role_id: role.id,
      role: role.name,
      permission_id: permission.id,
      permission: permission.name,
      previous: anterior,
      state: siguiente,
      actor: this.actor,
      date: new Date().toISOString(),
    });
  }

  /** The arrows move the focus between the cells of the matrix. */
  #onKeyDown = (evento: KeyboardEvent): void => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(evento.key)) return;
    const origen = evento.composedPath().find((nodo) => nodo instanceof HTMLElement && nodo.classList.contains('toggle'));
    if (!(origen instanceof HTMLElement)) return;
    const celdas = [...(this.shadowRoot?.querySelectorAll<HTMLElement>('.toggle') ?? [])];
    const indice = celdas.indexOf(origen);
    if (indice < 0) return;
    const columnas = Math.max(1, parsePermissions(this.permissions).length);
    let destino = indice;
    if (evento.key === 'ArrowRight') destino = indice + 1;
    else if (evento.key === 'ArrowLeft') destino = indice - 1;
    else if (evento.key === 'ArrowDown') destino = indice + columnas;
    else destino = indice - columnas;
    if (destino < 0 || destino >= celdas.length) return;
    evento.preventDefault();
    celdas[destino]?.focus();
  };

  /** Drops the local changes that the app already applied or that no longer have a cell. */
  #pruneOverrides(): void {
    const roles = parseRoles(this.roles);
    const permissions = parsePermissions(this.permissions);
    const assignments = parseAssignments(this.assignments);
    const siguiente: Record<string, CellState> = {};
    for (const [clave, valor] of Object.entries(this.overrides)) {
      const [roleId = '', permissionId = ''] = clave.split('|');
      if (!roles.some((r) => r.id === roleId)) continue;
      if (!permissions.some((p) => p.id === permissionId)) continue;
      if (stateFor(assignments, {}, roleId, permissionId) === valor) continue;
      siguiente[clave] = valor;
    }
    this.overrides = siguiente;
  }
}

define(IswcPermissionMatrix, 'IswcPermissionMatrix');
