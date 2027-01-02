---
tag: iswc-data-grid
tags:
  - iswc-data-grid
category: data
status: public
source: ./data-grid.ts
style: ./data-grid.css
preview: ./data-grid.json
---
# `<iswc-data-grid>`

## PropÃ³sito

Tabla de datos con la superficie de MUI X Data Grid: columnas tipadas, multi-orden, filtros con Y/O,
quick filter, paginaciÃ³n, selecciÃ³n de filas y de rangos de celdas, ediciÃ³n por celda o por fila,
agrupaciÃ³n con agregaciÃ³n, tree data, pivot, virtualizaciÃ³n y exportaciÃ³n.

Este mÃ³dulo registra `<iswc-data-grid>`.

## CuÃ¡ndo usarlo

PresentaciÃ³n, comparaciÃ³n, movimiento u organizaciÃ³n de datos estructurados.

## CuÃ¡ndo no usarlo

No reemplazar HTML semÃ¡ntico cuando contenido es estÃ¡tico y simple.

## ImportaciÃ³n

```js
import './data-grid.js';
```

## Ejemplo mÃ­nimo

```html
<iswc-data-grid></iswc-data-grid>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `density` | string/segÃºn contrato | Fuente define default/restricciÃ³n. |
| `mode` | `grid` \| `pivot` | `grid`: la tabla normal. `pivot`: la tabla dinamica (filas × columnas con una medida). |
| `rows` | string | Modo pivot: campo que hace de fila (requerido). |
| `cols` | string | Modo pivot: campo que hace de columna (requerido). |
| `measure` | string | Modo pivot: campo a agregar. Sin medida cuenta filas. |
| `agg` | `sum` \| `avg` \| `count` \| `min` \| `max` | Modo pivot: agregacion (default `sum`). |
| `format` | string | Modo pivot: locale de `Intl.NumberFormat` (default `es-CO`). |
| `decimals` | number | Modo pivot: decimales del formato (default 0). |
| `row-height` | string/segÃºn contrato | Fuente define default/restricciÃ³n. |
| `header-height` | string/segÃºn contrato | Fuente define default/restricciÃ³n. |
| `auto-height` | boolean | La tabla mide lo que miden sus filas, sin desplazamiento por dentro. Para listas cortas o paginadas. |
| `page-size` | string/segÃºn contrato | Fuente define default/restricciÃ³n. |
| `page-size-options` | string/segÃºn contrato | Fuente define default/restricciÃ³n. |
| `pagination` | boolean | Fuente define default/restricciÃ³n. |
| `pagination-mode` | string/segÃºn contrato | Fuente define default/restricciÃ³n. |
| `row-count` | string/segÃºn contrato | Fuente define default/restricciÃ³n. |
| `sorting-mode` | string/segÃºn contrato | Fuente define default/restricciÃ³n. |
| `sorting-order` | string/segÃºn contrato | Fuente define default/restricciÃ³n. |
| `filter-mode` | string/segÃºn contrato | Fuente define default/restricciÃ³n. |
| `selection-mode` | string/segÃºn contrato | Fuente define default/restricciÃ³n. |
| `checkbox-selection` | boolean | Fuente define default/restricciÃ³n. |
| `cell-selection` | boolean | Fuente define default/restricciÃ³n. |
| `disable-row-selection-on-click` | string/segÃºn contrato | Fuente define default/restricciÃ³n. |
| `disable-column-menu` | string/segÃºn contrato | Fuente define default/restricciÃ³n. |
| `disable-column-filter` | string/segÃºn contrato | Fuente define default/restricciÃ³n. |
| `disable-column-sort` | string/segÃºn contrato | Fuente define default/restricciÃ³n. |
| `disable-column-resize` | string/segÃºn contrato | Fuente define default/restricciÃ³n. |
| `disable-column-reorder` | string/segÃºn contrato | Fuente define default/restricciÃ³n. |
| `disable-multiple-sorting` | string/segÃºn contrato | Fuente define default/restricciÃ³n. |
| `edit-mode` | string/segÃºn contrato | Fuente define default/restricciÃ³n. |
| `editable` | string/segÃºn contrato | Fuente define default/restricciÃ³n. |
| `show-toolbar` | boolean | Obsoleto: la barra aparece sola cuando hay búsqueda o herramientas. |
| `toolbar-tools` | "" | lista (`columns filters density export`) | Opt-in. Sin el atributo no hay herramientas; vacío = todas. |
| `quick-filter` | boolean | Opt-in: muestra la búsqueda. `filterable` = búsqueda + Filtros. |
| `header-filters` | string/segÃºn contrato | Fuente define default/restricciÃ³n. |
| `hide-footer` | string/segÃºn contrato | Fuente define default/restricciÃ³n. |
| `hide-footer-selected-count` | string/segÃºn contrato | Fuente define default/restricciÃ³n. |
| `virtualize` | string/segÃºn contrato | Fuente define default/restricciÃ³n. |
| `overscan` | string/segÃºn contrato | Fuente define default/restricciÃ³n. |
| `loading` | boolean | Fuente define default/restricciÃ³n. |
| `loading-color` | string/segÃºn contrato | Fuente define default/restricciÃ³n. |
| `list-view` | boolean | Fuente define default/restricciÃ³n. |
| `tree-data` | boolean | Fuente define default/restricciÃ³n. |
| `row-reorder` | string/segÃºn contrato | Fuente define default/restricciÃ³n. |
| `detail-height` | string/segÃºn contrato | Fuente define default/restricciÃ³n. |
| `tab-navigation` | string/segÃºn contrato | Fuente define default/restricciÃ³n. |
| `clipboard` | string/segÃºn contrato | Fuente define default/restricciÃ³n. |
| `undo-redo` | string/segÃºn contrato | Fuente define default/restricciÃ³n. |
| `aggregation-position` | string/segÃºn contrato | Fuente define default/restricciÃ³n. |
| `selectable` | boolean | Fuente define default/restricciÃ³n. |
| `filterable` | boolean | Fuente define default/restricciÃ³n. |

#### Propiedades pÃºblicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `columns` | lectura/escritura | Declarada por clase. |
| `rows` | lectura/escritura | Declarada por clase. |
| `pinnedRows` | lectura/escritura | Declarada por clase. |
| `sortModel` | lectura/escritura | Declarada por clase. |
| `filterModel` | lectura/escritura | Declarada por clase. |
| `quickFilterValue` | lectura/escritura | Declarada por clase. |
| `columnVisibilityModel` | lectura/escritura | Declarada por clase. |
| `pinnedColumns` | lectura/escritura | Declarada por clase. |
| `columnOrder` | lectura/escritura | Declarada por clase. |
| `columnGroupingModel` | lectura/escritura | Declarada por clase. |
| `rowGroupingModel` | lectura/escritura | Declarada por clase. |
| `aggregationModel` | lectura/escritura | Declarada por clase. |
| `summaryModel` | lectura/escritura | Pie fijo de resumen: `{ campo: ['sum','avg', …] }`. Una fila pegada al fondo por función. |
| `pivotModel` | lectura/escritura | Declarada por clase. |
| `listViewColumn` | lectura/escritura | Declarada por clase. |
| `paginationModel` | lectura/escritura | Declarada por clase. |
| `rowSelectionModel` | lectura/escritura | Declarada por clase. |
| `selectedRows` | lectura/escritura | Declarada por clase. |
| `selectedIndices` | lectura/escritura | Declarada por clase. |
| `cellSelectionModel` | lectura/escritura | Declarada por clase. |
| `hooks` | lectura/escritura | Declarada por clase. |
| `localeText` | lectura/escritura | Declarada por clase. |
| `density` | lectura/escritura | Declarada por clase. |
| `rowHeight` | lectura/escritura | Declarada por clase. |
| `headerHeight` | solo lectura | Declarada por clase. |
| `pageSize` | lectura/escritura | Declarada por clase. |
| `pageSizeOptions` | solo lectura | Declarada por clase. |
| `pagination` | lectura/escritura | Declarada por clase. |
| `paginationMode` | solo lectura | Declarada por clase. |
| `sortingMode` | solo lectura | Declarada por clase. |
| `filterMode` | solo lectura | Declarada por clase. |
| `sortingOrder` | solo lectura | Declarada por clase. |
| `rowCount` | lectura/escritura | Declarada por clase. |
| `selectionMode` | lectura/escritura | Declarada por clase. |
| `checkboxSelection` | lectura/escritura | Declarada por clase. |
| `cellSelection` | lectura/escritura | Declarada por clase. |
| `editMode` | lectura/escritura | Declarada por clase. |
| `loading` | lectura/escritura | Declarada por clase. |
| `treeData` | lectura/escritura | Declarada por clase. |
| `listView` | lectura/escritura | Declarada por clase. |
| `filterable` | lectura/escritura | Declarada por clase. |
| `selectable` | lectura/escritura | Declarada por clase. |
| `virtualize` | solo lectura | Declarada por clase. |
| `overscan` | solo lectura | Declarada por clase. |
| `tabNavigation` | solo lectura | Declarada por clase. |
| `aggregationPosition` | solo lectura | Declarada por clase. |
| `detailHeight` | solo lectura | Declarada por clase. |
| `api` | solo lectura | Declarada por clase. |

### Slots

| Slot | Uso |
| --- | --- |
| `toolbar-start` | Contenido proyectado. |
| `toolbar-end` | Contenido proyectado. |

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-sort-change` | `{ sortModel: unknown; field?: string; sort?: string }` | no |
| `iswc-filter-change` | `{ filterModel: unknown }` | no |
| `iswc-quick-filter` | `{ value: string }` | no |
| `iswc-column-hide` | `{ columnVisibilityModel: unknown; field?: string; visible?: boolean }` | no |
| `iswc-column-resize` | `{ field: string; width: number }` | no |
| `iswc-column-pin` | `{ field: string; side: string \| null; pinnedColumns: string[] }` | no |
| `iswc-density` | `{ density: string }` | no |
| `iswc-group-model` | `{ rowGroupingModel: unknown }` | no |
| `iswc-aggregation` | `{ aggregationModel: unknown }` | no |
| `iswc-export` | `{ format: string; rows: number }` | no |
| `iswc-select` | `unknown` | no |
| `iswc-cell-select` | `unknown` | no |
| `iswc-edit-start` | `{ id: string; field: string; row: number }` | no |
| `iswc-edit-stop` | `{ id: string; field: string; saved: boolean; error?: unknown }` | no |
| `iswc-row-update` | `{ id: string; row: number; before: unknown }` | no |
| `iswc-copy` | `{ text?: string; rows: number }` | no |
| `iswc-paste` | `{ rows: number }` | no |
| `iswc-column-reorder` | `{ field: string; targetField: string; columnOrder: string[] }` | no |
| `iswc-cell-click` | `{ id: string; field: string; row: number }` | no |
| `iswc-row-click` | `{ id: string; row: number }` | no |
| `iswc-row-double-click` | `{ id: string; row: number }` | no |
| `iswc-cell-double-click` | `{ id: string; field: string; row: number }` | no |
| `iswc-row-reorder` | `{ id: string; from: number; to: number }` | no |
| `iswc-group-toggle` | `{ id: string; expanded: boolean }` | no |
| `iswc-detail-toggle` | `{ id: string; open: boolean }` | no |
| `iswc-rows-scroll-end` | `{ rows: number }` | no |
| `iswc-page-change` | `unknown` | no |

<!-- /eventos -->


| Evento | DescripciÃ³n |
| --- | --- |
| `iswc-sort-change` | Evento personalizado del componente (sort change). |
| `iswc-filter-change` | Evento personalizado del componente (filter change). |
| `iswc-quick-filter` | Evento personalizado del componente (quick filter). |
| `iswc-column-hide` | Evento personalizado del componente (column hide). |
| `iswc-column-resize` | Evento personalizado del componente (column resize). |
| `iswc-column-pin` | Evento personalizado del componente (column pin). |
| `iswc-density` | Evento personalizado del componente (density). |
| `iswc-group-model` | Evento personalizado del componente (group model). |
| `iswc-aggregation` | Evento personalizado del componente (aggregation). |
| `iswc-export` | Emitido al exportar datos. |
| `iswc-select` | Emitido al seleccionar un elemento. |
| `iswc-cell-select` | Evento personalizado del componente (cell select). |
| `iswc-edit-start` | Evento personalizado del componente (edit start). |
| `iswc-edit-stop` | Evento personalizado del componente (edit stop). |
| `iswc-row-update` | Evento personalizado del componente (row update). |
| `iswc-copy` | Evento personalizado del componente (copy). |
| `iswc-paste` | Evento personalizado del componente (paste). |
| `iswc-column-reorder` | Evento personalizado del componente (column reorder). |
| `iswc-cell-click` | Evento personalizado del componente (cell click). |
| `iswc-row-click` | Evento personalizado del componente (row click). |
| `iswc-row-double-click` | Evento personalizado del componente (row double click). |
| `iswc-cell-double-click` | Evento personalizado del componente (cell double click). |
| `iswc-row-reorder` | Evento personalizado del componente (row reorder). |
| `iswc-group-toggle` | Evento personalizado del componente (group toggle). |
| `iswc-detail-toggle` | Evento personalizado del componente (detail toggle). |
| `iswc-rows-scroll-end` | Evento personalizado del componente (rows scroll end). |
| `iswc-page-change` | Emitido al cambiar de pÃ¡gina. |


<details>
<summary>Ejemplo en vivo</summary>

```js
const el = document.querySelector('iswc-data-grid');
el.addEventListener('iswc-sort-change', (e) => {
  console.log('iswc-sort-change', e.detail);
});
```

</details>

### MÃ©todos y propiedades pÃºblicas

| MÃ©todo | Uso |
| --- | --- |
| `refresh()` | MÃ©todo pÃºblico declarado. |
| `setPage()` | MÃ©todo pÃºblico declarado. |
| `setPageSize()` | MÃ©todo pÃºblico declarado. |
| `setSortModel()` | MÃ©todo pÃºblico declarado. |
| `sortColumn()` | MÃ©todo pÃºblico declarado. |
| `setFilterModel()` | MÃ©todo pÃºblico declarado. |
| `setQuickFilter()` | MÃ©todo pÃºblico declarado. |
| `setColumnVisibility()` | MÃ©todo pÃºblico declarado. |
| `setColumnWidth()` | MÃ©todo pÃºblico declarado. |
| `pinColumn()` | MÃ©todo pÃºblico declarado. |
| `autosizeColumns()` | MÃ©todo pÃºblico declarado. |
| `setDensity()` | MÃ©todo pÃºblico declarado. |
| `selectRow()` | MÃ©todo pÃºblico declarado. |
| `selectAll()` | MÃ©todo pÃºblico declarado. |
| `getRow()` | MÃ©todo pÃºblico declarado. |
| `updateRows()` | MÃ©todo pÃºblico declarado. |
| `scrollToIndex()` | MÃ©todo pÃºblico declarado. |
| `startEdit()` | MÃ©todo pÃºblico declarado. |
| `stopEdit()` | MÃ©todo pÃºblico declarado. |
| `toggleDetailPanel()` | MÃ©todo pÃºblico declarado. |
| `toggleGroup()` | MÃ©todo pÃºblico declarado. |
| `expandAll()` | MÃ©todo pÃºblico declarado. |
| `collapseAll()` | MÃ©todo pÃºblico declarado. |
| `setRowGroupingModel()` | MÃ©todo pÃºblico declarado. |
| `setAggregationModel()` | MÃ©todo pÃºblico declarado. |
| `copySelectionToClipboard()` | MÃ©todo pÃºblico declarado. |
| `undo()` | MÃ©todo pÃºblico declarado. |
| `redo()` | MÃ©todo pÃºblico declarado. |

Propiedades pÃºblicas aparecen en tabla anterior; APIs heredadas se verifican en dependencia base.

### CSS parts

| Part | Uso |
| --- | --- |
| `base` | Personalizable con `::part(base)`. |
| `toolbar` | Personalizable con `::part(toolbar)`. |
| `quick-filter` | Personalizable con `::part(quick-filter)`. |
| `toolbar-button` | Personalizable con `::part(toolbar-button)`. |
| `viewport` | Personalizable con `::part(viewport)`. |
| `header` | Personalizable con `::part(header)`. |
| `column-groups` | Personalizable con `::part(column-groups)`. |
| `header-row` | Personalizable con `::part(header-row)`. |
| `header-filters` | Personalizable con `::part(header-filters)`. |
| `pinned-top` | Personalizable con `::part(pinned-top)`. |
| `body` | Personalizable con `::part(body)`. |
| `pinned-bottom` | Personalizable con `::part(pinned-bottom)`. |
| `aggregation-row` | Personalizable con `::part(aggregation-row)`. |
| `overlay` | Personalizable con `::part(overlay)`. |
| `footer` | Personalizable con `::part(footer)`. |
| `pagination` | Personalizable con `::part(pagination)`. |
| `cell` | Personalizable con `::part(cell)`. |
| `detail-panel` | Panel desplegable de detalle por fila. |
| `header-cell` | Cada celda de la fila de encabezados. |
| `row` | Personalizable con `::part(row)`. |

### Custom states

No expone.

### CSS custom properties

| Token | Uso |
| --- | --- |
| `--iswc-grid-row-h` | Token leÃ­do o definido por componente. |
| `--iswc-grid-head-h` | Token leÃ­do o definido por componente. |
| `--iswc-grid-head-total` | Token leÃ­do o definido por componente. |
| `--iswc-grid-border` | Token leÃ­do o definido por componente. |
| `--iswc-border` | Token leÃ­do o definido por componente. |
| `--iswc-grid-border-soft` | Token leÃ­do o definido por componente. |
| `--iswc-border-soft` | Token leÃ­do o definido por componente. |
| `--iswc-grid-bg` | Token leÃ­do o definido por componente. |
| `--iswc-bg-elev` | Token leÃ­do o definido por componente. |
| `--iswc-grid-header-bg` | Token leÃ­do o definido por componente. |
| `--iswc-bg-soft` | Token leÃ­do o definido por componente. |
| `--iswc-grid-row-hover` | Token leÃ­do o definido por componente. |
| `--iswc-control-bg-hover` | Token leÃ­do o definido por componente. |
| `--iswc-grid-selected` | Token leÃ­do o definido por componente. |
| `--iswc-accent-bg` | Token leÃ­do o definido por componente. |
| `--iswc-grid-radius` | Token leÃ­do o definido por componente. |
| `--iswc-radius` | Token leÃ­do o definido por componente. |
| `--iswc-grid-accent` | Token leÃ­do o definido por componente. |
| `--iswc-color-brand-600` | Token leÃ­do o definido por componente. |
| `--iswc-grid-height` | Token leÃ­do o definido por componente. |
| `--iswc-grid-pad` | Token leÃ­do o definido por componente. |
| `--iswc-sans` | Token leÃ­do o definido por componente. |
| `--iswc-text` | Token leÃ­do o definido por componente. |
| `--iswc-control-border` | Token leÃ­do o definido por componente. |
| `--iswc-radius-sm` | Token leÃ­do o definido por componente. |
| `--iswc-control-bg` | Token leÃ­do o definido por componente. |
| `--iswc-focus` | Token leÃ­do o definido por componente. |
| `--iswc-danger` | Token leÃ­do o definido por componente. |
| `--iswc-bg` | Token leÃ­do o definido por componente. |
| `--iswc-text-dim` | Token leÃ­do o definido por componente. |
| `--iswc-text-soft` | Token leÃ­do o definido por componente. |
| `--iswc-shadow-md` | Token leÃ­do o definido por componente. |

### IntegraciÃ³n con formularios

No declara integraciÃ³n form-associated propia en este mÃ³dulo.

## Pie fijo, columnas y filas congeladas (como en Excel)

Tres piezas opcionales; el consumidor usa las que necesite:

| Qué | Propiedad | Ejemplo |
| --- | --- | --- |
| **Pie fijo de resumen** (suma, promedio…) | `summaryModel` | `grid.summaryModel = { ms: ['sum', 'avg'], tokens: ['sum', 'avg'] }` |
| **Columnas congeladas** a izquierda y derecha | `pinnedColumns` | `grid.pinnedColumns = { left: ['n', 'agente'], right: ['tokens'] }` |
| **Filas congeladas** arriba y abajo | `pinnedRows` | `grid.pinnedRows = { top: [filaTotal], bottom: [filaMeta] }` |

- `summaryModel` pinta **una fila por función** (en el orden de primera aparición), pegada al fondo aunque se haga
  scroll, con el nombre de la función («suma», «media») en la primera columna sin resumen. Las funciones son las de
  `aggregationModel` (`sum`, `avg`, `min`, `max`, `size`…), se calculan sobre las filas FILTRADAS y usan el
  `valueFormatter` de su columna: para sumar duraciones o tokens, la columna lleva el NÚMERO y el formateador el texto.
- Es independiente de `aggregationModel` (una función por columna, con su menú) y se pueden usar juntos: abajo del
  todo el resumen, encima la fila de agregados y encima las filas congeladas de abajo.
- Las celdas del pie respetan las columnas congeladas (se quedan en su sitio al desplazar en horizontal).
- CSS parts: `summary-rows` (el bloque) y `summary-row` (cada fila, con `data-fn`).

## Variantes

| `variant` | Aspecto |
| --- | --- |
| `plain` (default) | Transparente y sin marco: se funde con su entorno. Encabezado, filas fijas y resumen son vidrio (fondo del entorno al 82 % + desenfoque). |
| `outlined` | Transparente con marco y esquinas. |
| `filled` | Superficie sólida elevada. |

`--iswc-grid-surface` fija el color del entorno que usa el vidrio (útil si el grid está sobre una tarjeta).

## La tabla dinamica (modo pivot)

Con `mode="pivot"` el componente deja de ser la rejilla y se vuelve la tabla dinamica: agrupa una
coleccion por un campo de filas (`rows`) y otro de columnas (`cols`), agrega una medida (`measure`)
con `agg` y pinta totales por fila, por columna y gran total.

```html
<iswc-data-grid mode="pivot" rows="region" cols="trimestre" measure="ventas" agg="sum">
  <script type="application/json">
    [
      { "region": "Norte", "trimestre": "Q1", "ventas": 320 },
      { "region": "Sur",   "trimestre": "Q1", "ventas": 220 }
    ]
  </script>
</iswc-data-grid>
```

- **Datos**: la propiedad `rows` del componente o el `<script type="application/json">` hijo.
- **Totales**: agregan los valores de origen (el total de un `avg` es la media de lo que hay debajo).
- **Evento**: `iswc-cell-click` con `{ id, field, row, rowLabel, colLabel, value }`; solo las celdas de datos.
- **Sin barra ni pie**: en este modo no hay busqueda, herramientas, paginacion ni edicion.
- **Es la tabla que antes era `<iswc-pivot-table>`** (11-dic-2026): ese tag queda como puente.

## Sticky por fila

Cada fila fija (`pinnedRows.top` / `pinnedRows.bottom`) y cada fila de resumen (`summaryModel`) decide si se pega, su clase y su estilo:

```js
grid.getStickyRowProps = ({ zone, row, fn, index }) => {
  if (zone === 'summary' && fn === 'avg') return { sticky: false };          // el promedio fluye con el scroll
  if (zone === 'top') return { className: 'fila-meta', style: 'font-weight:600' };
};
```

Devuelve `{ sticky?: boolean (default true), className?, style? }`. Las filas con `sticky: false` se pintan en `::part(pinned-top-flow)` / `::part(pinned-bottom-flow)`, junto a su zona, y se desplazan con el cuerpo.

## Los colores de la tabla

La tabla no trae colores propios: todo sale de los tokens del kit, para que siga a la paleta y al
modo (claro/oscuro) sin que nadie tenga que tocar el CSS de la app:

| Donde | Token |
| --- | --- |
| Fondo de la tabla | `--iswc-grid-bg` (el fondo elevado del tema) |
| Encabezado | `--iswc-grid-header-bg` (el fondo suave del tema) |
| Bordes | `--iswc-grid-border` (el borde del tema) |
| Acento (fila seleccionada, foco, insignia) | `--iswc-grid-accent` (la marca) |
| Texto de la insignia (sobre la marca) | `--iswc-on-brand`: blanco o negro segun lo claro que sea la marca |
| Conteo del pie | `--iswc-brand-text`: el color de la marca que SI se lee sobre la superficie |

Regla: si un texto va **sobre** la marca, usa `--iswc-on-brand`; si va **en** la superficie y quiere
ser de la marca, usa `--iswc-brand-text`. Con eso el texto llega a 4.5:1 en las 25 paletas y en los dos
modos (lo comprueba la prueba de coherencia de paleta y modo del kit).
## Pie y paginación

El pie va fuera de las filas, igual que la barra de búsqueda pero abajo: conteo a la izquierda y `<iswc-pagination layout="range">` a la derecha («Filas por página», «1–30 de 106», primera, anterior, siguiente y última).

| Qué | API |
| --- | --- |
| Activar | `pagination` o `page-size` |
| Tamaño y opciones | `page-size`, `page-size-options="10,25,50"` |
| Página por código | `grid.page = 2` (0-based), `grid.pageCount`, `grid.paginationModel = { page, pageSize }` |
| Ocultar la UI y paginar solo por código | `pagination-ui="false"` o `grid.paginationUi = false` |
| Recortar la UI | `hide-page-size`, `hide-first-last`, `hide-footer` |
| Estilo | `::part(pagination)`, `::part(pagination-base)`; escala con `font-size` y usa `currentColor` |

## Comportamiento

DocumentaciÃ³n de cabecera preservada desde fuente:

> <iswc-data-grid> â€” Tabla de datos con la superficie de MUI X Data Grid.
> Columnas: tipos string/number/date/dateTime/boolean/singleSelect/actions,
> valueGetter, valueFormatter, renderCell, renderHeader, ancho fijo o flex,
> resize, autosize, reorden por arrastre, visibilidad, anclaje izquierda y
> derecha, grupos de cabecera anidados, colSpan y menÃº por columna.
> Filas: id propio, alto fijo o por fila, densidad, anclaje arriba y abajo,
> reorden, detail panel, tree data, agrupaciÃ³n con agregaciÃ³n y pivot.
> Datos: multi-orden, filtros con Y/O, filtros de cabecera, quick filter,
> paginaciÃ³n cliente o servidor, virtualizaciÃ³n, carga incremental.
> EdiciÃ³n: por celda o por fila, validaciÃ³n, portapapeles y undo/redo.
> Salida: CSV, Excel (SpreadsheetML) e impresiÃ³n.
> Props JS: columns, rows, pinnedRows, sortModel, filterModel, paginationModel,
> rowSelectionModel, cellSelectionModel, columnVisibilityModel, pinnedColumns,
> columnOrder, columnGroupingModel, rowGroupingModel, aggregationModel,
> pivotModel, listViewColumn, hooks, localeText
> Hooks: getRowId, getRowHeight, getRowClassName, getCellClassName,
> getTreeDataPath, getDetailPanelContent, isRowSelectable, isCellEditable,
> processRowUpdate, rowsLoader
> Attrs: density, row-height, header-height, auto-height, pagination, page-size,
> page-size-options, pagination-mode, row-count, sorting-mode, sorting-order,
> filter-mode, selection-mode, checkbox-selection, cell-selection, editable,
> edit-mode, show-toolbar, toolbar-tools, quick-filter, header-filters, hide-footer,
> hide-footer-selected-count, virtualize, overscan, loading, loading-color,
> list-view, tree-data, row-reorder, detail-height, tab-navigation, clipboard,
> undo-redo, aggregation-position, disable-column-menu, disable-column-filter,
> disable-column-sort, disable-column-resize, disable-column-reorder,
> disable-multiple-sorting, disable-row-selection-on-click
> Events: iswc-sort-change, iswc-filter-change, iswc-quick-filter, iswc-page-change,
> iswc-select, iswc-cell-select, iswc-cell-click, iswc-cell-double-click, iswc-row-click,
> iswc-row-double-click, iswc-edit-start, iswc-edit-stop, iswc-row-update,
> iswc-column-resize, iswc-column-reorder, iswc-column-hide, iswc-column-pin,
> iswc-density, iswc-detail-toggle, iswc-group-toggle, iswc-row-reorder, iswc-copy,
> iswc-paste, iswc-undo, iswc-redo, iswc-rows-scroll-end, iswc-export
> CSS parts: base, toolbar, toolbar-button, quick-filter, viewport, header,
> header-row, header-cell, column-groups, header-filters, body, row, cell,
> pinned-top, pinned-bottom, aggregation-row, detail-panel, overlay, footer,
> pagination

Las filas se eligen con los gestos de toda lista del kit (`core/seleccion`): Ctrl/⌘+clic suma o quita, Mayús+clic elige el tramo,
mantener pulsada una fila la elige y cada clic siguiente suma, y el clic derecho abre el menú de elegir. Un clic fuera no la vacía.

## Dependencias y componentes relacionados

- [`../_shared/adopt-css.js`](../_shared/adopt-css.js)
- [`../_shared/grid-types.js`](./utils/grid-types.js)
- [`../_shared/grid-data.js`](./utils/grid-data.js)
- [`../_shared/grid-ui.js`](./utils/grid-ui.js)

Tags del mÃ³dulo: `<iswc-data-grid>`.

## Accesibilidad

Preservar semÃ¡ntica, foco, teclado, labels y ARIA. ARIA detectado: `aria-hidden`, `aria-label`, `aria-haspopup`, `aria-colcount`, `aria-rowcount`, `aria-colspan`, `aria-colindex`, `aria-sort`, `aria-rowindex`, `aria-expanded`, `aria-level`, `aria-selected`.

## Ejemplo avanzado

```html
<iswc-data-grid></iswc-data-grid>
```

## Errores comunes

- Usar tag sin importar mÃ³dulo primero.
- Inventar API por similitud con otro componente.
- Pasar objeto complejo por atributo cuando API exige propiedad/payload.
- Copiar preview contra fuente actual; JS/CSS prevalecen.
- Crear size color; usar font-size contextual y em.

## Reglas para LLM

- Reusar componente y dependencias antes de implementaciÃ³n paralela.
- Mantener nombres exactos de tags y API.
- Booleano se activa por presencia; no usar `attr="false"` salvo contrato explÃ­cito.
- Leer callers/shared antes de cambiar; corregir raÃ­z comÃºn.
- No modificar API basÃ¡ndose solo en preview.

## Fuentes

- [JavaScript](./data-grid.ts)
- [CSS](./data-grid.css)
- [Ãndice de categorÃ­a](../../agents/specs/componentes.md)
- [Preview](./data-grid.json)
