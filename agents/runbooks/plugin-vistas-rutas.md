---
name: plugin-vistas-rutas
description: Publicar en el plugin.json de una app ISWC sus vistas, su layout y sus rutas (el gateway del kit las enruta), y dejar el SHA del plugin pineado en el registro del kit.
disparadores:
  - plugin.json
  - vistas
  - layouts
  - rutas
  - gateway
  - construirApp
  - iswcLoader.gateway
  - catalogo
  - registro del kit
  - plugins.json
---

# Runbook: una app ISWC publica sus vistas, su layout y sus rutas

Que una app o una LIB sea un plugin completo: su `plugin.json` publica vistas, layout y rutas, el gateway del kit las enruta y su
SHA queda fijado en el registro del kit.

## Rutas

`<BAUL>` es la carpeta de trabajo del PC (la carpeta `VPS` del disco `D:`).

| PC | VPS |
| --- | --- |
| `<BAUL>/transversales/iswc-full/base/iswc-data-kit` | `/root/work/transversales/iswc-full/base/iswc-data-kit` |
| `<BAUL>/transversales/iswc-full/base/is-webcomponents` | `/root/work/transversales/iswc-full/base/is-webcomponents` |

La primera es este repo; en otra app, su ruta. La segunda es el kit: su registro es `agents/scripts/plugins.json` y el catálogo
publicado, `dist/cdn/catalogo.json`.

## Pasos

1. Ejecuta: declara `VISTAS`, `LAYOUTS` y `RUTAS_PUBLICAS` en `src/js/kit-tags.ts`, pásalos a `construirApp({ plugin: { vistas, layouts, rutas } })` en `src/utils/build.ts` y corre `deno task build`
   - Verifica: `dist/cdn/plugin.json` tiene `vistas`, `layouts` y `rutas`.
   - Si falla: si salen vacíos sin error, el kit fijado es anterior a las vistas: paso 2. «La vista X pide el tag Y» es que la app no publica ese tag.
2. Ejecuta: solo si hace falta otro kit: `deno task pin --nuevo=<sha40>`, `deno task vendor:ISWC` y `deno run -A agents/scripts/gen-import-map.mjs --kit-local=<kit> --escribir`; después, `deno task build`
   - Verifica: `deno task pin` sale con código 0: un solo SHA del kit en toda la app.
   - Si falla: si dice que el SHA no está publicado, espera al CDN y repite una vez.
3. Ejecuta: escribe la prueba de salud que lee `dist/cdn/plugin.json` y córrela con `deno task test:health --solo=<id>`
   - Verifica: verde: cada vista apunta a una página que existe y cada ruta a una vista declarada.
   - Si falla: lo que falte se declara en el paso 1.
4. Ejecuta: `E2E_FILES=gateway deno task test:e2e` (el modelo es `agents/tests/e2e/gateway-panel.test.ts`)
   - Verifica: verde: `iswcLoader.gateway` resuelve la ruta y la vista se pinta.
   - Si falla: tag sin definir: el plugin no cargó, mira la consola. Sombra vacía: revisa las propiedades de la vista.
5. Ejecuta: `deno task test:all` (en el VPS, `turno-pesado deno task test:all`; en el PC, en el turno compartido)
   - Verifica: `build`, `check`, `pin`, `test:health` y `test:e2e` en PASS, `peor exit = 0` y 0 saltadas.
   - Si falla: arregla el primer rojo y repite. No aflojes ni saltes pruebas; el enfriamiento de las verdes no se desactiva.
6. Ejecuta: publica la app; después, en un worktree del kit, `deno run -A agents/scripts/sincronizar-catalogo.mjs`, reconstruye y pasa su gate
   - Verifica: `agents/scripts/plugins.json` y `dist/cdn/catalogo.json` llevan el SHA publicado.
   - Si falla: el vigilante de plugins puede haberlo subido ya: `git fetch`, une main y repite el gate. Nunca fuerces el push.

## Lo que NO se rompe

1. **Un solo SHA de kit en la app**: `deno task pin` (el inventario) sale en rojo si hay dos SHA distintos
   (`pines.size > 1`). El import del conversor (`src/utils/build.ts` → `construir-app.ts` del CDN) cuenta.
2. **El pin del kit tiene que publicar vistas**: si el kit es anterior al commit que las publica, el
   manifiesto sale **sin** `vistas`/`layouts`/`rutas` y **sin error** (paso 2).
3. **El registro del kit manda**: el `plugin.json` de la app es la fuente de las vistas; el registro se
   completa con `agents/scripts/sincronizar-catalogo.mjs` (no a mano, para que `modulos` y `vistas` cuadren).
4. **El catálogo publicado sale del registro**: si se cambia el registro hay que **reconstruir el `dist/` del
   kit** (el guardián C6 de `agents/tests/gobernanza/catalogo.test.ts` lo comprueba).
5. **Nada de SQL, nada de secretos, nada de borrados**: este encargo solo publica y sube pines.
6. **Un repo que caduca se aparta, nunca se borra.**

## Informe

```
RUNBOOK: plugin-vistas-rutas
NODO: <PC|VPS>
PASOS: <n ok>/6
RESULTADO: <OK|FALLO>
DETALLE: <app> · <vistas>/<layouts>/<rutas> · <pin del kit> · <SHA en el registro>
```
