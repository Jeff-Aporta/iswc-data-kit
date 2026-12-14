---
title: view/vistas — los componentes que dibujan diagramas
tags: [iswc-diagrams, view]
aliases: [vistas, diagramas]
---

# view/vistas — los componentes que dibujan diagramas

Los **componentes que dibujan**: cada diagrama es un tag `iswd-*` que recibe un `payload` (el JSON del
diagrama) y pinta un SVG. No editan nada: el que edita es el `iswd-er-editor` de la vista `editores`.

```
view/vistas/
├── index.html          ← esta página: el índice de la vista (qué hay y cómo se usa)
└── README.md           ← alcance y contrato (este archivo)

src/js/components/iswd/vistas/   ← <tag>.ts + .scss + .md + .json de cada diagrama (18 en total)
view/demo/vistas/index.html           ← el playground de la vista (cada diagrama, con su ejemplo)
```

| Dentro | Fuera |
| --- | --- |
| Los 17 diagramas y el visor a pantalla completa (`iswd-diagram-lightbox`) | El estudio que los abre por enlace: es la vista `estudio` |
| El SVG, el layout y los temas de cada diagrama | El JSON de ejemplo: lo pone la ficha (`iswc-preview/v1`) y el estudio |
| La API del componente (`payload`, atributos, eventos) | La edición del ER: es de la vista `editores` |

- **Registro**: los tags de esta vista están en `VIEW_TAGS.vistas` de `src/js/kit-tags.ts`; el build
  los publica en `dist/cdn/js/components/iswd/vistas/`.
- **Contrato**: cada componente recibe el diagrama como `payload` (prop o JSON en el light DOM) y lo
  valida contra su esquema Zod (`src/js/consts/schemas/`). Un diagrama que no valida avisa por consola y
  no se pinta.
- **Galería**: cada componente tiene su ficha y su línea en `view/demo/manifest.json`.
- **Pruebas**: el contrato de la estructura (vistas y playground), en `agents/tests/vistas/vistas-y-demo.test.ts`; el
  comportamiento de cada diagrama, en `agents/tests/diagramas/`.

Lo que **no** se hace aquí: el shell de una vista, la navegación o el estado de la aplicación. Un
componente de esta vista se pinta y avisa; quien lo monta es el estudio u otra app.
