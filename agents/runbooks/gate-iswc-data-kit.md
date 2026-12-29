---
name: gate-iswc-data-kit
description: Dejar el gate de iswc-data-kit en verde: la red al CDN, el lock que se queda viejo con la herramienta de iconos, el favicon que falta enrojece las cajas negras y las que cargan un motor del CDN necesitan su plazo.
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

Dejar `deno task test:all` en verde en el kit de datos y diagramas. Los tipos del kit y las pruebas de navegador, en
[gate-verde-iswc](gate-verde-iswc.md).

## Rutas

`<BAUL>` es la carpeta de trabajo del PC (la carpeta `VPS` del disco `D:`).

| PC | VPS |
| --- | --- |
| `<BAUL>/transversales/iswc-full/base/iswc-data-kit` | `/root/work/transversales/iswc-full/base/iswc-data-kit` |

Trabaja en un worktree propio de ese repo, nunca en el checkout principal.

## Pasos

1. Ejecuta: `deno eval "console.log((await fetch('https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@<pin>/dist/cdn/core/loader.min.mjs')).status)"`, con el `<pin>` de `deno.json`
   - Verifica: imprime `200`.
   - Si falla: con «CONNECT tunnel failed, response 403», el proxy no permite ese dominio: no lo esquives, PARA e informa del dominio.
2. Ejecuta: `deno task icons`
   - Verifica: dice `[iconify] N archivos` y sale con código 0.
   - Si falla: con «Integrity check failed», cambia SOLO la entrada de `download-iconify.mjs` en `deno.lock` por el hash que dice el error y repite una vez.
3. Ejecuta: `git ls-files favicon.ico`
   - Verifica: lo lista.
   - Si falla: repónlo desde la historia: sin él, el 404 del icono pone en rojo las pruebas que exigen consola limpia.
4. Ejecuta: `git grep -ln "leaflet" -- agents/tests/e2e`, y en cada prueba que cargue un motor externo mira su plazo
   - Verifica: usa `timeoutMs: TIMEOUT_RENDER_NAVEGADOR`, de `agents/tests/_shared/navegador.ts`.
   - Si falla: ponle ese plazo; no inventes otro.
5. Ejecuta: `deno task test:all` (en el VPS, `turno-pesado deno task test:all`; en el PC, en el turno compartido)
   - Verifica: `build`, `check`, `pin`, `test:health` y `test:e2e` en PASS, `peor exit = 0` y 0 saltadas.
   - Si falla: arregla el primer rojo y repite. No aflojes ni saltes pruebas; el enfriamiento de las verdes no se desactiva.
6. Ejecuta: `git status --short`
   - Verifica: solo salen tus archivos; `dist/` lo confirma el sistema al publicar.
   - Si falla: `git checkout -- dist deno.lock` si solo los cambió la compilación.

## Síntomas conocidos

| Síntoma | Causa | Paso |
| --- | --- | --- |
| «CONNECT tunnel failed, response 403» | el proxy del entorno | 1 |
| «Integrity check failed for remote specifier» | el lock tiene el hash viejo de la herramienta de iconos | 2 |
| 404 de `/favicon.ico` en la consola | falta el icono en la raíz | 3 |
| «timeout 30000ms» en una prueba que carga del CDN | el plazo por defecto del runner | 4 |
| «60 min esperando sin turno» | la cola está llena: vuelve a encolar, no es un fallo del código | 5 |

## Informe

```
RUNBOOK: gate-iswc-data-kit
NODO: <PC|VPS>
PASOS: <n ok>/6
RESULTADO: <OK|FALLO>
DETALLE: <build|check|pin|test:health|test:e2e> · <rojas> · <saltadas>
```
