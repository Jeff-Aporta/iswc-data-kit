# Vista `trace-log`

> Vista aislada (QA) de la **bitácora de webhooks**: la carga útil que se envió y el resultado que volvió
> (fase 3 del plan de crafting, ola 14, componente `iswc-trace-log`).

## Qué es

La página de pruebas del componente `<iswc-trace-log>`. Cada fila es una llamada a una integración:

| Pieza | Qué pinta |
|---|---|
| `iswc-trace-log` | La bitácora: cabecera plegable con el resumen y, desplegada, cada evento con su tiempo, nivel, etapa y mensaje. |
| La insignia de estado | El estado HTTP de la respuesta (2xx en verde, 4xx en aviso, 5xx en error). |
| El bloque del webhook | La **carga útil** enviada y el **resultado** que volvió. |

No inventa nada: el componente es el del plugin (`src/js/components/iswdt/data/trace-log.ts`).

## Los datos

Los siembra el **motor de navegador de DER** (IndexedDB, con `localStorage` como respaldo), importado por
CDN con el SHA pineado (el alias `@der/navegador` lo pone el import map del build):

- entidad `eventos`: `id`, `proveedor`, `etapa`, `mensaje`, `nivel`, `tipo`, `destino`, `carga` (JSON),
  `estado`, `cuerpo` (JSON), `ms`, `creado`.

La página lee las filas del motor y se las pasa al componente por `el.props = { eventos }` (el contrato
público del tag; validado con Zod en `schemas/trace-log.schemas.ts`).

## Qué se ve (todos los estados)

- Un webhook **aceptado** (estado 200, con cuerpo en la respuesta).
- Un webhook **rechazado** (estado 422, con el error en el cuerpo).
- Un webhook **sin respuesta** (estado 500, sin cuerpo).
- Un paso normal (sin carga útil), para ver que la bitácora de siempre sigue igual.

## Cómo se prueba

```bash
deno task build          # compila y escribe el bloque de precarga de la página
deno task check          # typecheck (incluye `view/`)
deno task test:e2e       # e2e (W-E2E-TRC-01/02)
deno task test:all       # el gate entero
```

La página: `view/trace-log/index.html`. Con `deno task serve`:
`http://127.0.0.1:4300/view/trace-log/index.html`.

Las pruebas e2e (`agents/tests/e2e/trace-log-webhook.test.ts`) la abren en Chromium/Edge headless; sin red
hacia el CDN se sirven el kit, el plugin de UI y el motor de DER desde su clon local (en su SHA pineado);
sin clon local tampoco, la prueba se salta con aviso (no es un fallo del código).

## Contrato

1. **En `view/` solo vistas**: aquí hay `index.html` (la página) y este `README.md` (su contrato).
2. **Los datos entran por DER** (el motor de navegador), nunca por un mock suelto.
3. **Los colores salen de los tokens `--iswc-*`**: el SCSS del componente no fija colores.
4. **Una pieza por web component**: no se arma HTML suelto para tapar un hueco.
