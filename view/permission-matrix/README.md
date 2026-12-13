# Vista `permission-matrix` — la matriz de roles por permiso

Página de prueba de `<iswc-permission-matrix>`: la matriz de roles por permiso, la celda editable y el cambio guardado y auditado.

## Qué se ve

| Caso | Qué muestra |
|---|---|
| `matriz` | La matriz editable: una fila por rol y una celda por permiso, con el grupo de cada permiso en la cabecera y el resumen del rol (cuantos permisos tiene concedidos). |
| `solo-lectura` | La misma matriz sin `editable`: las celdas no se pueden cambiar. |
| `vacia` | La matriz sin roles ni permisos: el componente lo dice y no inventa celdas. |
| `auditoria` | La bitacora de los cambios: quien, cuando, que permiso y de que estado a que estado. |
| `log` | El registro de los avisos del componente. |

## De dónde salen los datos

Del motor de navegador de DER (IndexedDB, con `localStorage` de respaldo), importado por CDN con el SHA pinado (`@der/navegador`): las tablas `roles`, `permissions` y `role_permission` (el estado de cada celda). El cambio de una celda se guarda en `role_permission` y se escribe en `permission_audit` (la auditoria).
