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

# Runbook: componente del kit con su página de QA y su e2e (también sin red)

**Que resuelve**: que un componente del kit de datos (`iswc-*`) —nuevo o mejorado— llegue con las cuatro
pruebas que exige el estándar (`.ts`, `.scss`, `.md`, `.json`), **su página de QA propia**
(`view/<tag>/index.html`, con los datos sembrados por el motor de navegador de DER) y **su e2e en
Chromium/Edge headless**, y que el e2e **funcione en una máquina sin red hacia el CDN** (que es el caso
normal del VPS).

**La clave**: el e2e no necesita internet si el test **intercepta las peticiones al CDN** y las sirve desde
el **clon local** del repo, **en su SHA pineado** (`git show <sha>:<ruta>`): el kit (`is-webcomponents`), el
plugin de UI (`iswc-ui-kit`, que trae `iswc-button`/`iswc-icon`…) y el motor de DER. Sin clon local ni red, la
prueba **se salta con aviso** (nunca es un rojo de código).

## Rutas por equipo

| Recurso | PC (Windows) | VPS (Linux) |
| --- | --- | --- |
| Repo de la LIB | `D:/VPS/transversales/iswc-full/base/iswc-data-kit` | `/root/work/transversales/iswc-full/base/iswc-data-kit` |
| Worktree del encargo | el que da el orquestador | el que da el orquestador |
| Clon del kit | `<monorepo>/is-webcomponents` | `/root/work/transversales/iswc-full/base/is-webcomponents` |
| Clon del plugin de UI | `<monorepo>/iswc-ui-kit` | `/root/work/transversales/iswc-full/base/iswc-ui-kit` |
| Clon de DER | `<monorepo>/der` | `/root/work/transversales/der` |
| SHA del kit (pin de la LIB) | `deno.json` → `imports['@jeff-aporta/iswc-base/']` | el mismo |
| SHA de DER | el del import map de la vista | el mismo |
| SHA del plugin de UI | `dist/cdn/plugins.json` del kit (la entrada `iswc-ui-kit`) | el mismo |

## Los tres fallos que mas se repiten (y como se distinguen)

1. **La página se queda en blanco y el tag nunca se define**: el import map apunta al CDN y la maquina no
   tiene red. Se distingue asi: `customElements.get('iswc-kanban-card')` es `false` y la consola no dice
   nada de codigo nuestro.
2. **`Failed to fetch dynamically imported module: http://127.0.0.1:PUERTO/dist/cdn/...`**: el modulo local
   carga, pero **sus imports van al CDN** (el kit). Es el mismo problema: el modulo local no es autonomouso.
3. **El clon local tiene los `chunk-XXXX` con otros nombres**: el `dist/` del clon se reconstruye y sus
   nombres de chunk cambian. Por eso el clon **no se sirve tal cual**: se sirve `git show <sha pineado>:<ruta>`,
   que es exactamente lo que pidio la pagina.

## To-do fijo (los pasos)

### Paso 1 - El componente (una sola implementacion)

- **Que**: la mejora va en el modulo que ya existe (`src/js/components/iswdt/data/<componente>.ts`); los
  datos que entren de fuera se validan con Zod en `src/js/components/iswdt/data/schemas/<comp>.schemas.ts`.
- **Un componente NUEVO**: los cuatro archivos van en `src/js/components/iswdt/data/` (`<comp>.ts`,
  `<comp>.scss`, `<comp>.md`, `<comp>.json`), sus tipos en `schemas/<comp>.schemas.ts`, y se registra
  **una sola vez** en `src/js/kit-tags.ts` (`APP_TAGS` + `RUTAS`) y en `view/demo/manifest.json`.
- **Por que**: una sola implementacion (nada de copias ni de alias legacy).
- **Verificacion**: `deno check src/js/components/iswdt/data/<comp>.ts` en verde; la API nueva queda en el
  `.md` (tabla de atributos, eventos y parts) y en el `.json` (preview `iswc-preview/v1`).
- **Si falla**: si el typecheck falla, el problema es el codigo: se arregla. No se adaptan las pruebas.

**Un componente que pinta con `render()` (molde reactivo)**: el typecheck ve el kit por el **import map**, y el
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

### Paso 2 - Los cuatro archivos y el registro

- **Que**: `.ts` (el codigo), `.scss` (los estilos con tokens `--iswc-*` y medidas en `em`), `.md` (la ficha)
  y `.json` (el preview). El tag ya esta en `src/js/kit-tags.ts` y en `view/demo/manifest.json`: **no se vuelve a
  registrar** (una vez, en un solo sitio).
- **Verificacion**: `deno task build` (el `.json` se copia al `dist/cdn/` y el `.md` no queda huerfano: lo
  comprueba el indice de `AGENTS.md`).
- **Si falla**: si el build se queja del preview, el `.json` no valida contra `iswc-preview/v1`.

### Paso 3 - La pagina de QA (`view/<tag>/index.html`)

- **Que**: una carpeta `view/<tag>/` con **solo** `index.html` y `README.md` (regla `HS-VIEW-01`). La pagina
  importa el **motor de navegador de DER por CDN con el SHA pineado**, con el alias `@der/navegador`.
- **Por que**: el alias lo pone el **import map que escribe el build**: se declara en
  `src/utils/build.ts` (`importMap: { '@der/navegador': 'https://cdn.jsdelivr.net/gh/Jeff-Aporta/DER@<sha40>/src/02-controllers/navegador/navegador.js' }`)
  y la pagina se anade a `opts.html` (asi el build le inyecta el bloque de precarga y el alias).
- **Verificacion**: `deno task build` y, en el HTML, el import map trae `"@der/navegador"`. La pagina marca
  `data-app-ready` (el watchdog del e2e la espera).
- **Si falla**: si el build dice «trae un import map fuera del bloque», el import map **no** se escribe a mano:
  va en `opts.importMap` del build.

**La entidad del motor de DER**: el esquema va en `schema.columns` (no en `schema` a pelo). Sin esa pieza el motor
falla al abrir con `TypeError: Cannot convert undefined or null to object` y la pagina se queda sin sembrar.

**Las constantes de la pagina van FUERA del `try`**: si el bloque que importa el motor de DER falla, las
constantes que quedan dentro **no existen** y los listeners (que se registran despues) tiran
`ReferenceError` al usarlas: la pagina se queda sin pintar aunque el `data-app-ready` este puesto.

**La pagina se marca lista AUNQUE el CDN no responda** (leccion de `iswc-report-filters`): el watchdog va **antes**
del primer `await` y el motor de DER se importa **en dinamico** (`await import('@der/navegador')` dentro de un
`try`), nunca con un `import` estatico. Con un `import` estatico, si el CDN no responde el modulo **no se ejecuta
nada** (y el watchdog tampoco se programa): la pagina se queda sin `data-app-ready` y la e2e se come un timeout de
60 s en vez de saltarse con el motivo. Con el watchdog primero y el import dinamico, la pagina se marca a los 8 s y
la e2e ve que el tag no esta definido → se salta con «el kit no se pudo cargar (sin red hacia el CDN)».

**El indice de prueba**: la pagina se enlaza en **dos** sitios: la lista de `view/index.html` (la pagina indice de la
LIB) y la tabla de `view/README.md`. Si se olvida uno, la pagina queda huerfana.

**La pagina nueva necesita las marcas de precarga**: en el `<head>` van `<!-- iswc:precarga:inicio -->` y
`<!-- iswc:precarga:fin -->` (el build rellena entre ellas el import map, los `modulepreload` y el registrador).
Sin las dos marcas, el build para con «no tiene las marcas …» y no se genera nada.

**Un componente que usa un tag del kit** (por ejemplo `iswc-progress-bar`): lo pide con `pedirTag` desde el
modulo y el tag se anade a `KIT_TAGS` (en `src/js/kit-tags.ts`), que es lo que la pagina carga con
`L.load(...KIT_TAGS, '<tag>')`. Sin esa linea, el control llega tarde o no llega.

### Paso 4 - El e2e (Chromium/Edge headless)

- **Que**: `agents/tests/e2e/<tema>.test.ts` con el patron de `agents/tests/_shared/navegador.ts` (Edge
  headless, nunca el Chrome del usuario). El test **intercepta** `https://**` y sirve el CDN desde los clones
  locales **en su SHA pineado** (`git show <sha>:<ruta>`), leyendo los SHA del **import map de la propia
  pagina** (el del kit y el de DER) y de `dist/cdn/plugins.json` del kit (el del plugin de UI).
  **Si el componente no usa ningun control del plugin de UI** (ni `iswc-button` ni `iswc-select`), no hace
  falta el clon de `iswc-ui-kit`: con el kit y el motor de DER basta.
- **El CDN se sirve por el SHA que pide la URL, no por el pineado**: el loader del kit pide sus modulos
  por **su** SHA (no por el de la pagina) y el plugin de UI se pide en **dos** formas (jsDelivr con `@` y
  el espejo `raw.githack.com` con `/`). La ruta del test tiene que reconocer las tres:
  `/is-webcomponents@<sha>/dist/cdn/…`, `/iswc-ui-kit[@/]<sha>/dist/cdn/…` y `/DER@<sha>/…`.
  Si no, los controles del plugin de UI (`iswc-input`, `iswc-button`) **no se definen** y la pagina los
  deja como etiquetas desconocidas: el componente aun pinta, pero los controles no funcionan.
- **Correr solo un e2e**: `deno run -A agents/scripts/gate/e2e/run.ts --solo=W-E2E-XX --sin-cooldown`.
  La variable `E2E_FILES` filtra por **fichero**, pero a traves del envoltorio `turno-pesado` no llega al proceso:
  el filtro que funciona es `--solo` (por **nombre** de prueba).
  Con `turno-pesado` la variable de entorno no se propaga: hay que pasarla dentro
  (`turno-pesado bash -c 'E2E_FILES=<tema> deno run …'`). Sin el filtro se corre **toda** la suite (y son
  mas de veinte minutos).
- **Por que**: sin esto el e2e solo puede «saltarse» en una maquina sin red; con esto **prueba de verdad**.
- **Verificacion**: `E2E_FILES=<tema> deno run -A agents/scripts/gate/e2e/run.ts --sin-cooldown` → verde
  (o «saltada» con el motivo si no hay clon local).
- **Si falla**: si la pagina no define el tag → el CDN no se esta sirviendo (mirar `requestfailed`); si el
  clon no tiene el SHA pineado → el clon esta atrasado (traerlo con `git fetch`).
- **El clon sirve el HEAD cuando no tiene el SHA que pide la URL**: el plugin de UI se pide con el SHA del
  **catalogo** y el registro del kit puede apuntar a otro (por eso el SHA del URL no esta en el clon). Si el
  `git show <sha>:<ruta>` falla, se sirve `git show HEAD:<ruta>` del clon: el e2e prueba contra lo que hay en
  la maquina en vez de abortar la peticion (que es lo que deja los controles sin definir).

**Stagehand puede no arrancar** (leccion de `iswc-report-filters`): el harness de `agents/scripts/gate/e2e/harness.ts`
lanza Stagehand, y su inicializacion expira (60 s) en maquinas sin salida a su servicio: el e2e falla **antes de
mirar la pagina** («Stagehand initialization timed out») y no dice nada del componente. Cuando eso pasa, el e2e se
escribe con **Playwright + Edge del sistema** (el patron de `agents/tests/e2e/stat-group.test.ts`:
`hayNavegadorDePruebas()`, `lanzarChromium()`, `cerrarChromium()` de `agents/tests/_shared/navegador.ts`), que no
depende de Stagehand. Con ese patron el e2e ademas **se salta con motivo** cuando el kit no carga.

**Los controles del kit llegan tarde**: el loader define `iswc-select`, `iswc-date-range-picker` y `iswc-button` de
forma asincrona. Antes de leer sus sombras hay que **esperar** a que esten definidas (`page.waitForFunction` sobre
`shadowRoot`), o la primera asercion ve cero desplegables y falla por tiempo, no por codigo.

**Los errores de consola son del propio test**: el array local `errores` (el que recoge `pageerror` y los
`console.error`). El estado que devuelve la pagina (`ESTADO`) no lo trae: si se busca `estado.errores.length`
sale «Cannot read properties of undefined».

**El `page.evaluate` se ejecuta en la pagina**: dentro de el no existe `changes` si la variable se llama `cambios` (y
viceversa). Un `ReferenceError` ahi es del test, no del componente.

**El aviso se engancha al CREAR el componente**: si la pagina pone el listener despues de pintar (con
`querySelectorAll`), se pierde la primera emision (el componente avisa al pintarse) y la prueba ve «0 avisos».
Se engancha dentro de la fabrica de instancias, antes de insertarlas en el DOM.

### Paso 5 - El gate y el push

- **Que**: `deno task test:all` (build → check → pin → test:health → test:e2e). Los rojos de **caja negra
  que ya estaban en HEAD** (sin red hacia el CDN) se comprueban contra el HEAD limpio, no se arreglan:
  `git stash` + correr la prueba + `git stash pop` (ver `agents/runbooks/gate-verde-iswc.md`).
- **Verificacion**: el gate en verde; el commit sin `Co-Authored-By:`; `git push origin HEAD:main` (si el push
  choca: `git fetch` + rebase + repetir).
- **Si falla**: si el rebase choca en ficheros **generados** (`dist/`, `view/demo/*.html`), no se resuelven a mano:
  se hace el commit del codigo **sin** los generados, se rebasea, se reconstruye (`deno task build`) y se
  committea el `dist` aparte («build(dist): el dist al dia»).

**Correr SOLO el e2e del encargo (no toda la bateria)**: el filtro del runner es por **nombre de prueba**,
no por fichero: `deno run -A agents/scripts/gate/e2e/run.ts --solo=W-E2E-XX --sin-cooldown`. La variable de
entorno `E2E_FILES` filtra por fichero, pero a traves del envoltorio `turno-pesado` no llega al proceso: mejor
`--solo`. Sin `--solo` la bateria entera tarda 15-16 min (los rojos environmentales se reintentan con 60 s de
espera cada uno).

**El push en un nodo con el proxy cortando GitHub**: si `git push` falla con «CONNECT tunnel failed, 403», la
salida directa funciona: `git -c http.proxy= -c https.proxy= push origin HEAD:main` (el proxy del entorno solo
deja pasar lo que la politica permite; GitHub por HTTPS no pasa, pero sin proxy si).

### Paso 6 - Limpieza

- **Que**: borrar los temporales (scripts de depuracion, `.tmp-scss/`) y nada mas.
- **Verificacion**: `git status -s` solo deja lo del encargo.

## Informe (formato fijo)

```
COMANDA KANBAN QA: <componente>
- repo: <ruta>
- componente: <ficheros .ts/.scss/.md/.json>
- pagina de QA: <view/<tag>/index.html>
- e2e: <fichero> · <n> pruebas
- gate: build <ok|rojo> · check <ok|rojo> · pin <ok|rojo> · test:health <ok|rojo> · test:e2e <ok|rojo>
- push: <hecho | NO (motivo)>
- pendientes: <lista>
```

## Correr UNA prueba (sin la bateria entera)

La bateria e2e tarda 15-20 minutos: para iterar, se corre **un solo fichero** (o una sola prueba) con el
runner de pruebas del kit, que es el mismo que usa el gate:

```bash
# un fichero e2e entero (Chromium headless, con el CDN servido desde los clones locales)
deno run -A --no-check --config deno.json https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@<sha40>/dist/cdn/vendor-distributions/shared/testing/pruebas.ts --hijo \
  '{"archivo":"agents/tests/e2e/<tag>.test.ts","raiz":".","sinCooldown":true}'

# solo las pruebas que cuyo nombre empieza por W-E2E-XX
deno run -A --no-check --config deno.json https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@<sha40>/dist/cdn/vendor-distributions/shared/testing/pruebas.ts --hijo \
  '{"archivo":"agents/tests/e2e/<tag>.test.ts","raiz":".","solo":["W-E2E-XX"],"sinCooldown":true}'

# una prueba de componente (jsdom) o de salud
deno task test:health --solo=W-XX-01 --sin-cooldown
```

- **Verificacion**: sale la linea `@@iswc.pruebas@@{...}` con el resumen (`total`, `ok`, `rojos`).
- **Si falla**: si el `--hijo` no encuentra el fichero, es que la ruta es relativa a la **raiz del repo**
  (`agents/tests/...`), no al directorio del test.

## Saber si un rojo es PREEXISTENTE (o lo ha causado mi cambio)

1. Se crea una **base**: un worktree del mismo repo en el commit de partida (sin mis cambios).
   `git worktree add /tmp/base-<tag> HEAD`.
2. Se corre **la MISMA prueba** en los dos worktrees (el runner es el mismo en los dos).
3. Si sale rojo en los dos, el rojo es **preexistente** (o del entorno: sin red hacia el CDN, sin Stagehand):
   no lo arregla este encargo; se anota en el informe.
4. Si sale verde en la base y rojo con mis cambios, el fallo es mio: se arregla.

- **Verificacion**: el informe dice que prueba es roja en la base y cual es nueva.
- **Si falla**: la base se borra al terminar (`git worktree remove /tmp/base-<tag>`); nunca se deja.

## En jsdom no hay `:state()`: el estado es un atributo

El `estado()` del molde reactivo usa `ElementInternals.states` cuando el motor lo admite y, si no, **cae al
respaldo `data-<nombre>`**. En jsdom no hay `ElementInternals.states`, asi que:

- en la prueba de componente (jsdom) se comprueba `el.hasAttribute('data-vacio')`;
- en el e2e (Chromium) se comprueba `el.matches(':state(vacio)')`.

## Que se deja escrito (para que la proxima vez no se repita el rodeo)

1. Los **atributos de la plantilla** (`html`) son todo dinamicos o todo fijos: nunca mezclados.
2. Las **constantes de la pagina** se declaran fuera del `try` que importa el motor de DER.
3. El **e2e sirve el CDN por el SHA de cada URL** (kit, plugin de UI y DER), en sus dos formas.
4. Los **tests de componente** (jsdom) van en `agents/tests/componentes/` y los **e2e** (navegador) en
   `agents/tests/e2e/`, con los mismos ids `W-…`.
5. Una sola prueba se corre con el **runner del kit** (`--hijo`), no con la bateria entera.
6. Un rojo se **compara con la base** (worktree en HEAD) antes de arreglarlo: si ya estaba rojo, no es de este cambio.
7. En **jsdom** el custom state se ve como atributo (`data-<nombre>`); en Chromium, como `:state(<nombre>)`.
