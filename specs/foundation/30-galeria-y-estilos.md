---
title: 30 — Galería y estilos de los diagramas
tags: [iswc-diagrams, specs]
aliases: [galeria-y-estilos]
---

# 30 — Galería y estilos de los diagramas

> Alcance: la galería (la SPA de la demo) y el estilo visual de los diagramas. Fuera: el comportamiento de
> cada diagrama (sus `.md`) y el registro de tags (spec `20`).

## 1. Propósito (WHAT)

La galería es la demo de la app: una ficha por componente (`iswc-preview/v1`), el catálogo en la barra
lateral y el estado en la URL (`?s=`). La app no reimplementa la galería: usa la del kit
(`<iswc-doc-demo>` + `montarGaleria`) y le añade lo que es suyo: el interruptor de **estilo** de los
diagramas.

El estilo visual de los diagramas (el de Visual Paradigm) tiene un nombre canónico: `paradigm`.

## 2. Requisitos WHAT

- [W-GAL-01] La galería se monta con el shell del kit (`<iswc-doc-demo>`) y `montarGaleria`, con el
  catálogo de la app (`view/demo/manifest.json`); la app no pinta su propia galería.
- [W-GAL-02] El estado de la galería viaja en `?s=` (JSON en base64url, sin relleno): el componente
  abierto, si los paneles están compactados y el estilo de los diagramas. Un enlace conserva el estado.
- [W-GAL-03] La galería ofrece un interruptor de estilo en la barra de herramientas del shell: apagado,
  el estilo por defecto de los diagramas; encendido, el estilo `paradigm`.
- [W-GAL-04] El interruptor se aplica a TODOS los `iswd-*` de la ficha abierta (el atributo
  `diagram-style` se pone o se quita en cada uno), también en los diagramas anidados (el editor propaga
  el estilo al diagrama que pinta dentro de su shadow).
- [W-GAL-05] Al cambiar de ficha, el estilo elegido sigue aplicado en los diagramas nuevos.
- [W-GAL-06] El interruptor se pinta con un `iswc-switch` del kit; la app no inventa el control.
- [W-EST-01] El estilo de los diagramas se pide por su nombre canónico `paradigm`
  (`diagram-style="paradigm"`, o el atributo heredado `theme="paradigm"`).
- [W-EST-02] El nombre viejo `insoft` sigue funcionando por alias deprecado: resuelve al mismo estilo y
  avisa por consola. `iswc` (el nombre interno de antes) resuelve al mismo estilo, sin aviso.
- [W-EST-03] Un estilo desconocido o una carga fallida no rompen el diagrama: se pinta con su tema por
  defecto.
- [W-EST-05] Un cambio de atributo que llega mientras el diagrama se está pintando no se pierde: se
  repinta al terminar la pasada (si no, poner `diagram-style` a mitad de pintado se ignoraba).

## 3. Guía HOW WEAK

- [HW-GAL-01] El interruptor vive en el shell (`<iswc-doc-demo>` → `.shell-tools`), que es lo que el
  kit deja estable para que la SPA consumidora lo use; la app no reimplementa la barra.
- [HW-GAL-02] El estado se lee y se escribe como un todo (merge con lo que ya había en `?s=`): el kit y
  la app se pisan el `?s=` sin borrarse mutuamente.

## 4. Contratos HOW STRONG

- [HS-EST-01] Los cinco temas del estilo son `paradigm.json`, `paradigm-cd.json`, `paradigm-class.json`,
  `paradigm-seq.json` y `paradigm-flow.json` (`src/js/diagrams/utils/themes/`), con un tema por tipo de
  diagrama (`er`, `component`, `class`, `sequence`, `flowchart`); el build los publica junto a los
  bundles (`dist/cdn/js/diagrams/utils/themes/`).
- [HS-EST-02] El registro de estilos (`src/js/diagrams/utils/diagram-styles.ts`) es global a todos los
  bundles de la página: el estilo se descarga una sola vez, la primera vez que un diagrama lo pide.
- [HS-GAL-01] El formato del `?s=` es el del kit: `base64url(JSON.stringify(estado))` sin relleno, con
  `+` → `-` y `/` → `_`.

## 5. Casos borde y errores

- [W-GAL-07] El shell sin barra de herramientas (o sin `iswc-switch` en el loader): la galería se monta
  igual y se avisa por consola; ningún diagrama se queda sin pintar.
- [W-GAL-08] Un `?s=` corrupto: se ignora (estado vacío) y la galería se monta igual.

## 6. Pruebas (WHAT / HOW WEAK)

- [W-EST-04] El estilo `paradigm` trae un tema por tipo de diagrama y los alias viejos resuelven al
  mismo tema (`tests/diagramas/theme-paradigm.test.ts`, `tests/diagramas/diagram-styles-layout.test.ts`).
- [W-GAL-09] E2E: el interruptor aparece en la barra, al encenderlo los diagramas de la ficha llevan
  `diagram-style="paradigm"` y el `?s=` lo guarda.

## 7. Notas

- Pendiente (kit): `doc-demo-estado.ts` (el codec del `?s=`) no está publicado en `dist/cdn/`; la app
  mantiene su copia en `src/js/demo/estado-galeria.ts` hasta que el kit lo publique.
- Pendiente (kit): el interruptor es una opción de la app; cuando el kit exponga una opción de estilo
  genérica en el shell, esta se apoya en ella y se borra el módulo propio.
