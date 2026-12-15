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
| `check-formato.mjs` | Detector de las TRES reglas de formato del autor (11-dic-2026): una sentencia por línea, un type por línea y `type` en vez de `interface`. Uso: `node agents/scripts/check-formato.mjs --repo .` (sale con código 1 si hay violaciones). La prueba `agents/tests/gate/formato-codigo.test.ts` lo llama sobre el repo entero: si alguien rompe una regla, el gate sale en rojo. |
| `codemod-formato.mjs` | Codemod de la regla 1: parte una línea con dos sentencias en una línea por sentencia (no toca la lógica). Uso: `node agents/scripts/codemod-formato.mjs --repo . [--aplicar]`. |
| `tipos-formato.mjs` | Codemod de las reglas 2 y 3: deja cada tipo en una línea y convierte `interface` en `type`. Uso: `node agents/scripts/tipos-formato.mjs --repo . [--aplicar]`. |
| `auditoria-tema.mjs` | Audita las páginas de `view/` y `view/demo/`: ¿cada una tiene el pie de paleta y modo?, ¿cada componente `iswc-*` cambia de color al cambiar `data-palette` y `data-theme`?, ¿algún tag queda sin definir? El kit, el plugin de UI y el motor de DER llegan por CDN; sin red se sirven desde los clones locales, en el SHA pineado. Uso: `deno run -A agents/scripts/auditoria-tema.mjs [raizRepo] [salida.json]`. |
