# AGENTS.md — iswc-data-kit (Kit de datos ISWC)

> Consolida iswc-datos + iswc-diagrams (los AGENTS/README originales: `docs/absorbidos/`).

Punto de entrada para cualquier agente. LIB (plugin) de web components sobre el kit **iswc-base**, creada con
`create-iswc-lib` (estándar **iswc-foundation**): misma estructura, mismas tareas y mismas reglas que las apps iswc.

> Una LIB no tiene shell propio: se consume desde otra app (`iswcLoader.loadPlugin` o importando su registrador
> `dist/cdn/<prefijo>Loader.min.mjs`). Sus componentes se declaran en `src/js/kit-tags.ts` (`APP_TAGS` + `RUTAS`).

> **Diseño:** todo cambio visual cumple los lineamientos canónicos del kit: [agents/specs/diseno.md](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/main/agents/specs/diseno.md) (color solo derivado de la paleta, texto por superficie con `bg2font`, Panda, `prefers-reduced-motion`, `ratio` en imágenes, paletas como plugin, 375 px y OG).
> **Letra y fondos:** quien pinta un fondo del tema lleva `@include superficie(<fondo>)` o `papel`; un color propio se escribe con `tinta($color)` y se usa de fondo con `@include relleno($color)`. En una pieza con variantes transparentes, el papel lo pone solo la variante que pinta (`tokens.hoja`). Lo vigilan `W-DSUP-01` (hojas) y `W-E2E-CTX-01` (medido en el navegador).

<!-- INICIO ÍNDICE GENERADO POR migrar-agents.mjs -->
## Runbooks

- [README](agents/runbooks/README.md) — Los runbooks (el CÓMO)
- [comanda-kanban-qa](agents/runbooks/comanda-kanban-qa.md) — Mejorar un componente del kit de datos (iswc-*) con su página de QA en view/<tag>/index.html y su e2e en Chromium/Edge headless, sirviendo el kit, el plugin de UI y el motor de DER desde sus clones locales cuando no hay red hacia el CDN.
- [gate-iswc-data-kit](agents/runbooks/gate-iswc-data-kit.md) — Dejar el gate del kit de datos en verde: la red al CDN, el lock de los iconos, el favicon y los plazos.
- [gate-verde-iswc](agents/runbooks/gate-verde-iswc.md) — Dejar el gate de una app ISWC en verde cuando el typecheck ve el kit sin tipos (import map) y cuando las cajas negras de navegador fallan por no haber Edge.
- [plugin-vistas-rutas](agents/runbooks/plugin-vistas-rutas.md) — Publicar en el plugin.json de una app ISWC sus vistas, su layout y sus rutas (el gateway del kit las enruta), y dejar el SHA del plugin pineado en el registro del kit.

## Especificaciones

- [FOUNDATION](agents/specs/FOUNDATION.md) — Prompt guía para lanzar agentes HOW «ciegos» que reconstruyan `src/` y `view/` SOLO a partir de
- [README](agents/specs/README.md) — agents/specs/ — Datos ISWC
- [W2H](agents/specs/W2H.md) — Pasos que sigue el agente que cambia Datos ISWC para dejar `agents/specs/foundation/` al día, con foco en
- [especificar-what](agents/specs/especificar-what.md) — Cómo se escriben specs y pruebas en una app ISWC (estándar común). Úsala antes de escribir o cambiar una spec, una prueba o un comportamiento observable.
- [estandar-homogenizacion](agents/specs/estandar-homogenizacion.md) — El estándar de estructura de los repos del estudio
- [10-plataforma](agents/specs/foundation/10-plataforma.md) — Alcance: qué es Datos ISWC, cómo arranca la página, las tareas de Deno, el build a `dist/cdn/` y los
- [20-componentes-y-vistas](agents/specs/foundation/20-componentes-y-vistas.md) — Alcance: cómo se define un componente `iswdt-*`, cómo se registra, cómo se define una vista
- [30-galeria-y-estilos](agents/specs/foundation/30-galeria-y-estilos.md) — Alcance: la galería (la SPA de la demo) y los estilos propios de la LIB. Fuera: el comportamiento de cada
- [70-pruebas-gate-y-sync](agents/specs/foundation/70-pruebas-gate-y-sync.md) — Alcance: el sistema común de pruebas del kit, la batería `test:all` y el sync al entregable.
- [80-vista-panel](agents/specs/foundation/80-vista-panel.md) — Alcance: la vista propia de la LIB `iswc-datos`: qué se ve en ella, qué datos acepta y qué no
- [README](agents/specs/foundation/README.md) — Desde estas specs se reconstruye la app (`../FOUNDATION.md`); se mantienen con
- [_BRIEF](agents/specs/foundation/_BRIEF.md) — Objetivo: specs AUTOSUFICIENTES. Si `src/` y `view/` se borran, agentes HOW «ciegos» deben poder
- [README](agents/specs/iswc/README.md) — Copias sembradas por `create-iswc-app` desde el kit (`iswc-base/skills/iswc-foundation`). Son el
- [actualizar-pin](agents/specs/iswc/actualizar-pin.md) — Subir el kit iswc-base a otro SHA en una app ISWC (pin congelado + vendor + gate). Úsala para alinear la app con la última versión del kit, periódicamente.
- [demo-componente](agents/specs/iswc/demo-componente.md) — Escribir el playground .json (iswc-preview/v1) y registrar un componente en la galería de la app. Úsala al crear un componente o al cambiar su API pública.
- [PROMPT](agents/specs/iswc/kit/PROMPT.md) — ISWC (Instrucciones para LLM)
- [SKILL](agents/specs/iswc/kit/SKILL.md) — Obliga a reusar el kit iswc-* (Jeff-Aporta/is-webcomponents) al fundar o extender apps de web components sin framework. Usar cuando hay CDN loader.min.mjs / is-base / palettes, tags iswc-button iswc-dialog iswc-data-grid iswc-chart iswc-icon, APIs IswcUi / md-hydrate / response-cache, apps tipo frontend-webcomponents / tk-*, migraciones desde React/MUI/Svelte, o cuando se pueda reinventar UI del catálogo.
- [catalog](agents/specs/iswc/kit/catalog.md) — Catálogo iswc- (inventario completo)
- [reference](agents/specs/iswc/kit/reference.md) — Intención → componente is-
- [build](agents/specs/iswc/kit/tools/build.md) — /iswc-base:build
- [local](agents/specs/iswc/kit/tools/local.md) — /iswc-base:local
- [migrate](agents/specs/iswc/kit/tools/migrate.md) — /iswc-base:migrate
- [runtime](agents/specs/iswc/kit/tools/runtime.md) — /iswc-base:runtime — APIs sin custom element
- [nueva-vista](agents/specs/iswc/nueva-vista.md) — Crear una vista view/<v>/ en una app ISWC (shell, página aislada, demo, utils y registro). Úsala cuando nace un dominio nuevo de la app.
- [nuevo-componente](agents/specs/iswc/nuevo-componente.md) — Crear un componente iswdt-* en una app iswc. Úsala cada vez que nace una pieza visible nueva o se migra una existente al estándar.
- [tablero-pedidos](agents/specs/tablero-pedidos.md) — Alcance: lo que el tablero transversal ofrece para flujos con etapas, tiempos, notas, rechazos,

## Herramientas y scripts

- [README](agents/scripts/README.md) — Los scripts (las herramientas)
- [README](agents/tests/diagramas/README.md) — agents/tests/diagramas — los diagramas
- [README](agents/tests/fixtures/ayudas-ejemplo/README.md) — Fixture Kit (mínimo, versionado)

## Subproyectos

- [010-Que-es](docs/010-Que-es.md) — Qué es iswc-data-kit
- [010-Vistas-y-estudio](docs/010-Vistas-y-estudio.md) — Las vistas del kit de datos
- [README](docs/README.md) — iswc-data-kit · Documentación
- [AGENTS](docs/absorbidos/iswc-diagrams/AGENTS.md) — AGENTS.md — ISWC Diagrams
- [README](docs/absorbidos/iswc-diagrams/README.md) — ISWC Diagrams (iswd-)
- [010-Que-es](docs/absorbidos/iswc-diagrams/docs/010-General/010-Que-es.md) — Qué es iswc-diagrams
- [README](docs/absorbidos/iswc-diagrams/docs/README.md) — iswc-diagrams · Documentación
- [auditoria-ui](docs/auditoria-ui.md) — Fecha:** 2025-11-29
- [README](docs/capturas/README.md) — Las capturas antes/despues de la auditoria del 29-nov-2026 se archivaron en la rama `capturas` del repo: el arbol se habia pasado del limite de 50 MB de jsDelivr y el repo ya no se podia publicar por CDN.
- [informe](docs/capturas/ajuste-2026-12-13/informe.md) — - permission-matrix-390-dark.webp: pagina 390/390 · matriz 823/356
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
- [iswd-er-editor](src/js/components/iswd/editores/iswd-er-editor.md) — Editor visual del diagrama entidad-relación.
- [iswd-diagram-edit-app](src/js/components/iswd/estudio/iswd-diagram-edit-app.md) — tag: iswd-diagram-edit-app
- [iswd-diagram-view-app](src/js/components/iswd/estudio/iswd-diagram-view-app.md) — tag: iswd-diagram-view-app
- [iswd-block-diagram](src/js/components/iswd/vistas/iswd-block-diagram.md) — Diagrama de bloques en SVG, sin Mermaid.
- [iswd-class-diagram](src/js/components/iswd/vistas/iswd-class-diagram.md) — Diagrama de clases UML en SVG, sin Mermaid.
- [iswd-component-diagram](src/js/components/iswd/vistas/iswd-component-diagram.md) — Diagrama de **componentes UML** en SVG, sin Mermaid.
- [iswd-diagram-lightbox](src/js/components/iswd/vistas/iswd-diagram-lightbox.md) — Visor a pantalla completa pensado para diagramas: hereda del <iswc-lightbox> genérico el zoom anclado al cursor, el pan y el dialog top-layer, y le suma la barra de la animación tortuga (play / pause / prev / next), el anillo de auto-replay, el panel de código JSON y el enlace compartible con el payload en ?d=.
- [iswd-er-diagram](src/js/components/iswd/vistas/iswd-er-diagram.md) — Diagrama entidad-relación en SVG, sin Mermaid.
- [iswd-flowchart](src/js/components/iswd/vistas/iswd-flowchart.md) — Diagrama de flujo en SVG, sin Mermaid.
- [iswd-gantt](src/js/components/iswd/vistas/iswd-gantt.md) — Diagrama de Gantt en SVG, sin Mermaid.
- [iswd-journey-map](src/js/components/iswd/vistas/iswd-journey-map.md) — Mapa de **recorrido de usuario** en SVG, sin Mermaid: fases arriba, pasos en orden y la curva de satisfacción que los atraviesa.
- [iswd-mindmap](src/js/components/iswd/vistas/iswd-mindmap.md) — Mapa mental en SVG, sin Mermaid.
- [iswd-org-chart](src/js/components/iswd/vistas/iswd-org-chart.md) — Organigrama jerárquico dibujado en SVG a partir de una lista plana de nodos con `parent`.
- [iswd-quadrant-chart](src/js/components/iswd/vistas/iswd-quadrant-chart.md) — Matriz **2×2** en SVG, sin Mermaid.
- [iswd-sankey-diagram](src/js/components/iswd/vistas/iswd-sankey-diagram.md) — Diagrama de **Sankey** en SVG, sin Mermaid.
- [iswd-sequence-diagram](src/js/components/iswd/vistas/iswd-sequence-diagram.md) — Diagrama de secuencia en SVG, sin Mermaid.
- [iswd-state-diagram](src/js/components/iswd/vistas/iswd-state-diagram.md) — Diagrama de estados en SVG, sin Mermaid.
- [iswd-swimlane-diagram](src/js/components/iswd/vistas/iswd-swimlane-diagram.md) — Diagrama de **carriles** (cross-functional flowchart) en SVG, sin Mermaid: cada fila es un responsable y cada columna un momento del proceso.
- [iswd-timeline](src/js/components/iswd/vistas/iswd-timeline.md) — Línea de tiempo de hitos en SVG, sin Mermaid.
- [iswd-use-case-diagram](src/js/components/iswd/vistas/iswd-use-case-diagram.md) — Diagrama de **casos de uso UML** en SVG, sin Mermaid: actores fuera del límite del sistema, casos en elipses dentro, y relaciones con su estereotipo (`«include»`, `«extend»`) o su punta hueca de generalización.
- [iswd-venn-diagram](src/js/components/iswd/vistas/iswd-venn-diagram.md) — Diagrama de **Venn** de dos o tres conjuntos en SVG, sin Mermaid, con las posiciones canónicas y las regiones etiquetadas.
- [README](src/js/components/iswdt/data/README.md) — Datos: tablas, rejillas, tableros y hojas de calculo.
- [ag-grid](src/js/components/iswdt/data/ag-grid.md) — tag: iswc-ag-grid
- [ag-grid.paridad](src/js/components/iswdt/data/ag-grid.paridad.md) — Spec de paridad, escrita con palabras propias a partir del comportamiento
- [audit-trail](src/js/components/iswdt/data/audit-trail.md) — tag: iswc-audit-trail
- [bulk-clone-progress](src/js/components/iswdt/data/bulk-clone-progress.md) — tag: iswc-bulk-clone-progress
- [data-grid](src/js/components/iswdt/data/data-grid.md) — tag: iswc-data-grid
- [db-explorer](src/js/components/iswdt/data/db-explorer.md) — tag: iswc-db-explorer
- [export-bar](src/js/components/iswdt/data/export-bar.md) — tag: iswc-export-bar
- [gauge](src/js/components/iswdt/data/gauge.md) — tag: iswc-gauge
- [kanban-card](src/js/components/iswdt/data/kanban-card.md) — tag: iswc-kanban-card
- [kanban-column](src/js/components/iswdt/data/kanban-column.md) — tag: iswc-kanban-column
- [kanban](src/js/components/iswdt/data/kanban.md) — tag: iswc-kanban
- [kpi-dashboard](src/js/components/iswdt/data/kpi-dashboard.md) — tag: iswc-kpi-dashboard
- [meta-list](src/js/components/iswdt/data/meta-list.md) — tag: iswc-meta-list
- [permission-matrix](src/js/components/iswdt/data/permission-matrix.md) — tag: iswc-permission-matrix
- [pivot-table](src/js/components/iswdt/data/pivot-table.md) — tag: iswc-pivot-table
- [purchase-order](src/js/components/iswdt/data/purchase-order.md) — tag: iswc-purchase-order
- [receiving-sheet](src/js/components/iswdt/data/receiving-sheet.md) — tag: iswc-receiving-sheet
- [recipe-editor](src/js/components/iswdt/data/recipe-editor.md) — tag: iswc-recipe-editor
- [report-filters](src/js/components/iswdt/data/report-filters.md) — tag: iswc-report-filters
- [spreadsheet](src/js/components/iswdt/data/spreadsheet.md) — tag: iswc-spreadsheet
- [stat-group](src/js/components/iswdt/data/stat-group.md) — tag: iswc-stat-group
- [stat](src/js/components/iswdt/data/stat.md) — tag: iswc-stat
- [stock-count](src/js/components/iswdt/data/stock-count.md) — tag: iswc-stock-count
- [stock-level](src/js/components/iswdt/data/stock-level.md) — tag: iswc-stock-level
- [trace-log](src/js/components/iswdt/data/trace-log.md) — tag: iswc-trace-log
- [transfer-item](src/js/components/iswdt/data/transfer-item.md) — tag: iswc-transfer-item
- [transfer](src/js/components/iswdt/data/transfer.md) — tag: iswc-transfer
- [unit-converter](src/js/components/iswdt/data/unit-converter.md) — tag: iswc-unit-converter
- [warehouse-tree](src/js/components/iswdt/data/warehouse-tree.md) — tag: iswc-warehouse-tree
- [iswdt-panel](src/js/components/iswdt/panel/iswdt-panel.md) — Shell de la vista `panel`: indicadores, tabla y metadatos con los componentes de la LIB.
- [README](src/js/demo/README.md) — demo · lo que la galería añade al shell del kit
- [README](src/js/diagrams/README.md) — Diagramas: flujo, clases, estados, ER, Gantt y demas, en SVG.
- [diagram-flow](src/js/diagrams/utils/diagram-flow.md) — Estándar de **todos** los diagramas del kit: cada riel muestra hacia dónde va lo que transporta.
- [diagram-studio](src/js/diagrams/utils/diagram-studio.md) — tag: iswc-diagram-studio
- [diagram-url](src/js/diagrams/utils/diagram-url.md) — tag: iswd-diagram-url
- [vector-flow](src/js/diagrams/utils/vector-flow.md) — Un **vector de diagramas**: cada columna es un sub-diagrama restringido a los tipos de entidad que
- [README](view/README.md) — Cada carpeta de `view/` es una página aislada de la LIB `iswc-data-kit`: mismo kit, mismo pin y mismo bootstrap
- [README](view/audit-trail/README.md) — Vista aislada (QA) de la **trazabilidad de los movimientos** (fase 3 del plan de crafting, ola 12, componente `iswc-audit-trail`).
- [README](view/bulk-clone-progress/README.md) — - El panel de la clonación en curso: la ruta (del local de origen al de destino), el tipo de datos que se
- [README](view/editores/README.md) — view/editores — los componentes que dibujan y dejan editar
- [README](view/estudio/README.md) — view/estudio — el visor y el editor de diagramas
- [README](view/export-bar/README.md) — Vista aislada (QA) de la **barra que exporta el conjunto filtrado a CSV y a Excel** (fase 3 del plan de crafting, ola 9, componente `iswc-export-bar`).
- [README](view/kanban/README.md) — Vista aislada (QA) de la **variante de comanda** del tablero: los ítems de la tarjeta con su nota de
- [README](view/kpi-dashboard/README.md) — Página de prueba de `<iswc-kpi-dashboard>`: la fila de indicadores con la variación contra el periodo anterior y el gráfico de cada uno.
- [README](view/panel/README.md) — Vista propia de la LIB `iswc-datos`: los componentes de datos (indicadores, tabla y metadatos)
- [README](view/permission-matrix/README.md) — Página de prueba de `<iswc-permission-matrix>`: la matriz de roles por permiso, la celda editable y el cambio guardado y auditado.
- [README](view/receiving-sheet/README.md) — Vista aislada (QA) del **ingreso de factura o de mercadería**: el reparto de las líneas entre bodegas y la
- [README](view/recipe-editor/README.md) — Página aislada (QA) del **editor de recetas** (fase 3 del plan de crafting, ola 6, componente
- [README](view/report-filters/README.md) — Vista aislada (QA) de la **barra de filtros de los reportes**: el rango, el local, el canal, el usuario y el turno
- [README](view/stock-count/README.md) — Vista aislada (QA) de la **toma de inventario**: el conteo por insumo, la diferencia y el ajuste
- [README](view/stock-level/README.md) — Vista aislada (QA) del **nivel de stock de un insumo**: la cantidad, el mínimo, el aviso y la unidad de medida
- [README](view/trace-log/README.md) — Vista aislada (QA) de la **bitácora de webhooks**: la carga útil que se envió y el resultado que volvió
- [README](view/transfer/README.md) — Pagina de prueba del componente `<iswc-transfer>`: el traspaso con sus filtros (por turno y por tipo
- [README](view/unit-converter/README.md) — Página aislada (QA) del **convertidor de unidades** (fase 3 del plan de crafting, ola 6, componente
- [README](view/vistas/README.md) — view/vistas — los componentes que dibujan diagramas

## Documentación

- [README](README.md) — Librería (plugin) de Web Components sobre el kit **iswc-base**, creada con `create-iswc-lib`

<!-- FIN ÍNDICE GENERADO POR migrar-agents.mjs -->

<!-- catalogo-ecosistema:inicio -->
## Catálogo del ecosistema: reutilizar por plugin, nunca redefinir

Antes de crear **cualquier** componente, búscalo en el catálogo de TODO el ecosistema:
[references/ecosistema.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/skills/iswc-base/references/ecosistema.md). Trae el núcleo `iswc-*`, los plugins del kit (ui-kit, data-kit con los
diagramas `iswd-*`, docs-kit) y los componentes de cada app que publica `dist/cdn/plugin.json` (`av-*`, `crm-*`,
`m2-*`, `coco-*`, `cola-*`…). De cada tag da el repo, el prefijo, el SHA fijado, un resumen, la ficha `.md` y el bloque de carga.

1. **Si ya existe, se reutiliza por el sistema de plugins, con su SHA fijado**: el bloque
   `<script type="application/json" data-iswc-plugin>{usuario, repo, sha, tipo}</script>` o `iswcLoader.cargarPlugin(...)`.
   Nunca se copia su código ni se crea un equivalente con otro prefijo (no se crea un `ame-link`, porque ya existe `av-link`).
2. **Si no cubre el caso nuevo, se adapta en SU repo**: se vuelve genérico y transversal, se publica y las demás apps lo
   consumen por plugin.
3. **Crear, cambiar o borrar un componente obliga a actualizar el catálogo.** Lo hace solo el push: `avisar-vps.yml` →
   `dsh-gh-pull` en el VPS → `agents/scripts/vigilante-plugins.ts` del kit sube el pin al HEAD, actualiza el registro
   (`agents/scripts/plugins.json`) y regenera el catálogo. Una app nueva con `plugin.json` entra sola en su primer push.
   A mano, en el kit: `deno task pin-update` y luego `deno task catalogo:ecosistema` (`deno task sync:pins` también lo regenera).
4. El guardián `agents/tests/gobernanza/catalogo-ecosistema.test.ts` del kit falla si un tag publicado falta en el catálogo
   o si este trae un SHA viejo. Esta app publica su `plugin.json`: sus tags tienen que estar en el catálogo.
<!-- catalogo-ecosistema:fin -->

## Excepciones

- `agents/scripts/` no se mueve: agents/scripts/ es el pipeline del producto (build, gate y vendor): lo invocan las tareas de deno.json y usa rutas relativas a src/, src/assets/ y view/. No se mueve.

## Antes de tocar código

0. [`docs/README.md`](docs/README.md): el índice de la documentación del repo (y su visor en
   [`docs/index.html`](docs/index.html)). El material de los agentes está en `agents/`
   ([`specs/`](agents/specs/README.md), [`runbooks/`](agents/runbooks/README.md), [`agents/scripts/`](agents/scripts/README.md)).
1. [`agents/specs/README.md`](agents/specs/README.md) → [`agents/specs/especificar-what.md`](agents/specs/especificar-what.md).
   Componentes del kit disponibles: [`agents/specs/iswc/kit/catalog.md`](agents/specs/iswc/kit/catalog.md) (no reinventes ninguno).
2. La spec fundación del área (`agents/specs/foundation/NN-*.md`).
3. La skill de la tarea en [`agents/specs/iswc/`](agents/specs/iswc/README.md) (componente, demo, vista, pin).

## Comandos

```bash
deno install                 # dependencias (npm: por deno.json; sin package.json)
deno task icons              # íconos usados (+ extra de dl.js) → src/assets/iconify/<set>/<n>.svg (va dentro de build)
deno task build              # icons + src/ + view/ → dist/cdn/ (SCSS, ?v=<hash>, registrador, plugin.json)
deno task dev                # build en vigilancia
deno task serve              # http://127.0.0.1:4300/
deno task check              # typecheck
deno task test:all           # build → check → pin → test:health → test:e2e (cooldown x1440)
deno task pin                # inventario de pines (un SHA, sin refs mutables)
deno task pin --nuevo=<sha40|ultimo> && deno task vendor:ISWC   # subir el kit
deno task sync:entregable    # solo si existe el par _entregable: gate en verde → copia
```

## Reglas duras

- **HTML sin comentarios y con JS/CSS inline mínimo** (regla del autor, 22-dic-2026): ningún HTML fuente lleva `<!-- -->`, ni `/* */` en su `<style>`, ni comentarios en su `<script>`; la documentación va en .md o en comentarios del .ts/.scss. Las anclas del build son elementos (`<template data-iswc="…">`), no comentarios. La lógica o el estilo de peso (más de ~15 líneas) vive en un componente del kit o en su hoja y el HTML queda declarativo. Lo vigila `html-sin-comentarios.test.ts`.
1. Vanilla + Web Components, Deno. Cero React/MUI/JSX/Babel, cero bundler en runtime.
2. UI con el kit (`iswc-*`): no reinventar botones, campos, diálogos, tablas, toasts, iconos ni formatos.
3. Colores solo por tokens `--iswc-*`; estilos en `.scss` hermano del componente.
4. Cada componente: `.ts` + `.scss` + `.md` + `.json`, registrado UNA vez en `src/js/kit-tags.ts` y en
   `view/demo/manifest.json`.
5. Tipos con Zod en `src/js/consts/schemas/*.schemas.ts`; datos externos se parsean, nunca `as`.
6. Pines fijos: un SHA de 40 hex del kit en toda la LIB; tools vendorizadas al mismo SHA. Nunca `@main`.
7. `src/vendor/` no se edita: se cambia en el kit y se re-vendoriza (`deno task vendor:ISWC`).
8. Specs WHAT primero; pruebas de caja negra en `agents/tests/` con el formato común del kit.
9. Íconos: `<iswc-icon icon="set:nombre">` con el id literal; viven en `src/assets/` (no se piden a mano a la
   API). Un id armado en ejecución va en `extra` de `src/assets/dl.js`. Detalle: `10-iconos.md` del estándar.
10. Hecho = `deno task test:all` en verde. Un salto es ROJO: `skip`/`ignore` fallan con su motivo salvo la lista blanca de entorno documentada en `agents/tests/_shared/deno-test.ts` (`MOTIVOS_DE_ENTORNO`).
11. Estructura: lo de los agentes vive bajo `agents/` (`specs/`, `runbooks/`, `skills/`, `agents/scripts/`); este
    `AGENTS.md` es el índice maestro y no deja ningún `.md` huérfano. También `agents/scripts/` y `agents/tests/` van en `agents/`.
12. Formato del autor (11-dic-2026): una sentencia por línea, un type por línea y `type` en vez de `interface`. Lo comprueba `node agents/scripts/check-formato.mjs --repo .` y la prueba `agents/tests/gate/formato-codigo.test.ts` (si alguien rompe una regla, el gate sale en rojo).

## Layout

```
iswc-datos/
├── index.html                  ← redirección al playground (conserva `?s=` y el ancla)
├── deno.json · tsconfig.json   ← `iswc.host`: dónde se publica
├── src/
│   ├── js/
│   │   ├── iswc.ts             ← pin canónico del kit
│   │   ├── kit-tags.ts         ← REGISTRO ÚNICO de tags (kit, app, vistas) + RUTAS
│   │   ├── boot.ts             ← tema antes del primer pintado (script plano)
│   │   ├── base/               ← zod.ts, props-registro.ts (la clase base viene del núcleo)
│   │   ├── consts/schemas/     ← *.schemas.ts (Zod; los tipos salen de aquí)
│   │   └── components/iswdt/   ← componentes del plugin (por dominio)
│   ├── assets/                 ← dl.js (rutas) · iconify/<set>/<n>.svg
│   ├── styles/                 ← _tokens.scss, _mixins.scss, app.scss
│   ├── utils/build.ts          ← build (construirApp con `plugin`)
│   └── vendor/iswc-base/       ← tools del kit (no editar)
├── view/                       ← SOLO vistas (cada carpeta, un index.html): panel, vistas, editores, estudio, transfer
│   └── demo/                   ← EL PLAYGROUND: index.html (galería + vistas) y manifest.json (catálogo)
├── agents/scripts/{build,gate,vendor}/
├── agents/tests/<area>/*.test.ts      ← pruebas (formato común del kit)
├── agents/specs/               ← FOUNDATION, W2H, especificar-what, foundation/, iswc/
└── dist/cdn/                   ← artefactos del build (se versionan: es lo que se sirve)
```

<!-- INICIO-INDEX-DOCS -->

## Documentos (índice)

> Los `.md` de la espina documental del repo (raíz, `docs/`, `agents/`, `specs/`, `runbooks/`),
> con lo que sirve cada uno. Los huérfanos los comprueba el verificador de estructura.

### Raíz

| Documento | Para qué sirve |
|---|---|
| [CLAUDE.md](CLAUDE.md) | Contrato completo en [`AGENTS.md`](AGENTS.md). Estándar común de las LIBs ISWC: [iswc-foundation](https://github.com/Jeff-Aporta/is-webcomponents/blob/40b8c21e95cf6e98055422b810c39817286df051/skill… |
| [README.md](README.md) | Librería (plugin) de Web Components sobre el kit **iswc-base**, creada con `create-iswc-lib` (estándar **iswc-foundation**): misma estructura, mismas tareas y mismas reglas que las apps iswc. |

### `docs/` (documentación)

| Documento | Para qué sirve |
|---|---|
| [docs/README.md](docs/README.md) | Librería (plugin) de Web Components sobre el kit **iswc-base**, creada con `create-iswc-lib` (estándar **iswc-foundation**): misma estructura, mismas tareas y mismas reglas que las apps iswc. |
| [docs/010-General/010-Que-es.md](docs/010-Que-es.md) | Librería (plugin) de Web Components sobre el kit **iswc-base**, creada con `create-iswc-lib` (estándar **iswc-foundation**): misma estructura, mismas tareas y mismas reglas que las apps iswc. |

### `agents/` (material de los agentes)

| Documento | Para qué sirve |
|---|---|
| [agents/runbooks/README.md](agents/runbooks/README.md) | Los **runbooks** describen el CÓMO: los encargos repetibles ya resueltos, con pasos numerados, verificación por paso y qué hacer si falla. |
| [agents/scripts/README.md](agents/scripts/README.md) | Los **scripts** son las herramientas: escaneos, verificadores y pins. Con `--ayuda`, salida JSON y códigos 0/1/2. |
| [agents/specs/FOUNDATION.md](agents/specs/FOUNDATION.md) | 1. **Fuente única**: `agents/specs/foundation/*.md`. El estándar de cómo se escriben: [`especificar-what.md`](especificar-what.md). 2. **Prioridad**: `[W-*]` primero; `[HW-*]` como guía con liberta… |
| [agents/specs/README.md](agents/specs/README.md) | **Normativo**: [`FOUNDATION.md`](FOUNDATION.md), [`W2H.md`](W2H.md) y [`foundation/`](foundation/README.md). Si algo en otra parte contradice a `foundation/`, gana `foundation/`. |
| [agents/specs/W2H.md](agents/specs/W2H.md) | Antes de cerrar cualquier cambio observable: lo que el usuario ve o puede hacer, un estado, un mensaje, un componente o vista nuevos (o su API pública: tag, atributos, props, eventos), una llamada… |
| [agents/specs/especificar-what.md](agents/specs/especificar-what.md) | Copia sembrada por `create-iswc-app` desde el kit (`iswc-base/skills/iswc-foundation`). Todas las apps ISWC especifican y prueban igual, para que cualquier agente, en cualquier sesión, siga lo mismo. |
| [agents/specs/foundation/10-plataforma.md](agents/specs/foundation/10-plataforma.md) | Datos ISWC es una aplicación estática (HTML + módulos ES servidos tal cual, sin framework) construida con el kit iswc-base (`iswc-*`) y componentes propios `iswdt-*`. |
| [agents/specs/foundation/20-componentes-y-vistas.md](agents/specs/foundation/20-componentes-y-vistas.md) | La app es una única página hecha de piezas con nombre propio (`<iswdt-…>`) sobre el kit iswc-base. Cada pieza muestra una parte concreta, recibe datos (atributos o `props`) y avisa hacia arriba con… |
| [agents/specs/foundation/30-galeria-y-estilos.md](agents/specs/foundation/30-galeria-y-estilos.md) | La galería de una LIB (plugin) es su demo: una ficha por componente (`iswc-preview/v1`), el catálogo en la barra lateral y el estado en la URL (`?s=`). La LIB no reimplementa la galería: usa la del… |
| [agents/specs/foundation/70-pruebas-gate-y-sync.md](agents/specs/foundation/70-pruebas-gate-y-sync.md) | Ningún cambio llega al entregable sin la batería COMPLETA en verde. Las pruebas son la especificación ejecutable: si `src/` y `view/` se reconstruyen, el catálogo de la sección 6 dice qué debe segu… |
| [agents/specs/foundation/80-vista-panel.md](agents/specs/foundation/80-vista-panel.md) | La LIB `iswc-datos` publica componentes de datos sueltos (indicadores, tabla, kanban, hoja de cálculo, transferencia, traza…). La vista `panel` es la página donde se ven **juntos**: un panel que mu… |
| [agents/specs/foundation/README.md](agents/specs/foundation/README.md) | Desde estas specs se reconstruye la app ([`../FOUNDATION.md`](../FOUNDATION.md)); se mantienen con [`../W2H.md`](../W2H.md). Prioridad: WHAT > HOW WEAK > HOW STRONG. Reglas de redacción: [`_BRIEF.m… |
| [agents/specs/foundation/_BRIEF.md](agents/specs/foundation/_BRIEF.md) | Objetivo: specs AUTOSUFICIENTES. Si `src/` y `view/` se borran, agentes HOW «ciegos» deben poder reconstruir la app SOLO con estas specs (con patrones nuevos si quieren), cumpliendo todo lo exigido… |
| [agents/specs/iswc/README.md](agents/specs/iswc/README.md) | Copias sembradas por `create-iswc-app` desde el kit (`iswc-base/skills/iswc-foundation`). Son el estándar común de TODAS las apps ISWC: si una regla cambia, cambia en el kit y se vuelve a sembrar. |
| [agents/specs/iswc/actualizar-pin.md](agents/specs/iswc/actualizar-pin.md) | Los pines son **fijos**: un único SHA de 40 hex ya publicado, igual en todo HTML/TS. Nunca `@main`, `@latest`, SHA corto, GitHub Pages ni ramas en raw. El kit no escribe en la app: la app se actual… |
| [agents/specs/iswc/demo-componente.md](agents/specs/iswc/demo-componente.md) | La galería (`view/demo/index.html`) es la **compartida del kit** (el shell `<iswc-doc-demo>` + la galería del kit): la app no pinta nav, ni layout, ni playground. Solo aporta su catálogo (`view/dem… |
| [agents/specs/iswc/nueva-vista.md](agents/specs/iswc/nueva-vista.md) | Referencia viva: `view/hola/`. Cada vista es un mini-proyecto autocontenido. |
| [agents/specs/iswc/nuevo-componente.md](agents/specs/iswc/nuevo-componente.md) | Referencia viva: `<iswdt-hola>` (`view/hola/components/`). Copia su forma. |
| [agents/specs/iswc/kit/PROMPT.md](agents/specs/iswc/kit/PROMPT.md) | title: ISWC (Instrucciones para LLM) tags: [iswc-base, skills] aliases: [PROMPT, prompt] |
| [agents/specs/iswc/kit/SKILL.md](agents/specs/iswc/kit/SKILL.md) | name: iswc-base description: "Obliga a reusar el kit iswc-* (Jeff-Aporta/is-webcomponents) al fundar o extender apps de web components sin framework. Usar cuando hay CDN loader.min.mjs / is-base /… |
| [agents/specs/iswc/kit/catalog.md](agents/specs/iswc/kit/catalog.md) | title: Catálogo iswc- (inventario completo) tags: [iswc-base, skills] aliases: [catalog] |
| [agents/specs/iswc/kit/reference.md](agents/specs/iswc/kit/reference.md) | title: Intención → componente is- tags: [iswc-base, skills] aliases: [reference] |
| [agents/specs/iswc/kit/tools/build.md](agents/specs/iswc/kit/tools/build.md) | title: /iswc-base:build tags: [iswc-base, skills] aliases: [build] |
| [agents/specs/iswc/kit/tools/local.md](agents/specs/iswc/kit/tools/local.md) | title: /iswc-base:local tags: [iswc-base, skills] aliases: [local] |
| [agents/specs/iswc/kit/tools/migrate.md](agents/specs/iswc/kit/tools/migrate.md) | title: /iswc-base:migrate tags: [iswc-base, skills] aliases: [migrate] |
| [agents/specs/iswc/kit/tools/runtime.md](agents/specs/iswc/kit/tools/runtime.md) | title: /iswc-base:runtime — APIs sin custom element tags: [iswc-base, skills] aliases: [runtime] |

<!-- FIN-INDEX-DOCS -->
