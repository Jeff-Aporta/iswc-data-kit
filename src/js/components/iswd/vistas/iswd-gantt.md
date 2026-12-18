---
name: iswd-gantt
description: Diagrama de Gantt en SVG, sin Mermaid.
tag: iswd-gantt
tags:
  - iswd-gantt
category: diagrams
status: public
source: ./iswd-gantt.ts
style: ./iswd-gantt.scss
preview: ./iswd-gantt.json
---
# `<iswd-gantt>`


## Anatomía

`<iswd-gantt>` es un Web Component vanilla (Shadow DOM, sin frameworks) del plugin `iswd-` de ISWC: el host recibe la configuración por JSON y pinta un único `<svg>` dentro de su shadow root; los colores salen de los tokens `--iswc-*` y del tema del diagrama.

## Propósito

Diagrama de Gantt en SVG, sin Mermaid. Una fila por tarea, en el
orden que la declares; el componente calcula la escala de tiempo,
dibuja las barras y rutea las flechas de dependencia rodeando las
demás barras.

Este módulo registra `<iswd-gantt>`.

## Cuándo usarlo

Relaciones, flujos, estados, estructura o tiempo desde payloads declarativos.

## Cuándo no usarlo

No inventar schemas ni usar specs/layout como custom elements.

## Importación

```js
import './iswd-gantt.js';
```

## Ejemplos
```html
<iswd-gantt></iswd-gantt>
```

## API

### Atributos y propiedades

## Atributos observados
| Atributo | Tipo | Notas |
| --- | --- | --- |
| `color` | `viewer` \| color | `viewer` lo pinta como visor dentro del lightbox. |

## Props
| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `isViewer` | solo lectura | Declarada por clase. |
| `payload` | lectura/escritura | Declarada por clase. |
| `spec` | solo lectura | Declarada por clase. |
| `layout` | solo lectura | Declarada por clase. |
| `turtle` | solo lectura | Declarada por clase. |
| `hiddenGroups` | lectura/escritura | Declarada por clase. |

## Slots
| Slot | Uso |
| --- | --- |
| `default` | Contenido proyectado. |

## Eventos
<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-turtle-state` | `DiagramTurtleDetail` | no |
| `iswc-render` | `DiagramRenderDetail` | no |
| `iswc-toggle-group` | `DiagramToggleDetail` | sí |
| `iswc-open-viewer` | `DiagramViewerDetail` | sí |

<!-- /eventos -->


| Evento | Descripción |
| --- | --- |
| `iswc-turtle-state` | Emitido al actualizarse el estado del módulo turtle (resize, datos, etc.). |
| `iswc-render` | Emitido al renderizar o redibujar el componente. |
| `iswc-toggle-group` | Evento personalizado del componente (toggle group). |
| `iswc-open-viewer` | Emitido al abrir el visor ampliado (cancelable). |


<details>
<summary>Ejemplo en vivo</summary>

```js
const el = document.querySelector('iswd-gantt');
el.addEventListener('iswc-turtle-state', (e) => {
  console.log('iswc-turtle-state', e.detail);
});
```

</details>

### Métodos y propiedades públicas

| Método | Uso |
| --- | --- |
| `updateComplete()` | Método público declarado. |

Propiedades públicas aparecen en tabla anterior; APIs heredadas se verifican en dependencia base.

### CSS parts

| Part | Uso |
| --- | --- |
| `base` | Personalizable con `::part(base)`. |
| `canvas` | Personalizable con `::part(canvas)`. |
| `tooltip` | Personalizable con `::part(tooltip)`. |

### Custom states

No expone.

### CSS custom properties

| Token | Uso |
| --- | --- |
| `--iswc-sans` | Token leído o definido por componente. |
| `--iswc-border` | Token leído o definido por componente. |
| `--iswc-text-soft` | Token leído o definido por componente. |

### Integración con formularios

No declara integración form-associated propia en este módulo.

## Comportamiento

Documentación de cabecera preservada desde fuente:

> <iswd-gantt> — diagrama de Gantt en SVG, sin Mermaid.
>   <iswd-gantt>
>     <script type="application/json">
>       { "gantt": { "title": "...", "groups": [...], "tasks": [...] } }
>     </script>
>   </iswd-gantt>
> Una fila por tarea (orden de declaración, sin empaquetar). Las flechas
> `after:` se rutean con A* sobre la rejilla de costos, igual que las
> aristas de flowchart.
> Atributos: color (inline | viewer), open-on-click
> Propiedades: payload, spec, layout, turtle, hiddenGroups
> Eventos: iswc-render, iswc-turtle-state, iswc-open-viewer, iswc-toggle-group

## Dependencias y componentes relacionados

- [`../_shared/adopt-css.js`](../_shared/adopt-css.js)
- [`./gantt-spec.js`](./utils/gantt-spec.js)
- [`./flowchart-spec.js`](./utils/flowchart-spec.js)
- [`./sequence-spec.js`](./utils/sequence-spec.js)
- [`../_shared/path-turtle.js`](../../core/path-turtle.js)
- [`../_shared/tk-hue.js`](../../core/color.js)
- [`../_shared/tk-inline-md.js`](../../core/tk-inline-md.js)
- [`./diagram-kinds.js`](./utils/diagram-model.js)

Tags del módulo: `<iswd-gantt>`.

## Accesibilidad

Preservar semántica, foco, teclado, labels y ARIA. ARIA detectado: `aria-label`.

## Ejemplo avanzado

```html
<iswd-gantt></iswd-gantt>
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

- [JavaScript](./gantt.ts)
- [CSS](./gantt.scss)
- [Índice de categoría](../../../agents/specs/componentes.md)
- [Preview](./gantt.json)

## App API

Visor: `demos/diagramas/app/view.html?kind=gantt&json=<base64url>`.
Editor: `demos/diagramas/app/edit.html?kind=gantt&json=<base64url>`.

`json` es el documento completo en base64url. Editar no reescribe ese parámetro: Compartir arma un enlace nuevo con el JSON resultante.

## SVG, visor por URL y modo estático (comunes a todos los diagramas)

- `render="svg"`: pinta una vez (perezoso, en cola, con caché por hash) y queda como `<img>` dentro de un enlace al
  visor interactivo (`view/diagrama/?d=…`). Para docs con muchos diagramas.
- `toSvg()`, `svgUrl()`, `viewerUrl()` y Ctrl/Cmd+clic o clic medio (abre el SVG en una pestaña nueva).
- La animación se pausa fuera de pantalla y en paneles/pestañas ocultos; el elemento con hover siempre a opacidad 1.

Detalle y formato de `d`: [diagram-url.md](../../../diagrams/utils/diagram-url.md).

## Animación, hover, táctil y `src` (comunes a todos los diagramas)

Los diagramas del kit comparten estas capacidades desde `DiagramElementBase`. Todas van **encendidas por
defecto** y se apagan por atributo o por payload.

| Capacidad | Por defecto | Se apaga con |
|---|---|---|
| **Animación**: flujo en los rieles (SMIL) + **tortuga de puntos** que recorre las aristas en orden y en bucle (SMIL embebido, sin JS) | encendida (sin pedirla) | `animate="off"`, `animate: false` (o `meta.animate: false`) en el payload, `turtle="off"` (solo la tortuga), `flow-anim="off"` (legado), `prefers-reduced-motion` |
| **Hover**: tooltip compartido (estilo de vidrio del DER) con título, tipo, `description` y filas (atributos, items, relaciones) | encendido | `hover="off"` o `hover: false` en el payload |
| **Táctil**: sin tooltip; una **pulsación larga** (~500 ms, con anillo de feedback; se cancela si el dedo se mueve) abre un **modal** con la ficha completa. El toque simple no hace nada | encendido | `touch-modal="off"` o `touchModal: false` en el payload |
| **`src="./ruta.json"`**: el payload sale de un archivo (relativo a la página) | — | — |

- **Animación en el SVG exportado.** La tortuga y el flujo van dentro del propio `<svg>` (`<animateMotion>` y
  `<animate>`), así que `render-lote` y el export del componente la conservan y un `<img src="x.svg">` en un `.md`
  también se mueve. El PNG (captura estática) sale sin ella. En el visor (`color="viewer"`) manda la tortuga
  interactiva (play/pausa/paso) y no se siembra la embebida. `turtle-color="#hex"` cambia el color del punto.
- **`description`** (opcional, markdown o html, sanitizada: sin scripts, sin `on*`, sin `javascript:`) en los
  elementos del payload: entidades, atributos, relaciones, grupos, carriles/columnas, nodos, componentes, items,
  paquetes, enlaces, actores y mensajes. Se renderiza con el md-lite del kit base y se muestra bajo el título.
- **Tooltip**: ancho de 16 a 28 em (ajustado al viewport), en la capa superior (`popover`), volteado a la izquierda/arriba del cursor si no cabe: siempre completo dentro de la pantalla; el modal usa `iswc-dialog`
  del kit si está definido y, si no, `<dialog>` nativo (Esc, foco atrapado, botón de cerrar).
- **`src`**: acepta el payload directo o el envoltorio editable `{ slug, tag, attrs, payload }` (aplica sus `attrs`
  si el host no los trae; si trae otro `tag`, es un error). Un fallo (HTTP, JSON inválido, otro tipo) deja un error
  visible en el lienzo y `data-error` en el contenedor. Las referencias `{ path, query }` del payload se resuelven
  relativas al propio archivo. En un `.md`: ```` ```iswc-flowchart src=./diagramas/ruta-x.json ```` con cuerpo vacío.

Guardián: `agents/tests/e2e/diagramas-animacion-ficha-src.test.ts` (Edge, incluye emulación táctil con `hasTouch`).
Código: `diagrams/utils/diagram-motion.ts` (tortuga), `diagram-ficha.ts` (hover, modal, sanitizado), `diagram-element-base.ts` (`src`).
