---
tag: iswc-export-bar
tags:
  - iswc-export-bar
category: data
status: public
source: ./export-bar.ts
style: ./export-bar.scss
preview: ./export-bar.json
---
# `<iswc-export-bar>`

## Propósito

La barra que exporta el conjunto filtrado a CSV y a Excel y avisa del estado de la descarga. Es un Web Component vanilla con Shadow DOM.

## Cuándo usarlo

- La barra de exportación de un reporte: el conjunto filtrado que se descarga a CSV o a Excel.
- Cuando el usuario necesita el dato fuera de la app (el cierre del mes, el informe al socio).
- Cuando el estado de la descarga se muestra al usuario (preparando, listo, sin filas o con error).

## Cuándo no usarlo

- La tabla con sus filtros y su paginación: `iswc-data-grid`.
- La barra de filtros del reporte (el filtro es de otro componente): `iswc-report-filters`.
- Un KPI o un grafico: `iswc-stat`, `iswc-chart`.

## Importación

```js
import './export-bar.js';
```

## Ejemplo mínimo

```html
<iswc-export-bar titulo="Ventas" nombre="ventas" filas='[{"id":"v1","total":120.5}]'></iswc-export-bar>
```

## API

### Atributos y propiedades

Los datos van por atributos o por `el.props = { … }` (se mezcla con lo anterior y solo repinta si algo cambió).

| Atributo / prop | Tipo | Default | Notas |
| --- | --- | --- | --- |
| `titulo` | string | `Exportar` | El rótulo de la barra (y su `aria-label`). |
| `filas` | array | `[]` | El conjunto filtrado que se exporta (una lista de registros). |
| `columnas` | string | `''` | Las columnas que se exportan, separadas por comas (si no, todas las que traen las filas). |
| `nombre` | string | `exportacion` | El nombre del archivo (sin extensión). |
| `filtros` | string | `''` | La descripción del filtro aplicado (lo que se ve al lado del rótulo). |
| `descargar` | boolean | `true` | Si la barra dispara la descarga del navegador (si no, solo prepara el archivo). |

El conjunto filtrado lo lee la app (del DER del navegador) y lo pasa en `filas`: el componente no guarda nada.

### Slots

| Slot | Uso |
| --- | --- |
| `label` | El rótulo de la barra (si no, el atributo `titulo`). |

Lo que se proyecta en un slot manda sobre el atributo.

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-export-bar-estado` | `{ estado, mensaje, formato, filas }` | no |
| `iswc-export-bar-export` | `{ formato, filas, columnas, nombre, contenido, tamano }` | no |

<!-- /eventos -->

`iswc-export-bar-estado` se emite en cada cambio de estado de la descarga: `inactivo` (la barra quieta), `preparando`, `listo`, `vacio` (no hay filas) o `error`. `iswc-export-bar-export` se emite cuando el archivo ya está armado: lleva su contenido, su nombre y cuántas filas tiene.

### Métodos y propiedades públicas

`exportar(formato)` (lectura y escritura): arma el archivo del conjunto filtrado (`'csv'` o `'excel'`), lo descarga (si `descargar` está activo), deja el estado escrito y devuelve el detalle del archivo. Se puede llamar sin botón (por ejemplo, desde una app que exporta al montar).

`estadoExport` (solo lectura): el estado de la última exportación (`inactivo`, `preparando`, `listo`, `vacio` o `error`).

`mensajeExport` (solo lectura): el texto visible del estado.

`props` (lectura y escritura): los datos del componente (los mismos que los atributos).

### CSS parts

| Part | Elemento |
| --- | --- |
| `base` | La barra. |
| `titulo` | El rótulo de la barra. |
| `filtros` | La descripción del filtro aplicado. |
| `acciones` | La fila con los dos botones. |
| `boton` | Cada boton de formato. |
| `estado` | La línea del estado de la descarga. |

### Custom states

| Estado | Uso |
| --- | --- |
| `preparando` | La descarga se está armando (`:state(preparando)`). |
| `listo` | El archivo está listo (`:state(listo)`). |
| `vacio` | No hay filas que exportar (`:state(vacio)`). |
| `error` | La exportación falló (`:state(error)`). |
| `filtros` | La barra con un filtro aplicado (`:state(filtros)`). |

### CSS custom properties

| Propiedad | Default | Para qué |
| --- | --- | --- |
| `--iswc-export-bar-radius` | `0.75em` | Radio de la barra. |
| `--iswc-export-bar-border` | `var(--iswc-border)` | Borde de la barra. |
| `--iswc-export-bar-gap` | `0.5em` | Separación entre los pedazos de la barra. |

### Integración con formularios

No participa en formularios.

## Anatomía

```html
<div part="base" role="group" aria-label="Ventas">
  <span part="titulo"><slot name="label">Exportar</slot></span>
  <span part="filtros">canal: punto de venta</span>
  <span part="acciones">
    <iswc-button part="boton" data-formato="csv" variant="soft" color="neutral">CSV</iswc-button>
    <iswc-button part="boton" data-formato="excel" variant="soft" color="neutral">Excel</iswc-button>
  </span>
  <p part="estado" role="status" aria-live="polite">Listo: ventas.csv (2 filas, CSV)</p>
</div>
```

## Comportamiento

- La barra tiene un boton por formato: `CSV` (un CSV con BOM, para que Excel respete el UTF-8) y `Excel` (un XML de hoja que Excel abre sin instalar nada, con extension `.xls`).
- Exportar arma el archivo con las columnas pedidas (`columnas`) o con todas las que traen las filas, en el orden en que aparecen.
- El estado se escribe en la barra y se avisa: `preparando` mientras se arma, `listo` cuando el archivo está, `vacio` si no hay filas (no se baja ningún archivo) y `error` si la descarga falla.
- Si el conjunto filtrado cambia, la barra vuelve a su estado inicial (el mensaje anterior ya no vale).
- Con `descargar` desactivado la barra solo prepara el archivo (lo avisa y lo devuelve), sin bajar nada.

## Dependencias y componentes relacionados

Usa `iswc-button` (el boton del kit, de la LIB iswc-ui). Relacionado: `iswc-report-filters` (los filtros del reporte), `iswc-data-grid` (el conjunto filtrado), `iswc-spreadsheet` (la hoja de calculo).

## Accesibilidad

La barra es un `role="group"` con su `aria-label` (el rotulo). Los botones son los del kit (teclado y foco ya resueltos). El estado es una region `role="status"` con `aria-live="polite"`: los lectores de pantalla oyen el cambio de estado de la descarga. El estado tambien se ve escrito (no es solo un color).

## Ejemplo avanzado

```html
<iswc-export-bar id="b" titulo="Ventas" nombre="ventas" filas='[{"id":"v1","total":120.5}]'></iswc-export-bar>
<script type="module">
  const barra = document.querySelector('#b');
  barra.addEventListener('iswc-export-bar-estado', (ev) => {
    if (ev.detail.estado === 'error') avisar('La exportacion fallo: ' + ev.detail.mensaje);
  });
  barra.addEventListener('iswc-export-bar-export', (ev) => console.log(ev.detail.nombre, ev.detail.filas));
</script>
```

## Errores comunes

- Esperar que el componente lea el conjunto filtrado: no lo hace; las filas llegan en `filas` (las lee la app del DER del navegador).
- Poner las filas en un atributo sin JSON: el atributo se parsea como JSON; si no lo es, el componente avisa con un error.
- Esperar un `.xlsx`: el archivo de Excel es un XML de hoja con extension `.xls` (lo abre Excel sin instalar nada).
- Usar `descargar` para probar: con `descargar` desactivado el componente solo prepara el archivo y lo avisa.

## Reglas para LLM

- El conjunto filtrado va en `filas` (una lista de registros); las columnas, en `columnas` (separadas por comas).
- El estado se lee del custom state del host (`listo`, `vacio`, `error`, `preparando`) o de `estadoExport`.
- Cada cambio de estado se avisa con `iswc-export-bar-estado`; el archivo, con `iswc-export-bar-export`.
- Para exportar sin boton: `await el.exportar('csv')` (devuelve el detalle del archivo).

## Fuentes

- [export-bar.ts](./export-bar.ts) · [export-bar.scss](./export-bar.scss) · [export-bar.json](./export-bar.json)
