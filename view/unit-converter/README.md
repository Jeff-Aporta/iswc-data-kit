# Vista `unit-converter`

> Página aislada (QA) del **convertidor de unidades** (fase 3 del plan de crafting, ola 6, componente
> `iswc-unit-converter`).

## Qué es

La página de pruebas del componente `<iswc-unit-converter>`. Convierte una cantidad entre las unidades de un
mismo insumo y aplica el rendimiento de la receta (cuántas unidades rinde).

| Pieza | Qué pinta |
|---|---|
| `iswc-unit-converter` | La fila de la conversión: la cantidad, la unidad de origen, el botón de intercambiar, la unidad de destino y la equivalencia. |
| La línea de rendimiento | Cuánto lleva cada porción (o cada servicio) según el rendimiento de la receta. |
| El estado `invalid` | El aviso de que el insumo no tiene unidades de medida. |

No inventa nada: el componente es el del plugin (`src/js/components/iswdt/data/unit-converter.ts`).

## Los datos

Los siembra el **motor de navegador de DER** (IndexedDB, con `localStorage` como respaldo), importado por
CDN con el SHA pineado (el alias `@der/navegador` lo pone el import map del build):

- entidad `unidades`: `id`, `nombre`, `abreviatura`, `factor` (cuántas unidades base representa) e `insumo_id`.
- entidad `insumos`: `id`, `nombre`.
- entidad `recetas`: `id`, `nombre`, `rendimiento` (cuántas unidades rinde).
- entidad `receta_items`: `id`, `receta_id`, `insumo_id`, `unidad` y `cantidad`.

La página lee las filas del motor y arma el componente con ellas: las unidades del insumo van en el atributo
`units` (JSON) y la cantidad de la receta en `value`.

## Qué se ve (todos los estados)

- El **escandallo**: los 500 g de harina de la receta del pan, convertidos a kilos, con el rendimiento (12
  porciones).
- Un **insumo líquido**: los 2500 ml de leche del batido, convertidos a litros, con su rendimiento (8 servicios).
- **Sin receta**: los 6 huevos del batido, convertidos a cajas (sin línea de rendimiento).
- **Un insumo sin unidades**: la sal (estado `invalid`).

## Cómo se prueba

```bash
deno task build          # compila y escribe el bloque de precarga de la página
deno task check          # typecheck (incluye `view/`)
deno task test:e2e       # e2e (W-E2E-UC-01/02/03)
deno task test:all       # el gate entero
```

La página: `view/unit-converter/index.html`. Con `deno task serve`:
`http://127.0.0.1:4300/view/unit-converter/index.html`.

Las pruebas e2e (`agents/tests/e2e/unit-converter.test.ts`) la abren en Chromium/Edge headless; sin red hacia el
CDN se sirven el kit, el plugin de UI y el motor de DER desde su clon local (en su SHA pineado); sin clon local
tampoco, la prueba se salta con aviso (no es un fallo del código).

## Contrato

1. **En `view/` solo vistas**: aquí hay `index.html` (la página) y este `README.md` (su contrato).
2. **Los datos entran por DER** (el motor de navegador), nunca por un mock suelto.
3. **Los colores salen de los tokens `--iswc-*`**: el SCSS del componente no fija colores.
4. **Una pieza por web component**: no se arma HTML suelto para tapar un hueco.
