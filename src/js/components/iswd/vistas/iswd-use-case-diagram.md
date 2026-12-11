---
name: iswd-use-case-diagram
description: Diagrama de **casos de uso UML** en SVG, sin Mermaid: actores fuera del límite del sistema, casos en elipses dentro, y relaciones con su estereotipo (`«include»`, `«extend»`) o su punta hueca de generalización.
tag: iswd-use-case-diagram
tags:
  - iswd-use-case-diagram
category: diagrams
status: public
source: ./iswd-use-case-diagram.ts
style: ./iswd-use-case-diagram.scss
preview: ./iswd-use-case-diagram.json
---
# `<iswd-use-case-diagram>`


## Anatomía

`<iswd-use-case-diagram>` es un Web Component vanilla (Shadow DOM, sin frameworks) del plugin `iswd-` de ISWC: el host recibe la configuración por JSON y pinta un único `<svg>` dentro de su shadow root; los colores salen de los tokens `--iswc-*` y del tema del diagrama.

## Propósito

Diagrama de **casos de uso UML** en SVG, sin Mermaid: actores fuera del
límite del sistema, casos en elipses dentro, y relaciones con su estereotipo
(`«include»`, `«extend»`) o su punta hueca de generalización.

Este módulo registra `<iswd-use-case-diagram>`.

## Cuándo usarlo

Cuando la pregunta es de alcance: qué puede hacer cada rol dentro de un
sistema y qué queda fuera de su alcance.

## Cuándo no usarlo

Si necesitas el orden temporal de las interacciones → `<iswd-sequence-diagram>`.
Si es la arquitectura interna → `<iswd-component-diagram>`.

## Importación

```js
import './iswd-use-case-diagram.js';
```

## Ejemplos
```html
<iswd-use-case-diagram>
  <script type="application/json">
    {}
  </script>
</iswd-use-case-diagram>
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
| `hiddenGroups` | lectura/escritura | Grupos ocultos por el visor. |

## Slots
| Slot | Uso |
| --- | --- |
| `default` | Payload JSON en un `<script type="application/json">`. |

## Eventos
<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-render` | `DiagramRenderDetail` | no |
| `iswc-toggle-group` | `DiagramToggleDetail` | sí |
| `iswc-open-viewer` | `DiagramViewerDetail` | sí |

<!-- /eventos -->


| Evento | Descripción |
| --- | --- |
| `iswc-render` | Emitido al renderizar o redibujar el componente. |
| `iswc-open-viewer` | Emitido al abrir el visor ampliado (cancelable). |
| `iswc-toggle-group` | Evento personalizado del componente (toggle group). |


<details>
<summary>Ejemplo en vivo</summary>

```js
const el = document.querySelector('iswd-use-case-diagram');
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

La asociación se dibuja sin punta, como manda UML; `include` y `extend` van punteadas con su estereotipo, y la generalización lleva punta hueca. Los actores se reparten por el lado declarado y los casos se apilan en el orden en que vienen: el autor manda sobre el motor.

Documentación de cabecera preservada desde fuente:

> <iswd-use-case-diagram> — diagrama de casos de uso UML en SVG, sin Mermaid.
>   <iswd-use-case-diagram>
>     <script type="application/json">
>       { "useCase": { "system": { "name": "Portal" }, "actors": [...], "cases": [...], "links": [...] } }
>     </script>
>   </iswd-use-case-diagram>
> Mismo esqueleto que <iswd-flowchart>: shadow DOM, slot JSON + MutationObserver,
> tema por atributo `data-theme`, `color` (inline | viewer), lightbox propio.
> Atributos: color (inline | viewer), open-on-click
> Propiedades: payload, spec, layout, hiddenGroups
> Eventos: iswc-render, iswc-open-viewer, iswc-toggle-group

## Dependencias y componentes relacionados

- [`../_shared/adopt-css.js`](../_shared/adopt-css.js)
- [`../_shared/diagram-element-base.js`](./utils/diagram-element-base.js)
- [`./use-case-spec.js`](./utils/use-case-spec.js)
- [`./sequence-spec.js`](./utils/sequence-spec.js)
- [`../_shared/tk-hue.js`](../../core/color.js)
- [`../_shared/tk-inline-md.js`](../../core/tk-inline-md.js)
- [`./diagram-kinds.js`](./utils/diagram-model.js)
- [`../_shared/define.js`](../_shared/define.js)
- [`../_shared/emit.js`](../_shared/emit.js)
- [`../_shared/svg-chart-engine.js`](../../core/svg-chart-engine.js)
- [`../_shared/diagram-arrow.js`](./utils/diagram-edges.js)

Tags del módulo: `<iswd-use-case-diagram>`.

## Accesibilidad

Preservar semántica, foco, teclado, labels y ARIA. ARIA detectado: `aria-label`.

## Ejemplo avanzado

Ver el preview de la galería, que trae el payload completo con grupos y estilos:
[`./use-case-diagram.json`](./use-case-diagram.json).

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

- [JavaScript](./use-case-diagram.ts)
- [CSS](./use-case-diagram.scss)
- [Spec y layout](./utils/use-case-spec.js)
- [Índice de categoría](../../../agents/specs/componentes.md)
- [Preview](./use-case-diagram.json)

## App API

Visor: `demos/diagramas/app/view.html?kind=usecase&json=<base64url>`.
Editor: `demos/diagramas/app/edit.html?kind=usecase&json=<base64url>`.

`json` es el documento completo en base64url. Editar no reescribe ese parámetro: Compartir arma un enlace nuevo con el JSON resultante.
