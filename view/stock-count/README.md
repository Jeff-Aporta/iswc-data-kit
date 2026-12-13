# Vista `stock-count`

> Vista aislada (QA) de la **toma de inventario**: el conteo por insumo, la diferencia y el ajuste
> (fase 3 del plan de crafting, ola 6, componente `iswc-stock-count`).

## Qué es

La página de pruebas del componente `<iswc-stock-count>`. Es la toma de inventario de una bodega:

| Pieza | Qué pinta |
|---|---|
| `iswc-stock-count` | La tabla de los insumos: la existencia, el campo del conteo, la diferencia y el estado de cada linea; el resumen de los faltantes, los sobrantes y la diferencia neta; y el boton de generar el ajuste. |
| La diferencia | El conteo menos la existencia, con su signo (lo que falta va en negativo). |
| El estado | Por linea: sin contar, contado, faltante o sobrante (se escribe, no es solo un color). |
| El registro | Lo que emite el componente (`iswc-stock-count-count`, `iswc-stock-count-adjust`, `iswc-stock-count-error`). |

No inventa nada: el componente es el del plugin (`src/js/components/iswdt/data/stock-count.ts`).

## Los datos

Los siembra el **motor de navegador de DER** (IndexedDB, con `localStorage` como respaldo), importado por
CDN con el SHA pineado (el alias `@der/navegador` lo pone el import map del build):

- entidad `stock`: `id`, `nombre`, `unidad`, `cantidad`, `bodega` (las existencias que se cuentan).
- entidad `tomas_inventario`: `id`, `fecha`, `bodega`, `total_lineas` (las tomas generadas).
- entidad `tomas_inventario_linea`: `id`, `toma_id`, `insumo_id`, `insumo`, `unidad`, `existencia`, `conteo`, `diferencia` (los conteos).

La página lee las existencias y los conteos de la toma en curso (`ti-actual`) y los pasa al componente
(los atributos `existencias` y `conteos`). Cada conteo que avisa el componente se guarda como linea de la
toma en curso, y el ajuste que genera se guarda como toma con sus lineas.

## Qué se ve (todos los estados)

- El insumo **sin contar** (harina: 20 kg de existencia y ningun conteo).
- El insumo **contado** (azúcar: 8 kg contados sobre 8 kg de existencia: diferencia cero).
- El insumo **faltante** (sal: 1 kg contados sobre 3 kg de existencia: diferencia -2).
- El insumo **sobrante** (arroz: 30 kg contados sobre 25 kg de existencia: diferencia +5).
- El **registro** de lo que emite el componente.

## Cómo se prueba

```bash
deno task build          # compila y escribe el bloque de precarga de la página
deno task check          # typecheck (incluye `view/`)
deno task test:e2e       # e2e (W-E2E-SC-01/02/03)
deno task test:all       # el gate entero
```

La página: `view/stock-count/index.html`. Con `deno task serve`:
`http://127.0.0.1:4300/view/stock-count/index.html`.

## Contrato

1. **En `view/` solo vistas**: aquí hay `index.html` (la página) y este `README.md` (su contrato).
2. **Los datos entran por DER** (el motor de navegador), nunca por un mock suelto.
3. **Los colores salen de los tokens `--iswc-*`**: el SCSS del componente no fija colores.
4. **Una pieza por web component**: no se arma HTML suelto para tapar un hueco.
