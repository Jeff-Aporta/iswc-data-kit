---
name: iswd-sankey-diagram
description: Diagrama de **Sankey** en SVG, sin Mermaid.
tag: iswd-sankey-diagram
tags:
  - iswd-sankey-diagram
category: diagrams
status: public
source: ./iswd-sankey-diagram.ts
style: ./iswd-sankey-diagram.scss
preview: ./iswd-sankey-diagram.json
---
# `<iswd-sankey-diagram>`


## Anatomía

`<iswd-sankey-diagram>` es un Web Component vanilla (Shadow DOM, sin frameworks) del plugin `iswd-` de ISWC: el host recibe la configuración por JSON y pinta un único `<svg>` dentro de su shadow root; los colores salen de los tokens `--iswc-*` y del tema del diagrama.

## Propósito

Diagrama de **Sankey** en SVG, sin Mermaid. Declaras nodos y enlaces con
valor, y el componente reparte las capas, calcula la altura de cada nodo y
dibuja cada flujo con un grosor proporcional a su valor.

Este módulo registra `<iswd-sankey-diagram>`.

## Cuándo usarlo

Cuando el mensaje es **cuánto** se reparte entre caminos: esfuerzo por
etapa, presupuesto por concepto, tráfico por destino. El grosor es el dato.

## Cuándo no usarlo

Si solo importa el orden o la estructura y no la magnitud → `<iswd-flowchart>`.
Si los valores son categorías comparadas contra un eje → usa un gráfico de barras.

## Importación

```js
import './iswd-sankey-diagram.js';
```

## Ejemplos
```html
<iswd-sankey-diagram>
  <script type="application/json">
    {}
  </script>
</iswd-sankey-diagram>
```

## API

### Atributos y propiedades

## Atributos observados
| Atributo | Tipo | Notas |
| --- | --- | --- |
| `color` | `viewer` \| color | `viewer` lo pinta como visor dentro del lightbox. |
| `height` | number | Alto del área de datos en px (default 320). |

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
const el = document.querySelector('iswd-sankey-diagram');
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

Las capas salen del camino más largo desde las fuentes; la altura de un nodo es el mayor entre lo que entra y lo que sale. Un enlace con valor cero o negativo no se dibuja: no tendría grosor.

Documentación de cabecera preservada desde fuente:

> <iswd-sankey-diagram> — diagrama de Sankey en SVG, sin Mermaid.
>   <iswd-sankey-diagram>
>     <script type="application/json">
>       { "sankey": { "nodes": [...], "links": [{ "from": "a", "to": "b", "value": 40 }] } }
>     </script>
>   </iswd-sankey-diagram>
> Mismo esqueleto que <iswd-flowchart>: shadow DOM, slot JSON + MutationObserver,
> tema por atributo `data-theme`, `color` (inline | viewer), lightbox propio.
> Atributos: color (inline | viewer), open-on-click, height
> Propiedades: payload, spec, layout, hiddenGroups
> Eventos: iswc-render, iswc-open-viewer, iswc-toggle-group

## Dependencias y componentes relacionados

- [`../_shared/adopt-css.js`](../_shared/adopt-css.js)
- [`../_shared/diagram-element-base.js`](./utils/diagram-element-base.js)
- [`./sankey-spec.js`](./utils/sankey-spec.js)
- [`./sequence-spec.js`](./utils/sequence-spec.js)
- [`../_shared/tk-hue.js`](../../core/color.js)
- [`../_shared/tk-inline-md.js`](../../core/tk-inline-md.js)
- [`./diagram-kinds.js`](./utils/diagram-model.js)
- [`../_shared/define.js`](../_shared/define.js)
- [`../_shared/emit.js`](../_shared/emit.js)
- [`../_shared/svg-chart-engine.js`](../../core/svg-chart-engine.js)

Tags del módulo: `<iswd-sankey-diagram>`.

## Accesibilidad

Preservar semántica, foco, teclado, labels y ARIA. ARIA detectado: `aria-label`.

## Ejemplo avanzado

Ver el preview de la galería, que trae el payload completo con grupos y estilos:
[`./sankey-diagram.json`](./sankey-diagram.json).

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

- [JavaScript](./sankey-diagram.ts)
- [CSS](./sankey-diagram.scss)
- [Spec y layout](./utils/sankey-spec.js)
- [Índice de categoría](../../../agents/specs/componentes.md)
- [Preview](./sankey-diagram.json)

## App API

Visor: `demos/diagramas/app/view.html?kind=sankey&json=<base64url>`.
Editor: `demos/diagramas/app/edit.html?kind=sankey&json=<base64url>`.

`json` es el documento completo en base64url. Editar no reescribe ese parámetro: Compartir arma un enlace nuevo con el JSON resultante.
