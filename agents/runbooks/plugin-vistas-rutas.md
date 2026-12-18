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

> Ubicación: este runbook vive en el **repo de la app** (`<repo>/agents/runbooks/`), como permite el estándar
> (`dsh-perfiles/specs/estandar-agentes.md` §5). El perfil `dsh-iswc` lo enlaza desde `perfiles/dsh-iswc/runbooks/`.

Encargo: que una app (o LIB) ISWC sea un **plugin completo**: su `plugin.json` publica las vistas, el layout y
las rutas, el gateway del kit las enruta, y el SHA del plugin queda pineado en el registro del kit.

## Rutas por equipo

| Acción | PC (Windows) | VPS (Linux) |
| --- | --- | --- |
| Repo de la app | `D:/VPS/transversales/<app>` | `/root/work/transversales/<app>` |
| Repo del kit | `D:/VPS/transversales/iswc-full/base/is-webcomponents` | `/root/work/transversales/iswc-full/base/is-webcomponents` |
| Pin del kit en la app | el SHA de 40 hex de `deno.json` → `@jeff-aporta/iswc-base/` | el mismo |
| Registro de plugins | `<kit>/agents/scripts/plugins.json` | el mismo |
| Catálogo publicado | `<kit>/dist/cdn/catalogo.json` (lo escribe el build del kit) | el mismo |

## Lo que NO se rompe

1. **Un solo SHA de kit en la app**: `deno task pin` (el inventario) sale en rojo si hay dos SHA distintos
   (`pines.size > 1`). El import del conversor (`src/utils/build.ts` → `construir-app.ts` del CDN) cuenta.
2. **El pin del kit tiene que publicar vistas**: si el kit es anterior al commit que las publica, el
   manifiesto sale **sin** `vistas`/`layouts`/`rutas` y **sin error** (ver el陷阱 del paso 2).
3. **El registro del kit manda**: el `plugin.json` de la app es la fuente de las vistas; el registro se
   completa con `agents/scripts/sincronizar-catalogo.mjs` (no a mano, para que `modulos` y `vistas` cuadren).
4. **El catálogo publicado sale del registro**: si se cambia el registro hay que **reconstruir el `dist/` del
   kit** (el guardián C6 de `agents/tests/gobernanza/catalogo.test.ts` lo comprueba).
5. **Nada de SQL, nada de secretos, nada de borrados**: este encargo solo publica y sube pines.
6. **Un repo que caduca se aparta, nunca se borra.**

## Los tres fallos que mas se repiten (y como se distinguen)

1. **El manifiesto sale sin vistas y el build no dice nada (el TRAP de `vistas.length`).**
   El kit publico `...(vistas.length ? { vistas } : {})` sobre un `Record` (un objeto): `.length` es
   `undefined` → la ternaria es falsa → **las vistas nunca se publican** y no hay ningun error.
   Se distingue asi: el `plugin.json` tiene `tags` pero no `vistas`; el codigo de la app SI declara
   `vistas` en `construirApp({ plugin: { vistas } })`.
   - Que hacer: subir el pin del kit al commit que lo arregla (`Object.keys(vistas).length`) y volver a
     construir. Comprobacion: `git -C <kit> log -S "Object.keys(vistas).length" -- src/cdn/build/construir-app.ts`.
2. **El kit pin no tiene el conversor con vistas**: el `plugin.json` sale sin vistas y el `plugin.vistas`
   del build se ignora en silencio (el `zod` del conversor quita las claves que no conoce).
3. **El `dist/` de la app no se reconstruye tras cambiar el pin**: el `plugin.json` sigue con el SHA viejo
   y el `deps.json` vendorizado apunta a chunks que ya no existen en el CDN.

## To-do fijo (los pasos)

### Paso 1 - Declarar las vistas, el layout y las rutas en la app

- **Qué**: en `src/js/kit-tags.ts` (el registro unico de la app) declarar `VISTAS`, `LAYOUTS` y
  `RUTAS_PUBLICAS`; en `src/utils/build.ts` pasarlos a `construirApp({ plugin: { vistas, layouts, rutas } })`.
- **Por que**: el manifiesto los publica; el gateway enruta `ruta → vista → tags`.
- **Verificacion**: el `plugin.json` de `dist/cdn/` tiene `vistas`, `layouts` y `rutas`, y cada vista
  apunta a una pagina que existe y pide tags que la app publica.
- **Si falla**: si el manifiesto sale sin vistas → paso 2. Si una vista apunta a tags que la app no
  publica → el conversor lo dice: "la vista X pide el tag Y, que la app no publica".

### Paso 2 - Subir el pin del kit al SHA que publica vistas

- **Qué**: `deno task pin --nuevo=<sha40>` (el SHA del kit, ya publicado) y despues
  `deno task vendor:docs` (la copia de la doc del kit al mismo SHA) y el mapa de imports:
  `deno run -A agents/scripts/gen-import-map.mjs --kit-local <ruta-del-kit> --escribir`.
- **Por que**: el conversor (`construirApp`) y el gateway viven en el kit; sin SHA nuevo no hay vistas.
- **Verificacion**: `deno task pin` (el inventario) sale en 0 y `deno task build` deja el manifiesto con
  vistas.
- **Si falla**: `deno task pin --nuevo` comprueba que el SHA este publicado (necesita red hacia jsDelivr).
  En una maquina sin salida: el clon local del kit sirve para el import map (`--kit-local`) y para el SCSS
  (`ISWC_KIT_LOCAL`); el `deps.json` se vendoriza a mano desde el clon.

### Paso 3 - La prueba de caja negra del manifiesto

- **Qué**: un test de salud que lee `dist/cdn/plugin.json` y afirma: 4 vistas, 1 layout, 4 rutas; cada
  vista apunta a una pagina que existe; cada ruta publica una vista declarada; el pin del kit es un
  SHA de 40 hex.
- **Verificacion**: `deno task test:health --solo=<archivo>` en verde.
- **Si falla**: si faltan las vistas → paso 2.

### Paso 4 - La prueba de navegador del gateway

- **Qué**: una pagina que carga el loader del kit (el pin de la app), llama `iswcLoader.gateway.catalogo()`,
  `resolve('/ruta')` y `load('/ruta', { hosts: { '<app>': '<base local del plugin>' } })`, y monta el
  elemento de la vista para comprobar que se pinta.
- **Por que**: `hosts` es lo que permite probar el plugin recien construido sin publicarlo.
- **Verificacion**: `deno task test:e2e` en verde (o saltado con aviso si el kit no se pudo cargar: sin red
  hacia el CDN no es un fallo del codigo).
- **Si falla**: si el tag no queda definido → el plugin no se cargo (mirar la consola de la pagina); si el
  shadow sale vacio → la vista no pinta (mirar sus props).

### Paso 5 - Dejar el SHA del plugin pineado en el registro del kit

- **Qué**: en el repo del kit (en un **worktree**, nunca el checkout compartido): poner el SHA publicado
  del plugin en `agents/scripts/plugins.json` y correr `deno run -A agents/scripts/sincronizar-catalogo.mjs`
  (completa `modulos`, `vistas`, `layouts` y `rutas` con lo que dice el manifiesto). Despues **reconstruir
  el `dist/` del kit** (el catalogo publicado sale del registro).
- **Verificacion**: `deno task test:all` del kit en verde; el catalogo publica el SHA del plugin.
- **Si falla**: si el push choca (otro encargo toco el registro) → `git fetch` + rebase + repetir.

### Paso 6 - Limpieza

- **Qué**: borrar los temporales (el espejo local del kit, las paginas de prueba) y nada mas.
- **Verificacion**: `git status --short --ignored` solo deja material ignorado del repo.

## Informe (formato fijo)

```
PLUGIN VISTAS/RUTAS: <app>
- repo: <ruta>
- pin del kit: <sha40>
- manifiesto: <vistas> vistas · <layouts> layouts · <rutas> rutas
- registro del kit: <sha40 del plugin> · <msg del canal>
- gate: build <ok|rojo> · check <ok|rojo> · pin <ok|rojo> · test:health <ok|rojo> · test:e2e <ok|rojo>
- ficheros tocados: <lista>
- pendientes: <lista>
[[ENCARGO TERMINADO]]
```
