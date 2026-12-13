---
tag: iswc-stat-group
tags:
  - iswc-stat-group
category: data
status: public
source: ./stat-group.ts
style: ./stat-group.scss
preview: ./stat-group.json
---
# `<iswc-stat-group>`

## Propósito

Fila de indicadores: `iswc-stat` en una rejilla que se acomoda al ancho. Con `items: null` pinta esqueletos, y un refresco con los mismos `id` solo actualiza las cifras, sin parpadeo.

Es la **variante de dashboard**: cada indicador se compara contra el **periodo anterior** y el grupo respeta el **filtro activo** (solo se pintan los indicadores de ese filtro).

## Cuándo usarlo

- Arriba de una vista de negocio, bajo la cabecera.
- En un tablero de métricas con filtro (local, canal, turno) y comparativa contra el periodo anterior.

## Cuándo no usarlo

- Tablas de cifras: `iswc-data-grid`.
- Un solo indicador: `iswc-stat`.

## Importación

```js
import './stat-group.js';
```

## Ejemplo mínimo

```html
<iswc-stat-group id="k"></iswc-stat-group>
<script type="module">
  document.querySelector('#k').props = { items: [{ id: 'ing', label: 'Ingresos', value: '$ 31.780.000' }] };
</script>
```

## API

### Atributos y propiedades

Los datos van por atributos o por `el.props = { … }` (se mezcla con lo anterior y solo repinta si algo cambió). Un arreglo o un objeto va como JSON en el atributo; las funciones, solo por `props`.

| Atributo / prop | Tipo | Default | Notas |
| --- | --- | --- | --- |
| `items` | `StatGroupItem[]` \| null | `null` | `null` pinta esqueletos. |
| `esqueletos` | number | `4` | Cuántos esqueletos. |
| `comparacion` | `auto` \| `periodo` \| `ninguna` | `auto` | `auto` compara los indicadores que tienen periodo anterior; `periodo` muestra siempre la línea del periodo anterior; `ninguna` no compara. |
| `periodo` | `{ actual, anterior }` \| null | `null` | Etiquetas de los dos periodos que se comparan. |
| `filtro` | `{ id, etiqueta, valor }` \| null | `null` | El filtro activo: solo se pintan los indicadores cuyo `filtroId` coincide (o que no lo tienen). |
| `titulo` | string | `''` | Título del grupo (encabezado). |

### El indicador (`StatGroupItem`)

| Campo | Tipo | Default | Notas |
| --- | --- | --- | --- |
| `id` | string | — | Identifica la celda entre refrescos. |
| `label` | string | — | Nombre del indicador. |
| `value` | string | — | Cifra principal (ya formateada). |
| `previousValue` | string | `''` | Cifra del periodo anterior (ya formateada). |
| `actual` | number \| null | `null` | Valor actual en número: con `previous` el grupo calcula la variación. |
| `previous` | number \| null | `null` | Valor del periodo anterior en número. |
| `helper` | string | `''` | Texto aclaratorio. |
| `icon` | string | `''` | Iconify id. |
| `color` | `brand` \| `neutral` \| `success` \| `warning` \| `danger` | `brand` | Tono del indicador. |
| `trend` | string | `''` | Variación ya escrita: manda sobre la calculada. |
| `trendDirection` | `up` \| `down` \| `flat` \| `''` | `''` | Dirección de la variación. |
| `filtroId` | string | `''` | A qué filtro pertenece: vacío = sirve para todos. |

### Slots

No tiene slots.

### Eventos

| Evento | Detail | Cuándo |
| --- | --- | --- |
| `iswc-stat-group-cambio` | `{ filtro, periodo, comparacion }` | Cambió el filtro o el periodo: quien lo escucha recarga los indicadores. |

### Métodos y propiedades públicas

`props`: las claves de la tabla anterior, en camelCase.

### CSS parts

| Part | Elemento |
| --- | --- |
| `grupo` | La caja del grupo. |
| `cabecera` | El encabezado (título, periodo y filtro). |
| `titulo` | El título del encabezado. |
| `periodo` | El periodo actual. |
| `filtro` | El filtro activo. |
| `rejilla` | La rejilla (`div` con CSS grid). |
| `kpi` | Cada `iswc-stat`. |

### Custom states

No expone custom states.

### CSS custom properties

| Propiedad | Default | Uso |
| --- | --- | --- |
| `--iswc-stat-group-radius` | `0.75em` | Radio de las celdas. |
| `--iswc-stat-group-border` | `var(--iswc-border)` | Color del borde. |
| `--iswc-stat-group-tint` | `none` | Capa (degradado o imagen) sobre el fondo de las celdas. |
| `--iswc-stat-group-shadow` | `none` | Sombra de las celdas. |
| `--iswc-stat-group-value-font` | `inherit` | Fuente de la cifra. |
| `--iswc-stat-group-value-spacing` | `normal` | Espaciado de la cifra. |
| `--iswc-stat-group-value-glow` | `none` | Brillo de la cifra (`text-shadow`). |

### Integración con formularios

No participa en formularios.

## Anatomía

```html
<iswc-stat-group role="group" aria-label="Ventas">
  <div part="grupo">
    <div part="cabecera" aria-live="polite">
      <span part="titulo">Ventas</span>
      <span part="periodo">diciembre 2026</span>
      <span part="filtro">Local: Centro</span>
    </div>
    <div part="rejilla">
      <iswc-stat part="kpi" data-id="ing" trend="+13,5 %" trend-direction="up" previous-value="$ 28.000.000" previous-label="noviembre 2026"></iswc-stat>…
    </div>
  </div>
</iswc-stat-group>
```

## Comportamiento

- Cada ítem es `{ id, label, value, previousValue?, actual?, previous?, helper?, icon?, color?, trend?, trendDirection?, filtroId? }`.
- Mismos `id` en el mismo orden: solo cambian los atributos.
- **Comparación**: si el ítem trae `actual` y `previous`, el grupo calcula la variación (con el `locale` del componente) y la pone como `trend` con su `trend-direction`; si el ítem trae `trend`, ese manda.
- **Filtro**: con `filtro.id` puesto, solo se pintan los ítems cuyo `filtroId` coincide o que no lo tienen. El filtro también puede llegar por el evento `iswc-filtro-cambio` del documento (`detail: { id, etiqueta, valor }`): lo adopta y avisa con `iswc-stat-group-cambio`.

## Dependencias y componentes relacionados

Usa `iswc-stat` e `iswc-skeleton` (la rejilla es CSS grid del propio componente).

## Accesibilidad

- El host es un `role="group"` con `aria-label` (el título, o «indicadores»).
- El encabezado va en `aria-live="polite"`: al cambiar el filtro se anuncia.
- Cada indicador lleva su `aria-label` (`nombre: cifra`) y la cifra del periodo anterior se lee en su propia línea.

## Ejemplo avanzado

```html
<iswc-stat-group id="k"></iswc-stat-group>
<script type="module">
  document.querySelector('#k').props = {
    titulo: 'Ventas',
    periodo: { actual: 'diciembre 2026', anterior: 'noviembre 2026' },
    filtro: { id: 'centro', etiqueta: 'Local', valor: 'Centro' },
    items: [
      { id: 'ing', label: 'Ventas brutas', value: '$ 31.780.000', actual: 31780000, previous: 28000000, previousValue: '$ 28.000.000', filtroId: 'centro' },
      { id: 'gas', label: 'Descuentos', value: '$ 1.270.000', actual: 1270000, previous: 1500000, previousValue: '$ 1.500.000', filtroId: 'centro' },
    ],
  };
</script>
```

## Errores comunes

- Dar `id` repetidos o cambiantes: se repinta en cada refresco.
- Cambiar el filtro sin recargar los datos: el grupo avisa con `iswc-stat-group-cambio`, pero quien pinta los indicadores es la app.

## Reglas para LLM

- Pasa `items: null` mientras llegan los datos, no un arreglo vacío.
- Para comparar, da `actual` y `previous` en número (la variación la calcula el grupo) o `trend` ya escrito.
- Para filtrar, da `filtro` y marca cada ítem con su `filtroId`.

## Fuentes

- [stat-group.ts](./stat-group.ts) · [stat-group.scss](./stat-group.scss) · [stat-group.json](./stat-group.json)
- [Prueba propia: view/stat-group/index.html](../../../../view/stat-group/index.html)
