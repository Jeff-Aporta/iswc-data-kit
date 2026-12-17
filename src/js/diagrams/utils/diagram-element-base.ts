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
import { paletteTheme } from './diagram-palette.js';
import type { DiagramTheme } from '../../consts/schemas/diagram-base.schemas.js';
import { hostStyleName, loadStylesDiagram } from './diagram-styles.js';
import { svgIconsReady } from '@jeff-aporta/iswc-base/core/tk-text.min.mjs';
import { IswcElement } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import type { VisorPropio } from "./schemas.ts";
import { buscarEnCamino, instalarFicha, type FichaDiagrama } from './diagram-ficha.js';
import { sembrarTortuga } from './diagram-motion.js';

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
  static override observed = ['color', 'look', 'diagram-style', 'src', 'animate', 'turtle', 'hover', 'touch-modal'];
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

  /** Hooks para que la subclase añada listeners/estado propio sin pisar el
   *  connect/disconnect de la base. No-op por defecto. */
  onDiagramConnected(): void {}
  onDiagramDisconnected(): void {}

  /** true cuando el tema activo es oscuro (`data-theme`, no clase legacy). */
  get isDarkTheme(): boolean {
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
