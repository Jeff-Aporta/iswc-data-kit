---
title: AGENTS.md — ISWC Diagrams
tags: [iswc-diagrams, raiz]
aliases: [AGENTS, agents]
---

# AGENTS.md — ISWC Diagrams

Punto de entrada para cualquier agente. App de web components sobre el kit **iswc-base**, creada con
`create-iswc-app` (estándar **iswc-foundation**): misma estructura, mismas tareas y mismas reglas que
todas las apps iswc.

<!-- INICIO ÍNDICE GENERADO POR migrar-agents.mjs -->
## Runbooks

- [README](agents/runbooks/README.md) — runbooks — tareas aprendidas de este repo
- [gate-verde-iswc](agents/runbooks/gate-verde-iswc.md) — Dejar el gate de una app ISWC en verde cuando el typecheck ve el kit sin tipos (import map) y cuando las cajas negras de navegador fallan por no haber Edge.

## Especificaciones

- [FOUNDATION](agents/specs/FOUNDATION.md) — FOUNDATION — reconstruir ISWC Diagrams desde las specs
- [README](agents/specs/README.md) — agents/specs/ — ISWC Diagrams
- [W2H](agents/specs/W2H.md) — W2H — mantener las specs fundación al día (What → How)
- [especificar-what](agents/specs/especificar-what.md) — Cómo se escriben specs y pruebas en una app ISWC (estándar común). Úsala antes de escribir o cambiar una spec, una prueba o un comportamiento observable.
- [10-plataforma](agents/specs/foundation/10-plataforma.md) — 10 — Plataforma, build y pines
- [20-componentes-y-vistas](agents/specs/foundation/20-componentes-y-vistas.md) — 20 — Componentes, vistas y kit
- [30-galeria-y-estilos](agents/specs/foundation/30-galeria-y-estilos.md) — 30 — Galería y estilos de los diagramas
- [70-pruebas-gate-y-sync](agents/specs/foundation/70-pruebas-gate-y-sync.md) — 70 — Pruebas, gate y sync
- [README](agents/specs/foundation/README.md) — agents/specs/foundation — specs fundación de ISWC Diagrams (normativas)
- [_BRIEF](agents/specs/foundation/_BRIEF.md) — Brief de redacción de agents/specs/foundation/
- [README](agents/specs/iswc/README.md) — agents/specs/iswc — skills del kit iswc-base para esta app
- [actualizar-pin](agents/specs/iswc/actualizar-pin.md) — Subir el kit iswc-base a otro SHA en una app ISWC (pin congelado + vendor + gate). Úsala para alinear la app con la última versión del kit, periódicamente.
- [demo-componente](agents/specs/iswc/demo-componente.md) — Escribir el playground .json (iswc-preview/v1) y registrar un componente en la galería de la app. Úsala al crear un componente o al cambiar su API pública.
- [PROMPT](agents/specs/iswc/kit/PROMPT.md) — ISWC (Instrucciones para LLM)
- [SKILL](agents/specs/iswc/kit/SKILL.md) — ISWC — stack obligatorio
- [catalog](agents/specs/iswc/kit/catalog.md) — Catálogo iswc- (inventario completo)
- [reference](agents/specs/iswc/kit/reference.md) — Intención → componente is-
- [build](agents/specs/iswc/kit/tools/build.md) — /iswc-base:build
- [local](agents/specs/iswc/kit/tools/local.md) — /iswc-base:local
- [migrate](agents/specs/iswc/kit/tools/migrate.md) — /iswc-base:migrate
- [runtime](agents/specs/iswc/kit/tools/runtime.md) — /iswc-base:runtime — APIs sin custom element
- [nueva-vista](agents/specs/iswc/nueva-vista.md) — Crear una vista view/<v>/ en una app ISWC (shell, página aislada, demo, utils y registro). Úsala cuando nace un dominio nuevo de la app.
- [nuevo-componente](agents/specs/iswc/nuevo-componente.md) — Crear un componente iswd-* en una app iswc. Úsala cada vez que nace una pieza visible nueva o se migra una existente al estándar.

## Subproyectos

- [README](labs/README.md) — labs — las pruebas de campo
- [NOTES](labs/icon-cdn-bench/NOTES.md) — Mide cuánto tarda en llegar un **lote** de íconos SVG desde cada raíz candidata, con varias peticiones
- [2026-10-09-19-02-c24-semilla-repetida](labs/icon-cdn-bench/resultados/2026-10-09-19-02-c24-semilla-repetida.md) — Jeff-Aporta/is-webcomponents@eab3227d6a0666bcb2c1f053901c14effb02ca13 · set `mdi` · 24 en vuelo · Deno 2.9.0
- [2026-10-09-19-08-16-c6](labs/icon-cdn-bench/resultados/2026-10-09-19-08-16-c6.md) — Jeff-Aporta/is-webcomponents@eab3227d6a0666bcb2c1f053901c14effb02ca13 · set `mdi` · 6 en vuelo · Deno 2.9.0
- [2026-10-09-19-08-23-c6](labs/icon-cdn-bench/resultados/2026-10-09-19-08-23-c6.md) — Jeff-Aporta/is-webcomponents@eab3227d6a0666bcb2c1f053901c14effb02ca13 · set `mdi` · 6 en vuelo · Deno 2.9.0
- [NOTES](labs/iss-ayudascpia-clases/NOTES.md) — Inicio:** 2026-10-07
- [NOTES](labs/iss-ayudascpia-componentes/NOTES.md) — Inicio:** 2026-10-05
- [NOTES](labs/iss-ayudascpia-der/NOTES.md) — Inicio:** 2026-10-06
- [NOTES](labs/iss-ayudascpia-flujos/NOTES.md) — Inicio:** 2026-10-09
- [NOTES](labs/iss-ayudascpia-secuencias/NOTES.md) — Inicio:** 2026-10-07
- [NOTES](labs/rieles-curvos/NOTES.md) — Matriz de estilos de riel sobre diagramas reales del ISS (flujo con carriles, secuencia, clases,
- [README](src/js/components/iswd/charts/README.md) — Graficos de canvas: series, ejes y tooltips dibujados a mano.
- [bar-chart](src/js/components/iswd/charts/bar-chart.md) — tag: iswc-bar-chart
- [bubble-chart](src/js/components/iswd/charts/bubble-chart.md) — tag: iswc-bubble-chart
- [chart](src/js/components/iswd/charts/chart.md) — tag: iswc-chart
- [doughnut-chart](src/js/components/iswd/charts/doughnut-chart.md) — tag: iswc-doughnut-chart
- [funnel-chart](src/js/components/iswd/charts/funnel-chart.md) — tag: iswc-funnel-chart
- [line-chart](src/js/components/iswd/charts/line-chart.md) — tag: iswc-line-chart
- [pie-chart](src/js/components/iswd/charts/pie-chart.md) — tag: iswc-pie-chart
- [polar-area-chart](src/js/components/iswd/charts/polar-area-chart.md) — tag: iswc-polar-area-chart
- [radar-chart](src/js/components/iswd/charts/radar-chart.md) — tag: iswc-radar-chart
- [scatter-chart](src/js/components/iswd/charts/scatter-chart.md) — tag: iswc-scatter-chart
- [sparkline](src/js/components/iswd/charts/sparkline.md) — tag: iswc-sparkline
- [treemap](src/js/components/iswd/charts/treemap.md) — tag: iswc-treemap
- [waterfall-chart](src/js/components/iswd/charts/waterfall-chart.md) — tag: iswc-waterfall-chart
- [README](src/js/components/iswd/data-viz/README.md) — Visualizacion: mapas, mapas de calor y graficos de series.
- [heatmap](src/js/components/iswd/data-viz/heatmap.md) — tag: iswc-heatmap
- [map-marker](src/js/components/iswd/data-viz/map-marker.md) — tag: iswc-map-marker
- [maps](src/js/components/iswd/data-viz/maps.md) — tag: iswc-maps
- [README](src/js/demo/README.md) — demo · lo que la galería añade al shell del kit
- [README](src/js/diagrams/README.md) — Diagramas: flujo, clases, estados, ER, Gantt y demas, en SVG.
- [diagram-flow](src/js/diagrams/utils/diagram-flow.md) — Estándar de **todos** los diagramas del kit: cada riel muestra hacia dónde va lo que transporta.
- [diagram-studio](src/js/diagrams/utils/diagram-studio.md) — tag: iswc-diagram-studio
- [vector-flow](src/js/diagrams/utils/vector-flow.md) — Un **vector de diagramas**: cada columna es un sub-diagrama restringido a los tipos de entidad que
- [README](tests/diagramas/README.md) — tests/diagramas — los diagramas
- [README](tests/fixtures/ayudas-ejemplo/README.md) — Fixture Kit (mínimo, versionado)
- [iswd-er-editor](view/editores/components/iswd-er-editor.md) — Editor visual del diagrama entidad-relación.
- [iswd-diagram-edit-app](view/estudio/iswd-diagram-edit-app.md) — tag: iswd-diagram-edit-app
- [iswd-diagram-view-app](view/estudio/iswd-diagram-view-app.md) — tag: iswd-diagram-view-app
- [iswd-block-diagram](view/vistas/components/iswd-block-diagram.md) — Diagrama de bloques en SVG, sin Mermaid.
- [iswd-class-diagram](view/vistas/components/iswd-class-diagram.md) — Diagrama de clases UML en SVG, sin Mermaid.
- [iswd-component-diagram](view/vistas/components/iswd-component-diagram.md) — Diagrama de **componentes UML** en SVG, sin Mermaid.
- [iswd-diagram-lightbox](view/vistas/components/iswd-diagram-lightbox.md) — Visor a pantalla completa pensado para diagramas: hereda del <iswc-lightbox> genérico el zoom anclado al cursor, el pan y el dialog top-layer, y le suma la barra de la animación tortuga (play / pause / prev / next), el anillo de auto-replay, el panel de código JSON y el enlace compartible con el payload en ?d=.
- [iswd-er-diagram](view/vistas/components/iswd-er-diagram.md) — Diagrama entidad-relación en SVG, sin Mermaid.
- [iswd-flowchart](view/vistas/components/iswd-flowchart.md) — Diagrama de flujo en SVG, sin Mermaid.
- [iswd-gantt](view/vistas/components/iswd-gantt.md) — Diagrama de Gantt en SVG, sin Mermaid.
- [iswd-journey-map](view/vistas/components/iswd-journey-map.md) — Mapa de **recorrido de usuario** en SVG, sin Mermaid: fases arriba, pasos en orden y la curva de satisfacción que los atraviesa.
- [iswd-mindmap](view/vistas/components/iswd-mindmap.md) — Mapa mental en SVG, sin Mermaid.
- [iswd-org-chart](view/vistas/components/iswd-org-chart.md) — Organigrama jerárquico dibujado en SVG a partir de una lista plana de nodos con `parent`.
- [iswd-quadrant-chart](view/vistas/components/iswd-quadrant-chart.md) — Matriz **2×2** en SVG, sin Mermaid.
- [iswd-sankey-diagram](view/vistas/components/iswd-sankey-diagram.md) — Diagrama de **Sankey** en SVG, sin Mermaid.
- [iswd-sequence-diagram](view/vistas/components/iswd-sequence-diagram.md) — Diagrama de secuencia en SVG, sin Mermaid.
- [iswd-state-diagram](view/vistas/components/iswd-state-diagram.md) — Diagrama de estados en SVG, sin Mermaid.
- [iswd-swimlane-diagram](view/vistas/components/iswd-swimlane-diagram.md) — Diagrama de **carriles** (cross-functional flowchart) en SVG, sin Mermaid: cada fila es un responsable y cada columna un momento del proceso.
- [iswd-timeline](view/vistas/components/iswd-timeline.md) — Línea de tiempo de hitos en SVG, sin Mermaid.
- [iswd-use-case-diagram](view/vistas/components/iswd-use-case-diagram.md) — Diagrama de **casos de uso UML** en SVG, sin Mermaid: actores fuera del límite del sistema, casos en elipses dentro, y relaciones con su estereotipo (`«include»`, `«extend»`) o su punta hueca de generalización.
- [iswd-venn-diagram](view/vistas/components/iswd-venn-diagram.md) — Diagrama de **Venn** de dos o tres conjuntos en SVG, sin Mermaid, con las posiciones canónicas y las regiones etiquetadas.

## Documentación

- [CLAUDE](CLAUDE.md) — CLAUDE.md — ISWC Diagrams
- [README](README.md) — ISWC Diagrams (iswd-)

## Excepciones

- `scripts/` no se mueve: scripts/ es el pipeline del producto (build, vendor y gate): lo invocan las tareas de deno.json y usa rutas relativas a src/, assets/ y view/. No se mueve.

<!-- FIN ÍNDICE GENERADO POR migrar-agents.mjs -->

## Antes de tocar código

1. [[transversales/iswc-diagrams/agents/specs/README|agents/specs/README.md]] → [[transversales/iswc-diagrams/agents/specs/especificar-what|agents/specs/especificar-what.md]].
   Componentes del kit disponibles: [[transversales/iswc-diagrams/agents/specs/iswc/kit/catalog|agents/specs/iswc/kit/catalog.md]] (no reinventes ninguno).
2. La spec fundación del área (`agents/specs/foundation/NN-*.md`).
3. La skill de la tarea en [[transversales/iswc-diagrams/agents/specs/iswc/README|agents/specs/iswc/]] (componente, demo, vista, pin).

## Dónde está cada cosa

- Índice de la documentación: [`docs/README.md`](docs/README.md) · visor: [`docs/index.html`](docs/index.html)
  · las tres vistas: [`docs/020-Vistas/010-Vistas-y-estudio.md`](docs/020-Vistas/010-Vistas-y-estudio.md).
- Cada vista de `view/` tiene su `index.html` (el índice de la vista) y su `README.md` (el alcance y el
  contrato): [`view/vistas/`](view/vistas/README.md) · [`view/editores/`](view/editores/README.md) ·
  [`view/estudio/`](view/estudio/README.md).
- Material de los agentes: [`agents/specs/`](agents/specs/README.md) (el QUÉ) ·
  [`agents/runbooks/`](agents/runbooks/README.md) (el CÓMO) · [`agents/scripts/`](agents/scripts/README.md)
  (las herramientas). El estándar de estructura, resumido en
  [`agents/specs/estandar-homogenizacion.md`](agents/specs/estandar-homogenizacion.md).

## Comandos

```bash
deno install                 # dependencias (npm: por deno.json; sin package.json)
deno run -A scripts/gen-import-map.mjs --escribir   # regenera el import map (kit con tipos)
deno task icons              # íconos usados (+ extra de dl.js) → assets/iconify/<set>/<n>.svg (va dentro de build)
deno task build              # icons + src/ + view/ → dist/cdn/ (SCSS, ?v=<hash>, registrador)
deno task dev                # build en vigilancia
deno task serve              # http://127.0.0.1:4310/
deno task check              # typecheck
deno task test:all           # build → check → pin → test:health → test:e2e (cooldown x600)
deno task pin                # inventario de pines (un SHA, sin refs mutables)
deno task pin --nuevo=<sha40|ultimo> && deno task vendor:ISWC   # subir el kit
deno task sync:entregable    # solo si existe el par _entregable: gate en verde → copia
```

## Reglas duras

1. Vanilla + Web Components, Deno. Cero React/MUI/JSX/Babel, cero bundler en runtime.
2. UI con el kit (`iswc-*`): no reinventar botones, campos, diálogos, tablas, toasts, iconos ni formatos.
3. Colores solo por tokens `--iswc-*`; estilos en `.scss` hermano del componente.
4. Cada componente: `.ts` + `.scss` + `.md` + `.json`, registrado UNA vez en `src/js/kit-tags.ts` y en
   `view/demo/manifest.json`.
5. Tipos con Zod en `src/js/consts/schemas/*.schemas.ts`; datos externos se parsean, nunca `as`.
6. Pines fijos: un SHA de 40 hex del kit en toda la app; tools vendorizadas al mismo SHA. Nunca `@main`.
6.bis. El bloque `imports` de `deno.json` mapea el kit a sus fuentes `.ts` (con tipos): lo genera
   `scripts/gen-import-map.mjs`; si se toca el pin o se usa un módulo nuevo del kit, se regenera.
7. `src/vendor/` no se edita: se cambia en el kit y se re-vendoriza (`deno task vendor:ISWC`).
8. Specs WHAT primero; pruebas de caja negra en `tests/` con el formato común del kit.
9. Íconos: `<iswc-icon icon="set:nombre">` con el id literal; viven en `assets/` (no se piden a mano a la
   API). Un id armado en ejecución va en `extra` de `assets/dl.js`. Detalle: `10-iconos.md` del estándar.
10. Hecho = `deno task test:all` en verde.
11. Estructura del estudio: `docs/` con índice (`README.md`) y visor (`index.html`), `agents/` con
    `specs|runbooks|scripts`, este `AGENTS.md` como índice sin huérfanos, y cada vista de `view/` (la
    galería `view/demo/` no es una vista) con `index.html` y `README.md`. Detalle:
    [`agents/specs/estandar-homogenizacion.md`](agents/specs/estandar-homogenizacion.md).

## Layout

```
iswc-diagrams/
├── index.html                  ← shell (<iswd-app>)
├── deno.json · tsconfig.json   ← `iswc.host`: dónde se publica la app
├── assets/                     ← dl.js (rutas) · iconify/<set>/<n>.svg
├── src/
│   ├── js/
│   │   ├── iswc.ts             ← pin canónico del kit
│   │   ├── kit-tags.ts         ← REGISTRO ÚNICO de tags (kit, app, vistas)
│   │   ├── boot.ts             ← tema antes del primer pintado (script plano)
│   │   ├── base/               ← componente.ts, zod.ts, props-registro.ts
│   │   ├── consts/schemas/     ← *.schemas.ts (Zod; los tipos salen de aquí)
│   │   ├── core/ · dominio/    ← lógica compartida sin DOM
│   │   ├── demo/               ← lo que la app añade al shell de la galería (?s= e interruptor de estilo)
│   │   └── components/iswd/    ← componentes transversales + all.ts
│   ├── styles/                 ← _tokens.scss, _mixins.scss, app.scss
│   ├── utils/build.ts          ← build
│   └── vendor/iswc-base/       ← tools del kit (no editar)
├── view/vistas/                ← los componentes que DIBUJAN (17 diagramas + el lightbox): index.html, README.md, components/
├── view/editores/              ← los componentes que además EDITAN (iswd-er-editor): index.html, README.md, components/
├── view/estudio/               ← la app que abre un diagrama por enlace: index.html, README.md, view.html (visor), edit.html (editor)
├── view/demo/                  ← galería de componentes (manifest.json)
├── docs/                       ← la documentación: README.md (índice), index.html (visor), 010-General/, 020-Vistas/, 999-Adjuntos/
├── scripts/{build,gate,vendor}/ ← pipeline del producto (build, vendor, gate): no se mueve
├── tests/<area>/*.test.ts      ← pruebas (formato común del kit)
├── agents/                     ← lo de los agentes (estándar agents/)
│   ├── specs/                  ← FOUNDATION, W2H, especificar-what, foundation/, iswc/
│   ├── runbooks/               ← tareas aprendidas de este repo (con sus scripts)
│   └── scripts/                ← las herramientas (con su README)
└── dist/cdn/                   ← artefactos del build (se versionan: es lo que se sirve)```

<!-- INICIO-INDEX-DOCS -->

## Documentos (índice)

> Los `.md` de la espina documental del repo (raíz, `docs/`, `agents/`, `specs/`, `runbooks/`),
> con lo que sirve cada uno. Los huérfanos los comprueba el verificador de estructura.

### Raíz

| Documento | Para qué sirve |
|---|---|
| [CLAUDE.md](CLAUDE.md) | Contrato completo en [[transversales/iswc-diagrams/AGENTS|AGENTS.md]]. Estándar común de las apps ISWC: [iswc-foundation](https://github.com/Jeff-Aporta/is-webcomponents/blob/92208c8e9e9bca9e0fa6fa… |
| [README.md](README.md) | Diagramas de web components (vanilla, sin framework) para el ecosistema ISWC: flujo, secuencia, clases, estados, ER, componentes, bloques, Gantt, línea de tiempo, mapa mental, org chart, Sankey, cu… |

### `docs/` (documentación)

| Documento | Para qué sirve |
|---|---|
| [docs/README.md](docs/README.md) | Diagramas de web components (vanilla, sin framework) para el ecosistema ISWC: flujo, secuencia, clases, estados, ER, componentes, bloques, Gantt, línea de tiempo, mapa mental, org chart, Sankey, cu… |
| [docs/010-General/010-Que-es.md](docs/010-General/010-Que-es.md) | Diagramas de web components (vanilla, sin framework) para el ecosistema ISWC: flujo, secuencia, clases, estados, ER, componentes, bloques, Gantt, línea de tiempo, mapa mental, org chart, Sankey, cu… |
| [docs/020-Vistas/010-Vistas-y-estudio.md](docs/020-Vistas/010-Vistas-y-estudio.md) | Este repo es un **plugin** del kit `iswc-base`: publica componentes `iswd-*` que cualquier app carga con `iswcLoader.loadPlugin`. Sus "vistas" son las carpetas de `view/`, y cada una se abre por su… |

### `agents/` (material de los agentes)

| Documento | Para qué sirve |
|---|---|
| [agents/runbooks/README.md](agents/runbooks/README.md) | Los **runbooks** describen el CÓMO: los encargos repetibles ya resueltos, con pasos numerados, verificación por paso y qué hacer si falla. |
| [agents/scripts/README.md](agents/scripts/README.md) | Los **scripts** son las herramientas: escaneos, verificadores y pins. Con `--ayuda`, salida JSON y códigos 0/1/2. |
| [agents/specs/README.md](agents/specs/README.md) | Las **specs** describen el QUÉ: el comportamiento observable, los contratos y los criterios de aceptación. Sobreviven a los refactors. |
| [agents/specs/estandar-homogenizacion.md](agents/specs/estandar-homogenizacion.md) | 1. **`docs/`**: la documentacion del repo, en un sitio. `docs/README.md` es el indice (una tabla `Documento | Para que sirve` con todos los `.md` de `docs/`), `docs/index.html` es el visor (estatic… |

### `specs/` (specs WHAT)

| Documento | Para qué sirve |
|---|---|
| [specs/FOUNDATION.md](specs/FOUNDATION.md) | 1. **Fuente única**: `specs/foundation/*.md`. El estándar de cómo se escriben: [[transversales/iswc-diagrams/specs/especificar-what|especificar-what.md]]. 2. **Prioridad**: `[W-*]` primero; `[HW-*]… |
| [specs/README.md](specs/README.md) | **Normativo**: [[transversales/iswc-diagrams/specs/FOUNDATION|FOUNDATION.md]], [[transversales/iswc-diagrams/specs/W2H|W2H.md]] y [[transversales/iswc-diagrams/specs/foundation/README|foundation/]]… |
| [specs/W2H.md](specs/W2H.md) | Antes de cerrar cualquier cambio observable: lo que el usuario ve o puede hacer, un estado, un mensaje, un componente o vista nuevos (o su API pública: tag, atributos, props, eventos), una llamada… |
| [specs/especificar-what.md](specs/especificar-what.md) | Copia sembrada por `create-iswc-app` desde el kit (`iswc-base/skills/iswc-foundation`). Todas las apps ISWC especifican y prueban igual, para que cualquier agente, en cualquier sesión, siga lo mismo. |
| [specs/foundation/10-plataforma.md](specs/foundation/10-plataforma.md) | ISWC Diagrams es una aplicación estática (HTML + módulos ES servidos tal cual, sin framework) construida con el kit iswc-base (`iswc-*`) y componentes propios `iswd-*`. |
| [specs/foundation/20-componentes-y-vistas.md](specs/foundation/20-componentes-y-vistas.md) | La app es una única página hecha de piezas con nombre propio (`<iswd-…>`) sobre el kit iswc-base. Cada pieza muestra una parte concreta, recibe datos (atributos o `props`) y avisa hacia arriba con… |
| [specs/foundation/30-galeria-y-estilos.md](specs/foundation/30-galeria-y-estilos.md) | La galería es la demo de la app: una ficha por componente (`iswc-preview/v1`), el catálogo en la barra lateral y el estado en la URL (`?s=`). La app no reimplementa la galería: usa la del kit (`<is… |
| [specs/foundation/70-pruebas-gate-y-sync.md](specs/foundation/70-pruebas-gate-y-sync.md) | Ningún cambio llega al entregable sin la batería COMPLETA en verde. Las pruebas son la especificación ejecutable: si `src/` y `view/` se reconstruyen, el catálogo de la sección 6 dice qué debe segu… |
| [specs/foundation/README.md](specs/foundation/README.md) | Desde estas specs se reconstruye la app ([[transversales/iswc-diagrams/specs/FOUNDATION|../FOUNDATION.md]]); se mantienen con [[transversales/iswc-diagrams/specs/W2H|../W2H.md]]. Prioridad: WHAT >… |
| [specs/foundation/_BRIEF.md](specs/foundation/_BRIEF.md) | Objetivo: specs AUTOSUFICIENTES. Si `src/` y `view/` se borran, agentes HOW «ciegos» deben poder reconstruir la app SOLO con estas specs (con patrones nuevos si quieren), cumpliendo todo lo exigido… |
| [specs/iswc/README.md](specs/iswc/README.md) | Copias sembradas por `create-iswc-app` desde el kit (`iswc-base/skills/iswc-foundation`). Son el estándar común de TODAS las apps ISWC: si una regla cambia, cambia en el kit y se vuelve a sembrar. |
| [specs/iswc/actualizar-pin.md](specs/iswc/actualizar-pin.md) | Los pines son **fijos**: un único SHA de 40 hex ya publicado, igual en todo HTML/TS. Nunca `@main`, `@latest`, SHA corto, GitHub Pages ni ramas en raw. El kit no escribe en la app: la app se actual… |
| [specs/iswc/demo-componente.md](specs/iswc/demo-componente.md) | La galería (`view/demo/index.html`) lee `view/demo/manifest.json`, valida cada `.json` con Zod (`src/js/consts/schemas/demo.schemas.ts`; la forma canónica completa es `@iswc/component-schemas`) y l… |
| [specs/iswc/nueva-vista.md](specs/iswc/nueva-vista.md) | Referencia viva: `view/hola/`. Cada vista es un mini-proyecto autocontenido. |
| [specs/iswc/nuevo-componente.md](specs/iswc/nuevo-componente.md) | Referencia viva: `<iswd-hola>` (`view/hola/components/`). Copia su forma. |
| [specs/iswc/kit/PROMPT.md](specs/iswc/kit/PROMPT.md) | Utiliza **ISWC** exclusivamente mediante **CDN** (o copia local vía `/iswc-base:local`). |
| [specs/iswc/kit/SKILL.md](specs/iswc/kit/SKILL.md) | name: iswc-base description: >- Obliga a reusar el kit iswc-* (Jeff-Aporta/is-webcomponents) al fundar o extender apps de web components sin framework. Usar cuando hay CDN loader.min.mjs / is-base… |
| [specs/iswc/kit/catalog.md](specs/iswc/kit/catalog.md) | Fuente viva: regenerar con `node scripts/sync-skill-catalog.mjs`. Skill general: [[transversales/iswc-diagrams/specs/iswc/kit/SKILL|SKILL.md]] · Runtime sin tag: [[transversales/iswc-diagrams/specs… |
| [specs/iswc/kit/reference.md](specs/iswc/kit/reference.md) | Usar este mapa al elegir tag. API exacta: MD del módulo en el repo. |
| [specs/iswc/kit/tools/build.md](specs/iswc/kit/tools/build.md) | Fundar una app nueva o extender una existente reusando el kit `is-*` por CDN (o por copia local si la app ya corrió [[transversales/iswc-diagrams/specs/iswc/kit/tools/local|/iswc-base:local]]). |
| [specs/iswc/kit/tools/local.md](specs/iswc/kit/tools/local.md) | Preferir copias **locales** del kit (JS + CSS) sobre CDN para una app consumidora, con CDN solo como fallback. |
| [specs/iswc/kit/tools/migrate.md](specs/iswc/kit/tools/migrate.md) | Convertir un frontend con framework (React, MUI, Svelte, Vue, Angular, etc.) a vanilla JS + `iswc-base`, eliminando la dependencia del framework. |
| [specs/iswc/kit/tools/runtime.md](specs/iswc/kit/tools/runtime.md) | Herramientas del kit que **no** son tags `iswc-*`. Los agentes deben conocerlas igual que el catálogo de componentes: no reinventar loader, hydrate MD, caché ni `IswcUi`. |

### `runbooks/` (encargos repetibles)

| Documento | Para qué sirve |
|---|---|
| [runbooks/README.md](runbooks/README.md) | Runbooks = encargos repetibles ya resueltos, escritos para que **cualquier modelo** los ejecute igual (estándar de agentes, `specs/estandar-agentes.md` §5). Cada uno: pasos numerados, un script por… |
| [runbooks/gate-verde-iswc.md](runbooks/gate-verde-iswc.md) | Encargo: dejar `deno task test:all` en verde en una app ISWC (kit `iswc-base` por CDN; tipo de proyecto LIB o APP). |

<!-- FIN-INDEX-DOCS -->
