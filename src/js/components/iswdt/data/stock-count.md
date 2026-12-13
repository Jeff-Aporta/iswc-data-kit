---
tag: iswc-stock-count
tags:
  - iswc-stock-count
category: data
status: public
source: ./stock-count.ts
style: ./stock-count.scss
preview: ./stock-count.json
---
# `<iswc-stock-count>`

Toma de inventario por insumo, con la diferencia y el ajuste, en un Web Component vanilla con Shadow DOM.

## Propósito

Contar lo que hay en una bodega insumo por insumo, ver la diferencia (el conteo menos la existencia) y generar el ajuste que la corrige.

El componente NO guarda nada: avisa con `iswc-stock-count-count` (cada conteo) y con `iswc-stock-count-adjust` (el ajuste completo) y quien lo escucha lo guarda en la base de datos (el motor de navegador de DER).

## Cuándo usarlo

- Cuando hay que tomar inventario: se cuenta, se ve la diferencia y se genera el ajuste.
- Cuando el conteo de un insumo se guarda sobre la marcha (el ajuste sale de lo contado).

## Cuándo no usarlo

- Cuando solo hace falta ver el nivel de un insumo (con su mínimo y su aviso): eso es el `iswc-stock-level`.
- Cuando lo que se quiere es una tabla de existencias ya hechas: alcanza con el `iswc-data-grid`.
- Cuando lo que se registra es el traspaso entre bodegas: eso es el `iswc-warehouse-tree`.

## Importación

```js
import './stock-count.js';
```

El componente pide por tag al loader los controles del kit que usa (`iswc-input`, `iswc-button`, `iswc-icon`).

## Ejemplo mínimo

```html
<iswc-stock-count
  existencias='[{"id":"in1","nombre":"Harina","unidad":"kg","cantidad":20}]'
  bodega="Bodega central">
</iswc-stock-count>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `existencias` | string | Las existencias de la bodega (JSON: `id`, `nombre`, `unidad`, `cantidad`). |
| `conteos` | string | Los conteos ya tomados (JSON: `id` del insumo y `conteo`). |
| `bodega` | string | La bodega que se esta contando (se refleja). |
| `fecha` | string | La fecha de la toma (`AAAA-MM-DD`; si no se pone, la de hoy). |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `existenciasDatos` | solo lectura | Las existencias ya parseadas (`Existencia[]`). |
| `conteosDatos` | solo lectura | Los conteos ya parseados (`{ id, conteo }[]`). |
| `lineas` | solo lectura | Las lineas de la toma (el insumo, la existencia, el conteo y la diferencia). |
| `lineasContadas` | solo lectura | Las lineas ya contadas (las que van al ajuste). |
| `totalFaltante` | solo lectura | La suma de lo que falta (en valor absoluto). |
| `totalSobrante` | solo lectura | La suma de lo que sobra. |
| `diferenciaNeta` | solo lectura | Lo que sobra menos lo que falta. |

El shadow se lee tras `await el.actualizacionCompleta` (el pintado es por microtarea).

### Slots

No usa slots: todo el contenido sale de los atributos.

### Eventos

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-stock-count-count` | `{ insumo_id: string; insumo: string; conteo: number; diferencia: number }` | no |
| `iswc-stock-count-adjust` | `{ id: string; fecha: string; bodega: string; lineas: LineaToma[]; total_lineas: number; faltantes: number; sobrantes: number; diferencia_neta: number }` | no |
| `iswc-stock-count-error` | `{ motivo: string }` | no |

Todos burbujean y son `composed`.

### CSS parts

| Part | Uso |
| --- | --- |
| `base` / `toma` | La raiz y la zona de la toma. |
| `campos` / `campo` | La bodega y la fecha. |
| `tabla` / `linea` / `celda-insumo` / `celda-existencia` / `celda-conteo` / `celda-diferencia` / `celda-estado` | La tabla de los insumos contados. |
| `conteo` | El campo del conteo de cada insumo. |
| `resumen` / `resumen-item` | Los faltantes, los sobrantes y la diferencia neta. |
| `titulo` / `vacio` | El titulo y el aviso de lista vacia. |
| `ajustar` / `error` | El boton de generar el ajuste y el aviso del error. |
| `anuncio` | La zona viva para los lectores de pantalla. |

### Custom states

| Estado | Uso |
| --- | --- |
| `contando` | Hay al menos un insumo contado (`:state(contando)`). |
| `diferencia` | Hay al menos una diferencia (`:state(diferencia)`). |

### CSS custom properties

No declara custom properties propias: los colores y las medidas salen de los tokens `--iswc-*` del kit.

## Comportamiento

- Cada insumo de las existencias es una linea: su existencia, el campo del conteo, la diferencia (el conteo menos la existencia) y su estado (sin contar, contado, faltante o sobrante).
- Al escribir un conteo el componente avisa con `iswc-stock-count-count` (el insumo, el conteo y la diferencia) y lo deja en su tabla.
- El resumen muestra los faltantes (en valor absoluto), los sobrantes y la diferencia neta.
- Al generar el ajuste: si no hay ningun insumo contado, se dice por que (y se avisa con `iswc-stock-count-error`); si lo hay, se avisa con `iswc-stock-count-adjust` (la toma con su fecha, su bodega y todas sus lineas contadas).
- Los conteos que llegan por `conteos` se cargan en la tabla (para retomar una toma a medias); los que se escriben en el componente no se pierden al repintar.

### Teclado

- Los controles del shadow (el `iswc-input` del conteo y los botones) llevan su propio teclado.
- La tabla se recorre con las flechas del navegador y el boton de generar el ajuste se activa con `Enter` y `Space`.

## Dependencias y componentes relacionados

- `iswc-input`: la bodega, la fecha y el conteo de cada insumo.
- `iswc-button`: generar el ajuste.
- `iswc-icon`: los iconos de la interfaz.
- `iswc-stock-level` del kit: el nivel de un insumo con su mínimo y su aviso.
- `iswc-warehouse-tree` del kit: las bodegas con su jerarquia y el traspaso entre ellas.
- `iswc-data-grid` del kit: una tabla de existencias ya hechas (sin contarlas).

## Accesibilidad

- La tabla es una tabla de verdad: cada cabecera lleva `scope="col"` y el texto va en celdas.
- Cada campo del conteo tiene etiqueta (el `label` del `iswc-input`, que nombra el insumo que se cuenta).
- El estado de cada linea se escribe (faltante, sobrante, contado o sin contar): no es solo un color.
- Lo que pasa se anuncia por una zona viva (`aria-live="polite"`); el error se ve y se anuncia.
- El componente se enfoca con `delegatesFocus`: el foco entra al primer control del shadow.

## Ejemplo avanzado

```html
<iswc-stock-count id="toma"></iswc-stock-count>
<script type="module">
  const { crearMotorNavegador } = await import('@der/navegador');
  const motor = crearMotorNavegador({ base: 'mi-app', entidades: [STOCK, TOMAS_INVENTARIO, TOMAS_INVENTARIO_LINEA] });
  await motor.abrir();
  const el = document.getElementById('toma');
  const pintar = async () => {
    el.setAttribute('existencias', JSON.stringify(await motor.listar('stock')));
    el.setAttribute('conteos', JSON.stringify(await motor.listar('tomas_inventario_linea')));
  };
  await pintar();
  el.addEventListener('iswc-stock-count-count', async (evento) => {
    // aqui se guarda el conteo del insumo y se vuelve a pintar.
    await pintar();
  });
  el.addEventListener('iswc-stock-count-adjust', async (evento) => {
    // aqui se guarda la toma y sus lineas (el ajuste) en la base de datos.
    await pintar();
  });
</script>
```

## Errores comunes

- Esperar que el componente guarde el conteo o el ajuste: no lo hace; hay que escuchar `iswc-stock-count-count` e `iswc-stock-count-adjust`.
- Poner `existencias` o `conteos` como objeto y no como JSON en el atributo: no se parsea y la tabla queda vacia.
- Un conteo de cero es un conteo valido (el insumo no esta): la diferencia sale en negativo.
- El atributo de la bodega es `bodega` y el de la fecha es `fecha` (no `almacen`).

## Reglas para LLM

- Los datos viajan en JSON dentro de `existencias` y `conteos`; no inventes otro formato.
- La linea es `{ id, nombre, unidad, existencia, conteo, diferencia, tipo }` y la diferencia es el conteo menos la existencia.
- Los tipos de linea son `sin-contar`, `contado`, `faltante` y `sobrante`; no inventes otros.
- El componente no guarda nada: el conteo y el ajuste salen de los eventos.
- No pongas `attr="false"`: los booleanos se activan por presencia.
- Para el nivel de un insumo (mínimo y aviso), usa `iswc-stock-level`.

## Fuentes

- [Los componentes y las vistas de una app ISWC](../../../../../agents/specs/foundation/20-componentes-y-vistas.md)
- [El catalogo del kit](../../../../../agents/specs/iswc/kit/catalog.md)
- [La guia de como se construye un componente del kit](../../../../../agents/specs/iswc/nuevo-componente.md)
