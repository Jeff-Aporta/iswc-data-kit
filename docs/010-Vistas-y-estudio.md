---
title: Las vistas del kit de datos
Estado: vigente
Autor: Jeff Aporta
tags: [iswc-diagrams, docs, vistas]
aliases: [vistas, estudio]
---

# Las vistas del kit de datos

Este repo es un **plugin** del kit `iswc-base`: publica componentes `iswd-*` que cualquier app carga con
`iswcLoader.loadPlugin`. Sus "vistas" son las carpetas de `view/`, y cada una se abre por su
`index.html` y se documenta en su `README.md`.

| Vista | Qué es | Página | Componentes |
| --- | --- | --- | --- |
| `vistas` | los que **dibujan**: cada diagrama es un tag que recibe el JSON y pinta un SVG | [`view/vistas/index.html`](../../view/vistas/index.html) | 17 diagramas + `iswd-diagram-lightbox` |
| `editores` | los que además **dejan editar** con el ratón | [`view/editores/index.html`](../../view/editores/index.html) | `iswd-er-editor` |
| `estudio` | la app que **abre un diagrama por enlace** (`?kind=` y `json=` en base64url), en modo visor o editor | [`view/estudio/index.html`](../../view/estudio/index.html) | — (monta los de las otras dos) |
| `panel` | el shell de los componentes de datos (indicadores, tabla y metadatos) | [`view/panel/index.html`](../../view/panel/index.html) | `iswdt-panel` |

## Las páginas de prueba (QA)

Cada componente que se mejora trae su **página aislada** en `view/<tag>/index.html`: es donde se ven
sus estados y variantes, con los datos sembrados por el motor de navegador de DER. El índice:

| Página | Componente | Qué se ve |
| --- | --- | --- |
| [`view/kanban/index.html`](../../view/kanban/index.html) | `iswc-kanban` + `iswc-kanban-card` | la comanda: sus ítems con la nota de cocción y el bloqueo por grupo (la tarjeta no avanza si su grupo no está completo) |
| [`view/trace-log/index.html`](../../view/trace-log/index.html) | `iswc-trace-log` | la bitácora de webhooks: el estado HTTP de cada llamada, su carga útil y su resultado |
| [`view/report-filters/index.html`](../../view/report-filters/index.html) | `iswc-report-filters` | la barra de filtros de los reportes: el rango, el local, el canal, el usuario y el turno, y el conjunto de filtros aplicados |
| [`view/bulk-clone-progress/index.html`](../../view/bulk-clone-progress/index.html) | `iswc-bulk-clone-progress` | el progreso de la clonación masiva entre locales: la clonación en curso con su avance y el historial con su estado |
| [`view/stock-count/index.html`](../../view/stock-count/index.html) | `iswc-stock-count` | la toma de inventario: el conteo por insumo, la diferencia con la existencia y el ajuste que la corrige |
| [`view/export-bar/index.html`](../../view/export-bar/index.html) | `iswc-export-bar` | la barra que exporta el conjunto filtrado a CSV y a Excel, con el estado de la descarga |
| [`view/audit-trail/index.html`](../../view/audit-trail/index.html) | `iswc-audit-trail` | la trazabilidad de los movimientos: quién los hizo, cuándo, qué cambió y desde qué local, con los filtros por local, por usuario y por acción |
| [`view/stock-level/index.html`](../../view/stock-level/index.html) | `iswc-stock-level` | el nivel de stock de un insumo: la cantidad, el mínimo, el aviso y la unidad de medida, con su estado |
| [`view/receiving-sheet/index.html`](../../view/receiving-sheet/index.html) | `iswc-receiving-sheet` | el ingreso de mercadería: el reparto de las líneas de la factura entre bodegas y el stock que queda en cada una |

## El contrato que comparten

1. Un diagrama es un **JSON** (`payload`) validado contra un esquema Zod de
   `src/js/consts/schemas/`. Un diagrama que no valida avisa por consola y no se pinta.
2. Cada componente tiene sus **cuatro archivos** (`.ts`, `.scss`, `.md`, `.json`) y su línea en la
   galería (`view/demo/manifest.json`).
3. Los tags se declaran **una sola vez**, en `src/js/kit-tags.ts` (`VIEW_TAGS.vistas` y
   `VIEW_TAGS.editores`), y el build los publica en `dist/cdn/view/<vista>/components/`.
4. El estudio (`view/estudio/`) es el que **monta** los componentes: el visor los pinta, el editor los
   deja cambiar y el JSON en vivo se puede compartir por enlace.

## Dónde está cada cosa

- **Contrato y estado de cada vista**: su `README.md` (`view/<vista>/README.md`).
- **Doc de cada componente**: `view/<vista>/components/<tag>.md` (con su ficha `.json` al lado).
- **Esquemas del JSON**: `src/js/consts/schemas/`.
- **Lógica compartida** (specs, layout, routing, temas): `src/js/diagrams/`.
- **Cómo se construye y se publica**: [`docs/010-General/010-Que-es.md`](../010-General/010-Que-es.md)
  y el `README.md` de la raíz.

## Qué NO es una vista aquí

`view/demo/` es la **galería** (el catálogo de componentes), no una vista. Está fuera de la espina documental y no se indexa en este `docs/`.
