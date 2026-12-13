# Vista `recipe-editor`

> Página aislada (QA) del **editor de recetas** (fase 3 del plan de crafting, ola 6, componente
> `iswc-recipe-editor`).

## Qué es

La página de pruebas del componente `<iswc-recipe-editor>`. Es el escandallo de una receta: los insumos
que la llevan, el rendimiento (cuántas porciones rinde), el costo total, el costo por porción y el margen.

| Pieza | Qué pinta |
|---|---|
| `iswc-recipe-editor` | La tabla del escandallo (una línea por insumo), el resumen de los totales y los avisos. |
| El resumen | El costo total, el costo por porción y el margen (con su porcentaje). |
| El estado `empty` | El aviso de que la receta todavía no tiene insumos. |
| El estado `negativo` | El aviso de que el plato se vende por debajo del costo. |

No inventa nada: el componente es el del plugin (`src/js/components/iswdt/data/recipe-editor.ts`).

## Los datos

Los siembra el **motor de navegador de DER** (IndexedDB, con `localStorage` como respaldo), importado por
CDN con el SHA pineado (el alias `@der/navegador` lo pone el import map del build):

- entidad `insumos`: `id`, `nombre`, `unidad` y `costo_unitario` (el costo de una unidad del insumo).
- entidad `recetas`: `id`, `nombre`, `rendimiento` (cuántas porciones rinde) y `precio_venta`.
- entidad `receta_items`: `id`, `receta_id`, `insumo_id`, `unidad`, `cantidad` y `costo_unitario`.

La página lee las filas del motor y arma el componente con ellas: las líneas del escandallo van en el
atributo `items` (JSON), el catálogo de insumos en `insumos` (JSON), y el rendimiento y el precio de venta
en sus atributos.

Al pulsar **guardar**, la página escribe lo que avisó el componente (`iswc-recipe-save`) en el motor: el
rendimiento y el precio de venta en la receta, y las cantidades y los costos de sus items.

## Qué se ve (todos los estados)

- El **escandallo del pan**: la harina (500 g) y la sal (20 g), con su rendimiento (12 porciones) y su
  precio de venta ($ 3,50).
- Una **receta sin precio de venta**: el batido (sin margen: el componente lo avisa).
- Una **receta que se vende por debajo del costo**: el menú del día (estado `negativo`).
- Una **receta sin insumos**: el escandallo vacío (estado `empty`).

## Cómo se prueba

```bash
deno task build          # compila y escribe el bloque de precarga de la página
deno task check          # typecheck (incluye `view/`)
deno task test:e2e       # e2e (W-E2E-RE-01/02/03)
deno task test:all       # el gate entero
```

La página: `view/recipe-editor/index.html`. Con `deno task serve`:
`http://127.0.0.1:4300/view/recipe-editor/index.html`.

Las pruebas e2e (`agents/tests/e2e/recipe-editor.test.ts`) la abren en Chromium/Edge headless; sin red hacia el
CDN se sirven el kit, el plugin de UI y el motor de DER desde su clon local (en su SHA pineado); sin clon local
tampoco, la prueba se salta con aviso (no es un fallo del código).

## Contrato

1. **En `view/` solo vistas**: aquí hay `index.html` (la página) y este `README.md` (su contrato).
2. **Los datos entran por DER** (el motor de navegador), nunca por un mock suelto.
3. **Los colores salen de los tokens `--iswc-*`**: el SCSS del componente no fija colores.
4. **Una pieza por web component**: no se arma HTML suelto para tapar un hueco.
