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
├── view/<vista>/               ← index.html, README.md, demo/, components/, utils/
├── view/demo/                  ← galería de componentes (manifest.json)
├── scripts/{build,gate,vendor}/ ← pipeline del producto (build, vendor, gate): no se mueve
├── tests/<area>/*.test.ts      ← pruebas (formato común del kit)
├── agents/                     ← lo de los agentes (estándar agents/)
│   ├── specs/                  ← FOUNDATION, W2H, especificar-what, foundation/, iswc/
│   └── runbooks/               ← tareas aprendidas de este repo (con sus scripts)
└── dist/cdn/                   ← artefactos del build (se versionan: es lo que se sirve)
```
