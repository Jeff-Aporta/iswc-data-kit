---
tag: iswd-diagram-url
category: diagrams
status: public
source: ./diagram-url.ts
---
# Diagramas como archivo y como enlace

## Propósito

Que una página con muchos diagramas sea rápida (modo estático `render="svg"`), que cualquier diagrama se abra
interactivo en una pestaña nueva por URL (visor `view/diagrama/?d=…`) y que DER u otra app genere archivos `.svg`
y enlaces sin reimplementar nada.

## Visor por URL

- **Publicado** (GitHub Pages, desde `main`): `https://jeff-aporta.github.io/iswc-data-kit/view/diagrama/?d=<d>`.
  jsDelivr sirve el HTML como `text/plain`, por eso el visor va por Pages; los módulos sí van por jsDelivr con SHA.
- **`?d=`**: `{ tag, attrs, payload }` → `JSON.stringify` → UTF-8 → `CompressionStream('deflate-raw')` →
  base64url **sin relleno** (`+`→`-`, `/`→`_`, sin `=`).
- **`?src=<url de un .json>`**: el envoltorio `{ tag, attrs, payload }` o el payload directo con `&tag=iswd-…`.
- **Lista blanca**: solo los `iswd-*` de `DIAGRAM_KINDS` (`TAGS_VISOR`). Otro tag, un `d` que no decodifica o un
  `src` que falla dejan un error visible (`.visor-diagrama__error`, `data-visor-error` en `<html>`).
- Monta el diagrama a pantalla completa con todo su comportamiento (hover, tooltip, modal táctil, tortuga,
  zoom/pan, tema claro/oscuro y paleta del pie). `<title>` = `title` del payload (o de su cuerpo) o el tipo.
- `globalThis.ISWD_VISOR_URL` cambia la base del visor (p. ej. un visor propio de la app).

## Módulo `js/diagrams/utils/diagram-url.min.mjs`

| Export | Qué hace |
| --- | --- |
| `codificarDiagrama(obj)` | `{tag, attrs, payload}` → `d` (Promise<string>) |
| `decodificarDiagrama(d)` | `d` → `{tag, attrs, payload}`; lanza un error legible si no decodifica |
| `urlVisor(obj, base?)` | enlace completo al visor |
| `svgAutocontenido(svg, raiz?)` | texto SVG con estilos calculados en línea, `@keyframes` y `@font-face` (URL absolutas) usados y la animación SMIL; sin tortuga JS ni clases de hover |
| `TAGS_VISOR`, `VISOR_PUBLICADO`, `bootVisorDiagrama()` | lista blanca, URL publicada y arranque de la página |

## En cada `iswd-*` (desde `DiagramElementBase`)

| API | Qué hace |
| --- | --- |
| `toSvg()` | el SVG actual autocontenido (texto) |
| `svgUrl()` | Blob URL `image/svg+xml`; emite `iswd-svg-url` `{ url, tag }` |
| `viewerUrl(base?)` | enlace al visor con este diagrama |
| `descriptor` | `{ tag, attrs, payload }` (sin `id`, `class`, `render`, `tab`…) |
| **Ctrl/Cmd+clic o clic medio** | abre el SVG en una pestaña nueva (Blob URL); el clic normal y `open-on-click` no cambian |

## Modo estático `render="svg"` (docs)

```` ```iswc-flowchart render=svg diagram-style=paradigm ```` en un `.md` (el md pasa los atributos del fence al tag)
o `<iswd-flowchart render="svg">`:

1. Espera a estar en pantalla (IntersectionObserver, margen 25 %).
2. Busca el SVG en la caché (Cache API `iswd-svg-v1`) por SHA-256 de `{módulo publicado, tag, attrs, payload, tema}`.
3. Si no está, pinta **una vez** en una cola global (uno a la vez, cediendo el hilo), serializa y lo guarda.
4. Deja `<a href="<visor>?d=…" target="_blank"><img src="blob:…"></a>`: clic = visor interactivo en pestaña nueva.
   Sin listeners, sin tortuga JS, lienzo vivo vacío. `data-static-source="render|cache"` en `.wrap` y evento
   `iswd-svg-ready` `{ tag, cache }`. Se pierden hover y desplegables en la página (los tiene el visor).

## Rendimiento del modo vivo

- Animación solo en lo visible: fuera de pantalla, con la pestaña oculta o en un panel oculto se pausan el CSS
  (`.wrap.iswc-paused`), el SMIL (`pauseAnimations`) y la tortuga JS (`setPaused`).
- Un panel sin caja (pestaña oculta, `display:none`) no se pinta hasta mostrarse (medía mal y gastaba).
- Tooltip en la capa superior (`popover="manual"`): ni `overflow` ni `transform` de un ancestro lo recortan; se
  voltea a la izquierda/arriba del cursor si no cabe.

Guardián: `agents/tests/e2e/diagramas-pulido.test.ts`.
