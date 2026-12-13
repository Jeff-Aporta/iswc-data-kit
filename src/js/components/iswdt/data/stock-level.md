---
tag: iswc-stock-level
tags:
  - iswc-stock-level
category: data
status: public
source: ./stock-level.ts
style: ./stock-level.scss
preview: ./stock-level.json
---
# `<iswc-stock-level>`

## Propósito

El nivel de stock de un insumo: la cantidad que hay, el mínimo, el aviso y la unidad de medida. Es un Web Component vanilla con Shadow DOM.

## Cuándo usarlo

- La ficha de un insumo en el inventario: cuánto hay y cuánto debería haber.
- La celda de una columna de stock dentro de `iswc-data-grid` (o de una tabla propia).
- Cuando la app avisa de un nivel bajo: el componente calcula el estado y emite el cambio.

## Cuándo no usarlo

- El conteo de una toma de inventario (diferencia y ajuste): `iswc-stock-count`.
- La lista de insumos con filtros y exportaciones: `iswc-data-grid`.
- Un indicador de KPI con comparación contra otro periodo: `iswc-stat`.

## Importación

```js
import './stock-level.js';
```

## Ejemplo mínimo

```html
<iswc-stock-level etiqueta="Harina" cantidad="3" minimo="5" alerta="10" unidad="kg"></iswc-stock-level>
```

## API

### Atributos y propiedades

Los datos van por atributos o por `el.props = { … }` (se mezcla con lo anterior y solo repinta si algo cambió).

| Atributo / prop | Tipo | Default | Notas |
| --- | --- | --- | --- |
| `etiqueta` | string | `''` | Nombre del insumo (la etiqueta visible). |
| `cantidad` | number | `0` | Nivel actual de existencias. |
| `minimo` | number | `0` | Nivel mínimo: por debajo de él el estado es `bajo`. |
| `alerta` | number | `0` | Nivel de aviso: por debajo de él el estado es `alerta`. |
| `unidad` | string | `''` | Unidad de medida (`kg`, `u`, `L`…). |
| `decimales` | number | `0` | Decimales con los que se muestra el nivel. |

El estado sale de los números: `bajo` si `cantidad` es menor que `minimo`, `alerta` si es menor que `alerta` y `ok` si no. Con `minimo` y `alerta` en `0` el estado siempre es `ok`.

### Slots

| Slot | Uso |
| --- | --- |
| `label` | El nombre del insumo (si no, el atributo `etiqueta`). |
| `value` | El nivel con su unidad (si no, `cantidad` + `unidad`). |
| `footer` | El mínimo y el aviso (si no, los atributos `minimo` y `alerta`). |

Lo que se proyecta en un slot manda sobre el atributo.

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-stock-level-change` | `{ etiqueta, cantidad, minimo, alerta, unidad, estado, estadoTexto }` | no |

<!-- /eventos -->

El detalle lleva el nivel que se está mostrando: los números, la unidad, el `estado` (`ok`, `alerta` o `bajo`) y su `estadoTexto` (el texto visible). Se emite al pintarse (con el nivel inicial) y cada vez que cambian los números.

### Métodos y propiedades públicas

`props` (lectura y escritura): los datos del componente (los mismos que los atributos).

### CSS parts

| Part | Elemento |
| --- | --- |
| `base` | La tarjeta del nivel. |
| `head` | La fila de la etiqueta y del estado. |
| `label` | El nombre del insumo. |
| `status` | La etiqueta del estado (correcto, en alerta, stock bajo). |
| `value` | El nivel con su unidad. |
| `bar` | La barra del nivel. |
| `fill` | Lo que hay de la barra. |
| `marker-minimum` | La marca del mínimo. |
| `marker-alert` | La marca del aviso. |
| `footer` | La línea del mínimo y del aviso. |

### Custom states

| Estado | Uso |
| --- | --- |
| `ok` | El nivel está por encima del aviso (`:state(ok)`). |
| `alerta` | El nivel está por debajo del aviso (`:state(alerta)`). |
| `bajo` | El nivel está por debajo del mínimo (`:state(bajo)`). |

### CSS custom properties

| Propiedad | Default | Para qué |
| --- | --- | --- |
| `--iswc-stock-level-radius` | `0.75em` | Radio de la tarjeta. |
| `--iswc-stock-level-border` | `var(--iswc-border)` | Borde de la tarjeta. |
| `--iswc-stock-level-bar-height` | `0.5em` | Alto de la barra. |

### Integración con formularios

No participa en formularios.

## Anatomía

```html
<div part="base" data-estado="alerta">
  <div part="head"><span part="label">Harina</span><span part="status">En alerta</span></div>
  <div part="value">3 kg</div>
  <div part="bar" role="progressbar" aria-valuenow="3" aria-valuemax="10" aria-valuetext="3 kg de un mínimo de 5 kg">
    <div part="fill"></div>
    <div part="marker-minimum"></div>
    <div part="marker-alert"></div>
  </div>
  <div part="footer">Mínimo: 5 kg · Aviso: 10 kg</div>
</div>
```

## Comportamiento

- El estado se calcula con los números: el mínimo manda sobre el aviso (`bajo` es lo crítico).
- La barra se escala con el mayor de los tres números (nivel, mínimo y aviso), así el mínimo siempre se ve.
- Las marcas del mínimo y del aviso solo se pintan si esos números son mayores que cero.
- El texto del estado es «Sin stock» cuando el nivel es cero, «Stock bajo», «En alerta» o «Correcto».
- El componente avisa con `iswc-stock-level-change` al pintarse y cada vez que cambian los números.

## Dependencias y componentes relacionados

No usa ningún otro componente del kit. Relacionado: `iswc-data-grid` (la columna de stock), `iswc-stat` (el indicador), `iswc-meta-list` (los datos del insumo).

## Accesibilidad

La barra es un `role="progressbar"` con su valor (mínimo, máximo, actual y el texto que lo dice). El estado es un texto visible, no solo un color. El componente lleva `role="group"` y su `aria-label` es el nombre del insumo (si no lo pone quien lo usa).

## Ejemplo avanzado

```html
<iswc-stock-level id="n" etiqueta="Azúcar" cantidad="12" minimo="5" alerta="20" unidad="kg" decimales="1"></iswc-stock-level>
<script type="module">
  document.querySelector('#n').addEventListener('iswc-stock-level-change', (ev) => {
    if (ev.detail.estado === 'bajo') avisar('Hay que reponer ' + ev.detail.etiqueta);
  });
</script>
```

## Errores comunes

- Poner `alerta` menor que `minimo`: manda el mínimo (el aviso nunca baja al estado crítico).
- Esperar que el componente guarde el nivel: no lo hace, es de lectura; quien guarda es la app (por DER).
- Dar la unidad con espacios (`" kg"`): se muestra tal cual; mejor `kg`.

## Reglas para LLM

- Los números van en `cantidad`, `minimo` y `alerta`; el texto visible sale de ellos (no escribir el valor a mano).
- `decimales` solo cambia cómo se muestra el número, no el cálculo del estado.
- El estado se lee del atributo `data-estado` de la tarjeta o del custom state del host.
- Lo proyectado en un slot manda sobre el atributo: si el slot está vacío, se ve el atributo.

## Fuentes

- [stock-level.ts](./stock-level.ts) · [stock-level.scss](./stock-level.scss) · [stock-level.json](./stock-level.json)
