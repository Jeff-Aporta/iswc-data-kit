---
tag: iswc-db-explorer
tags:
  - iswc-db-explorer
category: data
status: public
source: ./db-explorer.ts
style: ./db-explorer.scss
preview: ./db-explorer.json
---
# `<iswc-db-explorer>`

## Propósito

Una base de datos para mirarla: sus tablas, las filas de cada una, sus columnas y el diagrama que las une. Solo lee.

## Cuándo usarlo

Para que quien administra un sistema revise su base sin salir de la app.

## Cuándo no usarlo

- Para los registros de un módulo: [`<iswc-data-grid>`](data-grid.md).
- Para un diagrama suelto: [`<iswd-er-diagram>`](../../iswd/vistas/iswd-er-diagram.md).

## Importación

```js
import './db-explorer.js';
```

## Ejemplo mínimo

```js
explorer.databases = [{ name: 'tienda', tables: [{ name: 'clientes', rows: 2, columns: [{ name: 'id', type: 'TEXT', key: true }], relations: [] }] }];
explorer.addEventListener('iswc-db-query', async (e) => { explorer.page = await rowsOf(e.detail); });
```

## API

### Atributos y propiedades

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `databases` | json | `{ name, bytes, tables: [{ name, rows, bytes, columns: [{ name, type, key, nullable, secret }], relations: [{ column, table, targetColumn, declared }] }] }[]`. |
| `page` | json | Las filas de la tabla abierta traídas hasta ahora: `{ columns, rows, total }`. |
| `more` | boolean | Quedan más: al llegar al final sale `iswc-db-more`. |
| `loading` | boolean | Se están trayendo. |

### Slots

No tiene.

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-db-query` | `{ database: string; table: string; sort: string; text: string }` | no |
| `iswc-db-more` | `{ database: string; table: string }` | no |

<!-- /eventos -->

`sort` es la columna, con `-` delante si es descendente. Vacío: el orden de la tabla.

### Métodos y propiedades públicas

Los de la base.

### CSS parts

| Part | Uso |
| --- | --- |
| `base`, `tables`, `table` | El explorador, la lista de tablas y la tabla abierta. |
| `grid`, `cell`, `diagram` | Las filas, el valor entero de una celda y el diagrama. |

### Custom states

No tiene.

### CSS custom properties

| Propiedad | Uso |
| --- | --- |
| `--iswc-db-explorer-height` | El alto. Por defecto, `40em`; en pantalla estrecha crece con lo que lleva. |
| `--iswc-db-explorer-bg` | El fondo de la cabecera fija de las columnas. Por defecto, `--iswc-bg`. |

## Comportamiento

- Tocar una celda enseña su valor entero; un JSON guardado como texto sale con sangría.
- El diagrama empieza por la tabla abierta y sus vecinas; «Toda la base» enseña solo las llaves, con un tono por prefijo del nombre, a tamaño real y desde la tabla abierta, y omite (y lo dice) las líneas hacia las tablas que casi todas usan.
- Una relación que la base no hace cumplir va punteada. Tocar una tabla del diagrama la abre.
- Al cambiar `databases` se rehace el diagrama sin perder la tabla abierta.

## Dependencias y componentes relacionados

- [`<iswc-data-grid>`](data-grid.md), [`<iswd-er-diagram>`](../../iswd/vistas/iswd-er-diagram.md) e `<iswc-icon>`.

## Accesibilidad

- La tabla abierta lleva `aria-current`; el valor de una celda se anuncia.

## Errores comunes

- Mandar el valor de una columna secreta: `secret` solo lo rotula. Quien da los datos no debe incluirlo.

## Reglas para LLM

- Solo lee: no le agregues edición ni consultas libres.

## Fuentes

- `./db-explorer.ts` · `./db-explorer.scss` · `./schemas/db-explorer.schemas.ts` · `./utils/db-explorer.ts`
- Preview: `./db-explorer.json`
