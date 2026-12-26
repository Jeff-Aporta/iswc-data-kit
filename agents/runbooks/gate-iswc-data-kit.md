---
name: gate-iswc-data-kit
description: Dejar el gate de iswc-data-kit en verde en el PC: el proxy del entorno rompe el build, el lock se queda viejo con la herramienta de iconos, el favicon que falta enrojece las cajas negras y las que cargan un motor del CDN necesitan su plazo.
disparadores:
  - "gate en rojo"
  - "deno task build falla"
  - "Integrity check failed for remote specifier"
  - "no se pudo descargar el JSON del diagrama"
  - "404 favicon"
  - "timeout 30000ms"
  - "turno pesado"
---

# Runbook: gate-iswc-data-kit

> Ubicación: este runbook vive en el **repo del kit de datos** (`<repo>/agents/runbooks/`), como manda el estándar
> (`dsh-perfiles/specs/estandar-agentes.md` §5). El perfil `dsh-iswc` lo enlaza desde `perfiles/dsh-iswc/runbooks/`.

Encargo: dejar `deno task test:all` en verde en `iswc-data-kit` (la LIB de datos y diagramas sobre el kit `iswc-base`).

Las cuatro trampas que se repiten en este repo (y que no salen de leer el código):

1. **El proxy del entorno se traga el CDN.** `HTTP_PROXY`/`HTTPS_PROXY` apuntan a un proxy de lista blanca que
   responde 403 (túnel) a `cdn.jsdelivr.net` y a `raw.githubusercontent.com`: `deno task build` y `deno task icons`
   se quedan sin Downloading y el typecheck se queda sin el kit.
2. **El `deno.lock` se queda viejo con la herramienta de iconos.** `deno task icons` baja la herramienta del kit
   desde `main` (`download-iconify.mjs`): si el hash del lock no es el de hoy, Deno aborta con
   «Integrity check failed for remote specifier» y **el build entero no arranca** (el `icons` va antes que el build).
3. **El favicon que falta enrojece las cajas negras.** Las páginas de `view/` no declaran icono: el navegador pide
   `/favicon.ico`, el servidor estático contesta 404 y la consola lo dice como error. Las cajas negras que comprueban
   que «la página no dejó errores» (p. ej. `W-E2E-BCP-01`) salen en ROJO por eso, no por el componente.
4. **Las cajas negras que cargan un motor del CDN necesitan su plazo.** El plazo por defecto del runner es 30 s; una
   prueba que carga Leaflet desde el CDN y espera a las teselas se pasa de ahí con el equipo cargado.

## Rutas por equipo

| Acción | PC (Windows) | VPS (Linux) |
| --- | --- | --- |
| Repo | `D:/VPS/transversales/iswc-full/base/iswc-data-kit` | `/root/work/transversales/iswc-full/base/iswc-data-kit` |
| Worktree del encargo | `D:/Dev/wt/<encargo>` (rama `dsh/<encargo>`) | el que da el gestor |
| Caché de Deno | `DENO_DIR=D:\Caches\deno` | `DENO_DIR=/tmp/deno-cache` |
| `node_modules` | copia (o enlace) del checkout principal: `robocopy <principal>\node_modules <worktree>\node_modules /E` | `deno install` |
| Turno de pruebas pesadas | `turno-pesado <comando>` (cola del PC) | `turno-pesado <comando>` |
| Navegador de pruebas | Edge del sistema (`channel: 'msedge'`) | **no hay Edge**: las cajas negras se saltan |
| Publicación | `git push` de la rama y `merge --no-ff` en `main` | mismo repo (el VPS tira de él) |

## Pasos

1. **Comprobar que la red pasa.** El CDN tiene que responder a través del proxy del entorno:
   ```powershell
   deno eval "const r = await fetch('https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@<pin>/dist/cdn/core/loader.min.mjs'); console.log(r.status)"
   ```
   Verificación: `200`. Si sale `CONNECT tunnel failed, response 403`, el proxy no tiene permitido ese dominio: **no se
   esquiva**. Se deja el commit local, se informa del dominio bloqueado y se para; lo permite el autor.
2. **Que el lock case con la herramienta de iconos.** Si `deno task icons` falla con «Integrity check failed», se
   actualiza **solo esa entrada** del `deno.lock` (la del `download-iconify.mjs` de `main`) con el hash que dice el
   error, y se vuelve a lanzar la tarea:
   ```powershell
   deno task icons
   ```
   Verificación: `[iconify] N archivos · M íconos` y salida 0.
3. **Favicon en la raíz.** El repo tiene `favicon.ico` en la raíz: si no está, las cajas negras de «la página no dejó
   errores» salen en rojo por el 404 del icono. Verificación: la petición a `/favicon.ico` responde 200.
4. **Plazo de las cajas negras con CDN.** En `agents/tests/e2e/`, la prueba que carga un motor externo declara su
   plazo con el del repo: `timeoutMs: TIMEOUT_RENDER_NAVEGADOR` (de `agents/tests/_shared/navegador.ts`), no el de 30 s.
   Verificación: la prueba pasa con el equipo cargado.
5. **Correr el gate en la cola de pruebas pesadas** (el PC la comparte):
   ```powershell
   turno-pesado deno task test:all
   ```
   Verificación: `build PASS · check PASS · pin PASS · test:health PASS · test:e2e PASS` y `peor exit = 0`.
   Si la cola devuelve «60 min esperando sin turno», **se reencola** (no es un fallo del código) y se sigue.
6. **El `dist/` no lo commitea el agente**: lo deja el sistema al publicar (`dist-sistema.mjs`, con el trailer
   `Generado-por: sistema`).

## Qué hacer si falla

| Síntoma | Causa | Arreglo |
|---|---|---|
| «CONNECT tunnel failed, response 403» | el proxy del entorno | no esquivarlo: informar del dominio bloqueado y parar (paso 1) |
| «Integrity check failed for remote specifier» | el lock tiene el hash viejo de la herramienta del kit | actualizar esa entrada del lock |
| 404 de `/favicon.ico` en la consola de una caja negra | falta el favicon de la raíz | mantener `favicon.ico` en la raíz del repo |
| «timeout 30000ms» en una caja negra que carga un CDN | el plazo por defecto del runner | `timeoutMs: TIMEOUT_RENDER_NAVEGADOR` |
| «✖ turno pesado: 60 min esperando sin turno» | la cola está saturada | reencolar y esperar (no es un fallo del código) |
| `deno install` no baja nada | el proxy | `DENO_DIR` escribible; si el proxy bloquea el dominio, paso 1 |

## Limpieza

Se borran los temporales de la corrida (los `.cmd` del gate en `%TEMP%`, los worktrees de integración y los ficheros
sueltos del `dist/` sin seguimiento). El `node_modules` copiado al worktree se queda (lo necesita el gate) y
`dist/` lo regenera el build.

## Informe

```
RUNBOOK: gate-iswc-data-kit
PASOS: <n ok>/6
RESULTADO: <OK|FALLO>
GATE: build|check|pin|test:health|test:e2e -> <PASS|FALLO>
ROJOS: <cuenta> · SALTADAS: <cuenta>
DETALLE: <una linea por paso>
```
