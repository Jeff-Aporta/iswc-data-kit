---
tag: iswc-permission-matrix
tags:
  - iswc-permission-matrix
category: data
status: public
source: ./permission-matrix.ts
style: ./permission-matrix.scss
preview: ./permission-matrix.json
---
# `<iswc-permission-matrix>`

Matriz de roles por permiso, editable y auditable, en un Web Component vanilla con Shadow DOM.

## Propósito

Ver y cambiar, celda a celda, que permiso tiene cada rol. Cada fila es un rol y cada columna un permiso; la celda dice si ese rol tiene ese permiso (`granted` concedido o `denied` denegado).

El componente NO guarda nada: al cambiar una celda avisa con `iswc-permission-matrix-change` (el rol, el permiso, el estado anterior y el nuevo, quien cambia y cuando). Quien lo escucha guarda la asignacion en la base de datos (el motor de navegador de DER) y escribe la fila de auditoria.

## Cuándo usarlo

- La pantalla de perfiles de usuario (roles) con la matriz de permisos de cada rol.
- La vista de seguridad y control de acceso, cuando hay que ajustar un permiso y dejar rastro del cambio.

## Cuándo no usarlo

- Un listado de usuarios con acciones: `iswc-data-grid`.
- La insignia de un rol suelto: `iswc-badge`.
- Un interruptor fuera de una tabla (activar o desactivar una cosa): `iswc-switch`.
- La bitacora de los cambios: `iswc-audit-trail` (otro componente, no este).

## Importación

```js
import './permission-matrix.js';
```

## Ejemplo mínimo

```html
<iswc-permission-matrix
  roles='[{"id":"admin","name":"Administrador"},{"id":"caja","name":"Cajero"}]'
  permissions='[{"id":"ventas","name":"Ver ventas","group":"Ventas"},{"id":"anular","name":"Anular ventas","group":"Ventas"}]'
  assignments='[{"role_id":"admin","permission_id":"ventas","state":"granted"},{"role_id":"admin","permission_id":"anular","state":"granted"},{"role_id":"caja","permission_id":"ventas","state":"granted"}]'
  editable
  actor="Jeff Aporta">
</iswc-permission-matrix>
```

## API

### Atributos y propiedades

Los datos van por atributos (tambien por propiedad, con el mismo nombre).

| Atributo / prop | Tipo | Default | Notas |
| --- | --- | --- | --- |
| `roles` | string (JSON) | `''` | Los roles (uno por fila): `{ id, name, description }`. |
| `permissions` | string (JSON) | `''` | Los permisos (uno por columna): `{ id, name, group, locked }`. |
| `assignments` | string (JSON) | `''` | Las asignaciones (el estado de cada celda): `{ role_id, permission_id, state }`. |
| `editable` | boolean | `false` | Si las celdas se pueden cambiar (se activa por presencia del atributo). |
| `actor` | string | `''` | Quien hace el cambio: viaja en el aviso. |
| `heading` | string | `''` | El titulo de la matriz (por defecto, «Matriz de permisos»). |

Cada rol (`roles[]`):

| Campo | Tipo | Default | Notas |
| --- | --- | --- | --- |
| `id` | string | — | Identificador del rol (la celda se reconoce entre refrescos). |
| `name` | string | — | Nombre del rol («Administrador»). |
| `description` | string | `''` | Que hace el rol. |

Cada permiso (`permissions[]`):

| Campo | Tipo | Default | Notas |
| --- | --- | --- | --- |
| `id` | string | — | Identificador del permiso. |
| `name` | string | — | Nombre del permiso («Ver ventas»). |
| `group` | string | `''` | La familia del permiso (la cabecera de la columna: «Ventas»). |
| `locked` | boolean | `false` | El permiso no se puede cambiar: la celda sale apagada. |

Cada asignacion (`assignments[]`):

| Campo | Tipo | Default | Notas |
| --- | --- | --- | --- |
| `role_id` | string | — | Id del rol. |
| `permission_id` | string | — | Id del permiso. |
| `state` | `granted` \| `denied` | `denied` | El estado de la celda. |

### Slots

No tiene slots.

### Eventos

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-permission-matrix-change` | `{ role_id, role, permission_id, permission, previous, state, actor, date }` | no |

Todos burbujean y son `composed`.

| Evento | Detalle | Cuando |
| --- | --- | --- |
| `iswc-permission-matrix-change` | El cambio de una celda: el rol, el permiso, el estado anterior (`previous`), el nuevo (`state`), quien lo hizo (`actor`) y cuando (`date`). | Cuando el usuario cambia una celda (quien escucha lo guarda y lo audita). |

### Metodos y propiedades publicas

No declara metodos publicos.

### CSS parts

| Part | Elemento |
| --- | --- |
| `base` | La raiz de la matriz. |
| `title` | El titulo de la matriz. |
| `readonly` | El aviso de que la matriz es de solo lectura. |
| `scroll` | El envoltorio con el scroll (la tabla puede ser ancha). |
| `matrix` | La tabla de la matriz. |
| `head-row` | La fila de cabecera (los permisos). |
| `group-row` / `group-head` / `group-corner` | La fila de los grupos de permisos. |
| `role-head` | La celda de cabecera del rol (la esquina o el nombre del rol). |
| `permission-head` | La celda de cabecera de un permiso. |
| `role-row` | La fila de un rol. |
| `role-name` | El nombre del rol. |
| `role-count` | Cuantos permisos tiene concedidos ese rol. |
| `cell` | La celda (la cruz de un rol y un permiso). |
| `toggle` | El interruptor de la celda. |
| `empty` | El aviso de que no hay roles ni permisos. |
| `announcement` | La zona viva para los lectores de pantalla. |

### Custom states

No expone custom states.

### CSS custom properties

| Propiedad | Default | Para que |
| --- | --- | --- |
| `--iswc-permission-matrix-radius` | `0.75em` | Radio de la tabla. |
| `--iswc-permission-matrix-border` | `var(--iswc-border)` | Borde de la tabla y de las celdas. |
| `--iswc-permission-matrix-gap` | `0.5em` | Separacion entre celdas. |

### Integracion con formularios

No participa en formularios.

## Anatomia

```html
<div part="base">
  <h3 part="title">Matriz de permisos</h3>
  <div part="scroll">
    <table part="matrix">
      <thead>
        <tr part="group-row"><th part="group-head" colspan="2">Ventas</th></tr>
        <tr part="head-row">
          <th scope="col" part="role-head">Rol</th>
          <th scope="col" part="permission-head">Ver ventas</th>
          <th scope="col" part="permission-head">Anular ventas</th>
        </tr>
      </thead>
      <tbody>
        <tr part="role-row" data-role="admin">
          <th scope="row" part="role-head">
            <span part="role-name">Administrador</span>
            <span part="role-count">2 de 2 permisos concedidos</span>
          </th>
          <td part="cell" data-role="admin" data-permission="ventas">
            <iswc-switch part="toggle" checked aria-label="Permitir Ver ventas al rol Administrador"></iswc-switch>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
  <span class="sr" part="announcement" aria-live="polite" aria-atomic="true"></span>
</div>
```

## Comportamiento

- La celda es un `iswc-switch`: sin `editable` sale apagado (y el componente avisa de que es de solo lectura).
- Al cambiar la celda, el componente guarda el cambio local (manda sobre el dato que llega de la app) y avisa con `iswc-permission-matrix-change`.
- Un permiso con `locked: true` no se puede cambiar aunque la matriz sea editable.
- Cada rol lleva su resumen: cuantos permisos tiene concedidos de todos los que se ven.
- Los permisos con `group` se agrupan en una cabecera de familia.
- Sin roles o sin permisos el componente lo dice (y no inventa celdas).
- Cuando la app devuelve las asignaciones ya guardadas, el cambio local que coincide con el dato se descarta (la matriz queda coherente con la base de datos).
- La tabla puede ser más ancha que la pantalla: el desborde lo lleva el scroll del propio componente (`part="scroll"`), nunca la página. El anfitrión no crece con el contenido (`max-inline-size: 100%` y `contain: inline-size`).

### Teclado

- El interruptor de la celda lleva su propio teclado: `Space` y `Enter` lo cambian.
- Las flechas mueven el foco entre celdas: `←` y `→` dentro de la fila, `↑` y `↓` entre filas.

## Dependencias y componentes relacionados

- `iswc-switch`: el interruptor de la celda.
- `iswc-data-grid`: el listado de usuarios con acciones (no la matriz de permisos).
- `iswc-badge`: la insignia de un rol.

## Accesibilidad

- La matriz es una tabla de verdad: la fila de los permisos lleva `scope="col"`, la del rol `scope="row"` y el titulo va en `<caption>`.
- Cada celda tiene nombre accesible: «Permitir <permiso> al rol <rol>».
- Lo que cambia se anuncia por una zona viva (`aria-live="polite"`).
- El componente se enfoca con `delegatesFocus`: el foco entra al primer interruptor del shadow.

## Ejemplo avanzado

```html
<iswc-permission-matrix id="matriz" editable actor="Jeff Aporta"></iswc-permission-matrix>
<script type="module">
  const { crearMotorNavegador } = await import('@der/navegador');
  const motor = crearMotorNavegador({ base: 'mi-app', entidades: [ROLES, PERMISOS, ROL_PERMISO, AUDITORIA] });
  await motor.abrir();
  const el = document.getElementById('matriz');
  const pintar = async () => {
    el.setAttribute('roles', JSON.stringify(await motor.listar('roles')));
    el.setAttribute('permissions', JSON.stringify(await motor.listar('permisos')));
    el.setAttribute('assignments', JSON.stringify(await motor.listar('rol_permiso')));
  };
  await pintar();
  el.addEventListener('iswc-permission-matrix-change', async (evento) => {
    const { role_id, permission_id, state, actor, date, previous } = evento.detail;
    // aqui se guarda la asignacion y se escribe la fila de auditoria.
    await motor.actualizar('rol_permiso', [role_id, permission_id], { state });
    await motor.insertar('auditoria', { id: crypto.randomUUID(), date, actor, role_id, permission_id, previous, state });
    await pintar();
  });
</script>
```

## Errores comunes

- Esperar que el componente guarde el cambio: no lo hace; hay que escuchar `iswc-permission-matrix-change`.
- Poner `roles`, `permissions` o `assignments` como objeto y no como JSON en el atributo: no se parsea y la matriz queda vacia.
- Dejar `state` fuera del catalogo: solo valen `granted` y `denied`.
- Poner `attr="false"`: los booleanos se activan por presencia (`editable` y `locked`).
- Cambiar el `id` de un rol o de un permiso: la celda pierde su estado (la clave es el par de ids).

## Reglas para LLM

- Los datos viajan en JSON dentro de `roles`, `permissions` y `assignments`; no inventes otro formato.
- La clave de una celda es el par (`role_id`, `permission_id`): no la cambies.
- Los estados son `granted` y `denied`: no inventes otros.
- El componente no guarda nada: todo cambio pasa por el evento `iswc-permission-matrix-change` (y de ahi a la base de datos y a la auditoria).
- `editable` es un booleano por presencia; `locked` va dentro del permiso, no es un atributo.
- Los textos salen de `t()`: no escribas etiquetas a mano en el shadow.

## Fuentes

- [permission-matrix.ts](./permission-matrix.ts) · [permission-matrix.scss](./permission-matrix.scss) · [permission-matrix.json](./permission-matrix.json)
- [Los componentes y las vistas de una app ISWC](../../../../../agents/specs/foundation/20-componentes-y-vistas.md)
- [El catalogo del kit](../../../../../agents/specs/iswc/kit/catalog.md)
- [La guia de como se construye un componente del kit](../../../../../agents/specs/iswc/nuevo-componente.md)
