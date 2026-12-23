# view — las páginas de la LIB

Cada carpeta de `view/` es una página aislada de la LIB `iswc-data-kit`: mismo kit, mismo pin y mismo bootstrap
que la demo. Las **vistas** (las que publica el plugin y enruta el gateway) están en `src/js/kit-tags.ts`.

## Vistas

| Carpeta | Qué es | Ruta |
| --- | --- | --- |
| `panel/` | El shell del panel de datos (indicadores, tabla y metadatos). | `/panel` |
| `estudio/` | El estudio de datos (el visor). | `/estudio` |
| `editores/` | Los editores de diagramas. | `/editores` |
| `vistas/` | Los diagramas (flujo, clases, ER…). | `/vistas` |

## Páginas de prueba de los componentes

Cada componente tiene su propia página de prueba: los datos van sembrados (por el DER del navegador cuando el
componente los tiene) y **todos sus estados y variantes se ven a la vez**. Es la página que abre la prueba e2e
del componente.

| Componente | Página de prueba | Qué se ve |
| --- | --- | --- |
| `iswc-stat-group` (+ `iswc-stat`) | [`stat-group/index.html`](stat-group/index.html) | El grupo con filtro activo y comparación contra el periodo anterior, los esqueletos mientras carga, la variante sin comparación y las variantes del `iswc-stat`. |
| `iswc-transfer` (+ `iswc-transfer-item`) | [`transfer/index.html`](transfer/index.html) | El traspaso con los filtros por turno y por tipo de movimiento, y el traspaso entre locales (origen y destino en locales distintos). |
| `iswc-kanban` (+ `iswc-kanban-card`) | [`kanban/index.html`](kanban/index.html) | La comanda del tablero: los ítems con su nota de cocción y el bloqueo por grupo. |
| `iswc-recipe-editor` | [`recipe-editor/index.html`](recipe-editor/index.html) | El escandallo de la receta: los insumos con su costo, el rendimiento, el costo por porcion, el margen, la receta sin precio de venta, la que se vende por debajo del costo y la vacia. |
| `iswc-unit-converter` | [`unit-converter/index.html`](unit-converter/index.html) | El convertidor de unidades: el escandallo de la receta con su rendimiento, un insumo liquido, la conversión sin receta y el insumo sin unidades. |
| `iswc-purchase-order` | [`purchase-order/index.html`](purchase-order/index.html) | La orden de compra: el proveedor, las lineas con sus cantidades, el total y la lista de las ordenes guardadas. |
| `iswc-warehouse-tree` | [`warehouse-tree/index.html`](warehouse-tree/index.html) | El arbol de bodegas: la jerarquia, las existencias de cada bodega y el traspaso entre bodegas. |
| `iswc-trace-log` | [`trace-log/index.html`](trace-log/index.html) | La bitácora de webhooks: el estado HTTP de cada llamada, su carga útil y su resultado. |
| `iswc-report-filters` | [`report-filters/index.html`](report-filters/index.html) | La barra de filtros de los reportes: el rango, el local, el canal, el usuario y el turno, con el conjunto de filtros aplicados. |
| `iswc-kpi-dashboard` | [`kpi-dashboard/index.html`](kpi-dashboard/index.html) | El tablero de indicadores: la variación contra el periodo anterior y el gráfico de cada indicador, con el filtro activo, la variante sin comparación y los esqueletos. |
| `iswc-bulk-clone-progress` | [`bulk-clone-progress/index.html`](bulk-clone-progress/index.html) | El progreso de la clonación masiva entre locales: la clonación en curso con su avance y el historial con su estado. |
| `iswc-stock-count` | [`stock-count/index.html`](stock-count/index.html) | La toma de inventario: el conteo por insumo, la diferencia con la existencia y el ajuste que la corrige. |
| `iswc-export-bar` | [`export-bar/index.html`](export-bar/index.html) | La barra que exporta el conjunto filtrado a CSV y a Excel, con el estado de la descarga. |
| `iswc-permission-matrix` | [`permission-matrix/index.html`](permission-matrix/index.html) | La matriz de roles por permiso: la celda editable, el cambio guardado en la base de datos del navegador y la fila de auditoria. |
| `iswc-audit-trail` | [`audit-trail/index.html`](audit-trail/index.html) | La trazabilidad de los movimientos: quién los hizo, cuándo, qué cambió y desde qué local, con los filtros por local, por usuario y por acción. |
| `iswc-stock-level` | [`stock-level/index.html`](stock-level/index.html) | El nivel de stock de un insumo: la cantidad, el mínimo, el aviso y la unidad de medida, con su estado (bajo, en alerta o correcto). |
| `iswc-receiving-sheet` | [`receiving-sheet/index.html`](receiving-sheet/index.html) | El ingreso de mercadería: el reparto de las líneas de la factura entre bodegas y el stock que queda en cada una. |

Las páginas de prueba usan el mismo `import map` que el resto (el kit por CDN con su SHA) y, si siembran datos,
el DER del navegador por CDN con su SHA (`@der/navegador`).

## El pie de tema y paleta

Todas las páginas de `view/` y de `view/demo/` terminan con el mismo pie: el selector de paleta y el conmutador de
modo (los del plugin de UI del kit, que pide el loader por tag). El pie vive en UNA plantilla
(`src/partials/pie-tema.html`) y lo inyecta `deno task build` en cada página (idempotente, entre las marcas
`<template data-iswc="pie-tema:inicio">` y `…:fin`): nadie lo escribe a mano.

Con el pie, la página cambia de verdad de paleta y de modo: los colores salen de los tokens `--iswc-*` y el
`<html>` lleva `data-palette` y `data-theme`. Para comprobarlo, `agents/scripts/auditoria-tema.mjs` (audita
`view/` y `view/demo/` y avisa de los tags que no reaccionan o que quedan sin definir).
