# iswc-data-kit — Kit de datos ISWC

Librería (plugin) de Web Components sobre el kit **iswc-base**, creada con `create-iswc-lib`
(estándar **iswc-foundation**): misma estructura, mismas tareas y mismas reglas que las apps iswc.

- **Kit**: `Jeff-Aporta/is-webcomponents` pineado a `40b8c21e95cf6e98055422b810c39817286df051`.
- **Repo**: `Jeff-Aporta/iswc-data-kit` · **Prefijos de tags**: `iswdt-` (principal), `iswd-` (diagramas). Los tags `iswc-*` no cambiaron de nombre.
- **Publicación**: https://jeff-aporta.github.io/iswc-data-kit/ · loader único `dist/cdn/iswdtLoader.min.mjs` (alias `iswdLoader.min.mjs`, que importa el loader único).
- **Contenido (consolidación de dic-2026)**: reúne `iswc-datos` (data-grid, ag-grid, gauge, kanban, pivot, spreadsheet…; vista `panel`) e `iswc-diagrams` (gráficos `iswc-*-chart`, 18 diagramas `iswd-*`, editor ER, estudio visor/editor). Los README/AGENTS originales de los absorbidos están en `docs/absorbidos/`.
- **Demo**: la raíz (`index.html`) — el shell compartido del kit (`<iswc-doc-demo>` + `montarGaleria`).

## Comandos

```bash
deno install                 # dependencias (npm: por deno.json; sin package.json)
deno task icons              # íconos usados → src/assets/iconify/<set>/<n>.svg
deno task build              # icons + src/ + view/ → dist/cdn/ (SCSS, ?v=<hash>, registrador, plugin.json)
deno task dev                # build en vigilancia
deno task serve              # http://127.0.0.1:4300/
deno task check              # typecheck
deno task test:all           # build → check → pin → test:health → test:e2e
deno task pin                # inventario de pines (un SHA, sin refs mutables)
deno task vendor:docs        # refresca la copia de la doc del kit (al pin)
deno task sync:entregable    # solo si existe el par _entregable: gate en verde → copia
```

## Layout

```
iswc-data-kit/
├── index.html                  ← redirección al playground (conserva `?s=` y el ancla)
├── deno.json · tsconfig.json   ← `iswc.host`: dónde se publica
├── src/
│   ├── js/
│   │   ├── iswc.ts             ← pin canónico del kit
│   │   ├── kit-tags.ts         ← REGISTRO ÚNICO de tags (kit, app, vistas) + RUTAS
│   │   ├── boot.ts             ← tema antes del primer pintado (script plano)
│   │   ├── base/               ← componente.ts, zod.ts, props-registro.ts
│   │   ├── consts/schemas/     ← *.schemas.ts (Zod; los tipos salen de aquí)
│   │   └── components/iswdt/   ← componentes del plugin (por dominio)
│   ├── assets/                 ← dl.js (rutas) · iconify/<set>/<n>.svg
│   ├── styles/                 ← _tokens.scss, _mixins.scss, app.scss
│   ├── utils/build.ts          ← build (construirApp con `plugin`)
├── view/                       ← SOLO vistas (cada carpeta, un index.html): panel, vistas, editores, estudio
│   └── demo/                   ← EL PLAYGROUND: index.html (galería + vistas) y manifest.json (catálogo)
├── agents/scripts/{build,gate,vendor}/   ← vendor/ = scripts que bajan la doc del kit y sus SCSS (no contenido de terceros)
├── agents/tests/<area>/*.test.ts      ← pruebas (formato común del kit)
├── agents/specs/               ← FOUNDATION, W2H, especificar-what, foundation/, iswc/
└── dist/cdn/                   ← artefactos del build (se versionan: es lo que se sirve)
```

## Reglas duras

1. Vanilla + Web Components, Deno. Cero React/MUI/JSX/Babel, cero bundler en runtime.
2. UI con el kit (`iswc-*`): no reinventar botones, campos, diálogos, tablas, toasts, iconos ni formatos.
3. Colores solo por tokens `--iswc-*`; estilos en `.scss` hermano del componente.
4. Cada componente: `.ts` + `.scss` + `.md` + `.json`, registrado UNA vez en `src/js/kit-tags.ts` (`APP_TAGS` +
   `RUTAS`) y en `view/demo/manifest.json`.
5. Tipos con Zod en `src/js/consts/schemas/*.schemas.ts`; datos externos se parsean, nunca `as`.
6. Pines fijos: un SHA de 40 hex del kit en toda la LIB. Nunca `@main`.
7. Las herramientas del kit se consumen por CDN con el pin (alias `@jeff-aporta/iswc-base/` de `deno.json`); el repo NO tiene carpeta `vendor`.
8. Specs WHAT primero; pruebas de caja negra en `agents/tests/` con el formato común del kit.
9. Hecho = `deno task test:all` en verde.

Agentes: `AGENTS.md` → `agents/specs/README.md` → `agents/specs/iswc/` (nuevo-componente, demo-componente, nueva-vista, actualizar-pin).
