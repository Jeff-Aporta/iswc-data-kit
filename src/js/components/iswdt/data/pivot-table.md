---
tag: iswc-pivot-table
tags:
  - iswc-pivot-table
category: data
status: public
source: ./pivot-table.ts
style: ./pivot-table.scss
preview: ./pivot-table.json
---
# `<iswc-pivot-table>`

## Propósito

**Puente (11-dic-2026).** La tabla dinámica es un modo de la tabla estándar:
`<iswc-data-grid mode="pivot">`. Este tag queda como alias de compatibilidad
—mete un `<iswc-data-grid mode="pivot">` y le pasa los atributos y los datos—
para no romper a quien ya lo consume. **Se retira el 31-ene-2027.**

La tabla dinámica (pivot) toma una colección JSON, la agrupa por un campo de
filas × un campo de columnas, agrega una medida numérica y arma la tabla con
totales por fila, por columna y gran total. Los números se formatean con
`Intl.NumberFormat` en `es-CO` por defecto.

## Cuándo usarlo

- Cruzar dos dimensiones de un mismo conjunto de datos (ventas por vendedor ×
  mes, cartera por sucursal × estado) sin ir al servidor por cada cambio.
- Resúmenes de tamaño moderado que caben en memoria: los datos se entregan
  incrustados en un `<script type="application/json">`.

## Cuándo no usarlo

- Listados planos con muchas columnas y sin cruce: usa
  [`<iswc-data-grid>`](./data-grid.md) o [`<iswc-ag-grid>`](./ag-grid.md).
- Volúmenes grandes o paginados desde servidor: la tabla se re-renderiza
  completa en cada cambio de atributo y no virtualiza filas.
- Cuando el usuario debe reordenar, filtrar o exportar interactivamente.
- Cuando necesitas editar celdas: eso es [`<iswc-spreadsheet>`](./spreadsheet.md).

> **Migración (11-dic-2026):** cambia `<iswc-pivot-table>` por
> `<iswc-data-grid mode="pivot">`. Los atributos (`rows`, `cols`, `measure`,
> `agg`, `format`, `decimals`), los datos (`<script type="application/json">`
> hijo o la propiedad `rows`) y el evento `iswc-cell-click` siguen igual.

## Importación

```js
import './pivot-table.js';
```

## Ejemplo mínimo

```html
<iswc-pivot-table rows="vendedor" cols="mes" measure="total" agg="sum">
  <script type="application/json">
    [
      { "vendedor": "Ana",  "mes": "Enero",   "total": 1200000 },
      { "vendedor": "Ana",  "mes": "Febrero", "total": 980000 },
      { "vendedor": "Luis", "mes": "Enero",   "total": 1450000 }
    ]
  </script>
</iswc-pivot-table>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Default | Descripción |
| --- | --- | --- | --- |
| `rows` | string | ninguno (requerido) | Nombre del campo de cada objeto que define las filas. Sin él se muestra el aviso «Faltan `rows` o `cols`». |
| `cols` | string | ninguno (requerido) | Nombre del campo que define las columnas. Mismo aviso si falta. |
| `measure` | string | ninguno | Campo numérico a agregar. Si se omite, cada registro aporta `1`, de modo que con `agg="sum"` la tabla cuenta ocurrencias. |
| `agg` | `sum` \| `avg` \| `count` \| `min` \| `max` | `sum` | Función de agregación. Un valor desconocido cae de vuelta a `sum` sin error. |
| `format` | string (locale BCP-47) | `es-CO` | Locale que recibe `Intl.NumberFormat`. Pese al nombre, no es un patrón de formato. |
| `decimals` | number | `0` mínimo / `2` máximo | Dígitos decimales del formato de los números. |

#### Propiedades públicas

No expone. Toda la configuración pasa por atributos; los datos llegan por el
`<script type="application/json">` hijo (o por la propiedad `rows` del grid
interior, que el puente no usa).

### Slots

No expone. Los hijos en light DOM solo se usan como fuente de datos: se busca
el primer hijo `<script>` cuyo `type` contenga «json» y se parsea su
`textContent`.

### Eventos

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-cell-click` | `{ row: string; col: string; value: unknown }` | no |

Solo las celdas de datos emiten el evento; las cabeceras, los totales de
fila/columna y el gran total no. El puente emite la forma de siempre
(`row` y `col` son las etiquetas de la dimensión); el
`<iswc-data-grid mode="pivot">` emite además `id`, `field`, `row` (índice),
`rowLabel`, `colLabel` y `value`.

### Métodos y propiedades públicas

No expone métodos propios. Para refrescar la tabla, cambia cualquiera de los
atributos observados.

### CSS parts

| Part | Uso |
| --- | --- |
| `base` | El contenedor del grid interior. Los estilos de la tabla son los de [`<iswc-data-grid>`](./data-grid.md) (`::part(pivot)`). |

### CSS custom properties

El puente no define tokens propios: los de la tabla son los del data-grid
(`--iswc-grid-*` y los del tema).

## Comportamiento

- **Sin lógica propia.** El puente crea un `<iswc-data-grid mode="pivot">`, le
  copia los atributos y le pasa los datos del `<script>` hijo.
- **Lectura de datos al conectar.** El JSON se lee al conectar el elemento (y
  al cambiar cualquier atributo). Cambiar el contenido del `<script>` después no
  actualiza nada: hay que desconectar y reconectar el elemento.
- **JSON inválido = tabla vacía.** El `JSON.parse` va dentro de un `try/catch`
  que deja los datos en `[]` sin avisar por consola. Se pinta «Sin datos».
- **Estados de aviso.** Sin `rows` o sin `cols` se pinta «Faltan `rows` o
  `cols`»; con datos vacíos, «Sin datos».
- **Filas y columnas por orden de aparición.** Los valores únicos salen en el
  orden de la colección original; no hay ordenamiento alfabético ni numérico.
- **Celdas sin datos.** Una combinación fila×columna sin registros se pinta
  como `—` y viaja en el evento con `value: null`.
- **Totales sobre los valores de origen.** Los totales de fila, de columna y el
  gran total agregan los valores originales de cada fila, de cada columna y de
  toda la tabla (no los valores ya agregados): el total de un `avg` es la media
  de lo que hay debajo. La tabla antigua (`<iswc-pivot-table>` antes del
  11-dic-2026) los calculaba sobre los valores ya agregados.
- **`decimals` y el cero.** El mínimo es `Number(attr) || 0` y el máximo
  `Number(attr) || 2`: con `decimals="0"` el resultado es el mismo que sin
  él (entre 0 y 2 decimales).
- **Cabeceras pegadas.** La primera fila queda pegada arriba y la primera
  columna a la izquierda, con apilamiento `z-index` para que la esquina quede
  encima.
- **Re-render completo.** Cada cambio de atributo reconstruye `thead`, `tbody`
  y `tfoot` desde cero.

## Dependencias y componentes relacionados

- [`./data-grid.ts`](./data-grid.ts) — la tabla dinámica (el modo `pivot`).
- [`./utils/datagrid-core/pivot-table.ts`](./utils/datagrid-core/pivot-table.ts) — el cálculo (totales incluidos).

Relacionados: [`<iswc-data-grid>`](./data-grid.md) (la tabla estándar y su
modo `pivot`), [`<iswc-ag-grid>`](./ag-grid.md) (el perfil avanzado),
[`<iswc-spreadsheet>`](./spreadsheet.md) para edición de celdas.

## Accesibilidad

- La tabla lleva `role="table"` explícito y usa `<thead>`, `<tbody>` y
  `<tfoot>` reales, así que los lectores de pantalla navegan la estructura de
  forma nativa.
- Las celdas de datos son clicables pero **no** son focalizables por teclado:
  no tienen `tabindex` ni manejador de `Enter`/`Space`. Si `iswc-cell-click`
  dispara una acción importante, ofrece una vía alternativa accesible por
  teclado.
- Las cabeceras de columna y la esquina son `<th>`; las cabeceras de fila se
  generan como `<td class="row-head">`, no como `<th scope="row">`.

## Errores comunes

- Actualizar el `<script>` de datos y esperar que la tabla cambie sola. No hay
  `MutationObserver`: reconecta el elemento.
- Pasar los datos por atributo (`data='[...]'`) o por propiedad (`el.data = []`).
  El único canal es el `<script type="application/json">` hijo.
- Usar `format` como si fuera una máscara (`format="#,##0"`). Es un locale de
  `Intl.NumberFormat`; un valor inválido hace que `Intl` lance.
- Olvidar `rows` o `cols` y confundir el aviso con un fallo de datos.

## Reglas para LLM

- El tag es `<iswc-pivot-table>` y está **deprecado**: la forma nueva es
  `<iswc-data-grid mode="pivot">` con los mismos atributos.
- No inventes atributos: solo existen `rows`, `cols`, `measure`, `agg`, `format`
  y `decimals`.
- El único evento emitido es `iswc-cell-click`.

## Fuentes

- [JavaScript](./pivot-table.ts)
- [CSS](./pivot-table.scss)
- [La tabla (el data-grid)](./data-grid.md)
- [Preview](./pivot-table.json)
