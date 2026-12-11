---
name: iswd-state-diagram
description: Diagrama de estados en SVG, sin Mermaid.
tag: iswd-state-diagram
tags:
  - iswd-state-diagram
category: diagrams
status: public
source: ./iswd-state-diagram.ts
style: ./iswd-state-diagram.scss
preview: ./iswd-state-diagram.json
---
# `<iswd-state-diagram>`


## Anatomía

`<iswd-state-diagram>` es un Web Component vanilla (Shadow DOM, sin frameworks) del plugin `iswd-` de ISWC: el host recibe la configuración por JSON y pinta un único `<svg>` dentro de su shadow root; los colores salen de los tokens `--iswc-*` y del tema del diagrama.

## Propósito

Diagrama de estados en SVG, sin Mermaid. Tú declaras estados y
transiciones; el componente decide las capas, reduce los cruces y
rutea las flechas rodeando los estados.

Este módulo registra `<iswd-state-diagram>`.

## Cuándo usarlo

Relaciones, flujos, estados, estructura o tiempo desde payloads declarativos.

## Cuándo no usarlo

No inventar schemas ni usar specs/layout como custom elements.

## Importación

```js
import './iswd-state-diagram.js';
```

## Ejemplos
```html
<iswd-state-diagram></iswd-state-diagram>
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
const el = document.querySelector('iswd-state-diagram');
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

> <iswd-state-diagram> — diagrama de estados en SVG, sin Mermaid.
> Configuración por JSON, igual que <iswd-flowchart>:
>   <iswd-state-diagram>
>     <script type="application/json">
>       { "stateDiagram": { "direction": "TB", "states": [...], "transitions": [...] } }
>     </script>
>   </iswd-state-diagram>
> Atributos: color (inline | viewer), open-on-click
> Propiedades: payload, spec, layout, turtle, hiddenGroups
> Eventos: iswc-render, iswc-turtle-state, iswc-open-viewer, iswc-toggle-group

## Dependencias y componentes relacionados

- [`../_shared/adopt-css.js`](../_shared/adopt-css.js)
- [`./state-spec.js`](./utils/state-spec.js)
- [`./sequence-spec.js`](./utils/sequence-spec.js)
- [`../_shared/tk-hue.js`](../../core/color.js)
- [`../_shared/tk-inline-md.js`](../../core/tk-inline-md.js)
- [`./diagram-kinds.js`](./utils/diagram-model.js)

Tags del módulo: `<iswd-state-diagram>`.

## Accesibilidad

Preservar semántica, foco, teclado, labels y ARIA. ARIA detectado: `aria-label`.

## Ejemplo avanzado

```html
<iswd-state-diagram></iswd-state-diagram>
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

- [JavaScript](./state-diagram.ts)
- [CSS](./state-diagram.scss)
- [Índice de categoría](../../../agents/specs/componentes.md)
- [Preview](./state-diagram.json)

## App API

Visor: `demos/diagramas/app/view.html?kind=state&json=<base64url>`.
Editor: `demos/diagramas/app/edit.html?kind=state&json=<base64url>`.

`json` es el documento completo en base64url. Editar no reescribe ese parámetro: Compartir arma un enlace nuevo con el JSON resultante.
