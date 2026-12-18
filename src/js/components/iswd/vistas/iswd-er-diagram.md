---
name: iswd-er-diagram
description: Diagrama entidad-relación en SVG, sin Mermaid.
tag: iswd-er-diagram
tags:
  - iswd-er-diagram
category: diagrams
status: public
source: ./iswd-er-diagram.ts
style: ./iswd-er-diagram.scss
preview: ./iswd-er-diagram.json
---
# `<iswd-er-diagram>`


## Anatomía

`<iswd-er-diagram>` es un Web Component vanilla (Shadow DOM, sin frameworks) del plugin `iswd-` de ISWC: el host recibe la configuración por JSON y pinta un único `<svg>` dentro de su shadow root; los colores salen de los tokens `--iswc-*` y del tema del diagrama.

## Propósito

Diagrama entidad-relación en SVG, sin Mermaid. Declaras entidades con sus
atributos y las relaciones entre ellas; el componente ubica las cajas,
rutea las líneas con A* y dibuja la notación de pata de gallo en cada extremo.

Este módulo registra `<iswd-er-diagram>`.

## Cuándo usarlo

Relaciones, flujos, estados, estructura o tiempo desde payloads declarativos.

## Cuándo no usarlo

No inventar schemas ni usar specs/layout como custom elements.

## Importación

```js
import './iswd-er-diagram.js';
```

## Ejemplos
```html
<iswd-er-diagram></iswd-er-diagram>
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
const el = document.querySelector('iswd-er-diagram');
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
| `--er-circle-fill` | Token leído o definido por componente. |
| `--iswc-sans` | Token leído o definido por componente. |
| `--iswc-border` | Token leído o definido por componente. |
| `--iswc-text-soft` | Token leído o definido por componente. |

### Integración con formularios

No declara integración form-associated propia en este módulo.

## Agrupadores y ratio

`groups[]` ya no es solo leyenda: cada grupo se dibuja como un **cajón con título**
y las entidades de ese grupo se resuelven como un sub-diagrama propio dentro de él.
Las entidades sin `group` se colocan sueltas, sin cajón.

```json
{
  "erDiagram": {
    "ratio": 1.2,
    "groups": [
      { "id": "patyia", "name": "PatyIA — MSSQL", "hue": 210 },
      { "id": "clientesis", "name": "ClientesIS — PostgreSQL", "hue": 38 }
    ],
    "entities": [{ "id": "CONVERSACIONES", "group": "patyia", "attributes": [] }]
  }
}
```

| Campo | Default | Qué hace |
| --- | --- | --- |
| `ratio` (alias `aspectRatio`) | `1.4` | Ratio **guía** ancho/alto. El empaquetado prueba cada número de columnas y elige el reparto de cajones más cercano a ese ratio. Es una preferencia, no una restricción: nunca recorta ni deforma una caja. |
| `groups[].name` | — | Título del cajón (y de la leyenda). |
| `groups[].hue` | rotativo | Tinte del cajón, de su cabecera y del borde de sus entidades. |

El layout coloca los cajones probando permutaciones (hasta 5 cajones) y se queda con
la que deja más cerca los extremos de las relaciones que cruzan de un cajón a otro.
El ruteo va de la relación más corta a la más larga y cobra peaje sobre los corredores
ya usados, de modo que dos aristas prefieren separarse antes que solaparse.

## Comportamiento

Documentación de cabecera preservada desde fuente:

> <iswd-er-diagram> — diagrama entidad-relación en SVG, sin Mermaid.
> Configuración por JSON, igual que <iswd-flowchart>:
>   <iswd-er-diagram>
>     <script type="application/json">
>       { "erDiagram": { "entities": [...], "relations": [...] } }
>     </script>
>   </iswd-er-diagram>
> Atributos: color (inline | viewer), open-on-click
> Propiedades: payload, spec, layout, turtle, hiddenGroups
> Eventos: iswc-render, iswc-turtle-state, iswc-open-viewer, iswc-toggle-group

Las aristas paralelas se separan unos píxeles; el trazo es un HSL oscuro del
grupo (no negro). Las etiquetas se colocan al 50% del path y no pisan cajas.

## Estilos (`diagram-style`)

El consumidor no define colores ni temas: elige un estilo por atributo.

```html
<iswd-er-diagram diagram-style="paradigm"></iswd-er-diagram>
```

| Qué | Contrato |
| --- | --- |
| `diagram-style="<nombre>"` | Antes del primer pintado se descarga el estilo (una sola vez para toda la página) y el diagrama usa su tema de tipo ``er``. El render espera la carga: no hay un primer pintado sin estilo |
| Estilo `paradigm` | Viene registrado. Trae los cinco temas en una sola carga: `er` (DER, entidades naranja), `component` y `class` (paleta Visual Paradigm sin naranja: el naranja es exclusivo del DER) |
| Estilo desconocido o carga fallida | El diagrama se pinta con su tema por defecto; no queda vacío |
| `registerStyleDiagram({ nombre: [archivos] })` | Para librerías de estilos: registra JSON de tema (uno por tipo, con `kind`) bajo un nombre. El registro es global a todos los diagramas de la página |
| Colores en el payload | Por **clave semántica** del tema, no por hex: paquetes `primary`, `secondary`, `accent`, `neutral`, `panel`, `lite`; cajas `service`, `app`, `store`, `leaf`, `external`. Sin clave, los paquetes se colorean por profundidad (raíz `primary`, anidado `secondary`) |
| Atributo `theme` | Heredado: `theme="paradigm"` / `"paradigm-cd"` equivale a `diagram-style="paradigm"` |

## Dependencias y componentes relacionados

- [`../_shared/adopt-css.js`](../_shared/adopt-css.js)
- [`./er-spec.js`](./utils/er-spec.js)
- [`./sequence-spec.js`](./utils/sequence-spec.js)
- [`../_shared/tk-hue.js`](../../core/color.js)
- [`../_shared/tk-inline-md.js`](../../core/tk-inline-md.js)
- [`./diagram-kinds.js`](./utils/diagram-model.js)

Tags del módulo: `<iswd-er-diagram>`.

## Accesibilidad

Preservar semántica, foco, teclado, labels y ARIA. ARIA detectado: `aria-label`.

## Ejemplo avanzado

```html
<iswd-er-diagram></iswd-er-diagram>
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

- [JavaScript](./er-diagram.ts)
- [CSS](./er-diagram.scss)
- [Índice de categoría](../../../agents/specs/componentes.md)
- [Preview](./er-diagram.json)

## App API

Visor: `demos/diagramas/app/view.html?kind=er&json=<base64url>`.
Editor: `demos/diagramas/app/edit.html?kind=er&json=<base64url>`.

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
