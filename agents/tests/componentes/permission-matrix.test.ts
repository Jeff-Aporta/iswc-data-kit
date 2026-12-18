// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// permission-matrix.test.ts — la matriz de roles por permiso: las filas, las celdas, el cambio y el aviso.
//
//   W-PM-01  la matriz pinta una fila por rol y una celda por permiso;
//   W-PM-02  la celda sale concedes si la asignacion dice `granted`;
//   W-PM-03  cambiar una celda la deja cambiada y avisa con el cambio (rol, permiso, estado y quien);
//   W-PM-04  sin `editable` la celda sale apagada y no avisa;
//   W-PM-05  un permiso bloqueado no se puede cambiar;
//   W-PM-06  la celda tiene nombre accesible (el rol y el permiso);
//   W-PM-07  el resumen del rol cuenta los permisos concedidos.
//
// El DOM se monta con jsdom (no hace falta navegador ni red): lo que se mira es lo QUE se ve.
import { JSDOM } from 'jsdom';
import { definirPruebas } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';

const raiz = new URL('../../../', import.meta.url);

// El DOM (jsdom) es el que define `HTMLElement`: el componente se importa con sus globals ya puestos.
const dom = new JSDOM('<!doctype html><body></body>', { pretendToBeVisual: true });
const globales = globalThis as unknown as Record<string, unknown>;
for (const clave of ['window', 'document', 'HTMLElement', 'Element', 'Node', 'NodeFilter', 'customElements', 'CustomEvent', 'Event', 'CSSStyleSheet', 'ShadowRoot', 'MutationObserver', 'requestAnimationFrame', 'getComputedStyle', 'navigator', 'DocumentFragment', 'KeyboardEvent', 'MouseEvent']) {
  if (dom.window[clave] !== undefined) globales[clave] = dom.window[clave];
}
await import(new URL('src/js/components/iswdt/data/permission-matrix.ts', raiz).href);

/** Los roles de la prueba. */
const ROLES = JSON.stringify([
  { id: 'admin', name: 'Administrador', description: 'Todo lo puede hacer' },
  { id: 'caja', name: 'Cajero', description: 'Cobra y cierra la caja' },
]);

/** Los permisos de la prueba (uno va bloqueado). */
const PERMISOS = JSON.stringify([
  { id: 'ventas', name: 'Ver ventas', group: 'Ventas', locked: false },
  { id: 'costo', name: 'Ver costos', group: 'Inventario', locked: true },
]);

/** Las asignaciones: el estado de cada celda. */
const ASIGNACIONES = JSON.stringify([
  { role_id: 'admin', permission_id: 'ventas', state: 'granted' },
  { role_id: 'admin', permission_id: 'costo', state: 'granted' },
  { role_id: 'caja', permission_id: 'ventas', state: 'denied' },
]);

/** Monta la matriz con sus datos y la espera pintada. */
async function montar(atributos: Record<string, string> = {}) {
  const el = dom.window.document.createElement('iswc-permission-matrix') as HTMLElement & { shadowRoot: ShadowRoot | null };
  el.setAttribute('roles', ROLES);
  el.setAttribute('permissions', PERMISOS);
  el.setAttribute('assignments', ASIGNACIONES);
  for (const [nombre, valor] of Object.entries(atributos)) el.setAttribute(nombre, valor);
  const eventos: { tipo: string; detalle: Record<string, unknown> }[] = [];
  el.addEventListener('iswc-permission-matrix-change', (ev) => {
    eventos.push({ tipo: 'iswc-permission-matrix-change', detalle: (ev as CustomEvent).detail as Record<string, unknown> });
  });
  dom.window.document.body.appendChild(el);
  await new Promise((r) => setTimeout(r, 0));
  const sombra = el.shadowRoot!;
  const texto = (selector: string): string => sombra.querySelector(selector)?.textContent?.trim() ?? '';
  return { el, sombra, eventos, texto };
}

/** El interruptor de una celda (la cruz de un rol y un permiso). */
function celda(sombra: ShadowRoot, roleId: string, permissionId: string): HTMLElement | null {
  return sombra.querySelector<HTMLElement>(`.cell[data-role="${roleId}"][data-permission="${permissionId}"] .toggle`);
}

/** Cambia la celda (como si el usuario pulsara el interruptor). */
async function cambiar(sombra: ShadowRoot, roleId: string, permissionId: string, checked: boolean): Promise<void> {
  const toggle = celda(sombra, roleId, permissionId);
  toggle?.dispatchEvent(new dom.window.CustomEvent('iswc-change', { detail: { checked }, bubbles: true, composed: true }));
  await new Promise((r) => setTimeout(r, 0));
}

export default definirPruebas([
  {
    nombre: 'W-PM-01 la matriz pinta una fila por rol y una celda por permiso',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { sombra } = await montar();
      eq('hay una fila por rol', sombra.querySelectorAll('.role-row').length, 2);
      eq('hay una celda por permiso y rol', sombra.querySelectorAll('.cell').length, 4);
      eq('la cabecera tiene una columna por permiso', sombra.querySelectorAll('.permission-head').length, 2);
    },
  },
  {
    nombre: 'W-PM-02 la celda sale concedes si la asignacion dice `granted`',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { sombra } = await montar();
      expect('la celda concedida sale encendida', celda(sombra, 'admin', 'ventas')?.hasAttribute('checked') === true, 'no esta encendida');
      expect('la celda denegada sale apagada', celda(sombra, 'caja', 'ventas')?.hasAttribute('checked') === false, 'esta encendida');
    },
  },
  {
    nombre: 'W-PM-03 cambiar una celda la deja cambiada y avisa con el cambio',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { sombra, eventos } = await montar({ editable: '', actor: 'Jeff Aporta' });
      await cambiar(sombra, 'caja', 'ventas', true);
      eq('hubo el aviso del cambio', eventos.length, 1);
      const detalle = eventos[0]?.detalle ?? {};
      eq('el aviso lleva el id del rol', detalle.role_id, 'caja');
      eq('el aviso lleva el nombre del rol', detalle.role, 'Cajero');
      eq('el aviso lleva el id del permiso', detalle.permission_id, 'ventas');
      eq('el aviso lleva el estado anterior', detalle.previous, 'denied');
      eq('el aviso lleva el estado nuevo', detalle.state, 'granted');
      eq('el aviso lleva quien cambio', detalle.actor, 'Jeff Aporta');
      expect('el aviso lleva la fecha', typeof detalle.date === 'string' && detalle.date.length > 0, String(detalle.date));
      expect('la celda queda encendida', celda(sombra, 'caja', 'ventas')?.hasAttribute('checked') === true, 'no esta encendida');
    },
  },
  {
    nombre: 'W-PM-04 sin `editable` la celda sale apagada y no avisa',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { sombra, eventos } = await montar();
      expect('la celda sale deshabilitada', celda(sombra, 'caja', 'ventas')?.hasAttribute('disabled') === true, 'no esta deshabilitada');
      await cambiar(sombra, 'caja', 'ventas', true);
      eq('no hubo aviso del cambio', eventos.length, 0);
      expect('la celda sigue apagada', celda(sombra, 'caja', 'ventas')?.hasAttribute('checked') === false, 'esta encendida');
    },
  },
  {
    nombre: 'W-PM-05 un permiso bloqueado no se puede cambiar',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { sombra, eventos } = await montar({ editable: '' });
      expect('la celda del permiso bloqueado sale deshabilitada', celda(sombra, 'caja', 'costo')?.hasAttribute('disabled') === true, 'no esta deshabilitada');
      await cambiar(sombra, 'caja', 'costo', true);
      eq('no hubo aviso del cambio', eventos.length, 0);
    },
  },
  {
    nombre: 'W-PM-06 la celda tiene nombre accesible (el rol y el permiso)',
    categoria: 'what',
    async correr({ expect }) {
      const { sombra } = await montar();
      const etiqueta = celda(sombra, 'caja', 'ventas')?.getAttribute('aria-label') ?? '';
      expect('el nombre accesible dice el rol', etiqueta.includes('Cajero'), etiqueta);
      expect('el nombre accesible dice el permiso', etiqueta.includes('Ver ventas'), etiqueta);
    },
  },
  {
    nombre: 'W-PM-07 el resumen del rol cuenta los permisos concedidos',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { sombra, texto } = await montar();
      eq('hay un resumen por rol', sombra.querySelectorAll('.role-count').length, 2);
      expect('el resumen del administrador cuenta los dos permisos', texto('.role-row .role-count').includes('2 de 2'), texto('.role-row .role-count'));
    },
  },
]);
