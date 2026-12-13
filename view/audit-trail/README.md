# Vista `audit-trail`

> Vista aislada (QA) de la **trazabilidad de los movimientos** (fase 3 del plan de crafting, ola 12, componente `iswc-audit-trail`).

## Qué es

La página de pruebas del componente `<iswc-audit-trail>`. Es la traza de los movimientos: quién los hizo, cuándo, qué cambió y desde qué local:

| Pieza | Qué pinta |
|---|---|
| `iswc-audit-trail` | La traza: el rótulo, la cuenta de movimientos, los filtros y la lista de movimientos. |
| El filtro | Tres grupos (local, usuario y acción): cada ficha lleva `aria-pressed` y hay un botón de limpiar. |
| El movimiento | Su actor, su acción, su entidad, su fecha (un `time` con su `datetime` en ISO) y su local. |
| Los cambios | Al desplegar un movimiento, el campo, el valor anterior y el valor nuevo de cada cambio. |
| El registro | Lo que emite el componente (`iswc-audit-trail-filtro` e `iswc-audit-trail-movimiento`). |

No inventa nada: el componente es el del plugin (`src/js/components/iswdt/data/audit-trail.ts`).

## Los datos

Los siembra el **motor de navegador de DER** (IndexedDB, con `localStorage` como respaldo), importado por
CDN con el SHA pineado (el alias `@der/navegador` lo pone el import map del build):

- entidad `movimientos`: `id`, `ts`, `usuario`, `accion`, `entidad`, `local`, `cambios` (los cambios van como texto JSON en la fila).
- entidad `locales`: `id`, `nombre` (los locales por los que se puede filtrar).

La página siembra los seis movimientos y los dos locales, y pasa los movimientos al componente en el atributo `movimientos` (con los cambios ya como lista).

## Qué se ve (todos los estados)

- La **trazabilidad completa**: los seis movimientos, con los tres grupos de filtros.
- Un **solo local**: el filtro por local viene puesto desde fuera (`filtro-local`).
- La traza **sin movimientos**: avisa que no hay nada a la vista.
- Un movimiento **sin cambios** (el que se eliminó): al desplegarlo avisa que no tiene cambios registrados.
- El **registro** de lo que emite el componente.

## Cómo se prueba

```bash
deno task build          # compila y escribe el bloque de precarga de la página
deno task check          # typecheck (incluye `view/`)
deno task test:e2e       # e2e (W-E2E-AT-01/02/03)
deno task test:all       # el gate entero
```

La página: `view/audit-trail/index.html`. Con `deno task serve`:
`http://127.0.0.1:4300/view/audit-trail/index.html`.

## Contrato

1. **En `view/` solo vistas**: aquí hay `index.html` (la página) y este `README.md` (su contrato).
2. **Los datos entran por DER** (el motor de navegador), nunca por un mock suelto.
3. **Los colores salen de los tokens `--iswc-*`**: el SCSS del componente no fija colores.
4. **Una pieza por web component**: no se arma HTML suelto para tapar un hueco.
