---
tag: iswc-unit-converter
tags:
  - iswc-unit-converter
category: data
status: public
source: ./unit-converter.ts
style: ./unit-converter.scss
preview: ./unit-converter.json
---
# `<iswc-unit-converter>`

## Propósito

Convierte una cantidad entre las unidades de un mismo insumo (de gramos a kilos, de litros a
mililitros) y aplica el rendimiento de la receta: cuántas unidades rinde el escandallo.

Es un Web Component vanilla con Shadow DOM: registra `<iswc-unit-converter>`.

## Cuándo usarlo

- En el alta de un insumo, para pasar la cantidad de compra a la unidad de stock.
- En la receta (escandallo), para ver cuánto insumo lleva cada porción según el rendimiento.

## Cuándo no usarlo

- Para unidades que no son del mismo insumo (ahí no hay un factor que las una).
- Para convertir monedas o temperaturas: no es un conversor general.
- Para editar una lista de insumos: para eso está `iswc-data-grid`.

## Importación

```js
import './unit-converter.js';
```

## Ejemplo mínimo

```html
<iswc-unit-converter
  units='[{"id":"g","nombre":"Gramo","abreviatura":"g","factor":1},{"id":"kg","nombre":"Kilogramo","abreviatura":"kg","factor":1000}]'
  value="500"
  from="g"
  to="kg"
  rendimiento="12"
  rendimiento-label="porciones">
</iswc-unit-converter>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `units` | string | Las unidades del insumo, en JSON: `[{"id","nombre","abreviatura","factor"}]`. Una lista que no valida se trata como lista vacía. |
| `value` | number | La cantidad, en la unidad de origen. |
| `from` | string | El id de la unidad de origen. |
| `to` | string | El id de la unidad de destino. |
| `rendimiento` | number | Cuántas unidades rinde la receta (0 = la receta no rinde). |
| `rendimiento-label` | string | Qué rinde la receta ("porciones", "servicios"). |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `units` | lectura/escritura | Refleja el atributo `units`. |
| `value` | lectura/escritura | Refleja el atributo `value`. |
| `from` | lectura/escritura | Refleja el atributo `from`. |
| `to` | lectura/escritura | Refleja el atributo `to`. |
| `rendimiento` | lectura/escritura | Refleja el atributo `rendimiento`. |
| `rendimientoLabel` | lectura/escritura | Refleja el atributo `rendimiento-label`. |
| `resultado` | lectura/escritura | La cantidad convertida a la unidad de destino. |
| `factor` | solo lectura | El factor de conversión (origen → destino); 0 si alguna unidad no existe. |
| `porRendimiento` | solo lectura | La cantidad por unidad rendida; `null` si la receta no rinde. |

#### Eventos

| Evento | detail | Cancelable |
| --- | --- | --- |
| `iswc-unit-convert` | `{ value: number; from: string; to: string; result: number; factor: number; rendimiento: number; porRendimiento: number \| null }` | no |

El evento se dispara cuando cambia la conversión (la cantidad, las unidades o el rendimiento) y
también cuando el usuario escribe en el campo de destino.

#### CSS parts

| Part | Uso |
| --- | --- |
| `base` | La fila completa de la conversión. |
| `entrada` | Los campos de cantidad (origen y destino). |
| `unidad` | Los desplegables de unidad. |
| `intercambiar` | El botón que intercambia las dos unidades. |
| `rendimiento` | La línea de la cantidad por porción. |
| `sin-unidades` | El aviso de que el insumo no tiene unidades. |
| `anuncio` | La región `aria-live` (no se ve: se lee). |

#### Custom states

| Estado | Uso |
| --- | --- |
| `invalid` | El insumo no tiene unidades o las unidades no cuadran. Selector: `:host(:state(invalid))`. |

#### CSS custom properties

| Propiedad | Por defecto | Para qué |
| --- | --- | --- |
| `--iswc-unit-converter-radius` | `var(--iswc-radius-sm)` | El radio de las cajas. |
| `--iswc-unit-converter-gap` | `0.5em` | La separación entre controles. |

### Integración con formularios

El componente no es un control de formulario: no aporta `name` ni `value` al `FormData`. Quien
guarda la conversión escucha `iswc-unit-convert`.

## Comportamiento

1. **Las unidades**: `units` es la lista de unidades del mismo insumo. El `factor` de cada una dice
   cuántas unidades base representa: 1 kg son 1000 g (el factor del kg es 1000 y el de la base, 1).
2. **La conversión**: `resultado = value × factor(from) ÷ factor(to)`.
3. **El rendimiento**: con `rendimiento > 0`, la línea de rendimiento muestra la cantidad por
   unidad rendida (`resultado ÷ rendimiento`). Con `rendimiento-label` se dice qué rinde la receta.
4. **Los dos campos**: el de origen y el de destino son editables; escribir en cualquiera recalcula
   el otro.
5. **El botón de intercambiar**: cambia las dos unidades y las dos cantidades.
6. **Las unidades por defecto**: si no se dicen `from` y `to`, se usa la primera y la segunda de la
   lista. Si una unidad ya no existe (cambiaron las unidades del insumo), se vuelve a la primera.
7. **El anuncio**: una región `aria-live` lee la equivalencia ("500 g equivalen a 0,5 kg").

## Dependencias y componentes relacionados

- `<iswc-input>` y `<iswc-select>` (del plugin de interfaz): los campos y los desplegables.
- `<iswc-button>` y `<iswc-icon>`: el botón de intercambiar.
- [[transversales/iswc-full/base/is-webcomponents/agents/skills/iswc-base/SKILL|Skill del kit]]
- [`./unit-converter.scss`](./unit-converter.scss) · [`./unit-converter.ts`](./unit-converter.ts)

## Accesibilidad

- Los dos campos y los dos desplegables llevan etiqueta visible (la del propio control del kit).
- El botón de intercambiar tiene `aria-label` y `title`.
- La equivalencia se anuncia en una región `aria-live="polite"`.
- El foco se delega al primer control del shadow (`delegatesFocus`).
- Con teclado se llega a todos los controles en orden (campo → unidad → botón → unidad → campo).

## Ejemplo avanzado

```html
<iswc-unit-converter
  id="conv"
  units='[{"id":"ml","nombre":"Mililitro","abreviatura":"ml","factor":1},{"id":"l","nombre":"Litro","abreviatura":"L","factor":1000}]'
  value="2500"
  from="ml"
  to="l"
  rendimiento="20"
  rendimiento-label="vasos">
</iswc-unit-converter>
<script type="module">
  document.getElementById('conv').addEventListener('iswc-unit-convert', (ev) => {
    console.log(ev.detail.result, ev.detail.porRendimiento);
  });
</script>
```

## Errores comunes

- **Unidades que no son del mismo insumo**: el `factor` solo vale dentro de un insumo.
- **`factor` en cero o negativo**: la unidad se descarta (el esquema lo rechaza) y el insumo queda
  sin unidades.
- **El `id` de la unidad no existe**: el componente avisa con el estado `invalid` y no convierte.
- **El rendimiento no es un número de unidades**: el rendimiento cuenta unidades rendidas, no un
  porcentaje.

## Reglas para LLM

- El `factor` es "cuántas unidades base representa esta unidad", no su inversa.
- No recalcular la conversión fuera del componente: escucha `iswc-unit-convert`.
- `resultado` y `porRendimiento` son de lectura: quien cambia la conversión escribe `value`, `from`,
  `to` o `rendimiento`.
- Las unidades van en JSON en el atributo `units`, no en atributos sueltos.
- Un solo `iswc-unit-converter` por insumo: la lista de unidades es la del insumo.

## Fuentes

- `src/js/components/iswdt/data/unit-converter.ts` — el componente.
- `src/js/components/iswdt/data/schemas/unit-converter.schemas.ts` — los tipos (Zod) y los eventos.
- `view/unit-converter/index.html` — la página de prueba (los datos, por el motor de DER).
