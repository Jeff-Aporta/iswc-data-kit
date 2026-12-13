---
tag: iswc-kpi-dashboard
tags:
  - iswc-kpi-dashboard
category: data
status: public
source: ./kpi-dashboard.ts
style: ./kpi-dashboard.scss
preview: ./kpi-dashboard.json
---
# `<iswc-kpi-dashboard>`

## Propósito

Tablero de indicadores: una fila de KPIs con la variación contra el periodo anterior y un gráfico por indicador. Es un Web Component vanilla con Shadow DOM.

## Cuándo usarlo

- La cabecera de una pantalla de reportes o de analítica (ventas, gastos, cierre de caja).
- Cuando cada indicador necesita su propia serie (el gráfico) y su comparación con el periodo anterior.

## Cuándo no usarlo

- Una fila de indicadores sin gráfico y sin comparación: `iswc-stat-group`.
- Un indicador suelto: `iswc-stat`.
- Una tabla de cifras: `iswc-data-grid`.
- Un gráfico grande de una sola serie: `iswc-chart` o `iswc-line-chart`.

## Importación

```js
import './kpi-dashboard.js';
```

## Ejemplo mínimo

```html
<iswc-kpi-dashboard titulo="Ventas de diciembre"></iswc-kpi-dashboard>
<script type="module">
  const tablero = document.querySelector('iswc-kpi-dashboard');
  tablero.props = {
    periodo: { actual: 'diciembre 2026', anterior: 'noviembre 2026' },
    items: [
      { id: 'ing', label: 'Ventas brutas', value: '$ 31.780.000', actual: 31780000, previous: 28000000, serie: [22, 25, 24, 28, 31] },
    ],
  };
</script>
```

## API

### Atributos y propiedades

Los datos van por atributos o por `el.props = { … }` (se mezcla con lo anterior y solo repinta si algo cambió).

| Atributo / prop | Tipo | Default | Notas |
| --- | --- | --- | --- |
| `titulo` | string | `''` | Etiqueta del tablero (la lee el `aria-label`). |
| `items` | array \| `null` | `null` | Los indicadores. `null` pinta esqueletos mientras cargan. |
| `esqueletos` | number | `4` | Cuántos esqueletos se pintan mientras cargan. |
| `comparacion` | `auto` \| `periodo` \| `ninguna` | `auto` | `auto` compara los indicadores con periodo anterior; `periodo` lo exige; `ninguna` no compara. |
| `periodo` | `{ actual, anterior }` \| `null` | `null` | Etiquetas de los dos periodos que se comparan. |
| `filtro` | `{ id, etiqueta, valor }` \| `null` | `null` | El filtro activo: solo se pintan los indicadores de ese filtro. |
| `grafico` | `sparkline` \| `bar` \| `ninguno` | `sparkline` | El gráfico de cada indicador. |

Cada indicador (`items[]`):

| Campo | Tipo | Default | Notas |
| --- | --- | --- | --- |
| `id` | string | — | Identificador del indicador (la celda se reconoce entre refrescos). |
| `label` | string | — | Nombre del indicador. |
| `value` | string | — | Cifra ya formateada por la app. |
| `actual` | number \| `null` | `null` | Valor actual: con `previous` el tablero calcula la variación. |
| `previous` | number \| `null` | `null` | Valor del periodo anterior en número. |
| `previousValue` | string | `''` | Valor del periodo anterior ya formateado. |
| `helper` | string | `''` | Texto de apoyo («vs. mes anterior»). |
| `icon` | string | `''` | Ícono (id de iconify). |
| `color` | `brand` \| `neutral` \| `success` \| `warning` \| `danger` | `brand` | Tono del indicador. |
| `trend` | string | `''` | Variación ya calculada por la app (manda sobre la del tablero). |
| `trendDirection` | `up` \| `down` \| `flat` \| `''` | `''` | Dirección de la variación. |
| `filtroId` | string | `''` | A qué filtro pertenece (vacío = sirve para todos). |
| `serie` | number[] | `[]` | La serie del gráfico (del más antiguo al más nuevo). |
| `serieLabel` | string | `''` | Nombre accesible de la serie. |

### Slots

No tiene slots.

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-kpi-dashboard-cambio` | `{ filtro, periodo, comparacion }` | no |

<!-- /eventos -->

| Evento | Detalle | Cuándo |
| --- | --- | --- |
| `iswc-kpi-dashboard-cambio` | El contexto que cambió: el filtro activo, el periodo y el modo de comparación. | Cuando cambia el filtro o el periodo (quien escucha recarga los datos). |

Además escucha en el documento `iswc-filtro-cambio` (`{ id, etiqueta, valor }`): es lo que publica `iswc-report-filters` con el filtro que está activo.

### Métodos y propiedades públicas

No declara métodos públicos.

### CSS parts

| Part | Elemento |
| --- | --- |
| `tablero` | El tablero completo. |
| `cabecera` | El encabezado (el título, el periodo y el filtro). |
| `titulo` | El título del tablero. |
| `periodo` | El periodo que se está mirando. |
| `filtro` | El filtro activo. |
| `rejilla` | La rejilla de indicadores. |
| `celda` | La celda de un indicador (la cifra y su gráfico). |
| `grafico` | El gráfico del indicador. |

### Custom states

No expone custom states.

### CSS custom properties

| Propiedad | Default | Para qué |
| --- | --- | --- |
| `--iswc-kpi-dashboard-radius` | `0.75em` | Radio de la celda. |
| `--iswc-kpi-dashboard-border` | `var(--iswc-border)` | Borde de la celda. |
| `--iswc-kpi-dashboard-gap` | `0.75em` | Separación entre celdas. |
| `--iswc-kpi-dashboard-chart-height` | `2.5em` | Alto del gráfico de cada indicador. |

### Integración con formularios

No participa en formularios.

## Anatomía

```html
<div part="tablero" role="group" aria-label="Indicadores">
  <div part="cabecera" aria-live="polite">
    <span part="titulo">Ventas de diciembre</span>
    <span part="periodo">diciembre 2026</span>
    <span part="filtro">Local: Centro</span>
  </div>
  <div part="rejilla">
    <div part="celda">
      <iswc-stat label="Ventas brutas" value="$ 31.780.000" trend="+13,5 %" trend-direction="up" previous-value="$ 28.000.000" previous-label="noviembre 2026"></iswc-stat>
      <iswc-sparkline part="grafico" data="22 25 24 28 31" label="Ventas brutas" trend="positive"></iswc-sparkline>
    </div>
  </div>
</div>
```

## Comportamiento

- La variación se calcula con `actual` y `previous` (el porcentaje y su dirección); si el indicador trae `trend`, manda el de la app.
- Con `comparacion="periodo"` el tablero muestra el valor del periodo anterior aunque el indicador no traiga variación.
- El filtro activo manda: un indicador con otro `filtroId` no se pinta (uno sin `filtroId` se pinta siempre).
- Un refresco con los mismos `id` en el mismo orden solo actualiza los atributos: ni repinta ni parpadea.
- El gráfico de cada indicador es un `iswc-sparkline`: su color sigue a la variación (sube, baja o estable).

## Dependencias y componentes relacionados

Usa `iswc-stat` (la cifra), `iswc-sparkline` (el gráfico) e `iswc-skeleton` (los esqueletos); la rejilla es CSS grid del propio componente. Relacionado: `iswc-report-filters` (el filtro), `iswc-stat-group` (la fila de indicadores sin gráfico), `iswc-chart`.

## Accesibilidad

El tablero es un `role="group"` con su etiqueta; el encabezado es una región `aria-live` que dice qué se está mirando; cada indicador es un `iswc-stat` con su nombre y su cifra (el lector de pantalla oye la etiqueta); el gráfico es un `iswc-sparkline` con su nombre accesible y su resumen (puntos, mínimo, máximo y tendencia).

## Ejemplo avanzado

```html
<iswc-kpi-dashboard id="t" grafico="bar"></iswc-kpi-dashboard>
<script type="module">
  const tablero = document.querySelector('#t');
  tablero.addEventListener('iswc-kpi-dashboard-cambio', (ev) => {
    console.log(ev.detail.filtro, ev.detail.periodo);
    recargarIndicadores(ev.detail);
  });
</script>
```

## Errores comunes

- Dar la serie en el orden inverso (del más nuevo al más antiguo): el gráfico sale invertido.
- Olvidar `previous` y dejar `previousValue` vacío: el indicador sale sin variación ni periodo anterior.
- Esperar que el tablero pinte el filtro que ya está en la barra: el filtro llega por `iswc-filtro-cambio` (el tablero lo escucha en el documento).

## Reglas para LLM

- La variación la calcula el tablero: `actual` y `previous` en número, no texto formateado.
- El `id` del indicador es su carné de refresco: con los mismos ids en el mismo orden solo se actualizan los atributos.
- El filtro manda por `filtroId`: un indicador sin `filtroId` se pinta con cualquier filtro.
- El gráfico es un `iswc-sparkline`: la serie va en `data` y el nombre accesible en `label`.

## Fuentes

- [kpi-dashboard.ts](./kpi-dashboard.ts) · [kpi-dashboard.scss](./kpi-dashboard.scss) · [kpi-dashboard.json](./kpi-dashboard.json)
