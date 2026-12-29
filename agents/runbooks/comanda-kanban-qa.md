---
name: comanda-kanban-qa
description: Mejorar un componente del kit de datos (iswc-*) con su página de QA en view/<tag>/index.html y su e2e en Chromium/Edge headless, sirviendo el kit, el plugin de UI y el motor de DER desde sus clones locales cuando no hay red hacia el CDN.
disparadores:
  - mejorar un componente del kit
  - página de QA
  - view/<tag>/index.html
  - e2e sin red
  - componentes de datos
  - iswc-kanban
---

# Runbook: componente del kit de datos con su página de QA y su e2e (también sin red)

Que un componente del kit, nuevo o mejorado, llegue con sus cuatro archivos (`.ts`, `.scss`, `.md`, `.json`), su página de QA
(`view/<tag>/index.html`, con datos sembrados por el motor de navegador de DER) y su e2e en Edge headless.

El e2e no necesita internet: la prueba intercepta las peticiones al CDN y las sirve desde los clones locales con
`git show <sha>:<ruta>`. Si falta el clon, tráelo; no des la prueba por buena saltada.

## Rutas

`<BAUL>` es la carpeta de trabajo del PC (la carpeta `VPS` del disco `D:`).

| PC | VPS |
| --- | --- |
| `<BAUL>/transversales/iswc-full/base/iswc-data-kit` | `/root/work/transversales/iswc-full/base/iswc-data-kit` |
| `<BAUL>/transversales/iswc-full/base/is-webcomponents` | `/root/work/transversales/iswc-full/base/is-webcomponents` |
| `<BAUL>/transversales/iswc-full/base/iswc-ui-kit` | `/root/work/transversales/iswc-full/base/iswc-ui-kit` |
| `<BAUL>/transversales/der` | `/root/work/transversales/der` |

En orden: este kit (los pasos se corren desde aquí), el núcleo, el plugin de UI y DER. El SHA del núcleo está en `deno.json`
(`@jeff-aporta/iswc-base/`), el de DER en el import map de la página y el del plugin de UI en `dist/cdn/plugins.json` del núcleo.

## Pasos

1. Ejecuta: escribe o mejora el módulo en `src/js/components/iswdt/data/<comp>.ts`, con sus tipos Zod en `schemas/<comp>.schemas.ts`, y corre `deno check src/js/components/iswdt/data/<comp>.ts`
   - Verifica: código 0.
   - Si falla: corrige el código, no la prueba; `TS4113` o `TS7006` son el import map: mira «El molde reactivo».
2. Ejecuta: completa `.scss`, `.md` y `.json`; si el tag es nuevo, regístralo UNA vez en `src/js/kit-tags.ts` (`APP_TAGS` y `RUTAS`) y en `view/demo/manifest.json`; corre `deno task build`
   - Verifica: código 0.
   - Si falla: si se queja del preview, el `.json` no cumple `iswc-preview/v1`.
3. Ejecuta: crea `view/<tag>/` con solo `index.html` y `README.md`, añade la página a `opts.html` de `src/utils/build.ts` y enlázala en `view/index.html` y en `view/README.md`; repite `deno task build`
   - Verifica: el import map de la página trae `@der/navegador` y la página marca `data-app-ready`.
   - Si falla: mira «La página de QA».
4. Ejecuta: escribe `agents/tests/e2e/<tag>.test.ts` con el patrón de `agents/tests/_shared/navegador.ts` y corre `E2E_FILES=<tag> deno task test:e2e`
   - Verifica: las pruebas nuevas salen en verde, ninguna saltada.
   - Si falla: mira «El e2e». En el VPS la variable va dentro: `turno-pesado bash -c 'E2E_FILES=<tag> deno task test:e2e'`.
5. Ejecuta: `deno task test:all` (en el VPS, `turno-pesado deno task test:all`; en el PC, en el turno compartido)
   - Verifica: `build`, `check`, `pin`, `test:health` y `test:e2e` en PASS, `peor exit = 0` y 0 saltadas.
   - Si falla: arregla el primer rojo y repite. No aflojes ni saltes pruebas; el enfriamiento de las verdes no se desactiva.
6. Ejecuta: `git status --short`
   - Verifica: solo salen los archivos del encargo; `dist/` lo genera el sistema al publicar.
   - Si falla: borra solo los temporales que creaste.

## El molde reactivo

Si el componente pinta con `render()`, el typecheck ve el kit por el **import map**, y el
`imports` de `deno.json` solo mapeaba a `.ts` los modulos que ya se usaban. Si el componente nuevo importa
`core/iswc-reactive.min.mjs` o `core/plantilla.min.mjs` (los del molde reactivo), hay que **añadir sus entradas
al import map** apuntando al `.ts` del kit en el mismo SHA pineado:

```json
"@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs": "https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@<sha40>/dist/cdn/core/iswc-reactive.ts",
"@jeff-aporta/iswc-base/core/plantilla.min.mjs": "https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@<sha40>/dist/cdn/core/plantilla.ts",
```

Sin esas entradas el typecheck ve el `.min.mjs` (sin tipos) y falla con `TS4113` (el `override` de los estaticos)
y con `TS7006` (los parametros de `repetir()` sin tipo). Con ellas, el codigo se escribe en TypeScript fuerte.

**Los atributos de la plantilla (`html`) NO admiten valores parciales**: un atributo es **todo dinamico**
(`name=${id}`) o **todo fijo** (`name="conteo"`). Uno mixto (`name="conteo-${id}"`) deja la plantilla a
media palabra y **el componente no pinta nada** (el error sale por consola como «html: atributo parcial»).
Para componer un valor, se compone **en la expresion**: `name=${`conteo-${id}`}`.

**El `typecheck` no mira los tests**: `deno task check` solo comprueba `src/js/` y `view/`. Los fallos de
tipos en `agents/tests/` salen al correr la prueba (el runner la corre con `--no-check`): el error aparece
como un rojo raro, no como un error de tipos.

## La página de QA

- El import map lo escribe el build (`opts.importMap` en `src/utils/build.ts`); a mano, el build para con «trae un import map fuera del bloque».
- En el `<head>` van `<template data-iswc="precarga:inicio"></template>` y `<template data-iswc="precarga:fin"></template>`.
- La entidad del motor de DER lleva sus columnas en `schema.columns`; si no, falla con `Cannot convert undefined or null to object`.
- El aviso de página lista va ANTES del primer `await`, y el motor se importa con `await import('@der/navegador')` dentro de un `try`:
  con un import estático, sin CDN no se ejecuta nada y la prueba agota su plazo.
- Las constantes de la página van fuera de ese `try`.
- Los eventos se enganchan al crear el componente, antes de insertarlo: el primer aviso sale al pintarse.
- Un tag del kit que use el componente se pide con `pedirTag` y se añade a `KIT_TAGS`.

## El e2e

- Sirve cada URL del CDN por el SHA que pide, en sus tres formas: `/is-webcomponents@<sha>/dist/cdn/…`,
  `/iswc-ui-kit[@/]<sha>/dist/cdn/…` y `/DER@<sha>/…`. Si el clon no tiene ese SHA, `git fetch` en el clon.
- Nunca sirvas el `dist/` del clon tal cual: los nombres de sus trozos cambian al recompilar.
- Usa Playwright con Edge (`agents/tests/e2e/stat-group.test.ts` es el modelo): otros arneses dependen de servicios de fuera.
- Los controles del kit llegan tarde: espera a su `shadowRoot` antes de leerlos.
- Dentro de `page.evaluate` no existen las variables de la prueba.
- Una prueba suelta: `deno task test:health --solo=<id>` o `deno task test:e2e --solo=<id>`.
- El estado de un componente es `data-<nombre>` en jsdom y `:state(<nombre>)` en el navegador.
- `deno task check` no mira las pruebas: un error de tipos en ellas sale como un rojo raro.

## Síntomas conocidos

| Síntoma | Causa |
| --- | --- |
| página en blanco y el tag sin definir | el CDN no se está sirviendo: mira las peticiones fallidas |
| `Failed to fetch dynamically imported module` de un archivo local | el archivo carga, pero sus imports van al CDN |
| el componente no pinta y la consola dice «atributo parcial» | un atributo de la plantilla mezcla texto fijo y dinámico |

## Saber si un rojo ya estaba en main

1) Abre un worktree limpio de `origin/main` en otra carpeta. 2) Corre allí la MISMA prueba (`--solo=<id>`). 3) Roja en los dos: ya
estaba; anótalo en el informe y no publiques hasta que quede verde. Verde solo en main: el fallo es tuyo. 4) Borra ese worktree con
`git worktree remove`. No uses `git stash`: se comparte entre worktrees y puedes mezclar el trabajo de otro.

## Informe

```
RUNBOOK: comanda-kanban-qa
NODO: <PC|VPS>
PASOS: <n ok>/6
RESULTADO: <OK|FALLO>
DETALLE: <componente> · <página> · <pruebas e2e> · <gate>
```
