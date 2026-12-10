---
title: El estándar de estructura de los repos del estudio
Estado: vigente
Autor: Jeff Aporta
tags: [iswc-diagrams, agents, specs, estructura]
aliases: [estandar-homogenizacion, estructura, docs agents]
---

# El estándar de estructura de los repos del estudio

> **Fuente canónica**: `dsh-homogenize/agents/specs/estandar-homogenizacion.md` (repo `dsh-homogenize`).
> Este fichero es el resumen operative para este repo: si cambia el canonico, se actualiza aqui.
> Herramientas: `node dsh-homogenize/tools/inventario-homogenizacion.mjs` y
> `node dsh-homogenize/tools/homogenizar-repo.mjs` (no se reescriben).

## Lo que manda (resumen)

1. **`docs/`**: la documentacion del repo, en un sitio. `docs/README.md` es el indice (una tabla
   `Documento | Para que sirve` con todos los `.md` de `docs/`), `docs/index.html` es el visor (estatico,
   sin dependencias ni red), las secciones van numeradas (`010-General/` primero, `999-Adjuntos/` lo que
   no es guia de uso) y un `.md` es un tema.
2. **`agents/`**: el material de los agentes, separado del de las personas. `specs/` (el QUE: comportamiento,
   contratos, criterios de aceptacion), `runbooks/` (el COMO: pasos numerados, verificacion por paso, que
   hacer si falla, rutas PC/VPS e informe fijo) y `agents/scripts/` (las herramientas: con `--ayuda`, salida JSON y
   codigos 0/1/2). Lo que ya vivia en `specs/` o `runbooks/` de la raiz no se mueve: se indexa.
3. **`AGENTS.md`**: el indice maestro, **sin huerfanos**. Todo `.md` de la espina documental (raiz, `docs/`,
   `agents/`, `specs/`, `runbooks/`) tiene que estar enlazado. La tabla sale de los ficheros reales: no se
   inventa nada.
4. **Apps ISWC**: ademas, cada vista de `view/` (la galeria `view/demo/` no es una vista) lleva `index.html`
   y `README.md`; cada componente, sus cuatro archivos (`.ts`, `.scss`, `.md`, `.json`).
5. **No se borra ni se mueve nada**: lo que ya existe se enlaza. No se degradan pruebas ni se saltan gates.

## Comandos (los mismos en PC y en VPS)

```bash
# Ver la tabla de lo que falta (solo lee).
node dsh-homogenize/tools/inventario-homogenizacion.mjs --repo <repo>

# Crear lo que falta (no borra ni mueve nada).
node dsh-homogenize/tools/homogenizar-repo.mjs <repo> --escribir

# Comprobar (codigo 0 = verde).
node dsh-homogenize/tools/inventario-homogenizacion.mjs --repo <repo> --verificar
```

| Donde vive el repo de herramientas | PC | VPS |
|---|---|---|
| Canonico | `D:/VPS/dsh-homogenize` | `/root/work/dsh-homogenize` |

## Que hacer si falla

- **El verificador sale en ROJO**: mira la linea que dice que falta. Si es `AGENTS.md con N huerfano(s)`, anade
  las filas que falten al `AGENTS.md` (no lo regeneres si esta escrito a mano) y vuelve a comprobar.
- **El generador no crea `docs/`**: mira que la ruta del repo sea correcta y que el repo tenga permisos de
  escritura.
- **Una vista aparece como incompleta**: le faltan `index.html` o `README.md` en `view/<vista>/`.
