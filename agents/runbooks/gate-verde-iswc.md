---
name: gate-verde-iswc
description: Dejar el gate de una app ISWC en verde cuando el typecheck ve el kit sin tipos (import map) y cuando las cajas negras de navegador no encuentran Edge.
disparadores:
  - gate en rojo
  - gate rojo
  - deno task check falla
  - typecheck falla
  - import map del kit
  - msedge no encontrado
  - msedge not found
  - caja negra sin navegador
  - dataset no existe en Element
  - missing properties SVGElement
  - noUncheckedIndexedAccess
  - se salta con aviso
---

# Runbook: gate-verde-iswc

Dejar `deno task test:all` en verde en una app o una LIB ISWC cuando el typecheck ve el kit sin tipos o cuando las pruebas de
navegador no arrancan.

## Rutas

`<BAUL>` es la carpeta de trabajo del PC (la carpeta `VPS` del disco `D:`).

| PC | VPS |
| --- | --- |
| `<BAUL>/transversales/iswc-full/base/iswc-data-kit` | `/root/work/transversales/iswc-full/base/iswc-data-kit` |
| `<BAUL>/transversales/iswc-full/base/is-webcomponents` | `/root/work/transversales/iswc-full/base/is-webcomponents` |

La primera es este repo; en otra app, su ruta. La segunda, el clon del kit. El pin del kit es el SHA de 40 caracteres de
`deno.json` (`@jeff-aporta/iswc-base/`). Los dos equipos tienen Edge.

## Pasos

1. Ejecuta: `git status --short`, y `grep -m1 "@jeff-aporta/iswc-base/" deno.json`
   - Verifica: el árbol está limpio y sale un SHA de 40 caracteres.
   - Si falla: PARA: no es el repo o hay trabajo de otro.
2. Ejecuta: `deno task check`
   - Verifica: código 0: sigue en el paso 5.
   - Si falla: cientos de `Property … does not exist` son el import map: paso 3. Si no descarga el kit, el pin no está publicado: PARA.
3. Ejecuta: `deno run -A agents/scripts/gen-import-map.mjs --kit-local=<clon del kit> --escribir`, y después `node agents/runbooks/scripts/gate-verde-iswc/import-map.mjs --repo=.`
   - Verifica: el primero dice `// N entradas · M modulos`; el segundo, `"ok": true` y `"errores_check": 0`.
   - Si falla: un `SyntaxError` es que alguien puso tipos en un `.mjs`: quítalos. `TS2307`: falta como clave el especificador exacto del error. Si el clon no tiene el pin, `git fetch` en el clon.
4. Ejecuta: corrige los errores que queden estrechando el tipo y repite `deno task check`
   - Verifica: 0 errores.
   - Si falla: si el kit no declara algo, declara el contrato mínimo en tu archivo. Prohibido `as any`, `@ts-ignore` y desactivar reglas.
5. Ejecuta: `node agents/runbooks/scripts/gate-verde-iswc/navegador.mjs --repo=.`
   - Verifica: dice `"navegador": true` y la ruta de Edge.
   - Si falla: sin Edge las pruebas de navegador no valen como verdes: PARA y repórtalo.
6. Ejecuta: `deno task test:all` (en el VPS, `turno-pesado deno task test:all`; en el PC, en el turno compartido)
   - Verifica: `build`, `check`, `pin`, `test:health` y `test:e2e` en PASS, `peor exit = 0` y 0 saltadas.
   - Si falla: arregla el primer rojo y repite. No aflojes ni saltes pruebas; el enfriamiento de las verdes no se desactiva.
7. Ejecuta: `git status --short --ignored`
   - Verifica: solo queda lo del encargo y lo que el repo ignora.
   - Si falla: borra solo los temporales que creaste.

## Reglas que no se rompen

- El import map apunta a las fuentes `.ts` del kit, con el especificador exacto como clave: Deno no vuelve a aplicar el mapa al
  resultado de otro mapeo.
- El recorrido incluye los módulos que no necesitan mapeo: si no, sus imports relativos quedan sin resolver.
- El CSS que el kit se inyecta (`iswc:css/…`) se mapea a un archivo local.
- El navegador de pruebas es siempre Edge (`channel: 'msedge'`).
- `src/vendor/` no se edita: se cambia en el kit y se vuelve a traer.
- Un componente del kit se pide por su tag (`pedirTag('iswc-button')` o `static override deps`), no por un módulo: los de `actions/`,
  `forms/`, `layout/`, `navigation/` y `feedback/` ya no se publican y dan 404.
- Sin red, `Failed to fetch dynamically imported module` es del equipo, no del código: se reporta, no se salta.

## Saber si un rojo ya estaba en main

1) Abre un worktree limpio de `origin/main` en otra carpeta. 2) Corre allí la MISMA prueba (`--solo=<id>`). 3) Roja en los dos: ya
estaba; anótalo en el informe y no publiques hasta que quede verde. Verde solo en main: el fallo es tuyo. 4) Borra ese worktree con
`git worktree remove`. No uses `git stash`: se comparte entre worktrees y puedes mezclar el trabajo de otro.

## Informe

```
RUNBOOK: gate-verde-iswc
NODO: <PC|VPS>
PASOS: <n ok>/7
RESULTADO: <OK|FALLO>
DETALLE: <app> · <pin> · <entradas del mapa> · <errores de tipos> · <gate>
```
