---
title: Los runbooks (el CÓMO)
Estado: vigente
Autor: Jeff Aporta
tags: [agents, runbooks]
aliases: [runbooks]
---

# Los runbooks (el CÓMO)

Los **runbooks** describen el CÓMO: los encargos repetibles ya resueltos, con pasos numerados, verificación por paso y qué hacer si falla.

> El estándar completo: `estandar-homogenizacion.md` del repo `dsh-homogenize` (`agents/specs/estandar-homogenizacion.md`): es la fuente única de la estructura del estudio.

## Los runbooks

| Runbook | Para qué sirve |
| --- | --- |
| [gate-verde-iswc](gate-verde-iswc.md) | Dejar el gate de una app ISWC en verde cuando el typecheck ve el kit sin tipos (import map) y cuando las cajas negras de navegador fallan por no haber Edge. |
| [plugin-vistas-rutas](plugin-vistas-rutas.md) | Publicar en el `plugin.json` de una app ISWC sus vistas, su layout y sus rutas, y dejar el SHA del plugin pineado en el registro del kit. |
| [comanda-kanban-qa](comanda-kanban-qa.md) | Mejorar un componente del kit con su página de QA (`view/<tag>/index.html`, datos por DER) y su e2e headless (también sin red: el CDN se sirve desde los clones locales en su SHA pineado). |
| [gate-iswc-data-kit](gate-iswc-data-kit.md) | Dejar el gate del kit de datos en verde en el PC: el proxy del entorno rompe el build, el lock se queda viejo con la herramienta de iconos, el favicon que falta enrojece las cajas negras y las que cargan un motor del CDN necesitan su plazo. |
