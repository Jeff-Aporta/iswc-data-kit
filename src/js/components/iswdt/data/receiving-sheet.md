---
tag: iswc-receiving-sheet
tags:
  - iswc-receiving-sheet
category: data
status: public
source: ./receiving-sheet.ts
style: ./receiving-sheet.scss
preview: ./receiving-sheet.json
---
# `<iswc-receiving-sheet>`

## Propósito

El ingreso de una factura o de la mercadería: reparte las líneas entre bodegas y calcula el stock que queda en cada una. Es un Web Component vanilla con Shadow DOM.

## Cuándo usarlo

- La pantalla de recepción de una compra: las líneas de la factura, la bodega que recibe cada parte y el stock que queda.
- Cuando la mercadería entra sin factura (la compra de mostrador): las líneas se escriben a mano y se reparten igual.
- Cuando quien recibe avisa del ingreso: el componente emite `iswc-receiving-sheet-receive` con el reparto y el stock.

## Cuándo no usarlo

- La orden que se manda al proveedor: `iswc-purchase-order`.
- El traspaso de existencias entre bodegas (sin entrada de mercadería): `iswc-warehouse-tree`.
- La ficha de un insumo con su mínimo y su aviso: `iswc-stock-level`.
- La lista de insumos con filtros y exportaciones: `iswc-data-grid`.

## Importación

```js
import './receiving-sheet.js';
```

## Ejemplo mínimo

```html
<iswc-receiving-sheet
  lineas='[{"id":"l1","insumo_id":"h","insumo":"Harina","cantidad":20,"unidad":"kg","precio":3500}]'
  bodegas='[{"id":"b1","nombre":"Bodega central"}]'
  stock='[]'></iswc-receiving-sheet>
```

## API

### Atributos observados

| Atributo | Tipo | Default | Notas |
| --- | --- | --- | --- |
| `lineas` | string | `''` | Las líneas de la factura (JSON: `id`, `insumo_id`, `insumo`, `cantidad`, `unidad`, `precio`). |
| `bodegas` | string | `''` | Las bodegas (JSON: `id`, `nombre`, `padre`, `orden`, `tipo`, `activo`): las mismas del árbol de bodegas. |
| `stock` | string | `''` | Las existencias (JSON: `id`, `bodega_id`, `insumo_id`, `insumo`, `cantidad`, `unidad`, `minimo`). |
| `proveedor` | string | `''` | El proveedor del ingreso. |
| `numero` | string | `''` | El número de la factura. |
| `fecha` | string | `''` | La fecha del ingreso (AAAA-MM-DD); si no se pone, la de hoy. |
| `moneda` | string | `'$'` | El símbolo de la moneda del total. |

Un JSON que no se puede leer se trata como una lista vacía: el componente no lanza y no inventa cifras.

### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `lineas` | lectura y escritura | Refleja el atributo `lineas`. |
| `bodegas` | lectura y escritura | Refleja el atributo `bodegas`. |
| `stock` | lectura y escritura | Refleja el atributo `stock`. |
| `proveedor` | lectura y escritura | Refleja el atributo `proveedor`. |
| `numero` | lectura y escritura | Refleja el atributo `numero`. |
| `fecha` | lectura y escritura | Refleja el atributo `fecha`. |
| `moneda` | lectura y escritura | Refleja el atributo `moneda`. |

El shadow se repinta por microtarea: quien lo lea después de cambiar algo espera `await el.actualizacionCompleta`.

### Slots

El componente no usa slots: todo lo que muestra sale de sus atributos.

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-receiving-sheet-receive` | `{ proveedor, numero, fecha, total, lineas, reparto, stock }` | no |
| `iswc-receiving-sheet-error` | `{ motivo }` | no |

<!-- /eventos -->

`iswc-receiving-sheet-receive` sale cuando todas las líneas están repartidas por completo: el `reparto` dice qué cantidad entró a cada bodega y el `stock` dice cómo quedan las existencias (con `anterior`, `ingreso` y `cantidad`). Quien lo escucha guarda el ingreso y el stock en la base de datos.

`iswc-receiving-sheet-error` sale cuando el ingreso no se puede registrar (no hay líneas, o hay líneas sin repartir): el `motivo` lo dice.

### Métodos y propiedades públicas

No expone métodos: el flujo se dispara con los controles (elegir bodega, escribir la cantidad, asignar y registrar).

### CSS parts

| Part | Elemento |
| --- | --- |
| `base` | El contenedor del ingreso. |
| `cabecera` | La zona del título y de los datos del ingreso. |
| `titulo` | El título del ingreso. |
| `datos` | La fila con el proveedor, la factura y la fecha. |
| `campo` | Cada control (los datos del ingreso y los de cada línea). |
| `lineas` | La zona de las líneas de la factura. |
| `tabla` | La tabla de las líneas y la del stock. |
| `linea` | Una fila de la tabla de líneas. |
| `celda-insumo` | La celda del insumo. |
| `celda-cantidad` | La celda de la cantidad que entra. |
| `celda-repartido` | La celda de lo ya repartido. |
| `celda-falta` | La celda de lo que falta por repartir. |
| `celda-bodega` | La celda del selector de bodega. |
| `celda-asignar` | La celda de la cantidad a repartir y del botón de asignar. |
| `asignar` | El botón que reparte la cantidad en la bodega elegida. |
| `reparto` | La zona del reparto entre bodegas. |
| `subtitulo` | El título de una zona (el reparto y el stock). |
| `reparto-lista` | La lista de los repartos hechos. |
| `reparto-linea` | Un reparto (el insumo, la bodega y la cantidad). |
| `reparto-insumo` | El insumo del reparto. |
| `reparto-bodega` | La bodega del reparto. |
| `reparto-cantidad` | La cantidad del reparto. |
| `quitar` | El botón que quita un reparto. |
| `stock` | La zona del stock después del ingreso. |
| `stock-fila` | Una fila del stock. |
| `celda-antes` | La celda de lo que había. |
| `celda-entra` | La celda de lo que entra. |
| `celda-despues` | La celda de lo que queda. |
| `acciones` | La zona de los botones y del total. |
| `registrar` | El botón que registra el ingreso. |
| `vaciar` | El botón que vacía el reparto. |
| `total` | El total de la factura. |
| `error` | El motivo del último error. |
| `vacio` | El texto que aparece cuando no hay nada que mostrar. |
| `anuncio` | El texto que se anuncia a los lectores de pantalla. |

### Custom states

| Estado | Uso |
| --- | --- |
| `vacio` | La factura no tiene líneas (`:state(vacio)`). |
| `completo` | Todas las líneas están repartidas por completo (`:state(completo)`). |
| `pendiente` | Hay líneas sin repartir por completo (`:state(pendiente)`). |

### CSS custom properties

| Propiedad | Default | Para qué |
| --- | --- | --- |
| `--iswc-receiving-sheet-border` | `var(--iswc-border)` | Borde de las tablas. |

### Integración con formularios

No participa en formularios.

## Comportamiento

- Las líneas se reparten una por una: se elige la bodega, se escribe la cantidad y se pulsa **Asignar**. Al elegir la bodega se ofrece la cantidad que falta.
- La columna **Repartido** lleva lo ya repartido y la columna **Falta**, lo que queda. Una asignación no puede pasar de lo que falta: el componente lo dice y no la acepta.
- El botón **Registrar ingreso** solo funciona con todas las líneas repartidas. Si no, avisa con `iswc-receiving-sheet-error` y dice cuántas líneas faltan.
- El reparto se puede deshacer por partes (el botón de quitar de cada reparto) o entero (**Vaciar el reparto**).
- Al registrar, el componente calcula el stock de cada bodega (lo que había + lo que entra) y lo emite con el ingreso. No guarda nada: quien lo escucha lo guarda en la base de datos.

## Dependencias y componentes relacionados

- `iswc-purchase-order` — la orden que se manda al proveedor (de donde sale la factura).
- `iswc-warehouse-tree` — el árbol de bodegas: usa las mismas bodegas y las mismas existencias.
- `iswc-stock-level` — la ficha de un insumo con su mínimo y su aviso.
- `iswc-data-grid` — la lista de las existencias, si el ingreso crece a una tabla.

## Accesibilidad

- Las tablas tienen su `<caption>` y sus cabeceras con `scope="col"`.
- El botón de quitar lleva el `aria-label` con el insumo y la bodega (`Quitar 20 kg de Bodega central`).
- Lo que pasa se anuncia con una región `aria-live="polite"` (el reparto hecho, el error y el ingreso registrado).
- El foco se delega al shadow (`delegatesFocus`), así que el teclado entra al primer control del ingreso.
- Los controles son los del kit (`iswc-input`, `iswc-select` y `iswc-button`): traen su etiqueta y su teclado.

## Ejemplo avanzado

```html
<iswc-receiving-sheet
  lineas='[{"id":"l1","insumo_id":"h","insumo":"Harina","cantidad":20,"unidad":"kg","precio":3500},{"id":"l2","insumo_id":"a","insumo":"Azúcar","cantidad":10,"unidad":"kg","precio":4000}]'
  bodegas='[{"id":"b1","nombre":"Bodega central"},{"id":"b2","nombre":"Nevera"}]'
  stock='[{"id":"s1","bodega_id":"b1","insumo_id":"h","insumo":"Harina","cantidad":10,"unidad":"kg","minimo":5}]'
  proveedor="Distribuidora del Norte"
  numero="F-001"
  fecha="2026-12-11"></iswc-receiving-sheet>
```

```js
document.querySelector('iswc-receiving-sheet').addEventListener('iswc-receiving-sheet-receive', (evento) => {
  const { reparto, stock } = evento.detail;
  // reparto: lo que entró a cada bodega; stock: cómo quedan las existencias.
});
```

## Errores comunes

- Repartir más de lo que trae la línea: el componente lo rechaza (no se puede asignar de más).
- Registrar con líneas sin repartir: avisa con `iswc-receiving-sheet-error` y no emite el ingreso.
- Esperar que el componente guarde el ingreso: no guarda nada; hay que escuchar `iswc-receiving-sheet-receive` y escribir en la base de datos.

## Reglas para LLM

- Un solo `iswc-receiving-sheet` por ingreso: el reparto y el stock son de la misma factura.
- Las bodegas y el stock usan los mismos campos que `iswc-warehouse-tree` (`bodega_id`, `insumo_id`, `cantidad`): no inventes otros.
- Los JSON van como atributo (con comillas simples en el HTML) y nunca como `as`: si el JSON está mal, la lista queda vacía.
- Los textos visibles salen de `t()`: no escribas español a pelo en el `.ts`.
- El componente no guarda nada: la persistencia es de quien escucha el evento.

## Fuentes

- [Ficha del componente](receiving-sheet.md)
- [Kit `iswc-base`](https://github.com/Jeff-Aporta/is-webcomponents)
- [Árbol de bodegas](warehouse-tree.md)
