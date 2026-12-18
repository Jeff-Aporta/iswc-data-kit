---
title: Qué es iswc-data-kit
Estado: vigente
Autor: Jeff Aporta
tags: [docs, general]
aliases: [que es, general]
---

# Qué es iswc-data-kit

Librería (plugin) de Web Components sobre el kit **iswc-base**, creada con `create-iswc-lib` (estándar **iswc-foundation**): misma estructura, mismas tareas y mismas reglas que las apps iswc.

## Cómo se usa

| Comando | Qué hace |
|---|---|
| `deno task vendor:scss` | deno run -A agents/scripts/vendor/vendor-scss.mjs |
| `deno task build:scss` | deno run -A agents/scripts/build/build-scss.mjs |
| `deno task icons` | deno run -A --reload=https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/ asset |
| `deno task build` | deno task icons ; deno task vendor:scss && deno task build:scss && deno run -A src/utils/b |
| `deno task dev` | deno run -A src/utils/build.ts --watch |
| `deno task serve` | deno run -A jsr:@std/http@1/file-server -p 4300 --host 127.0.0.1 |
| `deno task check` | deno check src/js/kit-tags.ts src/js/base/ src/js/boot.ts src/js/consts/ view/ |
| `deno task pin` | deno run -A https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@<sha40>/dist/cdn/vendor-distributions/shared/tools/pin-update.mjs --repo=Jeff-Aporta/is-webcomponents  |
| `deno task vendor:docs` | deno run -A agents/scripts/vendor/vendor-kit-docs.mjs |
| `deno task test` | deno task build && deno run -A agents/scripts/gate/test-health.mjs |
| `deno task test:health` | deno run -A agents/scripts/gate/test-health.mjs |
| `deno task test:e2e` | deno run -A agents/scripts/gate/e2e/run.ts |
| `deno task test:all` | deno run -A agents/scripts/gate/run-test-all.mjs |
| `deno task test:all:halt` | deno run -A agents/scripts/gate/run-test-all.mjs --halt |
| `deno task sync:entregable` | deno run -A agents/scripts/gate/sync-to-entregable.mjs |

## Qué manda

- El estándar de estructura: `estandar-homogenizacion.md` del repo `dsh-homogenize` (`agents/specs/estandar-homogenizacion.md`): `docs/`, `agents/` y `AGENTS.md`.
- [El índice de la documentación](../README.md).
- `AGENTS.md` (en la raíz): el índice maestro, sin huérfanos.
