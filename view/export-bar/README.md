# Vista `export-bar`

> Vista aislada (QA) de la **barra que exporta el conjunto filtrado a CSV y a Excel** (fase 3 del plan de crafting, ola 9, componente `iswc-export-bar`).

## Qué es

La página de pruebas del componente `<iswc-export-bar>`. Es la barra con un botón por formato, el filtro a la vista y el estado de la descarga escrito:

| Pieza | Qué pinta |
|---|---|
| `iswc-export-bar` | La barra: el rótulo, la descripción del filtro, los dos botones (`CSV` y `Excel`) y la línea del estado de la descarga. |
| La línea del estado | Lo último que pasó con la descarga (`preparando`, `listo`, sin filas o con error), con `role="status"`. |
| El registro | Lo que emite el componente (`iswc-export-bar-estado` e `iswc-export-bar-export`). |

No inventa nada: el componente es el del plugin (`src/js/components/iswdt/data/export-bar.ts`).

## Los datos

Los siembra el **motor de navegador de DER** (IndexedDB, con `localStorage` como respaldo), importado por
CDN con el SHA pineado (el alias `@der/navegador` lo pone el import map del build):

- entidad `ventas`: `id`, `cliente`, `canal`, `total`, `fecha`.

La página siembra las cinco ventas y, con la consulta del motor (`where: { canal: 'pos' }`), saca el **conjunto
filtrado** (las tres ventas del punto de venta). Las filas se pasan al componente en el atributo `filas`.

## Qué se ve (todos los estados)

- El **conjunto filtrado** (las ventas del punto de venta) con el filtro escrito y las columnas pedidas.
- El **conjunto completo** (las cinco ventas, todas sus columnas).
- La barra **sin filas**: avisa que no hay nada que exportar.
- El **registro** de lo que emite el componente.

## Cómo se prueba

```bash
deno task build          # compila y escribe el bloque de precarga de la página
deno task check          # typecheck (incluye `view/`)
deno task test:e2e       # e2e (W-E2E-EB-01/02/03)
deno task test:all       # el gate entero
```

La página: `view/export-bar/index.html`. Con `deno task serve`:
`http://127.0.0.1:4300/view/export-bar/index.html`.

## Contrato

1. **En `view/` solo vistas**: aquí hay `index.html` (la página) y este `README.md` (su contrato).
2. **Los datos entran por DER** (el motor de navegador), nunca por un mock suelto.
3. **Los colores salen de los tokens `--iswc-*`**: el SCSS del componente no fija colores.
4. **Una pieza por web component**: no se arma HTML suelto para tapar un hueco.
