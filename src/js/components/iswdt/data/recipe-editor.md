---
tag: iswc-recipe-editor
tags:
  - iswc-recipe-editor
category: data
status: public
source: ./recipe-editor.ts
style: ./recipe-editor.scss
preview: ./recipe-editor.json
---
# `<iswc-recipe-editor>`

## Propósito

El escandallo de una receta: los insumos que la llevan, el rendimiento (cuántas porciones rinde), el
costo total, el costo por porción y el margen del plato.

Es un Web Component vanilla con Shadow DOM: registra `<iswc-recipe-editor>`.

## Cuándo usarlo

- En la ficha de un plato, para ver y editar de qué está hecho y cuánto deja.
- En el alta de una receta, para montar el escandallo insumo por insumo y ver el margen al momento.
- Cuando el inventario automático necesita saber cuánto insumo se consume por porción.

## Cuándo no usarlo

- Para un listado de insumos con muchas filas y filtros: ahí está `iswc-data-grid`.
- Para convertir unidades de un insumo: ahí está `iswc-unit-converter`.
- Para el precio de venta del producto o su ficha: el escandallo solo calcula el margen.

## Importación

```js
import './recipe-editor.js';
```

## Ejemplo mínimo

```html
<iswc-recipe-editor
  items='[{"id":"r1","insumo_id":"harina","nombre":"Harina","unidad":"g","cantidad":500,"costo_unitario":0.004}]'
  insumos='[{"id":"harina","nombre":"Harina","unidad":"g","costo_unitario":0.004}]'
  rendimiento="12"
  rendimiento-label="porciones"
  precio-venta="3.50">
</iswc-recipe-editor>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `items` | string | Las líneas del escandallo, en JSON: `[{"id","insumo_id","nombre","unidad","cantidad","costo_unitario"}]`. Una lista que no valida se trata como lista vacía. |
| `insumos` | string | El catálogo de insumos que se puede agregar, en JSON: `[{"id","nombre","unidad","costo_unitario"}]`. |
| `rendimiento` | number | Las porciones que rinde la receta (0 = la receta no rinde). |
| `rendimiento-label` | string | Qué rinde la receta ("porciones", "servicios"). |
| `precio-venta` | number | El precio de venta del plato (0 = sin precio: no hay margen). |
| `moneda` | string | El símbolo de la moneda (para los importes). |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `items` | lectura/escritura | Refleja el atributo `items`. |
| `insumos` | lectura/escritura | Refleja el atributo `insumos`. |
| `rendimiento` | lectura/escritura | Refleja el atributo `rendimiento`. |
| `rendimientoLabel` | lectura/escritura | Refleja el atributo `rendimiento-label`. |
| `precioVenta` | lectura/escritura | Refleja el atributo `precio-venta`. |
| `moneda` | lectura/escritura | Refleja el atributo `moneda`. |
| `lineas` | solo lectura | Las líneas del escandallo que se están editando (el estado vivo). |
| `costoTotal` | solo lectura | La suma de los subtotales. |
| `costoPorcion` | solo lectura | El costo total dividido por el rendimiento (0 si la receta no rinde). |
| `margen` | solo lectura | El precio de venta menos el costo por porción (0 si no hay precio de venta). |
| `margenPorcentaje` | solo lectura | El margen sobre el precio de venta, en porcentaje (0 si no hay precio de venta). |
| `escandallo` | solo lectura | El escandallo completo (las líneas y los totales). |
| `escandalloJson` | solo lectura | El escandallo completo, en JSON (lo que se guarda). |

#### Eventos

| Evento | detail | Cancelable |
| --- | --- | --- |
| `iswc-recipe-change` | `{ lineas: Linea[]; rendimiento: number; precioVenta: number; costoTotal: number; costoPorcion: number; margen: number; margenPorcentaje: number }` | no |
| `iswc-recipe-save` | El mismo escandallo. | no |

`iswc-recipe-change` se dispara cuando cambia algo del escandallo (la cantidad, el costo unitario,
el rendimiento, el precio de venta, o se agrega o quita un insumo). `iswc-recipe-save` se dispara
cuando el usuario pulsa el botón de guardar.

#### Slots

El componente no usa slots: todo su contenido se pinta en el shadow.

#### CSS parts

| Part | Uso |
| --- | --- |
| `base` | El contenedor del escandallo. |
| `cabecera` | La fila del rendimiento y del precio de venta. |
| `campo` | Los campos de la cabecera y el desplegable de agregar. |
| `escandallo` | La tabla de los insumos. |
| `titulo` | El título de la tabla. |
| `fila` | Cada línea del escandallo. |
| `celda` | Cada celda de la tabla. |
| `cell` | Cada celda de la tabla (el nombre nuevo; `celda` se retira tras la Ola 5). |
| `entrada` | Los campos de cantidad y de costo unitario. |
| `subtotal` | La celda del subtotal de la línea. |
| `vacio` | El aviso de que la receta no tiene insumos. |
| `agregar` | La fila para agregar un insumo. |
| `agregar-boton` | El botón de agregar. |
| `resumen` | El resumen de los totales. |
| `resumen-fila` | Cada fila del resumen. |
| `costo-total` | El costo total. |
| `costo-porcion` | El costo por porción. |
| `margen` | El margen (con su porcentaje). |
| `aviso` | Los avisos (sin precio de venta, margen negativo). |
| `acciones` | La fila del botón de guardar. |
| `guardar` | El botón de guardar. |
| `anuncio` | La región `aria-live` (no se ve: se lee). |

#### Custom states

| Estado | Uso |
| --- | --- |
| `empty` | La receta no tiene insumos. Selector: `:host(:state(empty))`. |
| `negativo` | El margen es negativo (el plato se vende por debajo del costo). Selector: `:host(:state(negativo))`. |

#### CSS custom properties

| Propiedad | Por defecto | Para qué |
| --- | --- | --- |
| `--iswc-recipe-editor-gap` | `0.75em` | La separación entre los bloques. |
| `--iswc-recipe-editor-radius` | `var(--iswc-radius-sm)` | El radio de la caja del resumen. |

### Integración con formularios

El componente no es un control de formulario: no aporta `name` ni `value` al `FormData`. Quien
guarda el escandallo escucha `iswc-recipe-save` (o `iswc-recipe-change`).

## Comportamiento

1. **Las líneas**: `items` es la lista de insumos de la receta. Cada línea lleva la cantidad usada,
   la unidad y el costo unitario (el costo de una unidad del insumo).
2. **El costo total**: la suma de los subtotales (`cantidad × costo_unitario` de cada línea).
3. **El costo por porción**: el costo total dividido por el rendimiento. Sin rendimiento no hay
   costo por porción (y vale 0).
4. **El margen**: el precio de venta menos el costo por porción. Sin precio de venta no hay margen
   (y vale 0), y el componente lo avisa.
5. **Editar una línea**: la cantidad y el costo unitario se editan en la propia línea; el subtotal
   y los totales se recalculan al momento.
6. **Agregar un insumo**: el desplegable trae los insumos del catálogo que todavía no están en el
   escandallo; al agregarlo, la línea nace con la cantidad en 0 y el costo unitario del catálogo.
7. **Quitar un insumo**: el botón de la línea lo saca del escandallo.
8. **Guardar**: el botón de guardar avisa `iswc-recipe-save` con el escandallo completo (quien lo
   escucha lo guarda en la base de datos).
9. **El anuncio**: una región `aria-live` lee los totales (costo total, costo por porción y margen).

## Dependencias y componentes relacionados

- `<iswc-input>`, `<iswc-select>` y `<iswc-option>` (del plugin de interfaz): los campos y el desplegable.
- `<iswc-button>` y `<iswc-icon>`: los botones de quitar, agregar y guardar.
- [`iswc-unit-converter`](./unit-converter.md): las unidades de un insumo y el rendimiento.
- [`iswc-data-grid`](./data-grid.md): el listado de insumos (con filtros y exportación).
- [[transversales/iswc-full/base/is-webcomponents/agents/skills/iswc-base/SKILL|Skill del kit]]
- [`./recipe-editor.scss`](./recipe-editor.scss) · [`./recipe-editor.ts`](./recipe-editor.ts)

## Accesibilidad

- La escandallo es una tabla real, con su título (`caption`) y sus encabezados de columna con
  `scope="col"`.
- Cada campo de la línea lleva su `aria-label` (la cantidad, el costo unitario).
- El botón de quitar lleva `aria-label` y `title` (el nombre del insumo no se repite: el texto dice
  "quitar el insumo del escandallo").
- Los totales se anuncian en una región `aria-live="polite"`.
- El foco se delega al primer control del shadow (`delegatesFocus`).
- Con teclado se llega a todos los controles en orden (rendimiento → precio → línea por línea →
  agregar → guardar).

## Ejemplo avanzado

```html
<iswc-recipe-editor id="esc" items='[]' insumos='[]'></iswc-recipe-editor>
<script type="module">
  const editor = document.getElementById('esc');
  editor.addEventListener('iswc-recipe-save', (ev) => {
    console.log(ev.detail.costoTotal, ev.detail.margenPorcentaje);
  });
</script>
```

## Errores comunes

- **El `costo_unitario` en la unidad equivocada**: es el costo de UNA unidad del insumo, no del
  kilogramo entero. Si el insumo se compra por kilo, el costo unitario es el precio del kilo
  dividido por 1000 (en gramos).
- **Un rendimiento de 0**: la receta no rinde, entonces no hay costo por porción ni margen.
- **Un JSON que no valida**: `items` o `insumos` con un JSON roto se tratan como listas vacías (el
  escandallo aparece vacío, no se rompe).
- **Confundir el margen con el porcentaje**: el `margen` es el dinero por porción; el
  `margenPorcentaje` es ese dinero sobre el precio de venta.

## Reglas para LLM

- No recalcular el costo ni el margen fuera del componente: lee `escandallo` o escucha los eventos.
- `items` e `insumos` van en JSON en los atributos, no en atributos sueltos.
- El componente no guarda nada: el que guarda escucha `iswc-recipe-save` y escribe en la base de
  datos (el motor de DER del navegador en el cliente).
- Si la app vuelve a escribir `items`, el escandallo vuelve a ese estado.
- La moneda es solo el símbolo que se muestra: el componente no cambia de divisa.

## Fuentes

- `src/js/components/iswdt/data/recipe-editor.ts` — el componente.
- `src/js/components/iswdt/data/schemas/recipe-editor.schemas.ts` — los tipos (Zod) y los eventos.
- `view/recipe-editor/index.html` — la página de prueba (los datos, por el motor de DER).
