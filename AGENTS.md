# AGENTS.md — Datos ISWC

Punto de entrada para cualquier agente. LIB (plugin) de web components sobre el kit **iswc-base**, creada con
`create-iswc-lib` (estándar **iswc-foundation**): misma estructura, mismas tareas y mismas reglas que las apps iswc.

> Una LIB no tiene shell propio: se consume desde otra app (`iswcLoader.loadPlugin` o importando su registrador
> `dist/cdn/<prefijo>Loader.min.mjs`). Sus componentes se declaran en `src/js/kit-tags.ts` (`APP_TAGS` + `RUTAS`).

<!-- INICIO ÍNDICE GENERADO POR migrar-agents.mjs -->
## Especificaciones

- [FOUNDATION](agents/specs/FOUNDATION.md) — Prompt guía para lanzar agentes HOW «ciegos» que reconstruyan `src/` y `view/` SOLO a partir de
- [README](agents/specs/README.md) — agents/specs/ — Datos ISWC
- [W2H](agents/specs/W2H.md) — Pasos que sigue el agente que cambia Datos ISWC para dejar `agents/specs/foundation/` al día, con foco en
- [especificar-what](agents/specs/especificar-what.md) — Cómo se escriben specs y pruebas en una app ISWC (estándar común). Úsala antes de escribir o cambiar una spec, una prueba o un comportamiento observable.
- [10-plataforma](agents/specs/foundation/10-plataforma.md) — Alcance: qué es Datos ISWC, cómo arranca la página, las tareas de Deno, el build a `dist/cdn/` y los
- [20-componentes-y-vistas](agents/specs/foundation/20-componentes-y-vistas.md) — Alcance: cómo se define un componente `iswdt-*`, cómo se registra, cómo se define una vista
- [30-galeria-y-estilos](agents/specs/foundation/30-galeria-y-estilos.md) — Alcance: la galería (la SPA de la demo) y los estilos propios de la LIB. Fuera: el comportamiento de cada
- [70-pruebas-gate-y-sync](agents/specs/foundation/70-pruebas-gate-y-sync.md) — Alcance: el sistema común de pruebas del kit, la batería `test:all` y el sync al entregable.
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

## Subproyectos

- [README](labs/README.md) — Los labs son experimentos que no forman parte del kit: miden, comprueban o enseñan algo puntual.
- [README](src/js/components/iswdt/data/README.md) — Datos: tablas, rejillas, tableros y hojas de calculo.
- [ag-grid](src/js/components/iswdt/data/ag-grid.md) — tag: iswc-ag-grid
- [ag-grid.paridad](src/js/components/iswdt/data/ag-grid.paridad.md) — Spec de paridad, escrita con palabras propias a partir del comportamiento
- [data-grid](src/js/components/iswdt/data/data-grid.md) — tag: iswc-data-grid
- [gauge](src/js/components/iswdt/data/gauge.md) — tag: iswc-gauge
- [kanban-card](src/js/components/iswdt/data/kanban-card.md) — tag: iswc-kanban-card
- [kanban-column](src/js/components/iswdt/data/kanban-column.md) — tag: iswc-kanban-column
- [kanban](src/js/components/iswdt/data/kanban.md) — tag: iswc-kanban
- [meta-list](src/js/components/iswdt/data/meta-list.md) — tag: iswc-meta-list
- [pivot-table](src/js/components/iswdt/data/pivot-table.md) — tag: iswc-pivot-table
- [spreadsheet](src/js/components/iswdt/data/spreadsheet.md) — tag: iswc-spreadsheet
- [stat-group](src/js/components/iswdt/data/stat-group.md) — tag: iswc-stat-group
- [stat](src/js/components/iswdt/data/stat.md) — tag: iswc-stat
- [trace-log](src/js/components/iswdt/data/trace-log.md) — tag: iswc-trace-log
- [transfer-item](src/js/components/iswdt/data/transfer-item.md) — tag: iswc-transfer-item
- [transfer](src/js/components/iswdt/data/transfer.md) — tag: iswc-transfer

## Documentación

- [CLAUDE](CLAUDE.md) — Contrato completo en `AGENTS.md`. Estándar común de las LIBs ISWC:
- [README](README.md) — Librería (plugin) de Web Components sobre el kit **iswc-base**, creada con `create-iswc-lib`

## Excepciones

- `scripts/` no se mueve: scripts/ es el pipeline del producto (build, gate y vendor): lo invocan las tareas de deno.json y usa rutas relativas a src/, assets/ y view/. No se mueve.

<!-- FIN ÍNDICE GENERADO POR migrar-agents.mjs -->

## Antes de tocar código

1. [`agents/specs/README.md`](agents/specs/README.md) → [`agents/specs/especificar-what.md`](agents/specs/especificar-what.md).
   Componentes del kit disponibles: [`agents/specs/iswc/kit/catalog.md`](agents/specs/iswc/kit/catalog.md) (no reinventes ninguno).
2. La spec fundación del área (`agents/specs/foundation/NN-*.md`).
3. La skill de la tarea en [`agents/specs/iswc/`](agents/specs/iswc/README.md) (componente, demo, vista, pin).

## Comandos

```bash
deno install                 # dependencias (npm: por deno.json; sin package.json)
deno task icons              # íconos usados (+ extra de dl.js) → assets/iconify/<set>/<n>.svg (va dentro de build)
deno task build              # icons + src/ + view/ → dist/cdn/ (SCSS, ?v=<hash>, registrador, plugin.json)
deno task dev                # build en vigilancia
deno task serve              # http://127.0.0.1:4300/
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
6. Pines fijos: un SHA de 40 hex del kit en toda la LIB; tools vendorizadas al mismo SHA. Nunca `@main`.
7. `src/vendor/` no se edita: se cambia en el kit y se re-vendoriza (`deno task vendor:ISWC`).
8. Specs WHAT primero; pruebas de caja negra en `tests/` con el formato común del kit.
9. Íconos: `<iswc-icon icon="set:nombre">` con el id literal; viven en `assets/` (no se piden a mano a la
   API). Un id armado en ejecución va en `extra` de `assets/dl.js`. Detalle: `10-iconos.md` del estándar.
10. Hecho = `deno task test:all` en verde.
11. Estructura: lo de los agentes vive bajo `agents/` (`specs/`, `runbooks/`, `skills/`, `scripts/`); este
    `AGENTS.md` es el índice maestro y no deja ningún `.md` huérfano. `scripts/` de la raíz es el pipeline
    del producto (excepción declarada en `.agents.json`).

## Layout

```
iswc-datos/
├── index.html                  ← la demo (shell del kit + catálogo de la LIB)
├── deno.json · tsconfig.json   ← `iswc.host`: dónde se publica la LIB
├── assets/                     ← dl.js (rutas) · iconify/<set>/<n>.svg
├── src/
│   ├── js/
│   │   ├── iswc.ts             ← pin canónico del kit
│   │   ├── kit-tags.ts         ← REGISTRO ÚNICO de tags (kit, app, vistas) + RUTAS
│   │   ├── boot.ts             ← tema antes del primer pintado (script plano)
│   │   ├── base/               ← component.ts, zod.ts, props-registro.ts
│   │   ├── consts/schemas/     ← *.schemas.ts (Zod; los tipos salen de aquí)
│   │   └── components/iswdt/   ← componentes del plugin (por dominio)
│   ├── styles/                 ← _tokens.scss, _mixins.scss, app.scss
│   ├── utils/build.ts          ← build (construirApp con `plugin`)
│   └── vendor/iswc-base/       ← tools del kit (no editar)
├── view/demo/                  ← galería de componentes (manifest.json)
├── scripts/{build,gate,vendor}/ ← pipeline del producto (build, gate, vendor): NO se mueve
├── tests/<area>/*.test.ts      ← pruebas (formato común del kit)
├── agents/specs/               ← FOUNDATION, W2H, especificar-what, foundation/, iswc/
└── dist/cdn/                   ← artefactos del build (se versionan: es lo que se sirve)
```
