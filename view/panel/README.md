# Vista `panel`

> Vista propia de la LIB `iswc-datos`: los componentes de datos (indicadores, tabla y metadatos)
> montados juntos en un panel. Es la pagina aislada de QA visual y funcional del plugin.

## Que es

La vista `panel` es un **shell** (`<iswdt-panel>`) que compone los componentes que ya publica la LIB:

| Pieza | Componente | Que pinta |
|---|---|---|
| Indicadores | `iswc-stat-group` | La fila de KPIs. |
| Tabla | `iswc-data-grid` | Las columnas y las filas. |
| Metadatos | `iswc-meta-list` | Los grupos de clave → valor. |

No inventa nada: los schemas son los de la LIB (`src/js/components/iswdt/data/schemas/`).

## Alcance

**Dentro de la vista**: el shell `<iswdt-panel>`, sus datos (schema + muestra) y sus dos paginas
(la vista y su demo aislada).

**Fuera de la vista**: los componentes de la LIB (viven en `src/js/components/iswdt/data/`), la
galeria compartida (`view/demo/`) y el nucleo del kit.

## Estructura

```
view/panel/
├── index.html          ← la vista aislada (QA): carga el shell y le pasa la muestra
└── README.md           ← este documento (el contrato de la vista)

view/demo/panel/index.html                    ← el playground de la vista (prop `datos` y JSON hijo)
src/js/components/iswdt/panel/            ← el shell `<iswdt-panel>` (`.ts` + `.scss` + `.md` + `.json`)
src/js/components/iswdt/panel/muestras.ts ← el dominio sin DOM: los datos de ejemplo
```

## Contrato

1. **Los datos entran por dos caminos**: la prop `datos` o un `<script type="application/json">` hijo.
   Los dos se parsean con Zod (`src/js/consts/schemas/panel.schemas.ts`): lo que no encaja se descarta, no se inventa.
2. **El shell no interactua**: no emite eventos. Los de la tabla (ordenar, filtrar, elegir) son de
   `iswc-data-grid` y suben desde ella.
3. **Una pieza por web component**: no se arma HTML suelto en la vista ni en el shell.
4. **Los colores salen de los tokens `--iswc-*`**: el SCSS del shell no fija colores.

## Que no hacer

- No meter un componente de otra vista en esta (una vista no importa componentes de otra).
- No duplicar los schemas de los componentes: se importan.
- No anadir markup suelto a `index.html` para tapar un hueco: el shell es el que compone.

## Como se prueba

```bash
deno task build          # compila el shell y escribe el bloque de precarga de las dos paginas
deno task check          # typecheck (incluye `view/`)
deno task test:all       # el gate entero
```

Para verla en el navegador: `deno task serve` y abrir
`http://127.0.0.1:4300/view/panel/index.html` (y `.../view/demo/panel/index.html`).

## Registro

La vista esta en `src/js/kit-tags.ts` (`VIEW_TAGS.panel`) y sus paginas en `src/utils/build.ts`
(`opts.html`). El shell tiene su demo en la galeria compartida (`view/demo/manifest.json`).
