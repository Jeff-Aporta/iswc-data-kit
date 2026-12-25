---
title: agents/tests/diagramas — los diagramas
tags: [iswc-diagrams, tests]
aliases: [README, readme]
---

# agents/tests/diagramas — los diagramas

Los diagramas (flujo, clases, estados, ER, Gantt, sankey…) y su contrato: el payload que
entienden, el SVG que dibujan y los estilos que comparten.

## Como se escriben

- Un archivo por diagrama (`flowchart-iswc.test.ts`).
- Los diagramas comparten el lienzo (`src/styles/_kit.scss`): si cambia, cambia para todos.
- El payload de ejemplo vive en `agents/tests/fixtures/`.

## Guardianes

- `tests/gobernanza/scss-simple.test.ts` — el lienzo del diagrama no se copia a mano.
- `agents/tests/diagramas/diagram-styles-layout.test.ts` — el tema y el layout.
- `agents/tests/diagramas/visor-lightbox.test.ts` — el visor ampliado es UNA pieza: el `<iswc-lightbox>` del núcleo
  (el visor de diagramas es un uso suyo; en el repo no hay copia de su piel ni de sus contratos).
- `agents/tests/e2e/visor-lightbox.test.ts` — en navegador: el visor abre, hace zoom y desplaza (los del genérico).

- `agents/tests/e2e/diagramas-animacion-ficha-src.test.ts` — en Edge: animación por defecto (tortuga de puntos + flujo) en ER,
  flowchart, vectorFlow, secuencia y componentes; `animate="off"`/reduced-motion; SVG exportado animado como `<img>`; hover con
  `description`; pulsación larga táctil (modal); `src` (directo, envoltorio, error visible).
- `agents/tests/e2e/visor-src-local.test.ts` — en Edge: el enlace «Interactivo» de una hoja de plugin de los docs servidos en
  local abre el visor (`?kind=er&src=http://localhost:<puerto>/…json`) y dibuja el diagrama; un `src` de un origen ajeno se
  sigue rechazando.

## Cajas negras de navegador

Las que renderizan de verdad (A8, T4, L3) usan **Edge headless**, el navegador de pruebas del repo
(`agents/tests/_shared/navegador.ts`; nunca el Chrome del usuario ni el Chromium de Playwright). En una máquina
**sin Edge** no se pueden hacer: la prueba se **salta con el motivo visible** en el reporte (`skip`), no es
un fallo del código. Con Edge, la caja negra corre de verdad.
