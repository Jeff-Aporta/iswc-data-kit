# Vista `receiving-sheet`

> Vista aislada (QA) del **ingreso de factura o de mercadería**: el reparto de las líneas entre bodegas y la
> actualización del stock (fase 3 del plan de crafting, ola 6, componente `iswc-receiving-sheet`).

## Qué es

La página de pruebas del componente `<iswc-receiving-sheet>`. Es el ingreso de una factura: las líneas, la
bodega que recibe cada parte y el stock que queda:

| Pieza | Qué pinta |
|---|---|
| `iswc-receiving-sheet` | La cabecera con el proveedor, la factura y la fecha; la tabla de las líneas (lo repartido y lo que falta); la lista del reparto entre bodegas; la tabla del stock después del ingreso; y los botones de asignar, vaciar y registrar. |
| El reparto | Una línea por parte repartida (el insumo, la bodega y la cantidad), con su botón de quitar. |
| El stock | Lo que había, lo que entra y lo que queda en cada bodega. |
| El registro | Lo que emite el componente (`iswc-receiving-sheet-receive` y `iswc-receiving-sheet-error`). |

No inventa nada: el componente es el del plugin (`src/js/components/iswdt/data/receiving-sheet.ts`).

## Los datos

Los siembra el **motor de navegador de DER** (IndexedDB, con `localStorage` como respaldo), importado por
CDN con el SHA pineado (el alias `@der/navegador` lo pone el import map del build):

- entidad `factura_lineas`: `id`, `insumo_id`, `insumo`, `cantidad`, `unidad`, `precio`.
- entidad `bodegas`: `id`, `nombre`, `padre`, `tipo`.
- entidad `existencias`: `id`, `bodega_id`, `insumo_id`, `insumo`, `cantidad`, `unidad`, `minimo`.
- entidad `recepciones` y `items_recepcion`: los ingresos que se registran (la cabecera y el reparto).

La página lee las filas del motor y las pasa al componente en JSON (`lineas`, `bodegas` y `stock`). Cuando el
componente avisa de un ingreso, la página guarda la recepción y actualiza las existencias (las que cambian se
actualizan y las nuevas se insertan).

## Qué se ve (todos los estados)

- El ingreso **con líneas**: tres líneas (harina, azúcar y aceite), tres bodegas y dos existencias.
- El **reparto** entre bodegas: lo que se ha asignado y lo que falta de cada línea.
- El **stock después del ingreso**: lo que había, lo que entra y lo que queda en cada bodega.
- La **factura sin líneas**: el estado vacío (la segunda instancia).
- El **registro** de lo que emite el componente.

## Cómo se prueba

```bash
deno task build          # compila y escribe el bloque de precarga de la página
deno task check          # typecheck (incluye `view/`)
deno task test:e2e       # e2e (W-E2E-RS-01/02/03)
deno task test:all       # el gate entero
```

La página: `view/receiving-sheet/index.html`. Con `deno task serve`:
`http://127.0.0.1:4300/view/receiving-sheet/index.html`.

## Contrato

1. **En `view/` solo vistas**: aquí hay `index.html` (la página) y este `README.md` (su contrato).
2. **Los datos entran por DER** (el motor de navegador), nunca por un mock suelto.
3. **Los colores salen de los tokens `--iswc-*`**: el SCSS del componente no fija colores.
4. **Una pieza por web component**: no se arma HTML suelto para tapar un hueco.
