---
title: Los scripts (las herramientas)
Estado: vigente
Autor: Jeff Aporta
tags: [agents, scripts]
aliases: [scripts]
---

# Los scripts (las herramientas)

Los **scripts** son las herramientas: escaneos, verificadores y pins. Con `--ayuda`, salida JSON y códigos 0/1/2.

> El estándar completo: [estandar-homogenizacion.md](../specs/estandar-homogenizacion.md).

## Los scripts del repo

> `scripts/` es el **pipeline del producto** (lo invocan las tareas de `deno.json` y usa rutas relativas a `src/`,
> `assets/` y `view/`): es una **excepción declarada** en [`.agents.json`](../../.agents.json) y **no se mueve**
> a `agents/scripts/`. Aquí se indexan; su código sigue en `scripts/`.

| Script | Qué hace |
|---|---|
| [`scripts/build/build-scss.mjs`](../../scripts/build/build-scss.mjs) | Compila cada `src/**/*.scss` y `view/**/*.scss` a `.tmp-scss/` (artefacto gitignored). |
| [`scripts/gate/run-test-all.mjs`](../../scripts/gate/run-test-all.mjs) | La bateria completa (`deno task test:all`): build → check → pin → test:health → test:e2e, con cooldown por huella. |
| [`scripts/gate/gate-cooldown.mjs`](../../scripts/gate/gate-cooldown.mjs) | El cooldown del gate: no repite un verde reciente salvo que cambien las entradas. |
| [`scripts/gate/test-health.mjs`](../../scripts/gate/test-health.mjs) | Las pruebas sin navegador (`deno task test:health`). |
| [`scripts/gate/e2e/run.ts`](../../scripts/gate/e2e/run.ts) | Las pruebas de navegador (`deno task test:e2e`): levanta su servidor y las recorre. |
| [`scripts/gate/sync-protocolo.mjs`](../../scripts/gate/sync-protocolo.mjs) | La pasada de sincronizacion del protocolo de plugins. |
| [`scripts/gate/sync-to-entregable.mjs`](../../scripts/gate/sync-to-entregable.mjs) | Copia el entregable (`deno task sync:entregable`), solo si el gate esta en verde. |
| [`scripts/vendor/vendor-iswc-tools.mjs`](../../scripts/vendor/vendor-iswc-tools.mjs) | Vendoriza las herramientas del kit (al pin del `deno.json`). |
| [`scripts/vendor/vendor-scss.mjs`](../../scripts/vendor/vendor-scss.mjs) | Baja del kit (al pin) los parciales SCSS a `.cache/iswc-base/scss/`. |
| [`scripts/gen-import-map.mjs`](../../scripts/gen-import-map.mjs) | Genera el bloque `imports` de `deno.json` (el kit mapeado a sus fuentes `.ts`, con tipos). |
| [`scripts/migrar-fichas.mjs`](../../scripts/migrar-fichas.mjs) | Migra las fichas de la galeria (`view/demo/manifest.json`) al formato vigente. |

## Las otras carpetas

| Carpeta | Qué va ahí |
|---|---|
| `agents/specs/` | el QUÉ: comportamiento, contratos, criterios de aceptación |
| `agents/runbooks/` | el CÓMO: encargos repetibles, paso a paso |
| `agents/scripts/` | las herramientas |
