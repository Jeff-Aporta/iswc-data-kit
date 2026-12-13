---
tag: iswc-report-filters
tags:
  - iswc-report-filters
category: data
status: public
source: ./report-filters.ts
style: ./report-filters.scss
preview: ./report-filters.json
---
# `<iswc-report-filters>`

## Propósito

Barra de filtros de los reportes: el rango de fechas, el local, el canal, el usuario y el turno. Emite el conjunto de filtros aplicados para que quien muestra los datos los recargue. Es un Web Component vanilla con Shadow DOM.

## Cuándo usarlo

- El filtro común de una pantalla de reportes (ventas, gastos, cierres de caja, analítica).
- Cuando varios reportes comparten los mismos filtros: la barra es una sola pieza y cada reporte la usa.

## Cuándo no usarlo

- Filtros de una tabla (columnas, búsqueda): `iswc-data-grid`.
- Filtros de una lista con dos paneles (turno y tipo de movimiento): `iswc-transfer`.
- Un selector suelto de local: `iswc-branch-selector` (o `iswc-tenant-selector`).

## Importación

```js
import './report-filters.js';
```

## Ejemplo mínimo

```html
<iswc-report-filters
  locales="l1,l2"
  local-labels="Local Centro,Local Norte"
  canales="pos,web"
  canal-labels="Punto de venta,Web"
  turnos="manana,tarde"
  turno-labels="Mañana,Tarde">
</iswc-report-filters>
```

## API

### Atributos y propiedades

Los datos van por atributos o por `el.props = { … }` (se mezcla con lo anterior y solo repinta si algo cambió).

| Atributo / prop | Tipo | Default | Notas |
| --- | --- | --- | --- |
| `titulo` | string | `Filtros` | Etiqueta del grupo (la lee el `aria-label`). |
| `periodo` | `hoy` \| `7d` \| `30d` \| `mes` \| `anio` \| `personal` | `30d` | Periodo corto: el componente calcula el rango. `personal` deja el rango a mano. |
| `desde` | string | `''` | Inicio del rango (ISO `aaaa-mm-dd`). |
| `hasta` | string | `''` | Fin del rango (ISO `aaaa-mm-dd`). |
| `locales` | string | `''` | Ids de los locales (separados por comas). |
| `local-labels` | string | `''` | Nombres visibles de los locales (mismo orden que `locales`). |
| `canales` | string | `''` | Ids de los canales (separados por comas). |
| `canal-labels` | string | `''` | Nombres visibles de los canales (mismo orden que `canales`). |
| `usuarios` | string | `''` | Ids de los usuarios (separados por comas). |
| `usuario-labels` | string | `''` | Nombres visibles de los usuarios (mismo orden que `usuarios`). |
| `turnos` | string | `''` | Ids de los turnos (separados por comas). |
| `turno-labels` | string | `''` | Nombres visibles de los turnos (mismo orden que `turnos`). |
| `valores` | string | `''` | Valores iniciales (`"local=l1,canal=pos"`). |

Una dimensión sin opciones no se pinta: la barra muestra solo las que le den.

### Slots

No tiene slots.

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-report-filters-change` | `{ rango, periodo, local, canal, usuario, turno, filtros, aplicados, resumen }` | no |

<!-- /eventos -->

| Evento | Detalle | Cuándo |
| --- | --- | --- |
| `iswc-report-filters-change` | El conjunto de filtros aplicados: `rango` (`{ desde, hasta }`), el valor de cada dimensión (`local`, `canal`, `usuario`, `turno`), `filtros` (lo mismo agrupado), `aplicados` (los que tienen valor, con su etiqueta y su texto visible) y `resumen`. | Al pintarse (con el conjunto inicial) y cada vez que cambia un filtro. |

Además avisa en el documento con `iswc-filtro-cambio` (`{ id, etiqueta, valor }`): es lo que escucha `iswc-stat-group` para saber qué se está mirando.

### Métodos y propiedades públicas

`filtros` (solo lectura): el conjunto de filtros aplicado (`{ rango, periodo, local, canal, usuario, turno }`).

### CSS parts

| Part | Elemento |
| --- | --- |
| `barra` | El grupo de filtros. |
| `campo` | Cada bloque de control (el periodo, el rango y una dimensión). |
| `resumen` | La línea que dice cuántos filtros hay y cuáles son. |

### Custom states

| Estado | Uso |
| --- | --- |
| `aplicado` | Hay al menos un filtro con valor (`:state(aplicado)`). |

### CSS custom properties

| Propiedad | Default | Para qué |
| --- | --- | --- |
| `--iswc-report-filters-radius` | `0.75em` | Radio de la barra. |
| `--iswc-report-filters-border` | `var(--iswc-border)` | Borde de la barra. |
| `--iswc-report-filters-gap` | `0.75em` | Separación entre controles. |

### Integración con formularios

No participa en formularios.

## Anatomía

```html
<div part="barra" role="group" aria-label="Filtros">
  <div part="campo"><iswc-select name="periodo"></iswc-select></div>
  <div part="campo">
    <span class="etiqueta">Rango de fechas</span>
    <iswc-button class="rango-disparador" id="rango-disparador">2026-11-14 - 2026-12-13</iswc-button>
    <!-- sin rango: el mismo botón con `data-vacio` (el texto va en el color del placeholder) -->
    <iswc-popover for="rango-disparador" placement="bottom-start">
      <iswc-date-range-picker name="rango"></iswc-date-range-picker>
    </iswc-popover>
  </div>
  <div part="campo"><iswc-select name="local"></iswc-select></div>
  <iswc-button data-action="clear">Limpiar</iswc-button>
  <p part="resumen" aria-live="polite">2 filtros aplicados</p>
</div>
```

El calendario del rango vive en el popover del kit (una capa flotante): el rango no empuja la barra ni la
página. El disparador (el botón) es el ancla del popover y muestra el rango elegido.

## Comportamiento

- El periodo corto (`hoy`, `7d`, `30d`, `mes`, `anio`) lo calcula el componente; al elegir un rango a mano el periodo pasa a `personal`.
- El rango se elige en el calendario del popover; el disparador muestra las dos fechas y el resumen las cuenta.
- Cada dimensión trae la opción «Todos» (sin filtro); el valor emitido es vacío cuando está en «Todos».
- El conjunto se emite al pintarse (para que la app recargue con los valores iniciales) y en cada cambio.
- «Limpiar» vuelve al periodo por defecto y quita el valor de las dimensiones; es el último control de la fila de campos.
- Los controles se actualizan en vez de rehacerse: el foco no se pierde al cambiar un filtro.
- El valor del rango se ve con el color de texto normal (`--iswc-text`); sin rango, el disparador queda como
  placeholder (gris, `--iswc-text-soft`) y lo marca con `data-vacio`.

## Dependencias y componentes relacionados

Usa `iswc-select`, `iswc-option`, `iswc-date-range-picker` e `iswc-button` (de la LIB `iswc-ui`) y `iswc-popover` (del kit). Relacionado: `iswc-stat-group` (escucha el filtro), `iswc-data-grid`, `iswc-pivot-table`.

## Accesibilidad

La barra es un `role="group"` con su etiqueta; cada control lleva su `label`; el disparador del rango es un botón real con su `aria-label` (el popover le pone `aria-haspopup` y `aria-expanded`); el resumen es una región `aria-live` que dice qué se está filtrando; el botón de limpiar es un botón real (teclado y lector de pantalla).

## Ejemplo avanzado

```html
<iswc-report-filters id="f" periodo="7d" turnos="manana,tarde" turno-labels="Mañana,Tarde" valores="turno=manana"></iswc-report-filters>
<script type="module">
  document.querySelector('#f').addEventListener('iswc-report-filters-change', (ev) => {
    console.log(ev.detail.aplicados);
    cargar(ev.detail.filtros);
  });
</script>
```

## Errores comunes

- Dar los ids de una dimensión y no sus nombres: el desplegable muestra el id (cada id necesita su nombre en `-labels`).
- Esperar el evento en el `document` con `iswc-report-filters-change`: el evento vive en el componente; en el documento está `iswc-filtro-cambio`.
- Poner fechas que no son ISO (`aaaa-mm-dd`): el rango se muestra vacío.

## Reglas para LLM

- Los ids y los nombres van en paralelo y en el mismo orden: un id sin nombre visible muestra el id.
- El evento lleva el conjunto completo: recarga con `detail.filtros`, no con un solo valor.
- Un filtro sin valor no aparece en `aplicados` (pero sí en `filtros`, con la cadena vacía).

## Fuentes

- [report-filters.ts](./report-filters.ts) · [report-filters.scss](./report-filters.scss) · [report-filters.json](./report-filters.json)
