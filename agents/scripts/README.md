---
title: Los scripts (las herramientas)
Estado: vigente
Autor: Jeff Aporta
tags: [agents, scripts]
aliases: [scripts]
---

# Los scripts (las herramientas)

Los **scripts** son las herramientas: escaneos, verificadores y pins. Con `--ayuda`, salida JSON y códigos 0/1/2.

> El estándar completo: `estandar-homogenizacion.md` del repo `dsh-homogenize` (`agents/specs/estandar-homogenizacion.md`): es la fuente única de la estructura del estudio.

## Los scripts

| Script | Para qué sirve |
| --- | --- |
| `auditoria-tema.mjs` | Audita las páginas de `view/` y `view/demo/`: ¿cada una tiene el pie de paleta y modo?, ¿cada componente `iswc-*` cambia de color al cambiar `data-palette` y `data-theme`?, ¿algún tag queda sin definir? El kit, el plugin de UI y el motor de DER llegan por CDN; sin red se sirven desde los clones locales, en el SHA pineado. Uso: `deno run -A agents/scripts/auditoria-tema.mjs [raizRepo] [salida.json]`. |
