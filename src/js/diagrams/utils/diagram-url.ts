// @contexto INDICE.md · src/js/diagrams/utils/diagram-url.md
/**
 * diagram-url.ts — los diagramas como ARCHIVO y como ENLACE (una sola pieza compartida por todos los iswd-*).
 *
 *   - `codificarDiagrama({ tag, attrs, payload })` → `d` (JSON → deflate-raw → base64url sin relleno) y
 *     `decodificarDiagrama(d)` al revés. Es el parámetro `?d=` del visor por URL.
 *   - `urlVisor(obj)` → enlace al visor publicado (`view/diagrama/`), que monta el iswd-* a pantalla completa
 *     con todos sus comportamientos. Solo tags de la lista blanca `TAGS_VISOR`.
 *   - `svgAutocontenido(host)` → el `<svg>` del diagrama como texto autocontenido: estilos calculados en
 *     línea, `@keyframes` y `@font-face` usados, animación SMIL embebida, sin la tortuga JS ni el hover.
 *   - Caché del SVG por hash de `{tag, attrs, payload}` (Cache API): la segunda visita no renderiza.
 *   - Cola de render (uno a la vez) para el modo estático `render="svg"`.
 *   - `bootVisorDiagrama()`: arranque de la página del visor.
 *
 * Doc: diagram-url.md
 */
import { DIAGRAM_KINDS } from './diagram-studio.js';

/** Lo que viaja en `?d=`: el tag, sus atributos y el payload. */
export type DiagramaEnlace = { tag: string; attrs?: Record<string, string>; payload?: unknown };

/** Tags que el visor acepta (lista blanca: nada de tags arbitrarios). */
export const TAGS_VISOR: readonly string[] = DIAGRAM_KINDS.map((k) => k.tag);

/** Visor publicado (GitHub Pages: jsDelivr sirve el HTML como text/plain). */
export const VISOR_PUBLICADO = 'https://jeff-aporta.github.io/iswc-data-kit/view/diagrama/';

/** Raíz publicada del plugin (`dist/cdn/`): este módulo vive en `js/diagrams/utils/`. */
const RAIZ = new URL('../../../', import.meta.url);

/** Atributos que no viajan al visor ni a la llave de caché. */
const ATTRS_FUERA = new Set(['render', 'id', 'class', 'style', 'slot', 'tab', 'open-on-click']);

function aB64url(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function deB64url(s: string): Uint8Array<ArrayBuffer> {
  let b64 = String(s).trim().replace(/-/g, '+').replace(/_/g, '/');
  if (b64.length % 4) b64 += '='.repeat(4 - (b64.length % 4));
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
}

async function pasar(bytes: Uint8Array<ArrayBuffer>, flujo: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const salida = new Blob([bytes]).stream().pipeThrough(flujo);
  return new Uint8Array(await new Response(salida).arrayBuffer());
}

/** `{tag, attrs, payload}` → `d` (JSON UTF-8 → deflate-raw → base64url sin `=`). */
export async function codificarDiagrama(obj: DiagramaEnlace): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify(obj));
  return aB64url(await pasar(json, new CompressionStream('deflate-raw')));
}

/** `d` → `{tag, attrs, payload}`. Lanza un error legible si no decodifica. */
export async function decodificarDiagrama(d: string): Promise<DiagramaEnlace> {
  let obj: unknown;
  try {
    const crudo = await pasar(deB64url(d), new DecompressionStream('deflate-raw'));
    obj = JSON.parse(new TextDecoder().decode(crudo));
  } catch (e) {
    throw new Error(`el parámetro d no decodifica (deflate-raw + base64url): ${e instanceof Error ? e.message : String(e)}`);
  }
  if (!obj || typeof obj !== 'object' || typeof (obj as DiagramaEnlace).tag !== 'string') throw new Error('el parámetro d no trae {tag, attrs, payload}');
  return obj as DiagramaEnlace;
}

/** Atributos del host que definen el dibujo (sin los de la página: id, class, render…). */
export function attrsDe(el: Element): Record<string, string> {
  const out: Record<string, string> = {};
  for (const a of el.attributes) if (!ATTRS_FUERA.has(a.name) && !a.name.startsWith('on')) out[a.name] = a.value;
  return out;
}

/** Base del visor: `globalThis.ISWD_VISOR_URL`, la copia hermana publicada en el mismo host, o Pages. */
export function baseVisor(): string {
  const g = (globalThis as { ISWD_VISOR_URL?: string }).ISWD_VISOR_URL;
  if (g) return g;
  if (/cdn\.jsdelivr\.net$/.test(RAIZ.hostname) || RAIZ.protocol === 'file:') return VISOR_PUBLICADO;
  return new URL('../../view/diagrama/', RAIZ).href;
}

/** Enlace al visor interactivo con el diagrama en `?d=`. */
export async function urlVisor(obj: DiagramaEnlace, base = baseVisor()): Promise<string> {
  const u = new URL(base);
  u.searchParams.set('d', await codificarDiagrama(obj));
  return u.href;
}

/* ── SVG autocontenido ── */

const HEREDADAS = ['fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-linecap', 'stroke-linejoin',
  'stroke-dasharray', 'stroke-dashoffset', 'font-family', 'font-size', 'font-weight', 'font-style', 'text-anchor', 'dominant-baseline',
  'letter-spacing', 'visibility', 'paint-order', 'marker-start', 'marker-mid', 'marker-end', 'color'] as const;
const PROPIAS: Record<string, string> = {
  opacity: '1', display: 'inline', filter: 'none', 'clip-path': 'none', mask: 'none', 'mix-blend-mode': 'normal',
  'animation-name': 'none', 'animation-duration': '0s', 'animation-timing-function': 'ease', 'animation-iteration-count': '1',
  'animation-direction': 'normal', 'animation-delay': '0s',
};

/** Reglas `@keyframes` y `@font-face` alcanzables desde la raíz del host (las usadas). */
function reglasUsadas(raiz: ShadowRoot | null, animaciones: Set<string>, familias: Set<string>): string {
  const hojas: CSSStyleSheet[] = [...(raiz?.adoptedStyleSheets ?? []), ...([...(raiz?.querySelectorAll('style') ?? [])].map((s) => s.sheet).filter(Boolean) as CSSStyleSheet[]),
    ...document.adoptedStyleSheets, ...[...document.styleSheets]];
  const out: string[] = [];
  const vistos = new Set<string>();
  for (const h of hojas) {
    let reglas: CSSRuleList;
    try { reglas = h.cssRules; } catch { continue; }
    for (const r of reglas) {
      if (r instanceof CSSKeyframesRule && animaciones.has(r.name) && !vistos.has(`k:${r.name}`)) { vistos.add(`k:${r.name}`); out.push(r.cssText); }
      if (r instanceof CSSFontFaceRule) {
        const fam = r.style.getPropertyValue('font-family').replace(/["']/g, '').trim();
        if (!familias.has(fam.toLowerCase())) continue;
        // url() relativas → absolutas respecto a la hoja.
        const base = h.href ?? document.baseURI;
        out.push(r.cssText.replace(/url\(\s*["']?([^"')]+)["']?\s*\)/g, (_m, u: string) => `url("${new URL(u, base).href}")`));
      }
    }
  }
  return out.join('\n');
}

/**
 * El `<svg>` del host como texto autocontenido. Recorre el SVG vivo y su clon en paralelo y escribe en
 * línea solo lo que el CSS cambia (heredables distintas del padre, propias distintas de su valor inicial).
 */
export function svgAutocontenido(svg: SVGSVGElement | SVGElement, raiz: ShadowRoot | null = svg.getRootNode() as ShadowRoot): string {
  const clon = svg.cloneNode(true) as SVGSVGElement;
  const vivos = [svg, ...svg.querySelectorAll('*')];
  const copias = [clon, ...clon.querySelectorAll('*')];
  const animaciones = new Set<string>();
  const familias = new Set<string>();
  const calc = new Map<Element, CSSStyleDeclaration>();
  for (let i = 0; i < vivos.length; i++) {
    const v = vivos[i]!;
    const c = copias[i] as SVGElement | undefined;
    if (!c || v.namespaceURI !== 'http://www.w3.org/2000/svg') continue;
    const cs = getComputedStyle(v);
    calc.set(v, cs);
    const padre = v === svg ? null : calc.get(v.parentElement!) ?? null;
    const decl: string[] = [];
    for (const p of HEREDADAS) {
      const val = cs.getPropertyValue(p);
      if (!val || (padre && padre.getPropertyValue(p) === val)) continue;
      decl.push(`${p}:${val}`);
    }
    for (const [p, ini] of Object.entries(PROPIAS)) {
      const val = cs.getPropertyValue(p);
      if (!val || val === ini) continue;
      if (p === 'display' && (val === 'block' || val === 'inline')) continue;
      decl.push(`${p}:${val}`);
    }
    const anim = cs.getPropertyValue('animation-name');
    if (anim && anim !== 'none') for (const n of anim.split(',')) animaciones.add(n.trim());
    if (v.localName === 'text' || v === svg) for (const f of cs.getPropertyValue('font-family').split(',')) familias.add(f.replace(/["']/g, '').trim().toLowerCase());
    if (decl.length) c.setAttribute('style', `${decl.join(';')};${c.getAttribute('style') ?? ''}`);
    c.removeAttribute('class');
    if (v.classList.length) c.setAttribute('class', [...v.classList].filter((k) => k !== 'iswc-dim' && k !== 'iswc-active').join(' '));
  }
  // Fuera lo que solo vive en la página: la tortuga JS (rAF) y los objetivos de hover.
  clon.querySelectorAll('.seq-turtle, .iswc-turtle-js').forEach((n) => n.remove());
  clon.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clon.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
  const vb = (clon.getAttribute('viewBox') ?? '').split(/[\s,]+/).map(Number);
  const r = svg.getBoundingClientRect();
  if (!clon.getAttribute('width')) clon.setAttribute('width', String(vb.length === 4 && vb[2] ? vb[2] : Math.round(r.width) || 800));
  if (!clon.getAttribute('height')) clon.setAttribute('height', String(vb.length === 4 && vb[3] ? vb[3] : Math.round(r.height) || 600));
  const css = reglasUsadas(raiz instanceof ShadowRoot ? raiz : null, animaciones, familias);
  if (css) {
    const st = document.createElementNS('http://www.w3.org/2000/svg', 'style');
    st.textContent = css;
    clon.insertBefore(st, clon.firstChild);
  }
  return new XMLSerializer().serializeToString(clon);
}

/* ── caché y cola ── */

const CACHE = 'iswd-svg-v1';

/** Llave estable: SHA-256 de `{módulo, tag, attrs, payload, tema}` (el módulo lleva el SHA publicado). */
export async function llaveSvg(obj: DiagramaEnlace & { tema?: string }): Promise<string> {
  const txt = JSON.stringify([import.meta.url, obj.tag, obj.attrs ?? {}, obj.payload ?? null, obj.tema ?? '']);
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt));
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function urlCache(llave: string): string { return `https://iswd-svg.cache/${llave}.svg`; }

/** SVG cacheado (o null). Sin Cache API (contexto inseguro) no cachea. */
export async function leerSvgCache(llave: string): Promise<string | null> {
  try {
    if (!globalThis.caches) return null;
    const r = await (await caches.open(CACHE)).match(urlCache(llave));
    return r ? await r.text() : null;
  } catch {
    return null;
  }
}

export async function guardarSvgCache(llave: string, svg: string): Promise<void> {
  try {
    if (!globalThis.caches) return;
    await (await caches.open(CACHE)).put(urlCache(llave), new Response(svg, { headers: { 'content-type': 'image/svg+xml' } }));
  } catch { /* sin caché: no pasa nada */ }
}

let cola: Promise<unknown> = Promise.resolve();

/** Encola un trabajo de render: uno a la vez, cediendo el hilo entre trabajos. */
export function encolarRender<T>(trabajo: () => Promise<T>): Promise<T> {
  const p = cola.then(() => new Promise<void>((r) => setTimeout(r, 0))).then(trabajo);
  cola = p.catch(() => undefined);
  return p;
}

/** Blob URL `image/svg+xml` de un texto SVG. */
export function blobSvg(svg: string): string {
  return URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
}

/* ── página del visor ── */

function moduloDeTag(tag: string): string {
  const k = DIAGRAM_KINDS.find((x) => x.tag === tag)!;
  return new URL(`js/components/iswd/vistas/iswd-${k.file}.min.mjs`, RAIZ).href;
}

function errorVisor(raiz: HTMLElement, msg: string): void {
  raiz.replaceChildren();
  const p = document.createElement('p');
  p.className = 'visor-diagrama__error';
  p.setAttribute('role', 'alert');
  p.textContent = msg;
  raiz.appendChild(p);
  document.title = 'Diagrama: error';
  document.documentElement.setAttribute('data-visor-error', msg);
}

/**
 * Arranca la página del visor: lee `?d=` (o `?src=` a un .json `{tag, attrs, payload}` o payload directo con
 * `?tag=`), valida el tag contra `TAGS_VISOR` y monta el iswd-* a pantalla completa con todo su comportamiento.
 */
export async function bootVisorDiagrama(raiz: HTMLElement = document.getElementById('visor') ?? document.body): Promise<HTMLElement | null> {
  const q = new URLSearchParams(location.search);
  let obj: DiagramaEnlace;
  try {
    if (q.get('d')) obj = await decodificarDiagrama(q.get('d')!);
    else if (q.get('src')) {
      const r = await fetch(new URL(q.get('src')!, location.href));
      if (!r.ok) throw new Error(`src: HTTP ${r.status}`);
      const j = await r.json() as Record<string, unknown>;
      obj = typeof j.tag === 'string' && 'payload' in j ? j as unknown as DiagramaEnlace : { tag: q.get('tag') ?? '', payload: j };
    } else throw new Error('falta ?d=<diagrama codificado> o ?src=<url de un .json>');
  } catch (e) {
    errorVisor(raiz, e instanceof Error ? e.message : String(e));
    return null;
  }
  if (!TAGS_VISOR.includes(obj.tag)) {
    errorVisor(raiz, `tag no permitido en el visor: <${obj.tag}>. Permitidos: ${TAGS_VISOR.join(', ')}`);
    return null;
  }
  await import(moduloDeTag(obj.tag));
  await customElements.whenDefined(obj.tag);
  const el = document.createElement(obj.tag) as HTMLElement & { payload?: unknown; updateComplete?: () => Promise<void> };
  for (const [k, v] of Object.entries(obj.attrs ?? {})) {
    if (ATTRS_FUERA.has(k) || /^on/i.test(k)) continue;
    el.setAttribute(k, String(v));
  }
  el.classList.add('visor-diagrama__lienzo');
  raiz.replaceChildren(el);
  el.payload = obj.payload;
  const p = (obj.payload ?? {}) as Record<string, unknown>;
  const cuerpo = Object.values(p).find((v) => v && typeof v === 'object' && typeof (v as { title?: unknown }).title === 'string') as { title?: string } | undefined;
  const titulo = (typeof p.title === 'string' && p.title) || cuerpo?.title || obj.attrs?.title || obj.attrs?.['aria-label'] || DIAGRAM_KINDS.find((k) => k.tag === obj.tag)!.title;
  document.title = `${titulo} · diagrama`;
  await el.updateComplete?.();
  document.documentElement.setAttribute('data-visor-listo', obj.tag);
  return el;
}
