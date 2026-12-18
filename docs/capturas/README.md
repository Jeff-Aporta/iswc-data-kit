---
title: Capturas de la auditoria (archivadas)
description: "Las capturas antes/despues de la auditoria del 29-nov-2026 se archivaron en la rama `capturas` del repo: el arbol se habia pasado del limite de 50 MB de jsDelivr y el repo ya no se podia publicar por CDN."
Estado: vigente
Autor: Jeff Aporta
tags: [data-kit, docs]
---

# Las capturas de la auditoria (archivadas)

Las capturas (antes y despues) de la auditoria del **29-nov-2026** ya no viven en el arbol de
`main`: estan en la **rama `capturas`** de este repo.

## Por que

El arbol del repo paso de los **50 MB** (el limite que jsDelivr aplica a los repos de GitHub) y
a partir de ahi **ninguna version nueva se podia publicar por CDN**: jsDelivr respondia
«Package size exceeded the configured limit of 50 MB» y el panel 4399 se quedaba sin el
`<iswc-data-grid>`.

## Donde estan

- Rama: `capturas` (la rama `main` las tiene en su historia, asi que tampoco se han perdido).
- Por fichero, en crudo:
  `https://raw.githubusercontent.com/Jeff-Aporta/iswc-data-kit/capturas/docs/capturas/<ruta>`
- El informe (`antes/informe.md` e `informe.json`) tambien esta en la rama `capturas`.

## Que hay que hacer si hacen falta otra vez

Copiar de la rama `capturas` a donde haga falta (no volver a subir 42 MB de PNG al arbol, o el
repo deja de publicarse por CDN).
