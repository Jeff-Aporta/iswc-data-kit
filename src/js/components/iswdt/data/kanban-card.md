---
tag: iswc-kanban-card
tags:
  - iswc-kanban-card
category: data
status: public
source: ./kanban.ts
style: ./kanban.scss
preview: ./kanban-card.json
---
# `<iswc-kanban-card>`

## Propósito

Tarjeta de `<iswc-kanban>`. Representa un ítem movible dentro de una columna.

## Importación

```js
import './kanban.js';
```

Ese módulo registra este tag junto con `<iswc-kanban>`.

## Cuándo usarlo

Cuando el componente padre ya está en la pantalla y este tag es la pieza que le falta.

## Cuándo no usarlo

No lo reimplementes ni lo uses para sustituir al padre. La guía del padre documenta el conjunto.

## Ejemplo mínimo

```html
<iswc-kanban-card></iswc-kanban-card>
```


## API

| Atributo | Notas |
| --- | --- |
| `heading` | Título. |
| `meta` | Línea secundaria. |
| `tag` | Texto de la etiqueta. |
| `tag-color` | Color de la etiqueta. |
| `cover` | Imagen de portada. |
| `without-shadow` | Quita la sombra. |
| `group` | El grupo de la comanda (las tarjetas que van juntas). |
| `items` | Los ítems de la comanda (JSON): `[{ "nombre", "cantidad?", "nota?", "hecho?" }]`. |
| `ready` | La tarjeta está lista aunque tenga ítems sin terminar (lo decide la app). |

## Props

| Propiedad | Tipo | Notas |
| --- | --- | --- |
| `items` | `ItemComanda[]` | Los ítems de la comanda (los mismos del atributo `items`). |
| `ready` | `boolean` | Si la tarjeta está lista (lectura). |

## Eventos

| Evento | Descripción |
| --- | --- |
| _(ninguno)_ | Este sub-componente no emite eventos propios; los eventos del componente padre (<iswc-kanban>) se documentan en la ficha del padre. |

<details>
<summary>Ejemplo en vivo</summary>

```js
// Los eventos se escuchan sobre el componente padre.
const parent = document.querySelector('iswc-kanban');
parent.addEventListener('iswc-event', (e) => {
  console.log('evento del padre', e.detail);
});
```

</details>

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-kanban-card-click` | `{ card: HTMLElement; column: HTMLElement }` | no |
| `iswc-kanban-item-change` | `{ card: HTMLElement; index: number; nombre: string; hecho: boolean }` | no |

<!-- /eventos -->

## Comportamiento

Se arrastra entre columnas y emite `iswc-kanban-card-click` con `{ card, column }` al pulsarla.

### La comanda: los ítems con su nota y el bloqueo por grupo

- `items` (atributo JSON) o `card.items` (propiedad): los platos de la comanda, cada uno con su nota.
- La tarjeta los pinta en su lista: el plato, cuántas unidades y la nota de cocción.
- La casilla marca el ítem como terminado: se guarda y se avisa con `iswc-kanban-item-change`.
- `card.ready`: está lista cuando no queda ningún ítem por terminar (o con el atributo `ready`).
- Con `group-block` (en la tarjeta o en el tablero), la tarjeta **no avanza** mientras su grupo no esté
  completo (todas en la misma etapa y todas listas): el botón de siguiente queda deshabilitado con el
  motivo y la tarjeta muestra el aviso (`part="blocked"`).

## Accesibilidad

Refleja el arrastre en `aria-grabbed`. Los ítems son una lista (`ul`/`li`) con casilla y etiqueta
accesible («Terminar: Lubina»); el aviso de bloqueo es una región `role="status"`.

## Reglas para LLM

- Va dentro de `<iswc-kanban-column>`.
- El movimiento se escucha con `iswc-kanban-move`, que emite la columna destino.
