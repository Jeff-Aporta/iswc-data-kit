# AGENTS.md — iswc-data-kit (Kit de datos ISWC)

> Consolida iswc-datos + iswc-diagrams (los AGENTS/README originales: `docs/absorbidos/`).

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

- `agents/scripts/` no se mueve: agents/scripts/ es el pipeline del producto (build, gate y vendor): lo invocan las tareas de deno.json y usa rutas relativas a src/, assets/ y view/. No se mueve.

<!-- FIN ÍNDICE GENERADO POR migrar-agents.mjs -->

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
8. Specs WHAT primero; pruebas de caja negra en `agents/tests/` con el formato común del kit.
9. Íconos: `<iswc-icon icon="set:nombre">` con el id literal; viven en `assets/` (no se piden a mano a la
   API). Un id armado en ejecución va en `extra` de `assets/dl.js`. Detalle: `10-iconos.md` del estándar.
10. Hecho = `deno task test:all` en verde.
11. Estructura: lo de los agentes vive bajo `agents/` (`specs/`, `runbooks/`, `skills/`, `agents/scripts/`); este
    `AGENTS.md` es el índice maestro y no deja ningún `.md` huérfano. También `agents/scripts/` y `agents/tests/` van en `agents/`.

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
├── view/
│   ├── demo/                   ← galería de componentes (manifest.json)
│   └── panel/                  ← vista propia (shell `iswdt-panel` + su demo)
├── agents/scripts/{build,gate,vendor}/ ← pipeline del producto (build, gate, vendor): NO se mueve
├── agents/tests/<area>/*.test.ts      ← pruebas (formato común del kit)
├── agents/                     ← material de los agentes
│   ├── specs/                  ← FOUNDATION, W2H, especificar-what, foundation/, iswc/
│   ├── runbooks/               ← los encargos repetibles (el CÓMO)
│   └── agents/scripts/                ← las herramientas
├── docs/                       ← documentación: README.md (índice) + index.html (visor) + 010-General/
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
| [docs/010-General/010-Que-es.md](docs/010-General/010-Que-es.md) | Librería (plugin) de Web Components sobre el kit **iswc-base**, creada con `create-iswc-lib` (estándar **iswc-foundation**): misma estructura, mismas tareas y mismas reglas que las apps iswc. |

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
