---
name: iswd-journey-map
description: Mapa de **recorrido de usuario** en SVG, sin Mermaid: fases arriba, pasos en orden y la curva de satisfacción que los atraviesa.
tag: iswd-journey-map
tags:
  - iswd-journey-map
category: diagrams
status: public
source: ./iswd-journey-map.ts
style: ./iswd-journey-map.scss
preview: ./iswd-journey-map.json
---
# `<iswd-journey-map>`


## Anatomía

`<iswd-journey-map>` es un Web Component vanilla (Shadow DOM, sin frameworks) del plugin `iswd-` de ISWC: el host recibe la configuración por JSON y pinta un único `<svg>` dentro de su shadow root; los colores salen de los tokens `--iswc-*` y del tema del diagrama.

## Propósito

Mapa de **recorrido de usuario** en SVG, sin Mermaid: fases arriba, pasos en
orden y la curva de satisfacción que los atraviesa.

Este módulo registra `<iswd-journey-map>`.

## Cuándo usarlo

Cuando además del orden hay una **medida** por paso: dónde se cae la
experiencia, en qué fase, y de quién es ese paso.

## Cuándo no usarlo

Si solo hay hitos en el tiempo → `<iswd-timeline>`. Si hay decisiones y
bifurcaciones → `<iswd-flowchart>`.

## Importación

```js
import './iswd-journey-map.js';
```

## Ejemplos
```html
<iswd-journey-map>
  <script type="application/json">
    {}
  </script>
</iswd-journey-map>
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
| `hiddenPhases` | lectura/escritura | Fases ocultas por el visor. |

## Slots
| Slot | Uso |
| --- | --- |
| `default` | Payload JSON en un `<script type="application/json">`. |

## Eventos
<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-render` | `DiagramRenderDetail` | no |
| `iswc-toggle-phase` | `{ id: string \| undefined }` | no |
| `iswc-open-viewer` | `DiagramViewerDetail` | sí |

<!-- /eventos -->


| Evento | Descripción |
| --- | --- |
| `iswc-render` | Emitido al renderizar o redibujar el componente. |
| `iswc-open-viewer` | Emitido al abrir el visor ampliado (cancelable). |
| `iswc-toggle-phase` | Evento personalizado del componente (toggle phase). |


<details>
<summary>Ejemplo en vivo</summary>

```js
const el = document.querySelector('iswd-journey-map');
el.addEventListener('iswc-render', (e) => {
  console.log('iswc-render', e.detail);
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

La escala por defecto es 1..5 y se cambia con `scale`. Un paso sin `score` se dibuja como aro punteado y la curva no pasa por él: un dato que falta no es un cero.

Documentación de cabecera preservada desde fuente:

> <iswd-journey-map> — mapa de recorrido (user journey) en SVG, sin Mermaid.
>   <iswd-journey-map>
>     <script type="application/json">
>       { "journey": { "phases": [...], "steps": [{ "label": "...", "score": 4 }] } }
>     </script>
>   </iswd-journey-map>
> Mismo esqueleto que <iswd-flowchart>: shadow DOM, slot JSON + MutationObserver,
> tema por atributo `data-theme`, `color` (inline | viewer), lightbox propio.
> Atributos: color (inline | viewer), open-on-click
> Propiedades: payload, spec, layout, hiddenPhases
> Eventos: iswc-render, iswc-open-viewer, iswc-toggle-phase

## Dependencias y componentes relacionados

- [`../_shared/adopt-css.js`](../_shared/adopt-css.js)
- [`../_shared/diagram-element-base.js`](./utils/diagram-element-base.js)
- [`./journey-spec.js`](./utils/journey-spec.js)
- [`./sequence-spec.js`](./utils/sequence-spec.js)
- [`../_shared/tk-hue.js`](../../core/color.js)
- [`../_shared/tk-inline-md.js`](../../core/tk-inline-md.js)
- [`./diagram-kinds.js`](./utils/diagram-model.js)
- [`../_shared/define.js`](../_shared/define.js)
- [`../_shared/emit.js`](../_shared/emit.js)
- [`../_shared/svg-chart-engine.js`](../../core/svg-chart-engine.js)

Tags del módulo: `<iswd-journey-map>`.

## Accesibilidad

Preservar semántica, foco, teclado, labels y ARIA. ARIA detectado: `aria-label`.

## Ejemplo avanzado

Ver el preview de la galería, que trae el payload completo con grupos y estilos:
[`./journey-map.json`](./journey-map.json).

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

- [JavaScript](./journey-map.ts)
- [CSS](./journey-map.scss)
- [Spec y layout](./utils/journey-spec.js)
- [Índice de categoría](../../../agents/specs/componentes.md)
- [Preview](./journey-map.json)

## App API

Visor: `demos/diagramas/app/view.html?kind=journey&json=<base64url>`.
Editor: `demos/diagramas/app/edit.html?kind=journey&json=<base64url>`.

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
