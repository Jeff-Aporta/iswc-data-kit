---
tag: iswd-diagram-view-app
tags:
  - iswd-diagram-view-app
category: diagrams
status: public
source: ./utils/diagram-studio.ts
preview: ./diagram-view-app.json
---
# `<iswd-diagram-view-app>`

## Propósito

Página que abre cualquier diagrama por enlace, sin editarlo: `view/demo/estudio/view.html?kind=<kind>&json=<base64url>` o, con el JSON por dirección, `?kind=<kind>&src=<url del json>`. Publicada en CDN: `dist/cdn/view/demo/estudio/view.html`.

## Importación

Es una página: no se importa. Se abre por enlace en `view/demo/estudio/view.html` (y en `dist/cdn/view/demo/estudio/view.html` por CDN).

## Ejemplo mínimo

```html
<a href="view/demo/estudio/view.html?kind=flowchart&src=ejemplo-flowchart.json">Abrir diagrama</a>
```

## Cuándo usarlo

- Compartir un diagrama de solo lectura por enlace.

## Cuándo no usarlo

- Incrustar un diagrama en una vista: usa su tag (`iswd-flowchart`, `iswd-gantt`…).
- Editarlo: `iswd-diagram-edit-app`.

## API

| Parámetro | Valor |
| --- | --- |
| `kind` | Tipo de diagrama: `flowchart`, `sequence`, `class`, `state`, `er`, `block`, `component`, `mindmap`, `gantt`, `timeline`, `org-chart`, `sankey`, `quadrant`, `venn`, `usecase`, `swimlane`, `journey`. |
| `json` | Documento del diagrama en base64url. |
| `src` | URL del JSON del diagrama (el visor hace `fetch`). Tiene prioridad sobre `json`. Debe ser del mismo origen, de un origen de desarrollo local (`localhost`, `127.0.0.1` o `*.localhost`, con http o https) o de `cdn.jsdelivr.net`, `raw.githubusercontent.com` o `jeff-aporta.github.io` (https). |

No es un custom element: la entrada documenta la página y su contrato de URL. No tiene `.ts` ni `.scss` propios; el código vive en `utils/diagram-studio.ts`.

## Comportamiento

Lee `kind` y `json` de la URL y pinta el diagrama de solo lectura. Con `src`, valida `kind` (lista blanca de los 17 tipos; uno desconocido es error, no se cae al primero) y el origen de `src`, descarga el JSON (debe ser un objeto o una lista, como la de org-chart) y lo monta. Los orígenes de desarrollo local (`localhost`, `127.0.0.1` y `*.localhost`) se admiten para que el botón «Interactivo» de una hoja de los docs locales abra el diagrama; el resto de orígenes ajenos se siguen rechazando. Si algo falla muestra un mensaje legible (`.studio-error`, `role=alert`) y no monta ningún componente. La lógica pura vive en `utils/diagram-src.ts`.

## Accesibilidad

Hereda la accesibilidad del tag de diagrama que muestra. Al incrustarla en un `iframe`, ponle `title`.

## Reglas para LLM

- No es un custom element: no escribas `<iswd-diagram-view-app>`.
- `json` va en base64url; `src` va como URL (codifícala con `encodeURIComponent`).

## Fuentes

- [`./utils/diagram-studio.ts`](./utils/diagram-studio.ts)
- [`../../../diagrams/utils/diagram-src.ts`](../../../diagrams/utils/diagram-src.ts)
- [`diagram-view-app.json`](./diagram-view-app.json)
