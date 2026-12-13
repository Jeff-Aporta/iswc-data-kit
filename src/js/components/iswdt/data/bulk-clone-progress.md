---
tag: iswc-bulk-clone-progress
tags:
  - iswc-bulk-clone-progress
category: data
status: public
source: ./bulk-clone-progress.ts
style: ./bulk-clone-progress.scss
preview: ./bulk-clone-progress.json
---
# `<iswc-bulk-clone-progress>`

Progreso de la clonación masiva entre locales con su historial y su estado, en un Web Component vanilla con Shadow DOM.

## Propósito

Ver cuánto se ha clonado de un local a otro (productos, proveedores o ingredientes), en qué estado está la clonación en curso y qué clonaciones hubo antes con su estado.

El componente NO guarda nada: avisa con `iswc-bulk-clone-progress-select` (la clonación elegida), `iswc-bulk-clone-progress-cancel` (la que se quiere cancelar) y `iswc-bulk-clone-progress-retry` (la que se quiere reintentar) y quien lo escucha lo guarda en la base de datos (el motor de navegador de DER).

## Cuándo usarlo

- Cuando hay una clonación masiva en curso y hay que ver su avance (cuanto va, cuanto falta, cuantos errores).
- Cuando hace falta el historial de clonaciones con su estado (completada, con error, cancelada o pendiente).

## Cuándo no usarlo

- Cuando lo que se quiere es el selector de local con su jerarquía: eso es el `iswc-branch-selector`.
- Cuando lo que se registra es el traspaso entre bodegas: eso es el `iswc-warehouse-tree`.
- Cuando lo que se ve es una tabla de datos cualquiera: alcanza con el `iswc-data-grid`.

## Importación

```js
import './bulk-clone-progress.js';
```

El componente pide por tag al loader los controles que usa (`iswc-button`) y la barra de progreso del kit (`iswc-progress-bar`).

## Ejemplo mínimo

```html
<iswc-bulk-clone-progress
  clonaciones='[{"id":"cl1","origen":"Local Norte","destino":"Local Sur","tipo":"productos","estado":"en-proceso","total":120,"completados":78,"errores":0,"fecha":"2026-12-11"}]'>
</iswc-bulk-clone-progress>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `clonaciones` | string | Las clonaciones (JSON: `id`, `origen`, `destino`, `tipo`, `estado`, `total`, `completados`, `errores`, `fecha`, `mensaje`). |
| `actual` | string | El id de la clonación que se muestra en el panel de progreso (si no, la primera en curso). |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `clonaciones` | lectura/escritura | Las clonaciones en JSON (refleja el atributo). |
| `actual` | lectura/escritura | El id de la clonación mostrada (refleja el atributo). |
| `clonacionesDatos` | solo lectura | Las clonaciones ya parseadas (una lista mala se trata como lista vacia). |
| `enCurso` | solo lectura | La clonación del panel de progreso (la elegida por `actual` o la primera en curso). |

### Slots

Sin slots: todo el contenido lo pinta el componente.

### Eventos

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-bulk-clone-progress-select` | `{ id: string; origen: string; destino: string; tipo: TipoClonacion; estado: EstadoClonacion }` | no |
| `iswc-bulk-clone-progress-cancel` | `{ id: string; origen: string; destino: string; completados: number; total: number }` | no |
| `iswc-bulk-clone-progress-retry` | `{ id: string; origen: string; destino: string; tipo: TipoClonacion }` | no |

### CSS parts

| Part | Uso |
| --- | --- |
| `base` | El contenedor raíz. |
| `actual` | El panel de la clonación en curso. |
| `actual-ruta` | La ruta (del local de origen al de destino). |
| `actual-tipo` | El tipo de datos que se clona. |
| `barra` | La barra de progreso (`iswc-progress-bar`). |
| `actual-cifras` | Las cifras del avance (cuanto va, el porcentaje, lo que falta y los errores). |
| `actual-estado` | El estado de la clonación en curso. |
| `historial` | La sección del historial. |
| `tabla` | La tabla del historial. |
| `fila` | Una fila del historial. |
| `celda-fecha` | La celda de la fecha. |
| `celda-origen` | La celda del local de origen. |
| `celda-destino` | La celda del local de destino. |
| `celda-tipo` | La celda del tipo de datos. |
| `celda-progreso` | La celda del avance. |
| `celda-estado` | La celda del estado. |
| `celda-acciones` | La celda de las acciones. |
| `accion` | Cada boton de accion (ver, cancelar, reintentar). |
| `vacio` | El aviso de que no hay clonaciones. |
| `anuncio` | La region `aria-live` (no se ve, se lee). |

### Custom states

| Estado | Uso |
| --- | --- |
| `en-proceso` | `:state(en-proceso)` — hay una clonación en curso. |
| `vacio` | `:state(vacio)` — no hay clonaciones que mostrar. |

### CSS custom properties

| Propiedad | Valor por defecto | Notas |
| --- | --- | --- |
| `--iswc-progress-bar-color` | `var(--iswc-color-brand)` | Lo hereda la barra de progreso del kit (toma el color del estado). |

## Comportamiento

- El panel de progreso muestra la clonación indicada por `actual`; si no hay, la primera en curso; si no hay ninguna en curso, la primera de la lista.
- El porcentaje es `completados / total` redondeado (de 0 a 100); si `total` es 0, es 0 (o 100 si la clonación esta completada).
- La barra de progreso del kit (`iswc-progress-bar`) lleva la etiqueta «X de Y» como `label` (el `aria-label`).
- El historial muestra una fila por clonación, con su fecha, su ruta, su tipo, su avance, su estado y sus acciones.
- Solo hay accion de cancelar en una clonacion en curso, y de reintentar en una que fallo.
- Al cambiar las clonaciones, se anuncia el avance de la clonacion en curso por la region `aria-live`.

### Teclado

- Los botones (`iswc-button`) son focuseables con Tab y se activan con Enter o Espacio (teclado del boton nativo).
- El foco entra en el shadow del componente (delegatesFocus) y sale con Tab.

## Dependencias y componentes relacionados

- `iswc-progress-bar` (kit): la barra del avance.
- `iswc-button` (kit): los botones de accion.
- `iswc-branch-selector`: el selector de local (la otra pieza del multi-local).

## Accesibilidad

- La barra de progreso lleva su `label` (queda como `aria-label` y `valuetext`).
- La tabla del historial tiene su `caption` (oculto a la vista) y sus cabeceras con `scope="col"`.
- Cada estado se escribe con texto (no solo con color) y se distingue con el atributo `data-estado` para el CSS.
- El avance se anuncia por una region `aria-live="polite"` con el texto del componente (nunca un literal).
- Los botones tienen texto visible; no hay iconos sin etiqueta.

## Ejemplo avanzado

```html
<iswc-bulk-clone-progress
  actual="cl2"
  clonaciones='[
    {"id":"cl2","origen":"Local Norte","destino":"Local Sur","tipo":"productos","estado":"en-proceso","total":120,"completados":78,"errores":2,"fecha":"2026-12-11"},
    {"id":"cl1","origen":"Local Norte","destino":"Local Centro","tipo":"proveedores","estado":"completada","total":30,"completados":30,"errores":0,"fecha":"2026-12-10"}
  ]'>
</iswc-bulk-clone-progress>
```

## Errores comunes

- Poner las clonaciones en un array plano sin `id`: el historial no puede distinguir una de otra.
- Dejar `total` en 0 con `completados` en 0 y estado `en-proceso`: la barra sale a 0 y no hay nada que-annunciar.
- Esperar que el componente guarde: no guarda; hay que escuchar los eventos y escribir en la base de datos.
- Poner `estado` con un valor fuera de la lista (`pendiente`, `en-proceso`, `completada`, `error`, `cancelada`): la lista mala se trata como lista vacia.

## Reglas para LLM

- El componente no guarda nada: se escuchan los eventos y se guarda en DER navegador.
- Los textos del componente salen de `t()`: no escribir literales en el render.
- Los estados posibles son cinco: `pendiente`, `en-proceso`, `completada`, `error` y `cancelada`.
- El tipo de datos clonado es uno de tres: `productos`, `proveedores` o `ingredientes`.
- Los estilos usan solo tokens `--iswc-*` y medidas en `em`.
- La barra de progreso es la del kit (`iswc-progress-bar`): no se rehace.

## Fuentes

- [Kit `iswc-base` (ficha del componente)](../../../agents/specs/iswc/kit/catalog.md)
- [Estándar de componentes](../../../../../agents/specs/foundation/20-componentes-y-vistas.md)
