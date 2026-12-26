// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * diagram-element-base.js — Base class para los diagramas SVG del kit
 * (block-diagram, class-diagram, er-diagram, flowchart, gantt, mindmap,
 * sequence-diagram). org-chart es outlier y NO extiende de esta base.
 *
 * Centraliza lo que hoy está copiado byte-a-byte en esos 7 componentes:
 *   - scaffold de shadow DOM (wrap/svg/tooltip/slot-hidden).
 *   - lectura del <script type="application/json"> hijo (`readJsonSlot`).
 *   - debounce de render a microtask (`queueRender` / `updateComplete`).
 *   - MutationObserver de tema sobre <html> (class/data-theme/data-palette).
 *   - `isViewer`, `payload`/`spec`/`layout`.
 *   - apertura de un <iswd-diagram-lightbox> propio (`openOwnViewer(kind)`).
 *
 * Uso por la subclase:
 *
 *   import { DiagramElementBase } from './diagram-element-base.js';
 *   import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
 *   import css from 'iswc:css';
 *
 *   class IswdFlowchart extends DiagramElementBase {
 *     static tag = 'iswd-flowchart';
 *     static css = css;
 *     static observed = [...DiagramElementBase.observed, 'mode'];
 *
 *     constructor() {
 *       super();
 *       this.initDiagramShadow('flow-svg', 'flow-tooltip');
 *     }
 *
 *     // Hook: lógica extra de connect (listeners, overrides, etc).
 *     onDiagramConnected() { this.wrap.addEventListener('click', this.#onClick); }
 *     onDiagramDisconnected() { this.wrap.removeEventListener('click', this.#onClick); }
 *
 *     // Hook obligatorio: construye el spec/layout y pinta el SVG.
 *     renderDiagram() {
 *       const spec = resolveFlowchartSpec(this.payload ?? {});
 *       this.spec = spec;
 * if (!spec) {
 * this.svg.innerHTML = '';
 * this.wrap.dataset.empty = '';
 * return;
 * }
 *       delete this.wrap.dataset.empty;
 *       const layout = computeFlowchartLayout(spec);
 *       this.layout = layout;
 *       this.#buildSvg(layout); // geometry-specific, propio de la subclase
 *     }
 *   }
 *
 * Notas:
 *   - La base es una subclase del molde `IswcElement` con `shadowInit = null`:
 *     el shadow lo crea `initDiagramShadow` (vía `initShadow`), que adopta las
 *     hojas base y el `static css` de la SUBCLASE.
 *   - `renderDiagram()` es abstracto: la base lo llama debounced desde
 *     `queueRender()`; lanza si no se sobrescribe.
 *   - `payload`/`spec`/`layout` son props normales (no privadas) para que la
 *     subclase pueda leerlas/asignarlas directo (`this.spec = spec`).
 *   - `onPayloadChanged()` es un hook opcional (no-op por defecto) para que
 *     la subclase limpie estado propio (p. ej. `hiddenGroups`) antes del
 *     render, tal como hace flowchart.js hoy.
 */

import { findThemeContainer, readTheme } from '@jeff-aporta/iswc-base/core/dom.min.mjs';
import { colorContrast } from '@jeff-aporta/iswc-base/core/color.min.mjs';
import { paletteTheme, surfaceColor } from './diagram-palette.js';
import type { DiagramTheme } from '../../consts/schemas/diagram-base.schemas.js';
import { hostStyleName, loadStylesDiagram } from './diagram-styles.js';
import { svgIconsReady } from '@jeff-aporta/iswc-base/core/tk-text.min.mjs';
import { IswcElement } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import type { VisorPropio } from "./schemas.ts";
import { buscarEnCamino, instalarFicha, type FichaDiagrama } from './diagram-ficha.js';
import { sembrarTortuga } from './diagram-motion.js';
import { attrsDe, blobSvg, encolarRender, guardarSvgCache, leerSvgCache, llaveSvg, svgAutocontenido, urlVisor } from './diagram-url.js';

/** jsdom (pruebas unitarias) no tiene layout: ahí no se difiere nada por visibilidad. */
const SIN_LAYOUT = typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent);

/** Estilos de la base: pausa fuera de pantalla y el modo estático (`render="svg"`). */
const ESTILOS_BASE = /* css */ `
.wrap.iswc-paused *{animation-play-state:paused!important}
.wrap[data-static-pending]{min-block-size:12em}
.wrap[data-static-pending]>svg{visibility:hidden}
.wrap[data-static]>svg{display:none}
.dg-static{display:block;inline-size:max-content;max-inline-size:100%;line-height:0;cursor:zoom-in}
.dg-static img{display:block;max-inline-size:100%;block-size:auto}
.dg-static:focus-visible{outline:.15em solid var(--iswc-accent,#4f46e5);outline-offset:.15em}
`;

/** ¿Hay alguna referencia `{ path, query }` en el payload? (recorrido liviano, sin dependencias). */
function tieneRefs(v: unknown, n = 0): boolean {
  if (n > 64 || v === null || typeof v !== 'object') return false;
  if (Array.isArray(v)) return v.some((x) => tieneRefs(x, n + 1));
  const o = v as Record<string, unknown>;
  if (typeof o.path === 'string' && 'query' in o) return true;
  return Object.values(o).some((x) => tieneRefs(x, n + 1));
}

/**
 * Resuelve las referencias con `RefObj.resolver` de la biblioteca común del kit (`lib/ref-obj.min.mjs`, al pin del
 * kit con el que se construyó el plugin). Se importa solo cuando hay referencias: los diagramas sin ellas no la cargan.
 */
async function resolverRefs(payload: unknown, base: string): Promise<unknown> {
  const { RefObj } = await import('@jeff-aporta/iswc-base/lib/ref-obj.min.mjs') as { RefObj: { resolver: (v: unknown, o: { base: string; cargar: (u: string) => Promise<unknown> }) => Promise<unknown> } };
  return RefObj.resolver(payload, {
    base,
    cargar: async (u: string) => {
      const r = await fetch(u);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json();
    },
  });
}

const SVG_NS = 'http://www.w3.org/2000/svg';

/** Tope de pasadas de pintado seguidas (un cambio en bucle no puede colgar el diagrama). */
const MAX_PASADAS_RENDER = 5;

export class DiagramElementBase extends IswcElement {
  static override shadowInit: ShadowRootInit | null = null;
  static override observed = ['color', 'look', 'diagram-style', 'src', 'animate', 'turtle', 'hover', 'touch-modal', 'render'];
  /** true = el diagrama pinta su propio tooltip (legado): la base no lo duplica, solo añade la pulsación larga. */
  static tooltipPropio = false;

  #wrap: HTMLElement | null = null;
  #svg: SVGElement | null = null;
  #tooltipEl: HTMLElement | null = null;
  #payload: unknown = null;
  #spec: unknown = null;
  #layout: unknown = null;
  #jsonMo: MutationObserver | null = null;
  #themeObs: MutationObserver | null = null;
  #renderQueued: Promise<void> | null = null;
  /** Un cambio llegó mientras se pintaba: hay que repintar al terminar. */
  #renderPendiente = false;
  #ownViewer: VisorPropio | null = null;
  #desinstalarFicha: (() => void) | null = null;
  /** URL ya cargada por `src` y el fetch en curso (el render lo espera). */
  #srcCargado: string | null = null;
  #srcPromesa: Promise<void> | null = null;
  #srcError: string | null = null;
  #srcBase: string | null = null;
  /** Visibilidad (IntersectionObserver) y el estado activo de la animación. */
  #io: IntersectionObserver | null = null;
  #visible = false;
  #conCaja = false;
  #esperasCaja: Array<() => void> = [];
  /** Modo estático: el pintado de ahora es para serializar (no lo intercepta el modo estático). */
  #pintandoEstatico = false;
  #estatico: Promise<void> | null = null;
  #estaticoPendiente = false;
  #blobUrl: string | null = null;
  /** Último SVG serializado (modo estático o `toSvg`). */
  #svgTexto: string | null = null;
  /** Llave del SVG estático ya mostrado (un aviso repetido sin cambios no vuelve a buscar ni pintar). */
  #llaveMostrada: string | null = null;

  /** Construye el scaffold estándar (wrap/svg/tooltip/slot-hidden) y guarda
   *  referencias. Llamar en el constructor de la subclase: crea el shadow con
   *  `initShadow` (hojas base + `static css` de la subclase, adoptadas, así que
   *  el `innerHTML` de aquí no las borra). */
  initDiagramShadow(svgClass: string, tooltipClass: string): void {
    const shadow = this.shadowRoot ?? this.initShadow({ mode: 'open' });
    shadow.innerHTML = /* html */ `
      <div part="base" class="wrap">
        <svg part="canvas" class="${svgClass}" xmlns="${SVG_NS}" role="img"></svg>
        <div part="tooltip" class="${tooltipClass} dg-tooltip iswc-rich" hidden></div>
        <div class="slot-hidden"><slot></slot></div>
      </div>
    `;
    this.#wrap = shadow.querySelector<HTMLElement>('.wrap')!;
    this.#svg = shadow.querySelector<SVGElement>(`.${svgClass}`)!;
    this.#tooltipEl = shadow.querySelector<HTMLElement>(`.${tooltipClass}`)!;
  }

  get wrap(): HTMLElement { return this.#wrap!; }
  get svg(): SVGElement { return this.#svg!; }
  get tooltipEl(): HTMLElement { return this.#tooltipEl!; }

  get isViewer(): boolean { return this.getAttribute('color') === 'viewer'; }

  get payload(): unknown { return this.#payload; }
  set payload(v: unknown) { this.#payload = v; this.onPayloadChanged(); this.queueRender(); }
  /** Hook opcional: la subclase limpia estado propio (hiddenGroups, etc.)
   *  antes de que se dispare el render. No-op por defecto. */
  onPayloadChanged(): void {}

  get spec(): unknown { return this.#spec; }
  set spec(v: unknown) { this.#spec = v; }
  get layout(): unknown { return this.#layout; }
  set layout(v: unknown) { this.#layout = v; }

  /** Se llama una vez por conexión (ver comentario de ElementBase#onConnected
   *  sobre por qué NO es solo la primera vez): monta el observer de JSON
   *  slot y el de tema, y dispara el primer render. */
  override onConnected(): void {
    this.#asegurarEstilosBase();
    this.#observarVisibilidad();
    if (this.esEstatico) {
      // Modo documento: ni listeners de ficha ni de tema por nodo; un SVG inerte dentro de un enlace al visor.
      this.#readJsonSlot();
      this.#jsonMo = new MutationObserver(() => this.#readJsonSlot());
      this.#jsonMo.observe(this, { childList: true, characterData: true, subtree: true });
      this.#themeObs = new MutationObserver(() => this.queueRender());
      this.#themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-palette', 'data-panda'] });
      this.#iniciarSrc();
      this.queueRender();
      return;
    }
    this.wrap.addEventListener('click', this.#alClicSvg, true);
    this.wrap.addEventListener('auxclick', this.#alClicSvg, true);
    this.#readJsonSlot();
    this.#jsonMo = new MutationObserver(() => this.#readJsonSlot());
    this.#jsonMo.observe(this, { childList: true, characterData: true, subtree: true });
    this.#themeObs = new MutationObserver(() => this.queueRender());
    this.#themeObs.observe(document.documentElement, {
      attributes: true, attributeFilter: ['class', 'data-theme', 'data-palette', 'data-panda'],
    });
    this.#desinstalarFicha?.();
    this.#desinstalarFicha = instalarFicha(this, { tooltipPropio: (this.constructor as typeof DiagramElementBase).tooltipPropio });
    this.onDiagramConnected();
    this.#iniciarSrc();
    this.queueRender();
  }

  /**
   * Qué se muestra al pasar el ratón / pulsar largo sobre un elemento del diagrama (`null` = nada).
   * La subclase lo sobrescribe con su ficha (título, `description`, filas); por defecto, el rótulo del
   * primer elemento con id de dato (`data-*-id`) del camino.
   */
  describirElemento(camino: EventTarget[]): FichaDiagrama | null {
    for (const n of camino) {
      const el = n as Element | undefined;
      if (!el?.getAttribute || el === this.wrap) continue;
      const ds = (el as HTMLElement).dataset;
      if (ds && Object.keys(ds).some((k) => /Id$/.test(k))) {
        const t = el.querySelector('text')?.textContent?.trim();
        return t ? { titulo: t } : null;
      }
    }
    return null;
  }

  /** Atajo para las subclases: el primer `data-*` del camino con alguna de esas claves. */
  protected buscarEnCamino(camino: EventTarget[], claves: string[]) { return buscarEnCamino(camino, claves); }

  /**
   * `src="<url a un .json>"`: el payload sale de un archivo (relativa a la página; acepta el envoltorio
   * editable `{ slug, tag, attrs, payload }` o el payload directo). Si falla, error visible en el lienzo.
   */
  #iniciarSrc(): void {
    const src = this.getAttribute('src');
    if (!src) { this.#srcError = null; return; }
    const url = new URL(src, document.baseURI).href;
    if (url === this.#srcCargado && !this.#srcError) return;
    this.#srcPromesa = this.#cargarSrc(src, url).finally(() => { this.#srcPromesa = null; });
  }

  async #cargarSrc(src: string, url: string): Promise<void> {
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const json = await r.json() as unknown;
      const o = json && typeof json === 'object' ? json as Record<string, unknown> : null;
      const envuelto = !!o && 'payload' in o && (typeof o.tag === 'string' || typeof o.slug === 'string' || 'attrs' in o);
      if (envuelto && typeof o!.tag === 'string' && o!.tag !== this.localName) {
        throw new Error(`el archivo es de <${o!.tag}>, no de <${this.localName}>`);
      }
      if (envuelto) {
        const attrs = o!.attrs && typeof o!.attrs === 'object' ? o!.attrs as Record<string, unknown> : {};
        for (const [k, v] of Object.entries(attrs)) if (!this.hasAttribute(k) && v != null) this.setAttribute(k, String(v));
      }
      this.#srcBase = url;
      this.#srcCargado = url;
      this.#srcError = null;
      this.#payload = envuelto ? o!.payload : json;
      this.onPayloadChanged();
      this.queueRender();
    } catch (e) {
      this.#srcError = `src="${src}": ${e instanceof Error ? e.message : String(e)}`;
      this.queueRender();
    }
  }

  override onDisconnected(): void {
    this.#io?.disconnect();
    this.#io = null;
    document.removeEventListener('visibilitychange', this.#alCambiarPestana);
    this.wrap?.removeEventListener('click', this.#alClicSvg, true);
    this.wrap?.removeEventListener('auxclick', this.#alClicSvg, true);
    if (this.#blobUrl) URL.revokeObjectURL(this.#blobUrl);
    this.#blobUrl = null;
    this.#desinstalarFicha?.();
    this.#desinstalarFicha = null;
    this.#jsonMo?.disconnect();
    this.#themeObs?.disconnect();
    this.onDiagramDisconnected();
  }

  override onAttributeChanged(name?: string): void {
    if (name === 'src') this.#iniciarSrc();
    this.queueRender();
  }

  /** `render="svg"`: el diagrama se pinta una vez, se serializa y queda como imagen enlazada al visor. */
  get esEstatico(): boolean { return this.getAttribute('render') === 'svg'; }

  #asegurarEstilosBase(): void {
    const raiz = this.shadowRoot;
    if (!raiz || raiz.querySelector('style[data-dg-base]')) return;
    const st = document.createElement('style');
    st.setAttribute('data-dg-base', '');
    st.textContent = ESTILOS_BASE;
    raiz.appendChild(st);
  }

  /* ── visibilidad: animar solo lo que se ve; no pintar lo que no tiene caja ── */

  #alCambiarPestana = (): void => this.#aplicarActividad();

  #observarVisibilidad(): void {
    document.addEventListener('visibilitychange', this.#alCambiarPestana);
    if (SIN_LAYOUT || typeof IntersectionObserver === 'undefined') { this.#visible = true; this.#conCaja = true; return; }
    this.#io?.disconnect();
    this.#conCaja = this.getClientRects().length > 0;
    this.#io = new IntersectionObserver((entradas) => {
      const e = entradas[entradas.length - 1]!;
      this.#visible = e.isIntersecting;
      this.#conCaja = e.boundingClientRect.width > 0 || e.boundingClientRect.height > 0;
      if (this.#conCaja && this.#esperasCaja.length) for (const r of this.#esperasCaja.splice(0)) r();
      this.#aplicarActividad();
    }, { rootMargin: '25% 0px' });
    this.#io.observe(this);
  }

  /** ¿El diagrama está en pantalla (o cerca) y la pestaña visible? */
  get enPantalla(): boolean { return this.#visible && !document.hidden; }

  /** Pausa (CSS, SMIL y tortuga JS) fuera de pantalla, en paneles ocultos y con la pestaña oculta. */
  #aplicarActividad(): void {
    const activo = this.enPantalla;
    this.#wrap?.classList.toggle('iswc-paused', !activo);
    const svg = this.#svg as SVGSVGElement | null;
    try { if (activo) svg?.unpauseAnimations?.(); else svg?.pauseAnimations?.(); } catch { /* sin SMIL */ }
    const t = (this as unknown as { turtle?: { setPaused?: (p: boolean) => void } | null }).turtle;
    t?.setPaused?.(!activo);
    this.onActividad(activo);
  }

  /** Hook: la subclase pausa/reanuda lo suyo (no-op por defecto). */
  onActividad(_activo: boolean): void {}

  /** Espera a que el host tenga caja (un panel de pestaña oculto no se pinta hasta mostrarse). */
  #esperarCaja(): Promise<void> {
    if (this.#conCaja || SIN_LAYOUT || !this.#io) return Promise.resolve();
    return new Promise((r) => this.#esperasCaja.push(r));
  }

  /** Espera a estar en pantalla (o cerca): el modo estático no pinta lo que nadie mira. */
  #esperarVisible(): Promise<void> {
    if (this.#visible || SIN_LAYOUT || !this.#io) return Promise.resolve();
    return new Promise((r) => {
      const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); r(); } }, { rootMargin: '25% 0px' });
      io.observe(this);
    });
  }

  /* ── SVG como archivo y como enlace ── */

  /** `{tag, attrs, payload}` del diagrama (lo que viaja al visor). */
  get descriptor(): { tag: string; attrs: Record<string, string>; payload: unknown } {
    return { tag: this.localName, attrs: attrsDe(this), payload: this.#payload };
  }

  /** El SVG actual como texto autocontenido (estilos, keyframes, fuentes por URL y animación SMIL). */
  toSvg(): string {
    if (this.esEstatico && this.#svgTexto) return this.#svgTexto;
    this.#svgTexto = svgAutocontenido(this.#svg!, this.shadowRoot);
    return this.#svgTexto;
  }

  /** Blob URL `image/svg+xml` del SVG (para enlazar o descargar un .svg). */
  async svgUrl(): Promise<string> {
    if (!this.esEstatico) await this.renderEnCurso();
    const url = blobSvg(this.toSvg());
    this.dispatchEvent(new CustomEvent('iswd-svg-url', { bubbles: true, composed: true, detail: { url, tag: this.localName } }));
    return url;
  }

  /** Enlace al visor interactivo (`view/diagrama/?d=…`) con este diagrama. */
  viewerUrl(base?: string): Promise<string> { return urlVisor(this.descriptor, base); }

  /** Ctrl/Cmd+clic o clic medio: abre el SVG autocontenido en una pestaña nueva (sin tocar el clic normal). */
  #alClicSvg = (e: MouseEvent): void => {
    const medio = e.type === 'auxclick' && e.button === 1;
    const mod = e.type === 'click' && (e.ctrlKey || e.metaKey);
    if (!medio && !mod) return;
    e.preventDefault();
    e.stopPropagation();
    // window.open síncrono (dentro del gesto) y la URL después: el bloqueador de ventanas no lo corta.
    const w = window.open('about:blank', '_blank');
    const url = blobSvg(this.toSvg());
    this.dispatchEvent(new CustomEvent('iswd-svg-url', { bubbles: true, composed: true, detail: { url, tag: this.localName } }));
    if (w) w.location.href = url;
    else window.open(url, '_blank');
  };

  /**
   * Modo estático: (1) espera a estar en pantalla, (2) busca el SVG en la caché por hash de {tag, attrs,
   * payload, tema}, (3) si no está, pinta UNA vez en la cola global (uno a la vez), serializa y guarda,
   * (4) deja `<a href=visor target=_blank><img src=blob:…></a>` y vacía el lienzo vivo.
   */
  #modoEstatico(): Promise<void> {
    if (this.#estatico) { this.#estaticoPendiente = true; return this.#estatico; }
    this.#estatico = (async () => {
      try {
        do {
          this.#estaticoPendiente = false;
          await Promise.resolve();
          if (this.#srcPromesa) await this.#srcPromesa;
          if (this.#payload == null) return;
          this.#wrap!.setAttribute('data-static-pending', '');
          await this.#esperarVisible();
          const desc = this.descriptor;
          const tema = `${this.isDarkTheme ? 'dark' : 'light'}|${document.documentElement.getAttribute('data-palette') ?? ''}|${surfaceColor(this) ?? ''}`;
          const llave = await llaveSvg({ ...desc, tema });
          if (llave === this.#llaveMostrada && this.#wrap!.hasAttribute('data-static')) { this.#wrap!.removeAttribute('data-static-pending'); continue; }
          let svg = await leerSvgCache(llave);
          let desdeCache = true;
          if (!svg) {
            desdeCache = false;
            svg = await encolarRender(async () => {
              this.#pintandoEstatico = true;
              try {
                this.#wrap!.removeAttribute('data-static');
                await this.queueRender();
                return svgAutocontenido(this.#svg!, this.shadowRoot);
              } finally {
                this.#pintandoEstatico = false;
              }
            });
            void guardarSvgCache(llave, svg);
          }
          if (!this.isConnected) return;
          this.#svgTexto = svg;
          (this as unknown as { turtle?: { destroy?: () => void } | null }).turtle?.destroy?.();
          this.#svg!.replaceChildren();
          await this.#mostrarEstatico(svg, desc);
          this.#llaveMostrada = llave;
          this.#wrap!.dataset.staticSource = desdeCache ? 'cache' : 'render';
          this.dispatchEvent(new CustomEvent('iswd-svg-ready', { bubbles: true, composed: true, detail: { tag: this.localName, cache: desdeCache } }));
        } while (this.#estaticoPendiente);
      } finally {
        this.#estatico = null;
      }
    })();
    return this.#estatico;
  }

  async #mostrarEstatico(svg: string, desc: { tag: string; attrs: Record<string, string>; payload: unknown }): Promise<void> {
    const wrap = this.#wrap!;
    wrap.querySelector('.dg-static')?.remove();
    if (this.#blobUrl) URL.revokeObjectURL(this.#blobUrl);
    this.#blobUrl = blobSvg(svg);
    const a = document.createElement('a');
    a.className = 'dg-static';
    a.part.add('static-link');
    a.target = '_blank';
    a.rel = 'noopener';
    a.href = await urlVisor(desc);
    const titulo = this.getAttribute('aria-label') || this.getAttribute('title') || 'Diagrama';
    a.title = `${titulo}: abrir interactivo en una pestaña nueva`;
    const img = document.createElement('img');
    img.part.add('static-image');
    img.alt = titulo;
    img.decoding = 'async';
    img.src = this.#blobUrl;
    const m = /<svg[^>]*\swidth="([\d.]+)"[^>]*\sheight="([\d.]+)"/.exec(svg) ?? /<svg[^>]*\sheight="([\d.]+)"[^>]*\swidth="([\d.]+)"/.exec(svg);
    if (m) { img.width = Math.round(Number(m[1])); img.height = Math.round(Number(m[2])); }
    a.appendChild(img);
    wrap.insertBefore(a, wrap.firstChild);
    wrap.removeAttribute('data-static-pending');
    wrap.setAttribute('data-static', '');
  }

  /** Hooks para que la subclase añada listeners/estado propio sin pisar el
   *  connect/disconnect de la base. No-op por defecto. */
  onDiagramConnected(): void {}
  onDiagramDisconnected(): void {}

  /** true cuando el sitio donde se pinta es oscuro: manda su fondo (Panda invierte la página) y, sin él, `data-theme`. */
  get isDarkTheme(): boolean {
    const surface = surfaceColor(this);
    if (surface) return colorContrast(surface, '#ffffff') > colorContrast(surface, '#000000');
    const container = findThemeContainer(this);
    return readTheme(container) !== 'light';
  }

  /** Tema con la paleta activa: mismos tokens que las gráficas. */
  paletteTheme(): DiagramTheme {
    return paletteTheme(this, this.isDarkTheme);
  }

  /** Aplica `data-theme` al wrapper del shadow, como hacen hoy todos los
   *  diagramas dentro de su `#render`. La subclase la llama desde
   *  `renderDiagram()` tras resolver el tema. */
  syncThemeAttr(): void {
    this.#wrap!.dataset.theme = this.isDarkTheme ? 'dark' : 'light';
  }

  #readJsonSlot(): void {
    const script = [...this.children].find((c) => c.tagName === 'SCRIPT' && /json/i.test((c as HTMLScriptElement).type || ''));
    if (!script) return;
    try {
      this.#payload = JSON.parse((script as HTMLScriptElement).textContent!.trim());
      this.onPayloadChanged();
      this.queueRender();
    } catch { /* JSON inválido: conserva el último válido */ }
  }

  /**
   * Debounce a microtask: varias llamadas síncronas (cambio de atributo +
   * cambio de payload, etc.) colapsan en un solo `renderDiagram()`.
   *
   * Un cambio que LLEGA mientras se está pintando no se pierde: se marca y se
   * repinta al terminar la pasada (el render en curso ya leyó los atributos, así
   * que sin esto un `diagram-style` puesto a mitad de pintado se ignoraba).
   */
  queueRender(): Promise<void> {
    if (this.esEstatico && !this.#pintandoEstatico && this.isConnected) return this.#modoEstatico();
    if (this.#renderQueued) {
      this.#renderPendiente = true;
      return this.#renderQueued;
    }
    this.#renderQueued = (async () => {
      try {
        // Tope de pasadas: un cambio en bucle (algo que se cambia al pintar) no
        // puede dejar el diagrama pintando sin fin.
        for (let pasada = 0; pasada < MAX_PASADAS_RENDER; pasada++) {
          this.#renderPendiente = false;
          await Promise.resolve();
          await this.#pintar();
          if (!this.#renderPendiente) break;
        }
      } finally {
        this.#renderQueued = null;
        this.#renderPendiente = false;
      }
    })();
    return this.#renderQueued;
  }

  /** Una pasada de pintado (lo que hace el render). */
  async #pintar(): Promise<void> {
    // Estilo por atributo (`diagram-style="paradigm"`): se descarga una
    // sola vez y el render espera a tenerlo, así el primer pintado ya
    // sale con su tema y un export headless no captura la versión sin
    // estilo. Si la carga falla, se pinta con el tema por defecto.
    if (this.#srcPromesa) await this.#srcPromesa;
    if (this.#srcError && this.#payload == null) { this.#mostrarError(new Error(this.#srcError)); return; }
    const estilo = hostStyleName(this);
    if (estilo) await loadStylesDiagram(estilo).catch(() => undefined);
    // Referencias { path, query, actions } del payload (fuentes de verdad en JSON): se resuelven
    // antes de pintar. Un valor que no existe es un error: no se pinta y se muestra.
    if (this.mounted && tieneRefs(this.#payload)) {
      try {
        this.#payload = await resolverRefs(this.#payload, this.getAttribute('payload-base') || this.#srcBase || document.baseURI);
      } catch (e) {
        this.#mostrarError(e);
        return;
      }
    }
    // Trabajo asíncrono previo al pintado (webfont, diagramas incrustados…).
    if (this.mounted) await this.prepareRender().catch(() => undefined);
    // Un panel de pestaña oculto (sin caja) no se pinta: se mide mal y gasta. Se pinta al mostrarse.
    if (this.mounted) await this.#esperarCaja();
    if (this.mounted) {
      this.#wrap?.removeAttribute('data-error');
      this.renderDiagram();
      // Los iconos (svgIconGroup) llegan por fetch tras el pintado: se
      // esperan aquí para que `updateComplete` (y el export headless por
      // `outerHTML`) ya los incluya. Tope interno: nunca cuelga el render.
      await svgIconsReady(this.#svg);
      if (!this.mounted) return;
      sembrarTortuga(this.#svg!, this);
      this.#autocontener();
      this.#applyLook();
      this.#svgTexto = null;
      this.#aplicarActividad();
    }
  }

  async updateComplete(): Promise<void> { await this.queueRender(); }

  /**
   * El render en curso, sin encolar otro (`updateComplete` siempre vuelve a pintar). El export headless
   * (render-diagram) lo espera tras las webfonts: si la fuente llegó después del tope del primer pintado,
   * el re-layout ya está encolado y el SVG no sale medido con la fuente de respaldo.
   */
  renderEnCurso(): Promise<void> { return this.#renderQueued ?? Promise.resolve(); }

  /** Error del payload (p. ej. una referencia a un valor que no existe): a la consola y al lienzo. */
  #mostrarError(e: unknown): void {
    const msg = e instanceof Error ? e.message : String(e);
    console.error(`[${this.localName}] ${msg}`);
    if (!this.#svg) return;
    this.#svg.replaceChildren();
    const t = document.createElementNS(SVG_NS, 'text');
    t.setAttribute('x', '8');
    t.setAttribute('y', '20');
    t.setAttribute('fill', '#b91c1c');
    t.setAttribute('font-size', '12');
    t.textContent = msg;
    this.#svg.appendChild(t);
    this.#wrap?.setAttribute('data-error', '');
  }

  /** Hook opcional: trabajo asíncrono que el render necesita listo (no-op por
   *  defecto). Se espera dentro de `queueRender`, así `updateComplete` (y el
   *  export headless) ya incluyen su resultado. */
  async prepareRender(): Promise<void> {}

  /**
   * `look="sketch"` (servilleta / boceto): trazo “a mano” sobre las formas
   * (cajas, rieles, conectores) con un filtro SVG de turbulencia; el texto
   * queda nítido y con la tipografía del theme. Va dentro del SVG, así que
   * el export estático lo conserva. Sirve para cualquier tipo de diagrama.
   */
  #applyLook(): void {
    const svg = this.#svg;
    if (!svg || this.getAttribute('look') !== 'sketch') return;
    const id = 'iswc-look-sketch';
    let f = svg.querySelector<SVGFilterElement>(`#${id}`);
    if (!f) {
      f = document.createElementNS(SVG_NS, 'filter');
      f.setAttribute('id', id);
      f.innerHTML = '<feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="7" result="n"/>'
        + '<feDisplacementMap in="SourceGraphic" in2="n" scale="3.5" xChannelSelector="R" yChannelSelector="G"/>';
      this.#defs().appendChild(f);
    }
    // Región del filtro en coordenadas del lienzo (userSpaceOnUse). Con la
    // región por defecto (relativa a la bbox del elemento) una línea o path
    // perfectamente vertical/horizontal tiene bbox de ancho o alto 0: la
    // región queda vacía y el trazo NO se pinta (desaparecían los tramos
    // verticales de las aristas). Se cubre todo el viewBox con margen.
    const vb = (svg.getAttribute('viewBox') ?? '').trim().split(/[\s,]+/).map(Number);
    // La desestructuración con valor por defecto cubre el `noUncheckedIndexedAccess`:
    // un viewBox válido trae los cuatro números; si no, se usan los del final.
    const [x0 = 0, y0 = 0, w0 = 0, h0 = 0] = vb;
    const vbValido = vb.length === 4 && vb.every(Number.isFinite);
    const vx = vbValido ? x0 : 0;
    const vy = vbValido ? y0 : 0;
    const vw = vbValido ? w0 : (Number(svg.getAttribute('width')) || 4000);
    const vh = vbValido ? h0 : (Number(svg.getAttribute('height')) || 4000);
    const MARGEN = 200;
    f.setAttribute('filterUnits', 'userSpaceOnUse');
    f.setAttribute('x', String(vx - MARGEN));
    f.setAttribute('y', String(vy - MARGEN));
    f.setAttribute('width', String(vw + MARGEN * 2));
    f.setAttribute('height', String(vh + MARGEN * 2));
    for (const el of svg.querySelectorAll('rect, path, line, polyline, polygon, circle, ellipse')) {
      // Ni las definiciones ni los iconos (ya inline al llegar aquí): el
      // icono queda nítido, como el texto.
      if (el.closest('defs, .tk-svg-icon')) continue;
      el.setAttribute('filter', `url(#${id})`);
    }
  }

  /** `<defs>` propio del lienzo (se crea al frente si no existe). */
  #defs(): SVGDefsElement {
    const svg = this.#svg!;
    let defs = svg.querySelector<SVGDefsElement>(':scope > defs');
    if (!defs) {
      defs = document.createElementNS(SVG_NS, 'defs');
      svg.insertBefore(defs, svg.firstChild);
    }
    return defs;
  }

  /**
   * Deja el SVG autocontenido: toda referencia `<use href="#id">` o
   * `url(#id)` (fill, stroke, filter, clip-path, mask, marker) cuyo destino
   * vive FUERA del lienzo (un sprite del shadow root o del documento) se
   * clona dentro del `<defs>` propio con el mismo id. Así `outerHTML`
   * (export headless / `<img>` por CDN) no pierde nada. No duplica lo que ya
   * está dentro ni toca el sprite global.
   */
  #autocontener(): void {
    const svg = this.#svg;
    if (!svg) return;
    const ids = new Set<string>();
    for (const u of svg.querySelectorAll('use')) {
      const href = u.getAttribute('href') ?? u.getAttribute('xlink:href') ?? '';
      if (href.startsWith('#') && href.length > 1) ids.add(href.slice(1));
    }
    const URL_REF = /url\(\s*["']?#([^"')\s]+)["']?\s*\)/g;
    for (const el of svg.querySelectorAll('*')) {
      for (const a of el.attributes) {
        if (!a.value.includes('url(#')) continue;
        for (const m of a.value.matchAll(URL_REF)) ids.add(m[1]!);
      }
    }
    if (!ids.size) return;
    const raiz = this.shadowRoot;
    for (const id of ids) {
      if (svg.querySelector(`[id="${CSS.escape(id)}"]`)) continue; // ya está dentro
      const origen = (raiz?.getElementById(id) ?? document.getElementById(id)) as Element | null;
      if (!origen || origen.contains(svg) || svg.contains(origen)) continue;
      // Un <svg> sprite completo no se clona: solo su símbolo/definición.
      if (origen.localName === 'svg') continue;
      this.#defs().appendChild(origen.cloneNode(true));
    }
  }

  /** Abstracto: la subclase construye spec/layout y pinta el SVG
   *  (`this.svg`). Debe asignar `this.spec` / `this.layout`. */
  renderDiagram(): void {
    throw new Error(`${this.constructor.name} debe implementar renderDiagram()`);
  }

  /** Abre (o reutiliza) un <iswd-diagram-lightbox> propio con `kind` fijo y
   *  le pasa el payload actual. Mismo mecanismo que hoy en cada diagrama,
   *  parametrizado por el `kind` de `diagram-kinds.js`.
   *  Pasa de largo atributos opt-in (hoy `animation`) para que la copia
   *  montada dentro del visor conserve los efectos declarados en la fuente. */
  async openOwnViewer(kind: string): Promise<void> {
    await import('../../components/iswd/vistas/iswd-diagram-lightbox.js');
    let lb: VisorPropio | null = this.#ownViewer;
    if (!lb || !lb.isConnected) {
      lb = document.createElement('iswd-diagram-lightbox') as VisorPropio;
      lb.setAttribute('kind', kind);
      lb.addEventListener('iswc-after-hide', () => lb!.remove());
      document.body.appendChild(lb);
      this.#ownViewer = lb;
    }
    // Re-aplicar en cada apertura: el atributo puede haber cambiado desde
    // la última vez (o ser la primera, si el lightbox ya existía).
    const anim = this.getAttribute('animation');
    if (anim) lb.setAttribute('animation', anim);
    else lb.removeAttribute('animation');
    for (const name of (this.constructor as typeof DiagramElementBase).observedAttributes ?? []) {
      if (name === 'color' || name === 'animation') continue;
      const v = this.getAttribute(name);
      if (v != null) lb.setAttribute(name, v);
      else lb.removeAttribute(name);
    }
    lb.payload = this.#payload;
    lb.open = true;
  }
}
