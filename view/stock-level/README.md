# Vista `stock-level`

> Vista aislada (QA) del **nivel de stock de un insumo**: la cantidad, el mínimo, el aviso y la unidad de medida
> (fase 3 del plan de crafting, ola 6, componente `iswc-stock-level`).

## Qué es

La página de pruebas del componente `<iswc-stock-level>`. Es el nivel de un insumo con su mínimo y su aviso:

| Pieza | Qué pinta |
|---|---|
| `iswc-stock-level` | La tarjeta del nivel: la etiqueta, el estado, la cantidad con su unidad, la barra con las marcas del mínimo y del aviso, y el pie con los dos umbrales. |
| La barra | El nivel con su relleno, la marca del mínimo y la del aviso (`role="progressbar"`). |
| El registro | Lo que emite el componente (`iswc-stock-level-change`). |

No inventa nada: el componente es el del plugin (`src/js/components/iswdt/data/stock-level.ts`).

## Los datos

Los siembra el **motor de navegador de DER** (IndexedDB, con `localStorage` como respaldo), importado por
CDN con el SHA pineado (el alias `@der/navegador` lo pone el import map del build):

- entidad `stock`: `id`, `insumo`, `cantidad`, `minimo`, `alerta`, `unidad`, `decimales`.

La página lee las filas del motor y arma un componente por fila, con sus atributos (`cantidad`, `minimo`,
`alerta`, `unidad` y `decimales`).

## Qué se ve (todos los estados)

- El nivel **por debajo del mínimo** (harina: 3 kg con un mínimo de 5 kg).
- El nivel **en alerta** (azúcar: 12,5 kg con un aviso de 20 kg).
- El nivel **correcto** (aceite: 40 L con un mínimo de 10 L).
- El nivel **sin existencias** (sal: 0 kg con un mínimo de 2 kg).
- El nivel **sin mínimo ni aviso** (canela: la barra sin marcas).
- El **registro** de lo que emite el componente (`iswc-stock-level-change`).

## Cómo se prueba

```bash
deno task build          # compila y escribe el bloque de precarga de la página
deno task check          # typecheck (incluye `view/`)
deno task test:e2e       # e2e (W-E2E-SL-01/02/03)
deno task test:all       # el gate entero
```

La página: `view/stock-level/index.html`. Con `deno task serve`:
`http://127.0.0.1:4300/view/stock-level/index.html`.

## Contrato

1. **En `view/` solo vistas**: aquí hay `index.html` (la página) y este `README.md` (su contrato).
2. **Los datos entran por DER** (el motor de navegador), nunca por un mock suelto.
3. **Los colores salen de los tokens `--iswc-*`**: el SCSS del componente no fija colores.
4. **Una pieza por web component**: no se arma HTML suelto para tapar un hueco.
