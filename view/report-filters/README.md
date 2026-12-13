# Vista `report-filters`

> Vista aislada (QA) de la **barra de filtros de los reportes**: el rango, el local, el canal, el usuario y el turno
> (fase 3 del plan de crafting, ola 9, componente `iswc-report-filters`).

## Qué es

La página de pruebas del componente `<iswc-report-filters>`. Es el filtro común de las pantallas de reportes:

| Pieza | Qué pinta |
|---|---|
| `iswc-report-filters` | La barra: el periodo (con su rango) y una dimensión por cada una (local, canal, usuario y turno). |
| `iswc-select` | El desplegable de cada dimensión (con la opción «Todos»). |
| `iswc-date-range-picker` | El rango de fechas a mano, dentro del popover del kit (no empuja la barra). |
| `iswc-popover` | La capa flotante del calendario (la del kit). |
| `iswc-code` | El registro de lo que emite el componente: el JSON, un evento por bloque y con una clave por linea (con `wrap`, sin scroll horizontal). |
| El resumen | Cuántos filtros hay y cuáles son (`aria-live`). |

No inventa nada: el componente es el del plugin (`src/js/components/iswdt/data/report-filters.ts`).

## Los datos

Los siembra el **motor de navegador de DER** (IndexedDB, con `localStorage` como respaldo), importado por
CDN con el SHA pineado (el alias `@der/navegador` lo pone el import map del build):

- entidad `locales`: `id`, `nombre`, `zona`.
- entidad `canales`: `id`, `nombre`.
- entidad `usuarios`: `id`, `nombre`, `rol`.
- entidad `turnos`: `id`, `nombre`.

La página lee las filas del motor y las pasa a la barra por sus atributos (`locales` + `local-labels`, y así
las demás): los ids y los nombres visibles van en paralelo y en el mismo orden.

## Qué se ve (todos los estados)

- La barra **completa**: rango, local, canal, usuario y turno (con el canal `pos` ya elegido).
- La barra **reducida**: solo el rango y el local (una dimensión sin opciones no se pinta).
- La barra **sin dimensiones**: solo el periodo y el rango.
- La barra **sin rango** (periodo «Personalizado» sin fechas): el disparador del rango se ve como un placeholder
  (gris); en cuanto hay rango, el valor va con el color de texto normal.
- El **registro** de lo que emite el componente (`iswc-report-filters-change`), en el bloque de codigo del kit.

## Cómo se prueba

```bash
deno task build          # compila y escribe el bloque de precarga de la página
deno task check          # typecheck (incluye `view/`)
deno task test:e2e       # e2e (W-E2E-RF-01/02/03/04/05/06/07)
deno task test:all       # el gate entero
```

La página: `view/report-filters/index.html`. Con `deno task serve`:
`http://127.0.0.1:4300/view/report-filters/index.html`.

## Contrato

1. **En `view/` solo vistas**: aquí hay `index.html` (la página) y este `README.md` (su contrato).
2. **Los datos entran por DER** (el motor de navegador), nunca por un mock suelto.
3. **Los colores salen de los tokens `--iswc-*`**: el SCSS del componente no fija colores.
4. **Una pieza por web component**: no se arma HTML suelto para tapar un hueco.
