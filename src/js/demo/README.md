---
title: demo · lo que la galería añade al shell del kit
tags: [iswc-diagrams, src]
aliases: [README, readme]
---

# demo · lo que la galería añade al shell del kit

La galería es la SPA del kit (`<iswc-doc-demo>` + `montarGaleria`): una ficha por
componente y el estado en `?s=`. Aquí vive lo que la **app** le añade al shell
compartido. Nada de esto se reimplementa: el interruptor es un `iswc-switch` del
kit y el estado usa el mismo formato `?s=` que la galería del kit.

## Módulos

| Fichero | Qué hace |
|---|---|
| [`estado-galeria.ts`](estado-galeria.ts) | El `?s=` de la app: leer y guardar el estado (mismo formato que el kit: JSON en base64url). |
| [`estilo-diagrama.ts`](estilo-diagrama.ts) | El interruptor de **estilo** de los diagramas: `paradigm` (el de Visual Paradigm, antes `insoft`) o el estilo por defecto. |

## El interruptor de estilo

- Vive en la barra de herramientas del shell (`#estiloDiagrama`), junto al botón
  de compactar paneles.
- **Encendido** → todos los `iswd-*` de la ficha reciben `diagram-style="paradigm"`.
  **Apagado** → se lo quitan (vuelven al estilo por defecto, el de los tokens de la
  página).
- El `diagram-style` gana al atributo heredado `theme`: el cambio se ve en todos
  los diagramas de la ficha, también en los que la ficha declara con `theme`.
- El estado viaja en `?s=` (clave `estilo`), así que un enlace con el estilo
  elegido abre la galería con ese estilo.

## Nombre del estilo

`paradigm` es el nombre canónico del estilo visual de los diagramas (S-D7 del
kit: el de Visual Paradigm). El nombre viejo `insoft` sigue valiendo por alias
deprecado (resuelve al mismo estilo y avisa por consola) y `iswc` —el nombre
interno de antes— resuelve en silencio. El registro y los alias viven en
[`../diagrams/utils/diagram-styles.ts`](../diagrams/utils/diagram-styles.ts) y
[`../diagrams/utils/theme.ts`](../diagrams/utils/theme.ts).

## Documentos relacionados

- [[transversales/iswc-full/base/iswc-diagrams/src/js/diagrams/README|../../diagrams/README.md]] — los diagramas (los `iswd-*`).
- [[transversales/iswc-full/base/iswc-diagrams/agents/specs/README|../../../agents/specs/README.md]] — las specs de la app.
