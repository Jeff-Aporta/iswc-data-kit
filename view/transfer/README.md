# Vista `transfer`

> Pagina de prueba del componente `<iswc-transfer>`: el traspaso con sus filtros (por turno y por tipo
> de movimiento) y el traspaso entre locales (origen y destino en locales distintos). Es la pagina aislada
> de QA visual y funcional del componente.

## Que es

La vista `transfer` es la **pagina de prueba** del componente de traspaso:

| Pieza | Componente | Que pinta |
|---|---|---|
| Traspaso | `iswc-transfer` | Las dos listas (origen y destino) con sus filtros. |
| Item | `iswc-transfer-item` | Un movimiento de caja, con su turno y su tipo. |
| Traspaso entre locales | `iswc-transfer` | Las dos listas, cada una de su local (con sus desplegables). |
| Item de local | `iswc-transfer-item` | Una existencia, con el local donde esta. |

Los movimientos se siembran con el **motor de navegador de DER** (IndexedDB, con `localStorage` como
respaldo), importado por CDN con el SHA pinado (`@der/navegador`). El componente no guarda nada: el
traspaso vive en los atributos de sus items (`selected`).

## Alcance

**Dentro de la vista**: los cuatro casos de la pagina (el filtro por turno y tipo, el tope del destino
con un item bloqueado, la variante sin chrome y el traspaso entre locales) y el registro de los eventos del
componente.

**Fuera de la vista**: el componente (vive en `src/js/components/iswdt/data/transfer.ts`), la galeria
compartida (`view/demo/`) y el nucleo del kit.

## Estructura

```
view/transfer/index.html          ← la pagina de prueba (aislada)
view/demo/transfer/index.html           ← su playground en la galeria
src/js/components/iswdt/data/      ← el componente (`transfer.ts` + `transfer.scss` + `transfer.md` + `transfer.json`)
```

## Contrato

1. **Los items llevan los datos del filtro**: cada `<iswc-transfer-item>` trae sus atributos
   (`turno`, `tipo`…); el padre declara cuales filtran con `filter-attributes`.
1 bis. **Los items del traspaso entre locales llevan su local** (atributo `local`): el padre declara los
   locales con `locales` (y sus nombres con `local-labels`) y el local de cada panel con `source-local` y
   `target-local`.
2. **El filtro es del padre**: el componente pinta un desplegable por atributo y filtra las dos listas.
3. **Los textos salen por `t()`**: los del componente, en su diccionario (`core/localize` del kit).
4. **Los colores salen de los tokens `--iswc-*`**: el SCSS del componente no fija colores.

## Que no hacer

- No meter datos de una app en la pagina: la pagina siembra datos de ejemplo, el app trae los suyos.
- No anadir markup suelto para tapar un hueco: el componente es el que compone sus dos listas.
- No guardar el estado del traspaso en la pagina: el traspaso vive en los items.

## Como se prueba

```bash
deno task build          # compila el componente y escribe el bloque de precarga de las dos paginas
deno task check          # typecheck (incluye `view/`)
deno task test:all       # el gate entero
```

Para verla en el navegador: `deno task serve` y abrir
`http://127.0.0.1:4300/view/transfer/index.html` (y `.../view/demo/transfer/index.html`).

## Registro

La vista esta en `src/js/kit-tags.ts` (`VIEW_TAGS.transfer`) y sus paginas en `src/utils/build.ts`
(`opts.html`). El componente tiene su demo en la galeria compartida (`view/demo/manifest.json`).
