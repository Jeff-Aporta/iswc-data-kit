---
name: gate-verde-iswc
description: Dejar el gate de una app ISWC en verde cuando el typecheck ve el kit sin tipos (import map) y cuando las cajas negras de navegador fallan por no haber Edge.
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

> Ubicación: este runbook vive en el **repo de la app** (`<repo>/agents/runbooks/`), como permite el estándar
> (`dsh-perfiles/specs/estandar-agentes.md` §5: "si el proceso es de un repo de app, en `<repo>/runbooks/` y el perfil lo
> enlaza"; con el estándar `agents/` la carpeta es `<repo>/agents/runbooks/`). El perfil `dsh-iswc` lo enlaza desde
> `perfiles/dsh-iswc/runbooks/`.

Encargo: dejar `deno task test:all` en verde en una app ISWC (kit `iswc-base` por CDN; tipo de proyecto LIB o APP).

Los dos fallos que se repiten en todas las apps ISWC y que este runbook resuelve:

1. **El typecheck ve el kit SIN tipos.** El import map de `deno.json` resuelve los módulos del kit a sus
   `.min.mjs` (JavaScript minificado) o no los resuelve: Deno entonces no ve los tipos reales del kit y el
   código de la app se llena de `Property 'dataset' does not exist on type 'Element'`, `static override … not
   declared in the base class`, etc. (cientos de errores).
2. **Las cajas negras de navegador fallan por no haber Edge.** El repo usa SIEMPRE Edge (`channel: 'msedge'`);
   en una máquina sin Edge, `browserType.launch` lanza y la prueba queda ROJA, aunque no sea un fallo del código.

## Rutas por equipo

| Acción | PC (Windows) | VPS (Linux) |
| --- | --- | --- |
| Repo de la app | `D:/VPS/transversales/<app>` | `/root/work/transversales/<app>` |
| Caché de Deno | `%LOCALAPPDATA%\deno` | `DENO_DIR=/tmp/deno-cache` (si `~/.cache/deno` no es escribible) |
| Kit (pin) | el SHA de 40 hex de `deno.json` → `@jeff-aporta/iswc-base/` | el mismo |
| Navegador de pruebas | Edge del sistema (Windows) | **no hay Edge**: las cajas negras se saltan |
| Publicación | `git push` al repo de la app | mismo repo (el VPS tira de él) |

## Reglas que no se rompen

- El import map mapea el kit a **sus fuentes `.ts`** (las que tienen tipos), con la **clave exacta del
  especificador tal como se escribe** (el alias `@jeff-aporta/iswc-base/...` o la URL absoluta).
- **Deno NO re-aplica el import map al resultado de un mapeo**: un alias que resuelve por prefijo a una URL no
  vuelve a pasar por el mapa. Por eso la clave tiene que ser la del especificador, no la URL resuelta.
- El recorrido del grafo del generador **incluye también los módulos del kit que NO necesitan remapeo**: si no,
  sus imports relativos (`./lib/obj.js`) quedan sin mapear y Deno no resuelve `.js` → `.ts` por HTTPS.
- El CSS que el kit se inyecta a sí mismo (`iswc:css/host-base`, `iswc:css/scrollbars`) se mapea a un fichero
  local: en Deno ese alias no resuelve por subpath y el CSS del kit se publica como `.css` (no es un módulo).
- El navegador de pruebas es **SIEMPRE Edge** (`channel: 'msedge'`): nunca el Chrome del usuario ni el Chromium
  que descarga Playwright (regla del kit, con su guardián `solo-edge`).
- Sin Edge, la caja negra **se salta con el motivo visible** (`skip`); nunca es un rojo.
- No se desactivan reglas del compilador (`noUncheckedIndexedAccess`, `strict`) ni se usa `as any`,
  `@ts-ignore` ni `@ts-expect-error` para callar un error: se estrecha el tipo.
- Los `.js`/`.mjs` de `src/vendor/` no se editan: se cambian en el kit y se re-vendorizan.
- Si el encargo dice «no commit», no se commitea.

## To-do fijo (los pasos)

### Paso 1 — Localizar el repo, el pin y el estado

```bash
cd <repo-de-la-app> && git status --short && git log --oneline -3
grep -m1 '"@jeff-aporta/iswc-base/"' deno.json
```

**Verificación**: hay un SHA de 40 hex en `deno.json` y el árbol está limpio o con cambios conocidos.
**Si falla**: el repo no está donde se cree → `[[ENCARGO DETENIDO: repo no encontrado]]`.

### Paso 2 — Diagnosticar (sin adivinar)

```bash
cd <repo-de-la-app> && DENO_DIR=/tmp/deno-cache deno task check 2>&1 | tail -5
cd <repo-de-la-app> && DENO_DIR=/tmp/deno-cache deno task test:health 2>&1 | grep -E "^\[pruebas\]|ROJO"
```

**Verificación**: dos cifras separadas: errores de `check` y rojos de `test:health`.
**Si falla**: si `check` no corre por falta de red → el pin no está publicado; se avisa y se para.

### Paso 3 — Import map: que Deno vea los tipos del kit

```bash
node agents/runbooks/scripts/gate-verde-iswc/import-map.mjs --repo=<repo-de-la-app>
```

**Verificación**: el script imprime `{"ok": true, "entradas": N, "errores_check": 0}`.
**Si falla**:
- `errores_check` no baja → el generador del repo no recorre el grafo completo: mira su `real()` y su bucle
  (los módulos sin remapeo también se recorren).
- sigue habiendo `TS2307` → falta una clave: el especificador que aparece en el error es EXACTO el que falta.
- `ok: false` con `motivo: "sin generador"` → el repo no tiene `agents/scripts/gen-import-map.mjs`: se hace a mano
  (mismo criterio: clave exacta → fuente `.ts` del kit en el mismo SHA).

### Paso 4 — Los errores de tipos que queden (narrowing, sin trampas)

```bash
cd <repo-de-la-app> && DENO_DIR=/tmp/deno-cache deno task check 2>&1 | grep -E "^TS[0-9]+ \[ERROR\]" | sort | uniq -c | sort -rn
```

**Verificación**: `deno task check` sale con 0 errores.
**Si falla**: por cada error, narrowing real (`if (!x) continue;`, `?? 0`, `?? ''`), aserción `!` solo con el
invariante escrito en un comentario. Si un tipo del kit no declara algo que el código usa, se declara el contrato
mínimo **local al fichero** (interfaz), sin copiar el kit.

### Paso 5 — Cajas negras sin navegador: que se salten, no que fallen

```bash
node agents/runbooks/scripts/gate-verde-iswc/navegador.mjs --repo=<repo-de-la-app>
```

**Verificación**: el script dice si hay navegador (`navegador: true`) o si las cajas negras se van a saltar
(`navegador: false`) y qué ficheros de test son los de caja negra.
**Si falla**:
- `navegador: false` → **no es un error**: en el PC (Windows, con Edge) las cajas negras corren de verdad. En el
  VPS se saltan con el motivo visible en el reporte.
- hay Edge pero el test sigue en rojo → el test no consulta la disponibilidad: se le añade el `skip` con motivo
  (`hayNavegadorDePruebas()` en `agents/tests/_shared/navegador.ts` + `skip` con motivo en `deno-test.ts`).

### Paso 6 — Gate completo

```bash
cd <repo-de-la-app> && DENO_DIR=/tmp/deno-cache deno task test:all
```

**Verificación**: `build PASS · check PASS · pin PASS · test:health PASS · test:e2e PASS` y `peor exit = 0`.
**Si falla**: se repite el paso del gate que sale rojo (no se pasa al siguiente).

### Paso 7 — Limpieza

```bash
cd <repo-de-la-app> && git status --short --ignored | grep "^!!"
```

**Verificación**: solo queda material de trabajo ignorado por el repo (`.tmp/`, `.tmp-scss/`, `node_modules/`).
Los scripts de verificación y los temporales de `/tmp` se borran. Nunca se abren ventanas ni carpetas.

## Informe (formato fijo)

```
GATE ISWC: <app>
- repo: <ruta>
- pin kit: <sha40>
- import map: <entradas> entradas · typecheck: <errores> errores
- navegador de pruebas: <Edge disponible|no disponible> · cajas negras: <corren|se saltan>
- gate: build <ok|rojo> · check <ok|rojo> · pin <ok|rojo> · test:health <ok|rojo> · test:e2e <ok|rojo>
- ficheros tocados: <lista>
- pendientes: <lista>
[[ENCARGO TERMINADO]]
```
