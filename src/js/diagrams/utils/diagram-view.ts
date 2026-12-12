// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
import type { EmbedBox, EmbedCapture, EmbedCaptureOpts, EmbedSize, EmbeddedDiagram, NodeEmbedSpec } from '../../consts/schemas/diagram-view.schemas.js';
import { DiagramHostLikeSchema, EmbeddedDiagramFileSchema, EmbeddedDiagramSchema, NodeEmbedSpecSchema } from '../../consts/schemas/diagram-view.schemas.js';

// El viewport 2D (pan/zoom) vive en el kit y se consume por el alias publicado: asi el diagrama y
// el lightbox comparten exactamente el mismo gesto. El diagrama anidado tambien lo usa.
export { createPanZoom } from '@jeff-aporta/iswc-base/core/pan-zoom.min.mjs';
export type { PanZoomController, PanZoomOptions, PanZoomView } from '@jeff-aporta/iswc-base/core/schemas/pan-zoom.schemas.js';

// ── diagram-embed ──
/**
 * diagram-embed.ts — nodos especiales reutilizables (`kind` de nodo):
 * `nested` (diagrama anidado), `tableder` (tabla del DER) y `component`
 * (caja del diagrama de componentes). Contrato en `diagram-embed.schemas.ts`.
 *
 * Parte pura (Deno/tests): lectura del nodo, diagrama efectivo de cada kind y
 * ajuste `contain`. Parte de navegador: monta el web component dueño de la
 * forma fuera de pantalla, espera su render y copia su SVG (vectorial) para
 * pintarlo dentro del nodo del diagrama padre.
 */
const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Lado máximo por defecto del diagrama anidado dentro de su recuadro (px).
 * 200: una secuencia de 4 lifelines se ve como diagrama (no ícono) sin
 * desbordar la columna del flujo (fijado también en flowchart-lanes.test.ts, N1).
 */
export const NESTED_DEFAULT_MAX = 200;
/**
 * Miembros por sección de una clase incrustada en otro diagrama: el mismo default de toda clase
 * (5); el diagrama anfitrión lo cambia con `classMaxMembers` en su config.
 */
const EMBED_CLASS_MAX_MEMBERS = 5;
/** Tamaño de respaldo de `tableder` / `component` mientras no hay captura. */
export const EMBED_FALLBACK_SIZE: EmbedSize = { w: 180, h: 96 };

/** Lee los campos de nodo especial; `undefined` si el nodo no declara un kind válido. */
export function readNodeEmbed(raw: Record<string, unknown>): NodeEmbedSpec | undefined {
  const r = NodeEmbedSpecSchema.safeParse({
    kind: raw.kind,
    diagram: raw.diagram,
    src: typeof raw.src === 'string' && raw.src.trim() ? raw.src.trim() : undefined,
    bg: typeof raw.bg === 'string' && raw.bg.trim() ? raw.bg.trim() : undefined,
    maxW: raw.maxW,
    maxH: raw.maxH,
    table: raw.table,
    component: raw.component,
    class: raw.class,
  });
  return r.success ? r.data : undefined;
}

/** Diagrama que pinta un nodo especial (sin resolver `src`, que es asíncrono). */
export function embedDiagramOf(spec: NodeEmbedSpec): EmbeddedDiagram | null {
  if (spec.kind === 'tableder') {
    if (!spec.table) return spec.diagram ?? null;
    const id = String(spec.table.id ?? spec.table.name ?? 'tabla');
    return {
      tag: 'iswd-er-diagram',
      payload: { erDiagram: { entities: [{ id, ...spec.table }], relations: [], orphans: false } },
      attrs: spec.diagram?.attrs,
    };
  }
  if (spec.kind === 'component') {
    if (!spec.component) return spec.diagram ?? null;
    const id = String(spec.component.id ?? spec.component.name ?? 'componente');
    return {
      tag: 'iswd-component-diagram',
      payload: { componentDiagram: { components: [{ id, ...spec.component }], links: [] } },
      attrs: spec.diagram?.attrs,
    };
  }
  if (spec.kind === 'class') {
    if (!spec.class) return spec.diagram ?? null;
    const id = String(spec.class.id ?? spec.class.name ?? 'clase');
    // Sin `fill`: el que da el diagrama anfitrión por tipo de entidad (ver coloresDeEntidad); suelta, `service`.
    const fill = spec.class.fill ?? 'service';
    return {
      tag: 'iswd-class-diagram',
      // Caja VP (rellena con `fill`: token del tema o hex; por defecto `service`): una clase suelta
      // transparente no se lee dentro de un flujo.
      // Dentro de otro diagrama la clase es un resumen: hasta `classMaxMembers` miembros por sección y un renglón «N más».
      payload: { classDiagram: { classes: [{ id, ...spec.class, fill }], relations: [], layout: { boxStyle: 'vp', maxMembers: spec.classMaxMembers ?? EMBED_CLASS_MAX_MEMBERS } } },
      attrs: spec.diagram?.attrs,
    };
  }
  return spec.diagram ?? null;
}

/** true si el kind se dibuja a tamaño natural (sin recuadro ni escala). */
export function embedIsNatural(spec: NodeEmbedSpec): boolean {
  return spec.kind === 'tableder' || spec.kind === 'component' || spec.kind === 'class';
}

/** `object-fit: contain`: escala `src` para caber en `max` conservando la proporción. */
export function fitContain(src: EmbedSize, max: EmbedSize): EmbedSize {
  const k = Math.min(max.w / src.w, max.h / src.h);
  return { w: Math.max(1, src.w * k), h: Math.max(1, src.h * k) };
}

/** Caja máxima del anidado según el nodo (por defecto `NESTED_DEFAULT_MAX` por lado). */
export function nestedMaxSize(spec: NodeEmbedSpec): EmbedSize {
  return { w: spec.maxW ?? NESTED_DEFAULT_MAX, h: spec.maxH ?? NESTED_DEFAULT_MAX };
}

/* ───────────────────────── navegador ───────────────────────── */

/** Tags de editor (carpeta `editores/`); el resto de los `iswd-*` son vistas (`vistas/`). */
const TAGS_EDITOR = new Set(['iswd-er-editor']);

/**
 * URL del módulo que define `tag`: `script` (relativo a la raíz publicada del plugin, `dist/cdn/`) o, por defecto,
 * `js/components/iswd/<vistas|editores>/<tag>.min.mjs`. `moduleUrl` es la URL publicada de quien captura (siempre un
 * componente en `js/components/iswd/<dominio>/`, aunque su código viva en un chunk): de ahí se sube a la raíz. Desde
 * fuente, el hermano `.ts`.
 */
function embedScriptUrl(diagram: EmbeddedDiagram, moduleUrl: string): string {
  const raiz = raizDeModulo(moduleUrl);
  if (diagram.script) return new URL(diagram.script, raiz).href;
  const carpeta = TAGS_EDITOR.has(diagram.tag) ? 'editores' : 'vistas';
  const ext = /\.mjs(\?|#|$)/.test(moduleUrl) ? '.min.mjs' : '.ts';
  return new URL(`js/components/iswd/${carpeta}/${diagram.tag}${ext}`, raiz).href;
}

/** Raíz desde la que cuelga `js/components/`: la publicada (`dist/cdn/`) o la de fuente (`src/`). */
function raizDeModulo(moduleUrl: string): URL {
  const i = moduleUrl.indexOf('js/components/');
  return new URL(i >= 0 ? moduleUrl.slice(0, i) : new URL('../../../', moduleUrl).href);
}

/** Diagrama efectivo de un nodo: carga `src` si lo hay; si falla, usa el inline. */
export async function resolveEmbedDiagram(spec: NodeEmbedSpec): Promise<EmbeddedDiagram | null> {
  const inline = embedDiagramOf(spec);
  if (!spec.src || typeof fetch === 'undefined') return inline;
  try {
    const base = typeof document !== 'undefined' ? document.baseURI : undefined;
    const res = await fetch(new URL(spec.src, base).href);
    if (!res.ok) return inline;
    const file = EmbeddedDiagramFileSchema.parse(await res.json());
    const tag = file.tag ?? inline?.tag ?? 'iswd-flowchart';
    // Formato del ISS (`payload` adentro) o payload suelto.
    const payload = file.payload !== undefined ? file.payload : file;
    return EmbeddedDiagramSchema.parse({ tag, payload, script: file.script ?? inline?.script, attrs: file.attrs ?? inline?.attrs });
  } catch {
    return inline;
  }
}

async function ensureDefined(diagram: EmbeddedDiagram, moduleUrl: string): Promise<void> {
  if (customElements.get(diagram.tag)) return;
  await import(embedScriptUrl(diagram, moduleUrl));
  await customElements.whenDefined(diagram.tag);
}

const frame = (): Promise<void> => new Promise((r) => requestAnimationFrame(() => r()));

/** Prefija ids y sus referencias (`url(#…)`, `href="#…"`) para no chocar con el padre. */
function prefixIds(svg: SVGSVGElement, prefix: string): string {
  const ids = [...svg.querySelectorAll('[id]')].map((el) => el.id).filter(Boolean);
  let html = svg.innerHTML;
  for (const id of ids) {
    const esc = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    html = html
      .replace(new RegExp(`id="${esc}"`, 'g'), `id="${prefix}${id}"`)
      .replace(new RegExp(`url\\(#${esc}\\)`, 'g'), `url(#${prefix}${id})`)
      .replace(new RegExp(`href="#${esc}"`, 'g'), `href="#${prefix}${id}"`);
  }
  return html;
}

/** Acota los selectores `svg …` de los `<style>` copiados al svg anidado. */
function scopeStyles(html: string, scope: string): string {
  return html.replace(/(<style[^>]*>)([\s\S]*?)(<\/style>)/g, (_m, open: string, css: string, close: string) =>
    open + css.replace(/(^|[{},]\s*)svg(?=[\s{,.:[])/g, `$1svg.${scope}`) + close);
}

/**
 * Monta el diagrama fuera de pantalla dentro de `stage`, espera su render y
 * devuelve su SVG listo para incrustar. El host temporal se retira al final.
 */
export async function captureEmbeddedDiagram(
  stage: HTMLElement,
  diagram: EmbeddedDiagram,
  opts: EmbedCaptureOpts,
): Promise<EmbedCapture | null> {
  await ensureDefined(diagram, opts.moduleUrl);
  const el = document.createElement(diagram.tag);
  for (const [k, v] of Object.entries(diagram.attrs ?? {})) el.setAttribute(k, v);
  if (opts.styleName && !el.hasAttribute('diagram-style')) el.setAttribute('diagram-style', opts.styleName);
  Object.assign(el.style, { display: 'block', width: '1200px' });
  stage.appendChild(el);
  try {
    const host = DiagramHostLikeSchema.safeParse(el);
    Reflect.set(el, 'payload', diagram.payload);
    if (host.success) await host.data.updateComplete();
    // Los diagramas re-maquetan cuando llega su webfont: dos frames y otra espera.
    await frame();
    await frame();
    if (host.success) await host.data.updateComplete();
    const svg = el.shadowRoot?.querySelector('svg');
    if (!(svg instanceof SVGSVGElement) || !svg.childElementCount) return null;
    const bb = svg.getBBox();
    if (!(bb.width > 1 && bb.height > 1)) return null;
    const pad = 1;
    const scope = `${opts.idPrefix}scope`;
    return {
      markup: scopeStyles(prefixIds(svg, opts.idPrefix), scope),
      box: { x: bb.x - pad, y: bb.y - pad, w: bb.width + pad * 2, h: bb.height + pad * 2 },
      scope,
    };
  } finally {
    el.remove();
  }
}

/** Etapa fuera de pantalla (una por shadow root) donde se montan los diagramas a capturar. */
export function embedStage(root: ShadowRoot): HTMLElement {
  const previa = root.querySelector<HTMLElement>(':scope > .iswc-embed-stage');
  if (previa) return previa;
  const stage = document.createElement('div');
  stage.className = 'iswc-embed-stage';
  stage.setAttribute('aria-hidden', 'true');
  Object.assign(stage.style, { position: 'absolute', left: '-30000px', top: '0', width: '1200px', visibility: 'hidden', pointerEvents: 'none' });
  root.appendChild(stage);
  return stage;
}

/**
 * Resuelve (`src` o inline) y captura el diagrama de un nodo especial, con
 * tope de tiempo: un bundle o un `src` caídos dan `null` (marco punteado), no
 * congelan el render.
 */
export async function captureNodeEmbed(stage: HTMLElement, spec: NodeEmbedSpec, opts: EmbedCaptureOpts, ms = 15000): Promise<EmbedCapture | null> {
  try {
    const diagram = await resolveEmbedDiagram(spec);
    if (!diagram) return null;
    const tope = new Promise<null>((r) => setTimeout(() => r(null), ms));
    return (await Promise.race([captureEmbeddedDiagram(stage, diagram, opts), tope])) ?? null;
  } catch {
    return null;
  }
}

/** `<svg>` anidado con el diagrama capturado, encajado (contain) en `box`. */
export function embedSvgElement(capture: EmbedCapture, box: EmbedBox): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('x', String(box.x));
  svg.setAttribute('y', String(box.y));
  svg.setAttribute('width', String(box.w));
  svg.setAttribute('height', String(box.h));
  const b = capture.box;
  svg.setAttribute('viewBox', `${b.x} ${b.y} ${b.w} ${b.h}`);
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  svg.setAttribute('overflow', 'hidden');
  svg.setAttribute('class', `iswc-embed ${capture.scope}`);
  // Se ESCALA entero (viewBox): sin `non-scaling-stroke`, las líneas y sus guiones se reducen con
  // el diagrama en vez de quedar con el grosor de pantalla del original.
  svg.innerHTML = capture.markup.replace(/\svector-effect="non-scaling-stroke"/g, '');
  return svg;
}