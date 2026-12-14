---
title: view/editores — los componentes que dibujan y dejan editar
tags: [iswc-diagrams, view]
aliases: [editores]
---

# view/editores — los componentes que dibujan y dejan editar

Los **editores**: un diagrama que además se puede modificar con el ratón. Hoy hay uno, el editor del
diagrama entidad-relación.

```
view/editores/
├── index.html          ← esta página: el índice de la vista (qué hay y cómo se usa)
└── README.md           ← alcance y contrato (este archivo)

src/js/components/iswd/editores/ ← <tag>.ts + .scss + .md + .json del editor
view/demo/editores/index.html        ← el playground de la vista (el editor, con su ejemplo)
```

| Dentro | Fuera |
| --- | --- |
| La edición sobre el diagrama (selección, arrastre, conexión) | El dibujo de los diagramas: es de la vista `vistas` |
| El editor como componente (`iswd-er-editor`) | El estado del documento: lo guarda quien lo monta (el estudio) |

- **Registro**: el tag de esta vista está en `VIEW_TAGS.editores` de `src/js/kit-tags.ts`; el build lo
  publica en `dist/cdn/js/components/iswd/editores/`.
- **Contrato**: el editor monta el diagrama que edita (`iswd-er-diagram`), así que recibe el mismo
  `payload` que él y devuelve los cambios por eventos.
- **Galería**: el editor tiene su ficha y su línea en `view/demo/manifest.json`.
- **Pruebas**: el contrato de la estructura (vistas y playground), en `agents/tests/vistas/vistas-y-demo.test.ts`; el
  comportamiento del ER, en `agents/tests/diagramas/`.

Lo que **no** se hace aquí: la app que guarda el documento ni la navegación. Quien monta el editor
decide qué hacer con lo que cambia.
