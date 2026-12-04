---
title: Qué es iswc-diagrams
Estado: vigente
Autor: Jeff Aporta
tags: [docs, general]
aliases: [que es, general]
---

# Qué es iswc-diagrams

Diagramas de web components (vanilla, sin framework) para el ecosistema ISWC: flujo, secuencia, clases, estados, ER,
componentes, bloques, Gantt, línea de tiempo, mapa mental, org chart, Sankey, cuadrantes, Venn, casos de uso, carriles
y mapa de recorrido.

Es un **plugin** del kit [iswc-base](https://github.com/Jeff-Aporta/is-webcomponents): publica los tags `iswd-*` que
cualquier app carga con `iswcLoader.loadPlugin` (el contrato es `dist/cdn/plugin.json`). Los **gráficos** (`iswc-chart`,
`iswc-maps`, `iswc-heatmap`…) también viven aquí: salieron del kit y esta lib los publica.

## Las tres vistas

| Vista | Qué es |
|---|---|
| [`view/vistas/`](../../view/vistas/README.md) | los componentes que **dibujan**: 17 diagramas y el visor `iswd-diagram-lightbox` |
| [`view/editores/`](../../view/editores/README.md) | los que además **dejan editar**: `iswd-er-editor` |
| [`view/estudio/`](../../view/estudio/README.md) | la app que **abre un diagrama por enlace** (`?kind=` y `json=` en base64url), en modo visor o editor |

Detalle: [las tres vistas](../020-Vistas/010-Vistas-y-estudio.md).

## Cómo se usa

```js
import { iswcLoader as L } from 'https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@<sha-del-kit>/dist/cdn/core/loader.min.mjs';

await L.loadPlugin({
  app: 'diagrams',
  repo: 'Jeff-Aporta/iswc-diagrams',
  sha: '<commit de 40 hex de este repo>',   // pin obligatorio (nunca main ni rutas locales)
  prefijo: 'iswd-',
  tags: ['iswd-flowchart'],                 // opcional; sin él solo se registran
});
// <iswd-flowchart><script type="application/json">{ "flowchart": { … } }</script></iswd-flowchart>
```

## Cómo se trabaja aquí

| Comando | Qué hace |
|---|---|
| `deno install` | dependencias (npm por `deno.json`; sin `package.json`) |
| `deno task icons` | baja a `assets/iconify/<set>/<n>.svg` los íconos que pinta la app (va dentro del build) |
| `deno task build` | icons + SCSS + `src/` + `view/` → `dist/cdn/` (con `?v=<hash>` y el registrador) |
| `deno task dev` | el build en vigilancia |
| `deno task serve` | sirve el repo en `http://127.0.0.1:4310/` (la galería, en `/view/demo/`) |
| `deno task check` | el typecheck (`deno check src/js/ view/`) |
| `deno task pin` | el inventario de pines: un solo SHA de 40 hex, sin refs mutables |
| `deno task pin --nuevo=<sha40\|ultimo>` | sube el pin del kit; después `deno task vendor:ISWC` y `deno task vendor:scss` |
| `deno task test:all` | **la bateria completa**: build → check → pin → test:health → test:e2e (cooldown x600) |
| `deno task sync:entregable` | copia el entregable, solo si el gate esta en verde |

**Hecho = `deno task test:all` en verde.**

## Qué manda

- [`AGENTS.md`](../../AGENTS.md) (en la raíz): el índice maestro, sin huérfanos.
- [El índice de la documentación](../README.md).
- [El estándar de estructura](../../agents/specs/estandar-homogenizacion.md): `docs/`, `agents/` y `AGENTS.md`.
- Las specs (el QUÉ) están en [`agents/specs/`](../../agents/specs/README.md); los runbooks (el CÓMO), en
  [`agents/runbooks/`](../../agents/runbooks/README.md).
