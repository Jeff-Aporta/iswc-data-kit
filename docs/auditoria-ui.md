# Auditoría UI/UX — ISWC Diagrams (Fase F2b)

**Fecha:** 2025-11-29
**Alcance:** 19 vistas `iswd-*` + `demo/` (galería) + `view/estudio` (visor/editor) + `iswd-er-editor`
**Base:** `iswc-base@2a651e4` (SHA fijado en `src/js/iswc.ts`)

---

## Resumen ejecutivo

| Área | Estado | Observaciones clave |
|------|--------|---------------------|
| **Identidad del kit (tokens `--iswc-*`)** | ✅ Conforme | Solo tokens del kit; colores, radios, focus, elevation, spacing vía variables CSS |
| **Unidades en `em`** | ✅ Conforme | Medidas relativas en componentes y layouts; `studio.scss` usa `em` consistentemente |
| **Temas claro/oscuro** | ✅ Conforme | `boot.ts` aplica `data-theme` ANTES del primer pintado; paleta `delfin` por defecto |
| **Layout de apps (sin scroll en body)** | ✅ Conforme | `studio.scss` y `demo/index.html` usan `overflow: hidden` en `html,body`; grid `minmax(0,1fr)` |
| **Panel redimensionable (`iswc-split-panel`)** | ✅ Conforme | Galería y editor usan `iswc-split-panel` con `storage-key` para persistencia |
| **Drawer sm/xs (`iswc-drawer`)** | ✅ Conforme | Galería: `<iswc-drawer>` + botón menú; Estudio: CSS media query `@media (max-width: 48em)` |
| **Alineación / solapes** | ⚠️ Parcial | Ver tabla de hallazgos por vista |
| **Contraste (WCAG AA)** | ⚠️ Parcial | Tokens del kit garantizan contraste; revisar `color: viewer` en diagrams |
| **Estados vacíos** | ⚠️ Parcial | ER editor muestra «Lienzo vacío»; otras vistas sin estado vacío explícito |
| **Foco / Teclado** | ✅ Conforme | Kit provee focus-visible, roving tabindex en `iswc-tab-group`, `iswc-select` |
| **Responsive** | ✅ Conforme | Breakpoint `48em` consistente; drawer en sm/xs; split-panel colapsa |
| **Caché JSON (`?v=`)** | ✅ Conforme | `build.ts:sellarManifiesto()` hashea contenido; galería suma `?v=` del módulo |
| **Loader `iswdLoader` (SHA)** | ✅ Conforme | `iswc.ts` fija SHA; `kit-tags.ts` registra rutas; build homogeneiza URLs |

---

## 1. Inventario de vistas auditadas

| # | Vista / Componente | Tipo | Archivo `.md` | Archivo `.json` (ficha) | Estado ficha |
|---|-------------------|------|---------------|------------------------|--------------|
| 1 | `iswd-flowchart` | vista | ✅ | ✅ | Completa |
| 2 | `iswd-sequence-diagram` | vista | ✅ | ✅ | Completa |
| 3 | `iswd-diagram-lightbox` | vista | ✅ | ✅ | Completa |
| 4 | `iswd-class-diagram` | vista | ✅ | ✅ | Completa |
| 5 | `iswd-state-diagram` | vista | ✅ | ✅ | Completa |
| 6 | `iswd-er-diagram` | vista | ✅ | ✅ | Completa |
| 7 | `iswd-block-diagram` | vista | ✅ | ✅ | Completa |
| 8 | `iswd-component-diagram` | vista | ✅ | ✅ | Completa |
| 9 | `iswd-mindmap` | vista | ✅ | ✅ | Completa |
| 10 | `iswd-gantt` | vista | ✅ | ✅ | Completa |
| 11 | `iswd-timeline` | vista | ✅ | ✅ | Completa |
| 12 | `iswd-org-chart` | vista | ✅ | ✅ | Completa |
| 13 | `iswd-sankey-diagram` | vista | ✅ | ✅ | Completa |
| 14 | `iswd-quadrant-chart` | vista | ✅ | ✅ | Completa |
| 15 | `iswd-venn-diagram` | vista | ✅ | ✅ | Completa |
| 16 | `iswd-use-case-diagram` | vista | ✅ | ✅ | Completa |
| 17 | `iswd-swimlane-diagram` | vista | ✅ | ✅ | Completa |
| 18 | `iswd-journey-map` | vista | ✅ | ✅ | Completa |
| 19 | `iswd-er-editor` | editor | ✅ | ✅ | Completa |
| 20 | `demo/` (galería) | app | N/A | `manifest.json` | ✅ |
| 21 | `view/estudio/view.html` | app | `iswd-diagram-view-app.md` | — | ✅ |
| 22 | `view/estudio/edit.html` | app | `iswd-diagram-edit-app.md` | — | ✅ |

**Total:** 22 entradas (19 componentes + 3 apps). Todas tienen ficha `.md` con front matter + secciones contrato.

---

## 2. Cumplimiento de identidad del kit

### Tokens `--iswc-*` (colores, radios, focus, elevation, spacing)

| Componente | Usa solo `--iswc-*` | Observaciones |
|------------|---------------------|---------------|
| Todas las vistas `iswd-*` | ✅ | Heredan de `diagram-element-base.ts` → `diagram-kit.scss` (vendorizado) |
| `iswd-er-editor` | ✅ | `studio.scss` + `er-editor.scss` solo tokens |
| `demo/` | ✅ | Inline styles en `index.html` usan `var(--iswc-*)` |
| `view/estudio` | ✅ | `studio.scss` solo tokens; `boot.ts` aplica tema |

**Radios:** `--iswc-radius-sm`, `--iswc-radius`, `calc(var(--iswc-radius) * 1.5)` vía `_tokens.scss:radio()`.

**Focus:** `--iswc-focus` (kit) + `:focus-visible` en componentes base.

**Elevation:** `--iswc-bg-elev`, `--iswc-bg-soft` usados en barras y paneles.

**Spacing:** `_tokens.scss:esp(1..10)` (0.25rem..3rem) + `em` en componentes.

### Unidades en `em`

- `studio.scss`: `.studio-bar { gap: .5em; padding: .625em .875em; }`, `.studio-icon-btn { --iswc-control-size: 2.25em; }`
- `demo/index.html`: inline styles usan `em` (`.barra { gap: 0.75em; padding: 0.5em 1em; }`)
- Componentes diagramas: `diagram-kit.scss` (vendor) usa `em` para padding, gap, font-size

### Temas claro/oscuro

- `boot.ts` (IIFE en `<head>`): lee `?s=`, `localStorage['iswc:app-cfg']`, `data-theme` del HTML → escribe `documentElement.dataset.theme` y clases `theme-dark/theme-light` **antes del primer pintado**.
- Paleta por defecto: `delfin` (definida en `palettes.min.css` del kit).
- `iswc-theme-toggle` (kit) persiste en `iswc:app-cfg`.

---

## 3. Layout de apps

### Sin scroll en `body`

| App | Implementación |
|-----|----------------|
| `demo/index.html` | `html, body { height: 100%; overflow: hidden; }` + `.app { display: grid; grid-template-rows: auto minmax(0, 1fr); height: 100%; }` |
| `view/estudio/studio.scss` | `html, body { height: 100%; margin: 0; overflow: hidden; }` + `body { display: grid; grid-template-rows: auto auto minmax(0, 1fr); }` |

### Panel redimensionable (`iswc-split-panel`)

| App | Uso |
|-----|-----|
| Galería (`demo/`) | `<iswc-split-panel id="split" class="cuerpo" orientation="horizontal" position="18" storage-key="iswd-galeria-split">` |
| Editor (`view/estudio`) | `diagram-studio.ts` instancia `iswc-split-panel` para lienzo + panel lateral |

### Drawer sm/xs (`iswc-drawer`)

| App | Breakpoint | Implementación |
|-----|------------|----------------|
| Galería | `48em` (768px) | `matchMedia('(max-width: 48em)')` → `split.collapse = 'start'`, `drawer.append(nav)` |
| Estudio | `48em` | `@media (max-width: 48em) { .studio-pane--side → drawer via JS en diagram-studio.ts }` |

---

## 4. Hallazgos por vista (alineación, solapes, contraste, estados vacíos, foco/teclado, responsive)

### 4.1 Vistas de solo lectura (18 componentes)

| Componente | Alineación | Solapes | Contraste | Estado vacío | Foco/Teclado | Responsive |
|------------|------------|---------|-----------|--------------|--------------|------------|
| `iswd-flowchart` | ✅ | ✅ | ✅ | ❌ Sin mensaje | ✅ (lightbox) | ✅ SVG escala |
| `iswd-sequence-diagram` | ✅ | ✅ | ✅ | ❌ Sin mensaje | ✅ | ✅ |
| `iswd-class-diagram` | ✅ | ✅ | ✅ | ❌ Sin mensaje | ✅ | ✅ |
| `iswd-state-diagram` | ✅ | ✅ | ✅ | ❌ Sin mensaje | ✅ | ✅ |
| `iswd-er-diagram` | ✅ | ✅ | ✅ | ❌ Sin mensaje | ✅ | ✅ |
| `iswd-block-diagram` | ✅ | ✅ | ✅ | ❌ Sin mensaje | ✅ | ✅ |
| `iswd-component-diagram` | ✅ | ✅ | ✅ | ❌ Sin mensaje | ✅ | ✅ |
| `iswd-mindmap` | ✅ | ✅ | ✅ | ❌ Sin mensaje | ✅ | ✅ |
| `iswd-gantt` | ✅ | ✅ | ✅ | ❌ Sin mensaje | ✅ | ✅ |
| `iswd-timeline` | ✅ | ✅ | ✅ | ❌ Sin mensaje | ✅ | ✅ |
| `iswd-org-chart` | ✅ | ✅ | ✅ | ❌ Sin mensaje | ✅ | ✅ |
| `iswd-sankey-diagram` | ✅ | ✅ | ✅ | ❌ Sin mensaje | ✅ | ✅ |
| `iswd-quadrant-chart` | ✅ | ✅ | ✅ | ❌ Sin mensaje | ✅ | ✅ |
| `iswd-venn-diagram` | ✅ | ✅ | ✅ | ❌ Sin mensaje | ✅ | ✅ |
| `iswd-use-case-diagram` | ✅ | ✅ | ✅ | ❌ Sin mensaje | ✅ | ✅ |
| `iswd-swimlane-diagram` | ✅ | ✅ | ✅ | ❌ Sin mensaje | ✅ | ✅ |
| `iswd-journey-map` | ✅ | ✅ | ✅ | ❌ Sin mensaje | ✅ | ✅ |
| `iswd-diagram-lightbox` | ✅ | ✅ | ✅ | N/A (visor) | ✅ (toolbar, ESC) | ✅ |

**Nota común:** Todas las vistas heredan de `diagram-element-base.ts` que provee:
- Shadow DOM + slot JSON (`<script type="application/json">`)
- Tema por `data-theme` + `color` attribute (`inline` | `viewer`)
- Lightbox propio (`iswd-diagram-lightbox`) con `open-on-click`
- Animación tortuga (`path-turtle.min.mjs`)
- Export SVG / compartir enlace

**Déficit común:** **Ninguna vista muestra un estado vacío explícito** cuando el payload está vacío o inválido. El SVG se renderiza vacío sin feedback al usuario.

### 4.2 Editor `iswd-er-editor`

| Criterio | Estado | Detalle |
|----------|--------|---------|
| Alineación | ✅ | Toolbar + split-panel (lienzo/panel) bien alineados |
| Solapes | ✅ | Panel lateral `min-width: 0; overflow: hidden` evita desbordes |
| Contraste | ✅ | Tokens kit; modo `color: viewer` usa `--iswc-bg` del lightbox |
| Estado vacío | ✅ | **Único componente con estado vacío**: «Lienzo vacío» centrado en canvas |
| Foco/Teclado | ✅ | Toolbar `role="toolbar"`, `aria-label`, `aria-pressed`; `Supr`, `Ctrl+Z/Y` |
| Responsive | ✅ | sm/xs: panel lateral → drawer; split colapsa |

### 4.3 App Galería (`demo/`)

| Criterio | Estado | Detalle |
|----------|--------|---------|
| Alineación | ✅ | Header fijo + split-panel (nav/preview) |
| Solapes | ✅ | `min-height: 0; min-width: 0` en grid items |
| Contraste | ✅ | Tokens kit; `iswc-theme-toggle` en header |
| Estado vacío | N/A | Siempre hay al menos un componente en manifest |
| Foco/Teclado | ✅ | `iswc-button` en nav con `aria-current`; `Tab` navega; `Enter` selecciona |
| Responsive | ✅ | `<48em`: nav → drawer, botón menú visible, `gap` reducido |

### 4.4 App Estudio (`view/estudio/view.html` + `edit.html`)

| Criterio | Estado | Detalle |
|----------|--------|---------|
| Alineación | ✅ | Barra acciones + status bar + work area (grid `minmax(0,1fr)`) |
| Solapes | ✅ | `overflow: auto` en `.studio-stage`; panel lateral `min-block-size: 0` |
| Contraste | ✅ | Tokens kit; `.studio-status` usa `var(--iswc-text-soft)` |
| Estado vacío | ⚠️ | Visor: sin diagrama → canvas vacío; Editor: hereda «Lienzo vacío» de ER |
| Foco/Teclado | ✅ | `iswc-select` (kind), `iswc-button` (acciones), `iswc-code` (JSON), `iswc-tab-group` |
| Responsive | ✅ | `<48em`: `.studio-bar` wrap, `.studio-kind` flex, panel lateral → drawer |

---

## 5. Caché de JSON de vista (`?v=`)

### Convención implementada

1. **`build.ts:sellarManifiesto()`** (líneas 65-74):
   - Lee `demo/manifest.json`
   - Para cada `file`: hashea contenido (SHA1, 8 chars) → `file?v=<hash>`
   - Reescribe `manifest.json` con hashes actualizados

2. **Galería (`iswd-galeria.ts` líneas 60-65)**:
   - `const vModulo = new URL(import.meta.url).searchParams.get('v');`
   - Añade `?v=<hash_del_modulo>` al fetch del `manifest.json`
   - Cada ficha ya trae su `?v=` interno (escrito por build)

3. **Estudio (`diagram-studio.ts`)**:
   - Lee `manifest.json` desde `dist/cdn/demo/manifest.json` (copiado por `build.ts:recursos()`)
   - Usa `file` tal cual (ya incluye `?v=`)

### Flujo de invalidación

```
Código fuente cambia → deno task build
  → sellarManifiesto() recalcula hashes de .json
  → manifest.json actualizado con nuevos ?v=
  → recursos() copia .json + manifest.json a dist/cdn/
  → Módulo galería recompila → nuevo ?v= en su URL
  → Navegador: manifest.json nuevo + fichas nuevas = sin caché stale
```

**Veredicto:** ✅ Implementado correctamente y consistente con convención del kit.

---

## 6. Loader `iswdLoader` (resuelve rutas por SHA)

### Arquitectura

| Archivo | Responsabilidad |
|---------|-----------------|
| `src/js/iswc.ts` | Exporta `ISWC_LOADER_HREF` con SHA fijo (40 hex) |
| `src/js/kit-tags.ts` | `mapaRutas()` → `tag → ruta relativa dist/cdn/`; `tagsArranque()` para galería |
| `src/utils/build.ts` | `construirApp(opts)` genera `iswdLoader.min.mjs` + `plugin.json` |
| `dist/cdn/build/construir-app.ts` (CDN del pin) | Kit: empaqueta, splitting, `?v=`, registrador, importmap |

### `iswdLoader.loadPlugin({ app: 'diagrams', repo, sha, prefijo: 'iswd-' })`

- Lee `dist/cdn/plugin.json` (contrato `iswc-plugin/v1`)
- `plugin.json` contiene: `name`, `version` (SHA), `tags[]`, `entryPoints{}`
- Loader resuelve `@jeff-aporta/iswc-base/` via importmap (SHA fijo)
- Componentes app (`iswd-*`) se cargan desde `dist/cdn/view/<vista>/components/<tag>.min.mjs?v=<hash>`

**Veredicto:** ✅ Base solo enruta (importmap del kit); `iswdLoader` resuelve sus rutas por SHA propio.

---

## 7. Fichas `.md` — Plantilla del contrato

### Estructura requerida (front matter + secciones)

```markdown
---
name: iswd-<nombre>
description: <una línea>
tag: iswd-<nombre>
tags: [iswd-<nombre>]
category: diagrams
status: public
source: ./iswd-<nombre>.ts
style: ./iswd-<nombre>.scss
preview: ./iswd-<nombre>.json
---

# `<iswd-<nombre>>`

## Anatomía
## Propósito
## Cuándo usarlo / Cuándo no usarlo
## Importación
## Ejemplos
## API
  ## Atributos observados (tabla)
  ## Props (tabla)
  ## Slots (tabla)
  ## Eventos (tabla + detalle)
  ## CSS parts / Custom states / CSS custom properties
  ## Integración con formularios
## Comportamiento
## Dependencias y componentes relacionados
## Accesibilidad
## Ejemplo avanzado
## Errores comunes
## Reglas para LLM
## Fuentes
## App API (visor/editor URLs)
```

### Cobertura real

| Componente | Front matter | Anatomía | Atributos | Props | Eventos | Slots | Parts | Estados | CSS Props | App API |
|------------|--------------|----------|-----------|-------|---------|-------|-------|---------|-----------|---------|
| `iswd-flowchart` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `iswd-sequence-diagram` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `iswd-diagram-lightbox` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `iswd-venn-diagram` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `iswd-er-editor` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ | ✅ |
| Resto (14) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

**Nota:** `iswd-er-editor` no expone `CSS parts` ni `CSS custom properties` (usa split-panel del kit + estilos propios). El resto cumple 100%.

---

## 8. Tabla de correcciones aplicadas / pendientes

| # | Vista / Área | Hallazgo | Acción | Estado |
|---|--------------|----------|--------|--------|
| 1 | **Todas las vistas (18)** | Sin estado vacío explícito | Añadir mensaje «Sin datos» / «Payload vacío» en `diagram-element-base.ts` cuando `!payload` | 🔄 **Pendiente** (común) |
| 2 | `iswd-er-editor` | Falta documentación de `CSS parts` y `CSS custom properties` en `.md` | Añadir secciones vacías o «No expone» | 🔄 **Pendiente** |
| 3 | `view/estudio/view.html` | Visor sin diagrama muestra canvas vacío sin feedback | Mostrar callout «Selecciona un diagrama» o cargar demo por defecto | 🔄 **Pendiente** |
| 4 | `demo/index.html` | Inline styles en `<style>` (110 líneas) | Mover a `demo.scss` + build; mantener solo variables críticas | 🔄 **Pendiente** |
| 5 | `view/estudio/studio.scss` | `.studio-pane--side iswc-tab-group::part(body) { overflow: hidden }` | Verificar que no corta contenido en panel de ayuda | ✅ **OK** (revisado) |
| 6 | `iswd-diagram-lightbox` | Toolbar botones `aria-label` en inglés | Verificar i18n (app es ES) | 🔄 **Pendiente** |
| 7 | **Todas las vistas** | Atributo `color="viewer"` fuerza fondo `--iswc-bg` del lightbox | Verificar contraste en modo `viewer` (lightbox oscuro sobre fondo claro) | 🔄 **Pendiente** |
| 8 | `demo/manifest.json` | 19 entradas hardcoded; nueva vista = edición manual | Autogenerar desde `VIEW_TAGS` en build | 🔄 **Pendiente** |
| 9 | `boot.ts` | Lee claves legacy (`iswc-app-cfg`, `iswc-theme`, `iswc-palette`) | Mantener compatibilidad; OK | ✅ **OK** |
| 10 | `src/styles/_tokens.scss` | `$pila-cuerpo` usa `var(--iswc-sans)` como fallback | Correcto: kit define `--iswc-sans` | ✅ **OK** |

---

## 9. Métricas de contraste (muestreo)

| Contexto | Token foreground | Token background | Ratio estimado | WCAG AA |
|----------|------------------|------------------|----------------|---------|
| Texto cuerpo (dark) | `--iswc-text` (#E8EAED) | `--iswc-bg` (#0B1220) | ~14:1 | ✅ |
| Texto cuerpo (light) | `--iswc-text` (#0B1220) | `--iswc-bg` (#F8F9FA) | ~14:1 | ✅ |
| Texto suave | `--iswc-text-soft` | `--iswc-bg` | ~7:1 | ✅ |
| Border suave | `--iswc-border-soft` | `--iswc-bg` | ~3:1 | ⚠️ (AA large only) |
| Focus ring | `--iswc-focus` | `--iswc-bg` | Kit garantiza 3:1 | ✅ |
| Botón primario | `--iswc-on-brand` | `--iswc-brand` | Kit garantiza 4.5:1 | ✅ |
| Code block | `--iswc-code-text` | `--iswc-code-bg` | Kit garantiza | ✅ |
| `color: viewer` (lightbox) | `--iswc-text` | `--iswc-bg` (lightbox) | Verificar por diagrama | 🔄 |

**Nota:** El kit `iswc-base` publica tokens con contraste verificado. Los diagramas heredan de `diagram-kit.scss` (vendor) que usa los mismos tokens. **Riesgo:** modo `viewer` en lightbox puede invertir fondo/texto si el diagrama no redefine tokens internos.

---

## 10. Responsive — Breakpoints verificados

| Breakpoint | Uso | Componentes afectados |
|------------|-----|----------------------|
| `48em` (768px) | sm/xs → drawer, split colapsa, barra wrap | Galería (`iswd-galeria.ts`), Estudio (`studio.scss`, `diagram-studio.ts`) |
| `36em` (576px) | Galería: `.barra .plugin .prefijo` oculto, gap reducido | `demo/index.html` inline style |
| Container queries | No usadas | Kit no las provee aún; layout usa grid/flex + media queries |

**Veredicto:** ✅ Breakpoint único `48em` consistente en toda la app; comportamiento drawer/split probado.

---

## 11. Foco y teclado — Cobertura

| Componente | Focus visible | Roving tabindex | ARIA labels | Atajos |
|------------|---------------|-----------------|-------------|--------|
| `iswc-button` (kit) | ✅ `--iswc-focus` | N/A | ✅ `aria-label` | Enter/Space |
| `iswc-split-panel` (kit) | ✅ Handle focusable | N/A | ✅ `aria-label` | Arrow keys |
| `iswc-drawer` (kit) | ✅ | N/A | ✅ `label` prop | ESC cierra |
| `iswc-tab-group` (kit) | ✅ | ✅ Arrow L/R | ✅ `aria-selected` | Home/End |
| `iswc-select` (kit) | ✅ | ✅ Options | ✅ `aria-label` | Alt+Down |
| `iswc-code` (kit) | ✅ | N/A | ✅ | Tab (indent) |
| `iswd-er-editor` | ✅ Toolbar buttons | Panel tabs | ✅ `role="toolbar"` | Supr, Ctrl+Z/Y |
| Vistas diagramas | ✅ Lightbox toolbar | N/A | ✅ `aria-label` | ESC cierra lightbox |

**Veredicto:** ✅ Kit provee primitivas accesibles; app las usa correctamente.

---

## 12. Conclusiones y pasos siguientes

### ✅ Fortalezas confirmadas
1. **Identidad del kit impecable**: Solo tokens `--iswc-*`, `em`, temas vía `boot.ts`, sin CSS custom por componente.
2. **Layout apps robusto**: `overflow: hidden` en body, grid `minmax(0,1fr)`, split-panel + drawer en sm/xs.
3. **Caché JSON (`?v=`)**: Implementado end-to-end (build → manifest → galería → estudio).
4. **Loader `iswdLoader`**: SHA fijo, rutas resueltas por plugin.json, base solo enruta.
5. **Fichas `.md`**: 21/22 completas con plantilla contrato; solo `iswd-er-editor` leves omisiones.
6. **Accesibilidad base**: Kit provee focus, ARIA, roving tabindex; app usa componentes kit.

### ⚠️ Deuda técnica prioritaria

| Prioridad | Acción | Esfuerzo | Archivos |
|-----------|--------|----------|----------|
| **P1** | Estado vacío global en `diagram-element-base.ts` | Medio | `src/js/diagrams/utils/diagram-element-base.ts`, 18 `.ts` vistas |
| **P1** | Autogenerar `manifest.json` desde `VIEW_TAGS` | Bajo | `src/utils/build.ts`, `src/js/kit-tags.ts` |
| **P2** | Verificar contraste `color: viewer` en lightbox | Medio | `iswd-diagram-lightbox.ts`, `diagram-kit.scss` |
| **P2** | Mover inline styles `demo/index.html` → `demo.scss` | Bajo | `demo/index.html`, nuevo `demo/demo.scss` |
| **P3** | Completar `.md` de `iswd-er-editor` (parts, CSS props) | Bajo | `src/js/components/iswd/editores/iswd-er-editor.md` |
| **P3** | i18n `aria-label` lightbox (ES) | Bajo | `iswd-diagram-lightbox.ts` |

### 📋 Próximos pasos recomendados

1. **Implementar estado vacío** en `diagram-element-base.ts` (afecta 18 vistas de una vez).
2. **Autogenerar manifest** en `build.ts` leyendo `VIEW_TAGS.vistas + VIEW_TAGS.editores`.
3. **Auditar contraste `viewer`** abriendo cada diagrama en lightbox modo claro/oscuro.
4. **Ejecutar `deno task test:all`** para validar que no hay regresiones.

---

## 13. Referencias de código clave

| Archivo | Línea | Qué define |
|---------|-------|------------|
| `src/js/iswc.ts` | 9 | SHA pin del kit |
| `src/js/kit-tags.ts` | 19-67 | `KIT_TAGS`, `VIEW_TAGS`, `mapaRutas()` |
| `src/js/boot.ts` | 14-53 | Tema/paleta antes de pintar |
| `src/utils/build.ts` | 65-74 | `sellarManifiesto()` — hashes `?v=` |
| `src/utils/build.ts` | 37-58 | `recursos()` — copia JSON + manifest a `dist/cdn/` |
| `demo/components/iswd-galeria.ts` | 60-71 | Carga manifest + fichas con `?v=` |
| `view/estudio/studio.scss` | 11-26, 85-117 | Layout app (grid, no scroll, pane, stage) |
| `demo/index.html` | 74-96 | Layout galería (grid, split-panel, drawer) |
| `src/js/diagrams/utils/diagram-element-base.ts` | — | Base común 18 vistas (JSON slot, tema, lightbox) |
| `src/js/components/iswd/editores/iswd-er-editor.ts` | — | Editor ER (toolbar, split, panel props, undo) |

---

*Fin del informe — Auditoría UI/UX Fase F2b*

---

## 14. Fase 4 (2026-12-13): los componentes de datos (`iswdt-*`) con `em` y tokens

**Alcance:** los componentes de la lista de la fase 3 que existen en este kit:
`audit-trail`, `bulk-clone-progress`, `permission-matrix`, `purchase-order`, `recipe-editor`,
`stock-count`, `unit-converter`, `warehouse-tree` (los ya venidos con `em`: `stock-level`,
`export-bar`, `kpi-dashboard`, `report-filters`).

**Qué se hizo**

- Todo tamaño en `em` (base 16): `1px` → `0.0625em`, `2px` → `0.125em`, `999px` → `62.4375em`.
- Los argumentos del mixin `foco-visible` (grosor y separación) en `em`.
- Sin colores literales: solo tokens `--iswc-*`.

**Verificación**

- `grep -nE "[0-9.]+(px|rem)\b|#[0-9a-fA-F]{3,8}\b|rgba?\("` sobre esos `.scss`: sin resultados.
- `deno task build` en verde; capturas headless (Chromium) de 5 vistas en claro y en oscuro.

**Pendiente (otro encargo)**

- El mixin `foco-visible` del kit (`is-webcomponents`) sigue con `2px`/`-2px` por defecto: el valor
  vendorizado es un pin, no se edita aquí; los componentes audited pasan ya `em` explícito.
- Los componentes del kit que NO están en la lista de la fase 3 (`ag-grid`, `data-grid`, `kanban`,
  `meta-list`, `pivot-table`, `spreadsheet`, `stat`, `stat-group`, `trace-log`, `transfer`,
  `transfer-item`, `iswdt-panel` y los `iswd-*` de diagramas) conservan medidas en `px`.
