---
name: iswdt-panel
description: Shell de la vista `panel`: indicadores, tabla y metadatos con los componentes de la LIB.
tag: iswdt-panel
tags:
  - iswdt-panel
category: datos
status: public
source: ./iswdt-panel.ts
style: ./iswdt-panel.scss
preview: ./iswdt-panel.json
---

# `<iswdt-panel>`

## Propósito

El shell de la vista `panel`: junta los componentes de datos de la LIB (`iswc-stat-group`,
`iswc-data-grid` e `iswc-meta-list`) en un panel. Sirve para auditar los tres juntos, que es lo que
la galeria (donde cada componente va suelto) no deja ver.

## Cuándo usarlo

- Para el panel de una pagina que ya tiene los datos y quiere mostrarlos juntos.
- Para revisar de un vistazo que los componentes de datos de la LIB se ven bien entre si.

## Cuándo no usarlo

- Para pintar una tabla suelta: entonces `iswc-data-grid` a secas.
- Para inventar un tipo de dato: el panel no define schema, usa los de la LIB.

## Anatomía

`<iswdt-panel>` es un Web Component vanilla (Shadow DOM, sin frameworks) del plugin `iswdt-` de ISWC.
En su shadow pinta, en este orden: la cabecera con el titulo, la fila de indicadores
(`iswc-stat-group`), la tabla (`iswc-data-grid`) y la lista de metadatos (`iswc-meta-list`). Cada
pieza se pinta solo si hay datos para ella. Los colores salen de los tokens `--iswc-*`.

## Importación

```js
import './iswdt-panel.js';
```

## Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `titulo` | string | El titulo de la cabecera. Si no viene, se usa el `titulo` de los datos. |

## Props

| Propiedad | Tipo | Default | Notas |
| --- | --- | --- | --- |
| `titulo` | `string` | `''` | El titulo de la cabecera. |
| `datos` | `PanelDatos \| null` | `null` | `{ titulo, kpis, columnas, filas, meta }`. Se parsea con Zod: lo que no encaja se descarta. |

Los datos tambien se pueden dar con un `<script type="application/json">` hijo (mismo shape). Si no hay
datos, el panel pinta solo la cabecera.

## Slots

| Slot | Uso |
| --- | --- |
| `default` | El `<script type="application/json">` con los datos. |

## Eventos

No emite eventos: el panel pinta, no interactua. Los eventos de la tabla (ordenar, filtrar, elegir)
son de `iswc-data-grid` y suben desde ella.

## Ejemplos

```html
<iswdt-panel titulo="Panel de ventas">
  <script type="application/json">
    {
      "kpis": [{ "id": "ingresos", "label": "Ingresos", "value": "1.249.000" }],
      "columnas": [{ "field": "cliente", "headerName": "Cliente", "type": "string" }],
      "filas": [{ "cliente": "Talleres Norte" }]
    }
  </script>
</iswdt-panel>
```

## API

### CSS parts

| Part | Uso |
| --- | --- |
| `panel` | El contenedor del panel. |
| `cabecera` | La cabecera con el titulo. |
| `titulo` | El elemento del titulo. |
| `kpis` | La fila de indicadores. |
| `tabla` | La tabla. |
| `meta` | La lista de metadatos. |

### CSS custom properties

| Token | Default | Uso |
| --- | --- | --- |
| `--iswc-grid-height` | `22rem` | Alto de la tabla (lo usa `iswc-data-grid`). |

## Comportamiento

Los datos llegan por la prop `datos` o por el `<script type="application/json">` hijo; en los dos
casos se parsean con el schema de la vista (`src/js/consts/schemas/panel.schemas.ts`), que reutiliza los
schemas de la LIB (indicadores, columnas, filas y metadatos). Un refresco con los mismos datos no
repinta: la comparacion la hace el molde de props.

## Dependencias y componentes relacionados

- [`iswc-stat-group`](../../../src/js/components/iswdt/data/stat-group.md): la fila de indicadores.
- [`iswc-data-grid`](../../../src/js/components/iswdt/data/data-grid.md): la tabla.
- [`iswc-meta-list`](../../../src/js/components/iswdt/data/meta-list.md): los metadatos.
- [`../../../src/js/consts/schemas/panel.schemas.ts`](../../../src/js/consts/schemas/panel.schemas.ts): los schemas de los datos.

## Accesibilidad

El titulo es un `h2` real (se puede saltar con el teclado). La tabla y los metadatos traen su propia
semantica (`iswc-data-grid` y `iswc-meta-list`).

## Errores comunes

- Poner el JSON con otra forma: se descarta en silencio (no se inventa nada).
- Usar `as` con los datos: se parsean, siempre.

## Fuentes

- [JavaScript](./iswdt-panel.ts)
- [CSS](./iswdt-panel.scss)
- [Preview](./iswdt-panel.json)
- [Vista](../README.md)
