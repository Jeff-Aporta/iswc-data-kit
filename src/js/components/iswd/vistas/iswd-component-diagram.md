---
name: iswd-component-diagram
description: Diagrama de **componentes UML** en SVG, sin Mermaid.
tag: iswd-component-diagram
tags:
  - iswd-component-diagram
category: diagrams
status: public
source: ./iswd-component-diagram.ts
style: ./iswd-component-diagram.scss
preview: ./iswd-component-diagram.json
---
# `<iswd-component-diagram>`


## Anatomía

`<iswd-component-diagram>` es un Web Component vanilla (Shadow DOM, sin frameworks) del plugin `iswd-` de ISWC: el host recibe la configuración por JSON y pinta un único `<svg>` dentro de su shadow root; los colores salen de los tokens `--iswc-*` y del tema del diagrama.

## Propósito

Diagrama de **componentes UML** en SVG, sin Mermaid. A diferencia del
flujo y del bloque, este modo tiene tres primitivas declaradas:

- **packages**: carpetas con pestaña arriba a la izquierda (forma clásica
  de UML para denotar un agrupamiento lógico / namespace).
- **components**: rectángulos con un estereotipo `«name»` sobre la
  etiqueta, igual que el componente UML clásico.
- **interfaces (lollipop)**: círculo hueco `O` (`provided`) o arco `C`
  (`required`) sobre un palito perpendicular al lado del componente.
  Una arista entre componentes sin `interfaces` se completa sola a
  conector UML `-(O-`.

Las posiciones del payload son la **semilla**. En `pack` / `triptych` el
motor reorganiza **paquetes con hijos** (y en `triptych`, los `sources`
declarados); `min-gap` es el piso de esas separaciones. Los componentes
**libres** (sin `package`) conservan su posición del payload: para rejilla
automática mételos en paquetes, o usa `manual` y colócalos tú.
`manual` deja x/y tal cual.

Este módulo registra `<iswd-component-diagram>`.

## Cuándo usarlo

Cuando necesitas describir la arquitectura de un sistema (servicios,
módulos, capas, proveedores externos) en estilo UML component, con sus
interfaces provided/required y los paquetes que los agrupan.

## Cuándo no usarlo

Si lo que necesitas son clases UML con atributos y métodos → usa
`<iswd-class-diagram>`. Si solo quieres nodos y conexiones simples sin la
semántica UML → `<iswd-block-diagram>`.

## Importación

```js
import './iswd-component-diagram.js';
```

## Ejemplos
```html
<iswd-component-diagram min-gap="64"></iswd-component-diagram>
```

## API

### Atributos y propiedades

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `color` | `"inline"` \| `"viewer"` | Default inline. |
| `min-gap` | number (px) | Distancia mínima entre cajas al empacar. Default **64**. El consumidor la puede bajar o subir. Piso de `rowGap`, `colGutter`, `sourceGap` y `pkgCorridor`. |

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `payload` | lectura/escritura | `{ componentDiagram: { packages, components, interfaces, edges } }`. |
| `spec` | solo lectura | Spec normalizada. |
| `layout` | solo lectura | Geometría lista para pintar. |
| `isViewer` | solo lectura | True cuando el componente vive dentro de un lightbox. |
| `minGap` | lectura/escritura | Refleja `min-gap`. |

## Slots
| Slot | Uso |
| --- | --- |
| `default` | Payload JSON en un `<script type="application/json">`. |

## Eventos
<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-render` | `DiagramRenderDetail` | no |
| `iswc-open-viewer` | `DiagramViewerDetail` | sí |

<!-- /eventos -->


| Evento | Descripción |
| --- | --- |
| `iswc-render` | Emitido al renderizar o redibujar el componente. |
| `iswc-open-viewer` | Emitido al abrir el visor ampliado (cancelable). |


<details>
<summary>Ejemplo en vivo</summary>

```js
const el = document.querySelector('iswd-component-diagram');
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

## Schema del payload

```ts
{
  componentDiagram: {
    title?: string,
    subtitle?: string,
    layout?: {
      mode?: "pack" | "triptych" | "manual",
      minGap?: number,         // piso en px; equivalente al attr min-gap
      rowGap?: number,
      colGutter?: number,
      pkgCorridor?: number,
      sourceGap?: number,
      sources?: string[],
      sourceSides?: Record<string, "left" | "top" | "bottom" | "right">,
      ungroup?: string[]
    },
    packages?: Array<{
      id: string,
      name: string,
      stereotype?: string,    // p.ej. "Azure", "OpenAI"
      hue?: number,
      x: number, y: number, w: number, h: number
    }>,
    components: Array<{
      id: string,
      name: string,
      stereotype?: string,    // p.ej. "component", "BD MSSQL", "Función HTTP"
      package?: string,       // id del package que lo contiene
      hue?: number,
      x: number, y: number, w: number, h: number,
      items?: string[],       // inventario en el cuerpo (p.ej. endpoints HTTP)
      provides?: string[],    // lollipops O; si hay nombre en común, arista
      requires?: string[],    // sockets C
      connects?: string[]     // ids de componentes destino (alias: to, links)
    }>,
    interfaces?: Array<{
      id: string,
      component: string,      // id del componente al que pertenece
      name?: string,          // nombre UML de la interfaz
      side: "top" | "right" | "bottom" | "left",
      offset: number,         // posición a lo largo del lado
      kind?: "provided" | "required"  // default "provided"
    }>,
    edges?: Array<{           // alias: links, connections, relations
      from: string,           // id de componente o de interfaz
      to: string,
      fromInterface?: string,
      toInterface?: string,
      label?: string,
      kind?: "dependency" | "association" | "realization" | "assembly"
    }>
  }
}
```

## Comportamiento

- Las aristas son polilíneas ortogonales simples (un quiebre). Suficiente
  para diagramas en cuadrícula; no hay A*.
- `items` / `endpoints` se pintan como burbujas apiladas; el verbo HTTP
  (`GET`/`POST`/…) es un chip de color estilo Swagger. El alto de la caja
  se ajusta al contenido (`fit-h`).
- Las aristas sintetizadas se reparteen por los **cuatro lados** (tope 2
  conectores por lateral) para no atascar un solo pasillo.
- Las etiquetas de arista son actores rectangulares (`placeEdgeActors`): no
  se pisan entre sí ni a las cajas. El PNG usa `labelX`/`labelW` del layout.
- Sin `interfaces` en el payload, cada `edge`/`link` componente→componente
  sintetiza socket `C` en el origen y lollipop `O` en el destino.
  Tras sintetizar `-(O-`, `enforceAssemblyEntityMargins` aleja las cajas
  (≥ `2·stem + 2·R + gap + 16`) para que O/C no se peguen al borde.
- `dependency` sin lollipops se dibuja discontinua con punta polígono
  (PNG-safe, no `<marker>`). El conector `O–C` va en línea continua.
- El empaque (`pack` / `triptych`) reorganiza paquetes con hijos (y en
  `triptych`, los `sources`): `min-gap` (attr) o `layout.minGap` es el piso
  de separación (default 72). `rowGap` / `colGutter` / `pkgCorridor` /
  `sourceGap` afinan un eje si son mayores que ese piso. Los componentes
  libres conservan su posición semilla. `manual` no mueve x/y.
- El título del paquete (`«estereotipo» nombre`) es una caja: las aristas
  la rodean. Sin eso el rótulo queda ilegible.
- El estilo (cajón translúcido, dashed `2 5`, Tahoma, cajas `chipFill`)
  sigue al `<iswd-er-diagram>` para que ER y componentes convivan en la ficha.

## Estilos (`diagram-style`)

El consumidor no define colores ni temas: elige un estilo por atributo.

```html
<iswd-component-diagram diagram-style="paradigm"></iswd-component-diagram>
```

| Qué | Contrato |
| --- | --- |
| `diagram-style="<nombre>"` | Antes del primer pintado se descarga el estilo (una sola vez para toda la página) y el diagrama usa su tema de tipo ``component``. El render espera la carga: no hay un primer pintado sin estilo |
| Estilo `paradigm` | Viene registrado. Trae los cinco temas en una sola carga: `er` (DER, entidades naranja), `component` y `class` (paleta Visual Paradigm sin naranja: el naranja es exclusivo del DER) |
| Estilo desconocido o carga fallida | El diagrama se pinta con su tema por defecto; no queda vacío |
| `registerStyleDiagram({ nombre: [archivos] })` | Para librerías de estilos: registra JSON de tema (uno por tipo, con `kind`) bajo un nombre. El registro es global a todos los diagramas de la página |
| Colores en el payload | Por **clave semántica** del tema, no por hex: paquetes `primary`, `secondary`, `accent`, `neutral`, `panel`, `lite`; cajas `service`, `app`, `store`, `leaf`, `external`. Sin clave, los paquetes se colorean por profundidad (raíz `primary`, anidado `secondary`) |
| Atributo `theme` | Heredado: `theme="paradigm"` / `"paradigm-cd"` equivale a `diagram-style="paradigm"` |

## Empaque por capas, pintura y remate

| Qué | Contrato |
| --- | --- |
| `layout.mode: "layers"` | Cada paquete raíz es una franja horizontal del mismo ancho, en el orden del payload. Toda caja queda dentro de su paquete y todo subpaquete dentro de su padre |
| Subpaquetes | Van en rejilla de `package.cols` columnas (o `layout.nestedCols`, 2 por defecto) debajo de los componentes directos. En una fila, comparten alto y conservan su ancho; con varias filas se igualan para alinear columnas |
| `package.cols` | Componentes por fila dentro del paquete (gana sobre `layout.layerCols`) |
| `layout.boxStyle` | `uml` (default), `card` (tarjeta con avatar e `icon` Iconify) o `vp` (Visual Paradigm: cajas rectas pastel, borde negro, pestaña de carpeta, `component.fill` por clave semántica). Con `diagram-style` y sin `boxStyle`, el estilo pinta en `vp` |
| `layout.connector: "arrow"` | En vez del conector `-(O-`, cada arista termina en una flecha del color de la arista, perpendicular a la cara del destino y en un punto propio (dos flechas no llegan al mismo punto) |
| Rieles | `lanePitch`, `laneNearFactor`, `pkgBorderClearance`, `pkgBorderNearFactor`, `pkgCrossFactor`: las mismas perillas que el diagrama de clases |

## Vocabulario común y estilo de arista

Las aristas de todos los diagramas se nombran en un vocabulario compartido
([`diagram-vocab.ts`](./utils/diagram-model.ts)): familias `connector` (ensamble
-(O-, dependencia, realización, asociación), `relational` (relación con
cardinalidad, consulta, entrega), `signal` (señal sin flechas, mensajes de
secuencia), `flow` y `structural` (herencia, composición, agregación). Cada
tipo dice dónde se **recomienda** (`recommendedFor`), nunca dónde se prohíbe:
un diagrama puede mezclar nodos y aristas de cualquier familia.

Lo que sí puede hacer un diagrama es restringir con `policy`:

```json
"policy": { "allowEdges": ["assembly", "dependency"], "denyNodes": ["note"] }
```

`applyDiagramPolicy` devuelve los ids aceptados y los rechazados con motivo.
`allowFamilies` / `denyFamilies` cierran familias enteras.

`layout.edgeStyle` elige la pintura de las aristas:

| Valor | Qué hace |
| --- | --- |
| `orthogonal` | El router de siempre (por defecto). |
| `curved` | Mismo recorrido ortogonal; cada giro se redondea con una Bézier cuadrática cuyo control es el vértice (`_shared/diagram-curve.ts`). Extremos y -(O- quedan rectos. |
| `straight` | Reservado para diagramas que unen extremos en recta (`allowDiagonal`). |

El `layout` del motor sigue siendo ortogonal: los guardianes que leen
`e.path` no cambian; la curva se aplica al pintar.

## Puntas `->` compartidas (incentivo) vs `-(O-` (restricción)

- `-(O-` es **restrictivo**: una conexión por conector, nunca se comparte.
- `->` (`layout.connector: "arrow"`, y las relaciones con flecha del diagrama
  de clases) es un **sistema de incentivo**: las flechas al mismo destino y con
  el mismo remate (`shareKey` en el router) pueden terminar en la punta de otra.
  - Alrededor de los rieles de la misma clave el paso es más barato, con caída
    lineal hasta 3 celdas de grilla (más cerca, más ahorro; piso 0.3).
  - Cualquier nodo de esos rieles es una meta alternativa. El A* la elige solo
    si llegar ahí, más una fracción del tramo reutilizado, cuesta menos que su
    puerto propio. Si exige mucho giro o rodeo, la flecha hace su propia `->`,
    que a su vez atrae a las siguientes.
  - Entre rieles de la misma clave no hay penalización por solape ni por
    carril vecino. La punta compartida la pinta solo la raíz (`sharedTip`).

## Campo de costos compartido (`layout.routing`)

El router de componentes, clases y DER rutea sobre un campo de factores: cada
nodo de la grilla vale 1, lo prohibido se borra, y cada fuente emite un brillo
con radio y caída lineal (entidades, bordes de agrupador, rieles ajenos,
puntas y salidas `->` de la misma clave). Entrar o salir de un agrupador y
girar son sumas fijas. Los valores viven en `routing-costs.ts` y se publican
como `dist/cdn/diagrams/routing-costs.json`; cualquier diagrama los
sobreescribe con `layout.routing`:

```json
"layout": { "routing": { "share": { "radius": 200 }, "package": { "enter": 400 } } }
```

**Abanico de consolidación (estándar).** Cuando varias aristas de la misma
clave llegan al mismo punto (flechas al mismo destino, consumidores del mismo
`-(O-`, hijos de una herencia), dentro del radio de incentivo corren en
paralelo a corta distancia y terminan en una sola punta. Se lee la corriente
y la concentración sin perder el trazado de cada una. No se desactiva: es
cómo el router consolida.

**Filtro convolucional.** El ruteo es iterativo: en cada pasada cada arista
decide hacia qué punto converge; en la siguiente, las aristas que ya
convergen en el mismo punto son *hermanas* y entre ellas se anula el costo por
pasar cerca y por cruzarse, así se dibujan juntas. Se repite hasta que ningún
riel cambie (tope `grid.iterations`).

**Defaults inteligentes.** Un componente sin `w` ajusta su ancho al contenido
(nombre, estereotipo e ítems, entre 120 y 320 px); los agrupadores siempre
ajustan su tamaño al suyo con 2U de relleno. Un componente sin `x`/`y` lo
coloca el algoritmo: sin agrupadores, un layout por capas centrado (equilibrio
simétrico que acorta las rutas); con agrupadores, los libres van en una columna
a la izquierda del bloque empacado, centrados en su alto. Con `x`/`y` o `w` en
el payload, mandan los valores del payload.

Los agrupadores admiten `icon` (Iconify) y se pintan con fondo circular
delante del rótulo. Entre agrupadores hermanos apilados hay al menos 3U
(`PKG_ROW_GAP`) y el relleno interior es de 2U.

## Dependencias y componentes relacionados

- [`./component-spec.js`](./utils/component-spec.js)
- [`./sequence-spec.js`](./utils/sequence-spec.js) — temas claro/oscuro
- [`../_shared/diagram-element-base.js`](./utils/diagram-element-base.js)
- [`./diagram-kinds.js`](./utils/diagram-model.js)

## Accesibilidad

Preservar semántica, foco, teclado, labels y ARIA. `aria-label` se
autogenera desde `title` o cae a "Diagrama de componentes".

## Ejemplo avanzado

Ver el preview de la galería, que trae paquetes, estereotipos e interfaces
provided/required:
[`./component-diagram.json`](./component-diagram.json).

## Errores comunes

- Declarar `edges` que referencien componentes/interfaces inexistentes.
  El spec las descarta silenciosamente (es trazable contando nodos).
- Olvidar `x`/`y` en un nodo: cae a `(0, 0)` y se solapa con el origen.
- Usar este componente para clases UML: para eso es `<iswd-class-diagram>`.

## Reglas para LLM

- Reusar componente y dependencias antes de implementación paralela.
- Mantener nombres exactos de tags y API.
- Booleano se activa por presencia; no usar `attr="false"` salvo contrato explícito.
- Leer callers/shared antes de cambiar; corregir raíz común.
- No modificar API basándose solo en preview.

## Fuentes

- [JavaScript](./component-diagram.ts)
- [CSS](./component-diagram.scss)
- [Spec y layout](./utils/component-spec.js)
- [Índice de categoría](../../../agents/specs/componentes.md)
- [Preview](./component-diagram.json)

## App API

Visor: `demos/diagramas/app/view.html?kind=component&json=<base64url>`.
Editor: `demos/diagramas/app/edit.html?kind=component&json=<base64url>`.

`json` es el documento completo en base64url. Editar no reescribe ese parámetro: Compartir arma un enlace nuevo con el JSON resultante.

## Props

Ver «Atributos observados»: este componente no declara propiedades adicionales.

## Atributos observados

No declara atributos propios más allá de los de `IswcElement`.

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
