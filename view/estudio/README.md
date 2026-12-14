---
title: view/estudio — el visor y el editor de diagramas
tags: [iswc-diagrams, view]
aliases: [estudio, diagram-studio]
---

# view/estudio — el visor y el editor de diagramas

El **estudio** es la app que abre un diagrama por enlace. Comparte el contrato con el resto de
componentes del plugin: un diagrama es un JSON (el `payload`) y un `kind` (qué tipo de diagrama es).

```
view/estudio/
├── index.html          ← esta página: el índice de la vista (qué hay y cómo se abre)
└── README.md           ← alcance y contrato (este archivo)

view/demo/estudio/                 ← el playground del estudio
├── index.html                ← la vista aislada del estudio (los diagramas, con su ejemplo)
├── view.html                 ← el VISOR: abre el diagrama y no lo deja editar
└── edit.html                 ← el EDITOR: abre el diagrama, edita el JSON en vivo y lo comparte

src/styles/estudio.scss              ← estilos de las dos páginas
src/js/components/iswd/estudio/       ← doc y ficha `iswc-preview/v1` de las páginas del estudio
```

| Dentro | Fuera |
| --- | --- |
| Abrir un diagrama por enlace (`?kind=` y `json=` en base64url) | El dibujo de los diagramas: es de la vista `vistas` |
| El modo visor y el modo editor | La edición del ER: es del editor `iswd-er-editor` (vista `editores`) |
| Compartir el diagrama por enlace | El catálogo de componentes: es la galería (`view/demo/`) |

- **Shell**: no hay shell propio; las dos páginas montan `bootDiagramStudio('view'|'edit')` de
  `src/js/diagrams/utils/diagram-studio.ts`.
- **Contrato de la URL**: `kind` es el tipo de diagrama (ver la tabla de `index.html`) y `json` es el
  documento del diagrama codificado en base64url. El visor y el editor comparten ambos.
- **Registro**: los dos módulos que usa el estudio están declarados en `src/js/kit-tags.ts`
  (`VIEW_TAGS.vistas` y `VIEW_TAGS.editores`), y las páginas se construyen en `src/utils/build.ts`
  (la lista `html`).
- **Pruebas**: el contrato del JSON y de la URL, en `agents/tests/diagramas/`; el build de las páginas, en el
  gate (`deno task test:all`).

Lo que **no** se hace aquí: lógica de dibujo, esquemas de los diagramas ni componentes nuevos. Eso
vive en `src/js/diagrams/` (compartido) y en `src/js/components/iswd/vistas/` y `src/js/components/iswd/editores/` (componentes).
