---
title: runbooks — tareas aprendidas de este repo
tags: [iswc-diagrams, runbooks]
aliases: [README, readme]
---

# runbooks — tareas aprendidas de este repo

Runbooks = encargos repetibles ya resueltos, escritos para que **cualquier modelo** los ejecute igual
(estándar de agentes, `dsh-perfiles/specs/estandar-agentes.md` §5). Cada uno: pasos numerados, un script por acción,
verificación explícita, qué hacer si falla, rutas PC/VPS e informe de formato fijo.

| Runbook | Cuándo usarlo | Scripts |
| --- | --- | --- |
| [[gate-verde-iswc|gate-verde-iswc.md]] | El gate del repo sale rojo: el typecheck ve el kit `iswc-base` **sin tipos** (import map que no resuelve los `.ts`) o las cajas negras de navegador fallan porque **no hay Edge** en la máquina. | [`scripts/gate-verde-iswc/import-map.mjs`](scripts/gate-verde-iswc/import-map.mjs) · [`scripts/gate-verde-iswc/navegador.mjs`](scripts/gate-verde-iswc/navegador.mjs) |

## Reglas de todos los runbooks

- Un script por acción, con salida JSON y códigos `0 ok / 1 error / 2 datos inválidos`.
- Cada paso dice cómo se **verifica** y **qué hacer si falla**.
- Rutas por equipo (PC / VPS) en una tabla.
- Informe final con formato fijo y la última línea `[[ENCARGO TERMINADO]]`.
- Limpieza al terminar: los temporales se borran; nunca se abren ventanas, el explorador ni carpetas.
