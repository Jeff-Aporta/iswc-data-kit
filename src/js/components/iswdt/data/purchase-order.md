---
tag: iswc-purchase-order
tags:
  - iswc-purchase-order
category: data
status: public
source: ./purchase-order.ts
style: ./purchase-order.scss
preview: ./purchase-order.json
---
# `<iswc-purchase-order>`

Orden de compra con sus lineas, el proveedor y el total, en un Web Component vanilla con Shadow DOM.

## Propósito

Armar una orden de compra (el proveedor, la fecha, el estado y las lineas: el insumo, la cantidad, el precio unitario y la unidad), ver su total y guardar la orden en la base de datos.

El componente NO guarda nada: avisa con el evento `iswc-purchase-order-save` y quien lo escucha la guarda en la base de datos (el motor de navegador de DER). Las ordenes guardadas se le devuelven en el atributo `ordenes` y las ve en su lista.

## Cuándo usarlo

- Cuando hay que comprar a un proveedor: las lineas, las cantidades, el total y el estado de la orden.
- Cuando las ordenes se guardan y despues se consultan (la lista).

## Cuándo no usarlo

- Cuando solo hace falta una tabla de compras ya hechas: alcanza con el `iswc-data-grid`.
- Cuando lo que se registra es la recepcion de la mercaderia (reparte las lineas entre bodegas): eso es el `iswc-receiving-sheet`.
- Cuando lo que se pide es un insumo suelto (un campo de referencia con catalogo): eso es el `iswc-btn-ref`.

## Importación

```js
import './purchase-order.js';
```

El componente pide por tag al loader los controles del kit que usa (`iswc-input`, `iswc-select`, `iswc-option`, `iswc-button`, `iswc-icon`).

## Ejemplo mínimo

```html
<iswc-purchase-order
  proveedores='[{"id":"pv1","nombre":"Distribuidora del Norte"}]'
  ordenes='[]'>
</iswc-purchase-order>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `proveedores` | string | Los proveedores (JSON: `id`, `nombre`, `contacto`, `nit`). |
| `ordenes` | string | Las ordenes guardadas (JSON: `id`, `proveedor_id`, `proveedor`, `fecha`, `estado`, `lineas`, `total`). |
| `proveedor` | string | El id del proveedor elegido (se refleja). |
| `fecha` | string | La fecha de la orden (`AAAA-MM-DD`; si no se pone, la de hoy). |
| `estado-orden` | string | El estado de la orden: `borrador`, `enviada` o `recibida` (se refleja). |
| `moneda` | string | El simbolo de la moneda del total. |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `proveedoresDatos` | solo lectura | Los proveedores ya parseados (`Proveedor[]`). |
| `ordenesDatos` | solo lectura | Las ordenes ya parseadas (`OrdenCompra[]`). |
| `lineasOrden` | solo lectura | Las lineas de la orden que se esta armando (una copia). |
| `total` | solo lectura | La suma de las lineas (cantidad x precio unitario). |
| `ordenAbierta` | solo lectura | La orden abierta (la que se ve en detalle) o `null`. |

El shadow se lee tras `await el.actualizacionCompleta` (el pintado es por microtarea).

### Slots

No usa slots: todo el contenido sale de los atributos.

### Eventos

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-purchase-order-save` | `{ id: string; proveedor_id: string; proveedor: string; fecha: string; estado: string; lineas: LineaOrden[]; total: number }` | no |
| `iswc-purchase-order-error` | `{ motivo: string }` | no |
| `iswc-purchase-order-select` | `{ id: string; orden: OrdenCompra }` | no |

Todos burbujean y son `composed`.

### CSS parts

| Part | Uso |
| --- | --- |
| `base` | La raiz de las dos zonas. |
| `orden` / `campos` / `campo` / `linea-campos` / `agregar` | La zona de la orden que se arma. |
| `tabla` / `linea` / `celda-insumo` / `celda-cantidad` / `celda-precio` / `celda-subtotal` / `celda-accion` / `quitar` | La tabla de las lineas de la orden. |
| `total` / `guardar` / `error` | El total, el boton de guardar y el aviso del error. |
| `listado` / `orden-fila` / `celda-fecha` / `celda-proveedor` / `celda-estado` / `celda-lineas` / `celda-total` / `abrir` | La lista de las ordenes guardadas. |
| `detalle` / `titulo-detalle` / `detalle-lineas` / `detalle-linea` / `detalle-insumo` / `detalle-cantidad` / `detalle-subtotal` | El detalle de la orden abierta. |
| `titulo` / `vacio` | Los titulos y los avisos de lista vacia. |
| `anuncio` | La zona viva para los lectores de pantalla. |

### Custom states

No expone custom states.

### CSS custom properties

| Propiedad | Uso |
| --- | --- |
| `moneda` | No es una custom property: es el atributo `moneda` (el simbolo que va delante del total). |

## Comportamiento

- La orden se arma linea a linea: el insumo, la cantidad (mayor que cero), el precio unitario (mayor que cero) y la unidad. Cada linea se quita con su boton.
- El total es la suma de las lineas (cantidad x precio unitario) y se ve mientras se arma.
- Para guardar hace falta un proveedor y al menos una linea; si falta algo, se dice por que (y se avisa con `iswc-purchase-order-error`).
- Al guardar se avisa con `iswc-purchase-order-save` (con la orden completa: el proveedor, la fecha, el estado, las lineas y el total) y el componente queda limpio para la siguiente orden. Quien escucha guarda la orden en la base de datos y la devuelve en `ordenes`.
- La lista muestra las ordenes guardadas (fecha, proveedor, estado, numero de lineas y total). El boton de cada fila abre su detalle (y avisa con `iswc-purchase-order-select`).

### Teclado

- Los controles del shadow (los `iswc-input`, los `iswc-select` y los botones) llevan su propio teclado.
- El boton de quitar linea y el de abrir la orden son botones nativos: `Enter` y `Space` los activan y su foco se ve.

## Dependencias y componentes relacionados

- `iswc-select` e `iswc-option`: el proveedor y el estado de la orden.
- `iswc-input`: la fecha, el insumo, la cantidad, el precio y la unidad.
- `iswc-button`: agregar linea y guardar la orden.
- `iswc-icon`: los iconos de quitar linea y de abrir la orden.
- `iswc-data-grid` del kit: una tabla de compras ya hechas (sin armarlas).
- `iswc-btn-ref` del kit: elegir el proveedor con un catalogo (el campo de referencia).

## Accesibilidad

- Las dos tablas son tablas de verdad: cada cabecera lleva `scope="col"` y el texto va en celdas.
- Los campos tienen etiqueta (el `label` del `iswc-input` y del `iswc-select`).
- El boton de quitar linea y el de abrir la orden llevan `aria-label` con el insumo o con el id de la orden; el de abrir lleva `aria-expanded`.
- Lo que pasa se anuncia por una zona viva (`aria-live="polite"`); el error se ve y se anuncia.
- El componente se enfoca con `delegatesFocus`: el foco entra al primer control del shadow.

## Ejemplo avanzado

```html
<iswc-purchase-order id="orden"></iswc-purchase-order>
<script type="module">
  const { crearMotorNavegador } = await import('@der/navegador');
  const motor = crearMotorNavegador({ base: 'mi-app', entidades: [PROVEEDORES, ORDENES_COMPRA, ITEMS_ORDEN_COMPRA] });
  await motor.abrir();
  const el = document.getElementById('orden');
  const pintar = async () => {
    el.setAttribute('proveedores', JSON.stringify(await motor.listar('proveedores')));
    el.setAttribute('ordenes', JSON.stringify(await motor.listar('ordenes_compra')));
  };
  await pintar();
  el.addEventListener('iswc-purchase-order-save', async (evento) => {
    const { lineas, ...orden } = evento.detail;
    // aqui se guarda la orden y sus lineas en la base de datos y se vuelve a pintar.
    await pintar();
  });
</script>
```

## Errores comunes

- Esperar que el componente guarde la orden: no lo hace; hay que escuchar `iswc-purchase-order-save`.
- Poner `proveedores` u `ordenes` como objeto y no como JSON en el atributo: no se parsea y la lista queda vacia.
- Una linea con cantidad o precio cero: el componente lo dice y no la agrega.
- Una orden sin proveedor: el componente lo dice y no la guarda.
- El atributo del estado es `estado-orden` (la propiedad se llama `estadoOrden`).

## Reglas para LLM

- Los datos viajan en JSON dentro de `proveedores` y `ordenes`; no inventes otro formato.
- La linea es `{ id, insumo, cantidad, precio, unidad }` y el total es la suma de `cantidad x precio`.
- El componente no guarda nada: toda orden pasa por el evento `iswc-purchase-order-save`.
- Los estados de la orden son `borrador`, `enviada` y `recibida`: no inventes otros.
- No pongas `attr="false"`: los booleanos se activan por presencia.
- Para una tabla de compras ya hechas, usa `iswc-data-grid`.

## Fuentes

- [Los componentes y las vistas de una app ISWC](../../../../../agents/specs/foundation/20-componentes-y-vistas.md)
- [El catalogo del kit](../../../../../agents/specs/iswc/kit/catalog.md)
- [La guia de como se construye un componente del kit](../../../../../agents/specs/iswc/nuevo-componente.md)
