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

| Evento | detail | bubbles | composed | cancelable |
| --- | --- | --- | --- | --- |
| `iswc-kanban-card-click` | sí | sí | sí | no |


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

### Custom states

No expone.

### CSS custom properties

| Token | Uso |
| --- | --- |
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
- Selección (`selection`: `multiple` default · `single` · `none`): clic selecciona; Ctrl/⌘+clic suma o quita; Shift+clic selecciona el lote desde la última; Ctrl+`select-all-key` (default `a`) selecciona todo; Esc, un clic en el fondo del tablero, un clic fuera de él o que el tablero pierda el foco limpian la selección (misma UX que un explorador de archivos). Arrastrar una tarjeta seleccionada mueve todo el lote.
- Historial: Ctrl+Z deshace, Ctrl+Y o Ctrl+Shift+Z rehace. API `undo()`, `redo()`, `canUndo`, `canRedo`, `clearHistory()`.
- `toolbar`: barra con deshacer, rehacer, contador de selección, autoguardado y Guardar (slots `toolbar-start` y `toolbar-end`).
- Guardado: el tablero no persiste nada, avisa. `save()` o Ctrl+S emiten `iswc-kanban-save` `{ state, reason: 'manual' | 'auto' }`; con `autosave` se emite solo tras cada cambio (`autosave-delay`, default 800 ms). `dirty` y `toJSON()` dan el estado.
- API de selección: `selected`, `select(cards, add?)`, `selectAll()`, `clearSelection()`.
- Eventos: `iswc-kanban-selection-change` `{ selected }`, `iswc-kanban-history-change` `{ canUndo, canRedo, size }`, `iswc-kanban-save`.

Funciones SCSS reutilizables (kit base, `@use 'mixins' as *`): `tono-mix($tono, $pct, $base)`, `tono-alfa($tono, $pct)`, `@include tono-superficie($tono, $suave)` y `@include tono-estado(hover | sel | activo)`.

## Flujo de etapas (tiempos, grupos, rechazos, detalle)

Especificación WHAT: `agents/specs/tablero-pedidos.md`. Demo completa: `view/pedidos/` (restaurante).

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
