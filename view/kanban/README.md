# Vista `kanban`

> Vista aislada (QA) de la **variante de comanda** del tablero: los ítems de la tarjeta con su nota de
> cocción y el bloqueo por grupo. Es la página de pruebas del componente `iswc-kanban` +
> `iswc-kanban-card` (fase 3 del plan de crafting).

## Qué es

Una comanda de restaurante (mesa `M-1`) con sus comandas repartidas en dos etapas:

| Pieza | Qué pinta |
|---|---|
| `iswc-kanban-column` | Las etapas de la comanda (`cocina`, `montaje`). |
| `iswc-kanban-card` | La comanda: sus **ítems** (los platos) con su **nota de cocción** y su casilla de «terminado». |

No inventa nada: los componentes son los del plugin (`src/js/components/iswdt/data/kanban.ts`).

## Los datos

Los siembra el **motor de navegador de DER** (IndexedDB, con `localStorage` como respaldo), importado por
CDN con el SHA pinado (el alias `@der/navegador` lo pone el import map del build):

- entidad `comandas`: `id`, `mesa`, `grupo`, `titulo`, `items` (JSON), `stage`, `creado`.

La tarjeta recibe los ítems por el atributo `items` (JSON), que es la misma forma que la propiedad
`card.items` (validada con Zod: `schemas/kanban.schemas.ts`).

## Qué se ve (todos los estados)

- Ítems **pendientes** y **terminados** (la casilla).
- Ítems **con nota de cocción** y sin ella.
- Una comanda **lista** (todo terminado) y dos **bloqueadas** (su grupo no está completo).
- El **aviso de bloqueo** en la tarjeta y el **botón de siguiente deshabilitado** con su motivo.

## Cómo se prueba

```bash
deno task build          # compila y escribe el bloque de precarga de la página
deno task check          # typecheck (incluye `view/`)
deno task test:e2e       # e2e (W-E2E-KAN-01/02/03)
deno task test:all       # el gate entero
```

La página: `view/kanban/index.html`. Con `deno task serve`:
`http://127.0.0.1:4300/view/kanban/index.html`.

Las pruebas e2e (`agents/tests/e2e/kanban-comanda.test.ts`) la abren en Edge headless; sin red hacia el
CDN se sirven el kit, el plugin de UI y el motor de DER desde su clon local (en su SHA pineado); sin clon
local tampoco, la prueba se salta con aviso (no es un fallo del código).

## Contrato

1. **En `view/` solo vistas**: aquí hay `index.html` (la página) y este `README.md` (su contrato).
2. **Los datos entran por DER** (el motor de navegador), nunca por un mock suelto.
3. **Los colores salen de los tokens `--iswc-*`**: el SCSS del componente no fija colores.
4. **Una pieza por web component**: no se arma HTML suelto para tapar un hueco.
