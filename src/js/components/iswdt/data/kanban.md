---
tag: iswc-kanban
tags:
  - iswc-kanban
  - iswc-kanban-column
  - iswc-kanban-card
category: data
status: public
source: ./kanban.ts
style: ./kanban.scss
preview: ./kanban.json
---
# `<iswc-kanban>` / `<iswc-kanban-column>` / `<iswc-kanban-card>`

## Propósito

Tablero kanban con columnas y tarjetas. Cada columna tiene un accent
color, badge automático con el conteo, slots de header-actions y
cards con cover, heading, meta, tag y footer.

Este módulo registra `<iswc-kanban>`, `<iswc-kanban-column>`, `<iswc-kanban-card>`.

## Cuándo usarlo

Presentación, comparación, movimiento u organización de datos estructurados.

## Cuándo no usarlo

No reemplazar HTML semántico cuando contenido es estático y simple.

## Importación

```js
import './kanban.js';
```

## Ejemplo mínimo

```html
<iswc-kanban>
<iswc-kanban-column title="Pending" accent="dodgerblue">
<iswc-kanban-card heading="Diseñar landing" tag="Design">…</iswc-kanban-card>
</iswc-kanban-column>
</iswc-kanban>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `columns` | number | Columnas visibles en modo compacto. |
| `title` | string | Título de `<iswc-kanban-column>`. |
| `accent` | color | Acento de la columna. |
| `badge` | string | Contador opcional en la cabecera de la columna. |
| `heading` | string | Título de `<iswc-kanban-card>`. |
| `meta` | string | Línea bajo el título de la tarjeta. |
| `tag` | string | Texto de la etiqueta de la tarjeta. |
| `tag-color` | `brand` \| `neutral` \| `success` \| `warning` \| `danger` | Color de la etiqueta. |
| `cover` | string (URL) | Imagen de cabecera de la tarjeta. |
| `without-shadow` | boolean | Fuente define default/restricción. |
| `cancelable` | boolean | Muestra el botón de cancelar en las tarjetas (las reglas las pone la app). |
| `group-block` | boolean | La tarjeta no avanza si su grupo no está completo (en el tablero o en la tarjeta). |
| `group-policy` | `together` \| `individual` | Si las etapas que exigen el grupo entero (`requires-group`) lo bloquean y lo agrupan (`together`, por defecto) o cada tarjeta avanza sola (`individual`). |
| `flow` | string | Ids de las etapas en orden: la ruta del tablero. |
| `step-dialog` | `confirm` \| `evidence` | (en la columna) El criterio del diálogo del paso: `confirm` (rutinario: solo «Continuar / Cancelar») o `evidence` (incidencia o evidencia útil: notas y adjuntos, siempre opcionales). |
| `requires-group` | boolean | (en la columna) La etapa solo entra cuando todo el grupo está en la etapa previa; al entrar, el grupo pasa como una sola unidad. |
| `items` | string (JSON) | Los ítems de la comanda: `[{ "nombre", "cantidad?", "nota?", "hecho?" }]`. |
| `ready` | boolean | La tarjeta está lista aunque tenga ítems sin terminar (lo decide la app). |

#### Propiedades públicas

No expone.

### Slots

| Slot | Uso |
| --- | --- |
| `default` | Contenido proyectado. |
| `header-actions` | Contenido proyectado. |
| `footer` | Contenido proyectado. |

### Eventos


| Evento | Descripción |
| --- | --- |
| `iswc-kanban-card-click` | Evento personalizado del componente (kanban card click). |
| `iswc-kanban-cancel` | Cancelación de una tarjeta. **Cancelable**: con `preventDefault()` la app la impide. |
| `iswc-kanban-cancelled` | La tarjeta ya está cancelada (fuera del flujo) y consta como dato muerto. |
| `iswc-kanban-item-change` | Un ítem de la comanda se ha terminado (o deshecho). |
| `iswc-kanban-blocked` | La tarjeta no puede avanzar: su grupo no está completo. |

| Evento | detail | bubbles | composed | cancelable |
| --- | --- | --- | --- | --- |
| `iswc-kanban-card-click` | sí | sí | sí | no |
| `iswc-kanban-cancel` | sí | sí | sí | sí |
| `iswc-kanban-cancelled` | sí | sí | sí | no |
| `iswc-kanban-item-change` | sí | sí | sí | no |
| `iswc-kanban-blocked` | sí | sí | sí | no |


<details>
<summary>Ejemplo en vivo</summary>

```js
const el = document.querySelector('iswc-kanban');
el.addEventListener('iswc-kanban-card-click', (e) => {
  console.log('iswc-kanban-card-click', e.detail);
});
```

</details>

### Métodos y propiedades públicas

No expone.

Propiedades públicas aparecen en tabla anterior; APIs heredadas se verifican en dependencia base.

### CSS parts

| Part | Uso |
| --- | --- |
| `base` | Personalizable con `::part(base)`. |
| `column` | Personalizable con `::part(column)`. |
| `col-head` | Personalizable con `::part(col-head)`. |
| `title` | Personalizable con `::part(title)`. |
| `badge` | Personalizable con `::part(badge)`. |
| `actions` | Personalizable con `::part(actions)`. |
| `lane` | Personalizable con `::part(lane)`. |
| `col-foot` | Personalizable con `::part(col-foot)`. |
| `card` | Personalizable con `::part(card)`. |
| `cover` | Personalizable con `::part(cover)`. |
| `head` | Personalizable con `::part(head)`. |
| `heading` | Personalizable con `::part(heading)`. |
| `tag` | Personalizable con `::part(tag)`. |
| `meta` | Personalizable con `::part(meta)`. |
| `footer` | Personalizable con `::part(footer)`. |
| `items` | Personalizable con `::part(items)`. |
| `item` | Personalizable con `::part(item)`. |
| `item-name` | Personalizable con `::part(item-name)`. |
| `item-qty` | Personalizable con `::part(item-qty)`. |
| `item-note` | Personalizable con `::part(item-note)`. |
| `item-done` | Personalizable con `::part(item-done)`. |
| `blocked` | Personalizable con `::part(blocked)`. |

### Custom states

No expone.

### CSS custom properties

| Token | Uso |
| --- | --- |
| `--iswc-kanban-column-width` | Ancho FIJO de todas las columnas del tablero (por defecto `17.5em`): es el mismo tengan o no tarjetas y sea cual sea su contenido. |
| `--accent` | Token leído o definido por componente. |
| `--bg` | Token leído o definido por componente. |
| `--iswc-bg-2` | Token leído o definido por componente. |
| `--fg` | Token leído o definido por componente. |
| `--iswc-text` | Token leído o definido por componente. |
| `--muted` | Token leído o definido por componente. |
| `--border` | Token leído o definido por componente. |
| `--iswc-border` | Token leído o definido por componente. |
| `--brand` | Token leído o definido por componente. |
| `--iswc-brand` | Token leído o definido por componente. |
| `--success` | Token leído o definido por componente. |
| `--iswc-success` | Token leído o definido por componente. |
| `--warning` | Token leído o definido por componente. |
| `--iswc-warning` | Token leído o definido por componente. |
| `--danger` | Token leído o definido por componente. |
| `--iswc-danger` | Token leído o definido por componente. |
| `--iswc-bg` | Token leído o definido por componente. |

### Integración con formularios

No declara integración form-associated propia en este módulo.

## Comportamiento

Documentación de cabecera preservada desde fuente:

> <iswc-kanban> + <iswc-kanban-column> + <iswc-kanban-card> — Tablero (vanilla, zero dependencies).
>   <iswc-kanban>
>     <iswc-kanban-column title="Pendiente">
>       <iswc-kanban-card heading="Tarea 1">Descripción</iswc-kanban-card>
>     </iswc-kanban-column>
>   </iswc-kanban>
> Atributos <iswc-kanban>
>   columns        number — nº columnas visibles al estilo "compact".
> Atributos <iswc-kanban-column>
>   title          string
>   accent         string (color, e.g. dodgerblue, #0bb783)
>   badge          string — opcional en el header.
> Atributos <iswc-kanban-card>
>   heading        string
>   meta           string — bajo el heading.
>   tag            string — texto de la badge lateral.
>   tag-color    brand | neutral | success | warning | danger
>   cover          string — URL de imagen de cabecera.
>   without-shadow boolean
> Slots
>   <iswc-kanban-column>
>     (default)       cards.
>     header-actions  elementos en la cabecera.
>   <iswc-kanban-card>
>     (default)        descripción.
>     footer           pie de la card.
> Eventos
>   iswc-kanban-card-click  detail: { card, column }

## Dependencias y componentes relacionados

- [`../_shared/adopt-css.js`](../_shared/adopt-css.js)

Tags del módulo: `<iswc-kanban>`, `<iswc-kanban-column>`, `<iswc-kanban-card>`.

## Accesibilidad

Preservar semántica, foco, teclado, labels y ARIA. ARIA detectado: ninguno explícito en fuente.

## Ejemplo avanzado

```html
<iswc-kanban>
<iswc-kanban-column title="Pending" accent="dodgerblue">
<iswc-kanban-card heading="Diseñar landing" tag="Design">…</iswc-kanban-card>
</iswc-kanban-column>
</iswc-kanban>
```

## Errores comunes

- Usar tag sin importar módulo primero.
- Inventar API por similitud con otro componente.
- Pasar objeto complejo por atributo cuando API exige propiedad/payload.
- Copiar preview contra fuente actual; JS/CSS prevalecen.
- Crear size color; usar font-size contextual y em.

## Reglas para LLM

- Reusar componente y dependencias antes de implementación paralela.
- Mantener nombres exactos de tags y API.
- Booleano se activa por presencia; no usar `attr="false"` salvo contrato explícito.
- Leer callers/shared antes de cambiar; corregir raíz común.
- No modificar API basándose solo en preview.

## Fuentes

- [JavaScript](./kanban.ts)
- [CSS](./kanban.scss)
- [Índice de categoría](../../../agents/specs/componentes.md)
- [Preview](./kanban.json)

## Disposición, selección, historial y guardado

- `layout`: `row` (default, columnas lado a lado) · `column` (apiladas; antes `orientation="row"`, que sigue funcionando) · `grid` (rejilla que se acomoda al ancho).
- `variant` en el tablero baja a las columnas y de ahí a las tarjetas: cada tarjeta es el fondo de la página con un poco del tono de su columna (`accent`), y hover/selección suben la mezcla. En `soft` y `plain` las tarjetas son translúcidas.
- Selección (`selection`: `multiple` default · `single` · `none`): clic selecciona; Ctrl/⌘+clic suma o quita; Shift+clic selecciona el lote desde la última; Ctrl+`select-all-key` (default `a`) selecciona todo; Esc, un clic en el fondo del tablero, un clic fuera de él o que el tablero pierda el foco limpian la selección (misma UX que un explorador de archivos). Mantener pulsada una tarjeta la elige y, desde ahí, cada clic suma; el clic derecho abre el menú de elegir. Los gestos son los de toda lista del kit (`core/seleccion`). Arrastrar una tarjeta seleccionada mueve todo el lote.
- Historial: Ctrl+Z deshace, Ctrl+Y o Ctrl+Shift+Z rehace. API `undo()`, `redo()`, `canUndo`, `canRedo`, `clearHistory()`.
- `toolbar`: barra con deshacer, rehacer, contador de selección, autoguardado y Guardar (slots `toolbar-start` y `toolbar-end`).
- Guardado: el tablero no persiste nada, avisa. `save()` o Ctrl+S emiten `iswc-kanban-save` `{ state, reason: 'manual' | 'auto' }`; con `autosave` se emite solo tras cada cambio (`autosave-delay`, default 800 ms). `dirty` y `toJSON()` dan el estado.
- API de selección: `selected`, `select(cards, add?)`, `selectAll()`, `clearSelection()`.
- Eventos: `iswc-kanban-selection-change` `{ selected }`, `iswc-kanban-history-change` `{ canUndo, canRedo, size }`, `iswc-kanban-save`.

Funciones SCSS reutilizables (kit base, `@use 'mixins' as *`): `tono-mix($tono, $pct, $base)`, `tono-alfa($tono, $pct)`, `@include tono-superficie($tono, $suave)` y `@include tono-estado(hover | sel | activo)`.

## Flujo de etapas (tiempos, grupos, rechazos, detalle)

Especificación WHAT: `agents/specs/tablero-pedidos.md`. Demo completa: `view/demo/pedidos/` (restaurante).

- Etapas: `flow` en el tablero (ids en orden) o el orden de las columnas; cada columna con `stage`, `sla` (s), `warn` (fracción, default 0.75), `reminder` (s, recordatorio periódico si hay tarjetas), `next-label`.
- `next-button` muestra en cada tarjeta el botón de pasar a la siguiente etapa; `rejectable` el de rechazar; `move-dialog` pide nota y adjuntos en cada paso.
- `beforeMove = async ({ cards, from, to, via }) => false | { note, files }` deja a la app confirmar, pedir datos o cancelar; `promptMove(a)` reutiliza el diálogo del kit.
- Grupos: tarjetas con `group` (y `group-label`). `unite(cards)` las junta en una unidad; una columna `requires-group` solo las deja entrar cuando todas están en la etapa anterior y las junta; una columna `ungroup` abre la unidad en sus tarjetas. En las demás etapas la unidad avanza como una sola.
- Doble clic en una tarjeta: evento `iswc-kanban-card-open` (`{card, stage}`, cancelable); si nadie lo cancela abre el detalle. La app puede cancelarlo y abrir su propia vista (p. ej. el mapa de la entrega en grande).
- Columnas: `no-alerts` (muestra el tiempo pero nunca alerta; p. ej. el reparto) y `overdue-repeat` (s: repite el aviso de retraso mientras siga vencida).
- Tiempos: `estimates` por tarjeta (`{ etapa: segundos }`) o el `sla` de la columna; cronómetro, restante y barra; pulso naranja al aviso y pulso rojo al vencer (sin radar) (efectos `iswc-fx-*` del kit base).
- Nota de la tarjeta (`note`) en marquesina; clic → detalle en «Notas». `reject(card, { by, reason, note })` o el botón → franja de rechazados; clic → detalle en «Rechazos».
- `openDetail('notas' | 'rechazos' | 'metricas')`, `metrics()`, `log`.
- Eventos: `iswc-kanban-stage-change`, `-warning`, `-overdue`, `-reminder`, `-blocked`, `-group`, `-reject`.

## Comanda: los ítems de la tarjeta y el bloqueo por grupo

La variante de comanda (la cocina): cada tarjeta es una comanda con sus **ítems** (los platos), cada
ítem con su **nota de cocción**, y la comanda **no avanza si su grupo no está completo**.

### Los ítems (en la tarjeta)

- Atributo `items` (JSON) o propiedad `card.items` (los mismos datos): `[{ "nombre", "cantidad?", "nota?", "hecho?" }]`.
- Lo que no encaja se **descarta** (se valida con Zod: `schemas/kanban.schemas.ts`); nunca se inventa.
- La tarjeta los pinta en su lista (`part="items"`): el plato, cuántas unidades y su nota (`part="item-note"`).
- Marcar un ítem como terminado (la casilla) actualiza el dato y avisa: `iswc-kanban-item-change`
  `{ card, index, nombre, hecho }`.
- `card.ready`: la tarjeta está lista (no le queda ningún ítem, o la app le pone el atributo `ready`).

### El bloqueo por grupo (en el tablero)

- `group-block` (en el tablero o en la tarjeta) activa la regla.
- El **grupo** de una tarjeta son las tarjetas que comparten su atributo `group`.
- El grupo está **completo** cuando todas sus tarjetas están en la **misma etapa** y todas están **listas**.
- Si no lo está, la tarjeta **no avanza** (ni con el botón de siguiente, ni arrastrándola, ni por API):
  el botón queda deshabilitado con el motivo en el tooltip, la tarjeta muestra el aviso (`part="blocked"`)
  y el tablero avisa con `iswc-kanban-blocked` `{ cards, to, missing, reason: 'group-incomplete' }`.
- API: `tablero.canAdvance(card)` → `{ ok, motivo }`; `tablero.groupComplete(card)`; `tablero.groupMissing(card)`.

```html
<iswc-kanban next-button flow="cocina,montaje" group-block>
  <iswc-kanban-column stage="cocina" title="En cocina" next-label="A montaje">
    <iswc-kanban-card heading="Entradas" group="M-1"
      items='[{"nombre":"Ensalada","cantidad":2,"nota":"sin mayonesa"}]'>
    </iswc-kanban-card>
  </iswc-kanban-column>
  <iswc-kanban-column stage="montaje" title="En montaje"></iswc-kanban-column>
</iswc-kanban>
```

Vista de prueba (QA): `view/kanban/index.html` (datos sembrados con el motor de navegador de DER).

## Cancelación (el dato muerto)

El tablero trae el mecanismo; **las reglas son de la app** (qué se puede cancelar y cuándo).

- `cancelable` (atributo del tablero) muestra el botón de cancelar en cada tarjeta.
- `tablero.canCancel = (card) => ({ permitido, motivo })` — la regla de la app. Si `permitido` es `false`, el botón
  queda **deshabilitado** y el `motivo` se ve en su tooltip (`title`). Sin regla, se puede cancelar siempre.
- Al pulsar el botón se pide **confirmación** (diálogo del kit: quién cancela y el motivo) y después se llama
  `cancel(card, { by, reason })`.
- `cancel()` saca la tarjeta del flujo (deja de contar tiempo, no avanza, se marca con el atributo `cancelled`)
  y la deja como **dato muerto**: una franja gris al pie de la tarjeta que la hospeda (`part="cancelled"`),
  en fila, gris y tachada.
- Qué tarjeta hospeda el dato muerto: `cancelOwner(card)` — la unidad que agrupa a la tarjeta o la primera
  tarjeta del mismo `group` (p. ej. del mismo pedido). Si no hay ninguna, el cancelado se queda donde estaba,
  muerto (gris y tachado, sin cronómetro ni botones).
- Eventos: `iswc-kanban-cancel` `{ card, by, reason, at }` es **cancelable** (con `preventDefault()` la app
  impide la cancelación) y `iswc-kanban-cancelled` `{ card, host, by, reason, at }` avisa cuando ya ocurrió.

Demo de pedidos (`view/demo/pedidos/`): se puede cancelar un plato mientras **no fue atendido** o si lleva **menos
de 2 minutos en preparación**; después, el botón sale deshabilitado con el motivo. Las reglas viven en
`view/demo/pedidos/reglas.js` (sin DOM) y las prueba `agents/tests/componentes/pedidos-cancelacion.test.ts`.

## El modo del tablero: un solo flujo para dos oficios

El tablero no sabe de qué trata el flujo: el modo lo declara la app, por pedido o por tablero.

- `group-policy="together"` (por defecto): la etapa con `requires-group` **bloquea** hasta que todo el grupo
  esté en la etapa previa, y al entrar el grupo pasa como **una sola unidad**.
- `group-policy="individual"`: cada tarjeta **avanza sola**; la etapa con `requires-group` no exige nada y no
  agrupa. Es lo que necesita un flujo «mesero» (se llevan los platos a la mesa uno a uno).

Mientras el grupo no esté completo, el botón «siguiente» de la tarjeta queda **deshabilitado** y el motivo
sale en su tooltip (`Faltan 2 por pasar a «Listo»`); la tarjeta muestra el aviso (`part="blocked"`).
Las tarjetas **canceladas no cuentan**: `groupMembers()` las deja fuera.

```html
<iswc-kanban next-button flow="pendiente,preparacion,listo,esperando" group-policy="together">
  <iswc-kanban-column stage="listo" title="Listo" next-label="Al repartidor"></iswc-kanban-column>
  <iswc-kanban-column stage="esperando" title="Esperando repartidor" requires-group></iswc-kanban-column>
</iswc-kanban>
```

## El criterio del diálogo de paso (genérico)

Cada columna declara cómo es el diálogo de su paso con `step-dialog`:

| Valor | Cuándo | Qué pide |
| --- | --- | --- |
| `confirm` (por defecto) | Paso rutinario (atendido, listo, en camino). | Solo «Continuar / Cancelar»: **sin notas ni archivos**. |
| `evidence` | Paso con incidencia o evidencia útil (cancelar un plato, entregar al cliente, devolución, un problema). | «Notas» y «Adjuntos», **siempre opcionales**. |

No existe el campo «nota del paso»: el único campo de texto del diálogo se llama **Notas** y es opcional.

```html
<iswc-kanban-column stage="entregado" title="Entregado" step-dialog="evidence"></iswc-kanban-column>
```

## Las alertas: solo la tarjeta

Cuando una tarjeta se avisa o se vence, **titila ella** (pulso hacia el tono). **Ni la columna ni el tablero
titilan nunca**: el recordatorio de una columna pulsa las tarjetas que están en ella.

## El ancho de las columnas

Todas las columnas del tablero miden **lo mismo**: el token `--iswc-kanban-column-width` (por defecto
`17.5em`), tengan o no tarjetas y sea cual sea su contenido.
