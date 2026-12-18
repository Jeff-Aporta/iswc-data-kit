// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
import { IswcLightbox } from '@jeff-aporta/iswc-base/helpers/lightbox.min.mjs';
import { getDiagramTag } from '../../../diagrams/utils/core/diagram-model.js';
import { expandSequencePayloadForJson } from '../../../diagrams/utils/specs/sequence-spec.js';
import type { TurtleStateDetail, ToggleGroupDetail, TurtleApi, DiagramHost } from "../../../consts/schemas/diagram-lightbox.schemas.js";
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import css from 'iswc:css';
import type { LightboxKitInstance, LightboxKitEstaticos } from "../../../consts/schemas/diagram-vistas.schemas.js";

/**
 * <iswd-diagram-lightbox> — variante del visor genérico para diagramas.
 *
 * Es un USO de <iswc-lightbox> (el núcleo, kit iswc-base): de ahí vienen el
 * dialog top-layer, el zoom anclado al cursor, el pan, la barra por defecto y
 * el panel de código. Este componente NO reimplementa nada de eso: solo pone
 * su barra de animación tortuga (play / pause / prev / next), el anillo de
 * auto-replay y el botón de código JSON en los slots públicos del genérico
 * (`toolbar-lead` y `code-panel`), y monta el diagrama del `payload`.
 *
 * La tortuga solo aplica a procesos/flujos/secuencias (no DER ni layouts
 * estáticos). Si el diagrama no expone API turtle o emite total=0, la barra
 * de tramos queda oculta.
 *
 * Atributos: kind (default "sequence"), animation (passthrough al diagrama),
 *             open
 *             + todos los de <iswc-lightbox>
 * Propiedades: payload, kind, animation, open
 *              + todas las de <iswc-lightbox>
 * Eventos: iswc-close, iswc-share, iswc-reposition
 *          + iswc-turtle-state { playing, idx, total, replay }
 *          + iswc-toggle-group { id }
 */

const ICON = {
  share: 'mdi:share-variant-outline',
  code: 'mdi:code-json',
  play: 'mdi:play',
  pause: 'mdi:pause',
  stop: 'mdi:stop',
  prev: 'mdi:skip-previous',
  next: 'mdi:skip-next',
  turtle: 'mdi:tortoise',
  fit: 'mdi:fit-to-screen-outline',
};

const RING_R = 9;
const RING_C = 2 * Math.PI * RING_R;

/** Botón de la barra del lightbox (lleva `data-act`). */
function isActionable(n: EventTarget | null): n is HTMLElement {
  return n instanceof HTMLElement && !!n.dataset.act;
}

/** Botón de la barra con un `iswc-icon` dentro. */
function findPlayIcon(btn: HTMLElement): HTMLElement | null {
  return btn.querySelector<HTMLElement>('iswc-icon');
}

function isSequenceKind(kind: string | null | undefined): boolean {
  const k = String(kind ?? '').toLowerCase();
  return k === 'sequence' || k === 'sequence-diagram';
}

function diagramCodeJson(kind: string | null | undefined, payload: unknown): string {
  const p: Record<string, unknown> = (payload && typeof payload === 'object')
    ? (payload as Record<string, unknown>)
    : {};
  const expanded: unknown = isSequenceKind(kind) ? expandSequencePayloadForJson(p) : p;
  return JSON.stringify({ kind: String(kind ?? 'sequence').toLowerCase(), payload: expanded }, null, 2);
}

function buildViewerUrl(kind: string, payload: unknown): string {
  const json = JSON.stringify({ kind, payload });
  const b64 = btoa(String.fromCharCode(...new TextEncoder().encode(json)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const url = new URL(window.location.href);
  url.searchParams.set('d', b64);
  return url.toString();
}


/**
 * El `iswc-lightbox` del kit con el contrato mínimo declarado arriba.
 *
 * El cast es solo de tipos y es puntual: el valor sigue siendo la clase del kit.
 */
/** El kit publica `iswc-lightbox` minificado y SIN tipos: la forma se valida en la frontera. */
const claseDelKit: unknown = IswcLightbox;

/** ¿El valor es la clase del lightbox del kit (se construye con `new`)? */
function esConstructorDeLightbox(valor: unknown): valor is new () => LightboxKitInstance {
  return typeof valor === 'function' && 'prototype' in valor;
}

/** ¿La clase del kit declara los estáticos que este visor necesita? */
function tieneEstaticosDeLightbox(valor: unknown): valor is LightboxKitEstaticos {
  return typeof valor === 'function' && 'css' in valor && 'observed' in valor && 'deps' in valor;
}

if (!esConstructorDeLightbox(claseDelKit)) throw new Error('iswc-lightbox: el kit no exporta la clase del lightbox');
const LightboxBase = claseDelKit;

/** Los estáticos del `iswc-lightbox` del kit (su tipo publicado no los declara). */
if (!tieneEstaticosDeLightbox(claseDelKit)) throw new Error('iswc-lightbox: el kit no declara los estáticos css/observed');
const LightboxEstaticos = claseDelKit;

class IswdDiagramLightbox extends LightboxBase {
  static tag = 'iswd-diagram-lightbox';
  /** La hoja base es la de `iswc-lightbox` (kit, `helpers/lightbox`): se suma a la propia, que va encima. */
  static css = `${LightboxEstaticos.css}
${css}`;
  /** Los deps del genérico (icono y share) más los propios: el visor no puede perder los del base. */
  static deps = [...(Array.isArray(LightboxEstaticos.deps) ? LightboxEstaticos.deps : []), 'iswc-button', 'iswc-icon'];
  static observed = [...LightboxEstaticos.observed, 'kind', 'animation', 'min-gap'];

  #payload: unknown = null;
  #basePayload: unknown = null;
  #hiddenGroups: Set<string> = new Set();
  #diagramEl: DiagramHost | null = null;
  #turtleState: TurtleStateDetail = { playing: false, replay: 0, idx: 0, total: 0 };
  /** Guard: la barra y el panel se crean una sola vez (el visor puede reconectarse). */
  #toolbarReady = false;
  #btnPlay: HTMLElement | null = null;
  #btnStop: HTMLElement | null = null;
  #ring: HTMLElement | null = null;
  #ringLabel: HTMLElement | null = null;

  constructor() {
    super();
    // Capture para que corra antes que el handler del base (zoom, share, close) y podamos
    // anular los actos propios (share con payload, code, prev/next...).
    // El listener va en el HOST (no en su shadow): los controles de diagramas viven
    // en el light DOM (slots del genérico) y los del base en su shadow; en el host
    // se ven los dos.
    // `addEventListener` sobrecargado en `HTMLElement` espera `(evt: Event)` — casteamos
    // el listener tipado a `EventListener` (mismo patrón que el resto del kit).
    this.addEventListener('click', this.#onClick as EventListener, { capture: true });
  }

  override connectedCallback(): void {
    // La barra y el panel se crean antes de abrir: el genérico los muestra por sus slots.
    this.#ensureDiagramToolbar();
    super.connectedCallback();
    if (this.open) this.#mountDiagram();
  }

  override attributeChangedCallback(name: string, oldVal: string | null, newVal: string | null): void {
    super.attributeChangedCallback(name, oldVal, newVal);
    if (oldVal === newVal) return;
    if (name === 'kind' || name === 'animation') this.#mountDiagram();
    if (name === 'open' && this.open) this.#mountDiagram();
  }

  get kind(): string { return this.getAttribute('kind') || 'sequence'; }
  set kind(v: string) { this.setAttribute('kind', v); }

  get animation(): string { return this.getAttribute('animation') || ''; }
  set animation(v: string) {
    if (v) this.setAttribute('animation', String(v));
    else this.removeAttribute('animation');
  }

  get payload(): unknown { return this.#payload; }
  set payload(v: unknown) {
    this.#payload = v;
    this.#basePayload = v;
    this.#hiddenGroups = new Set();
    this.#mountDiagram();
  }

  override show(): void {
    super.show();
    // El <dialog> del lightbox base ya aporta role=dialog y aria-modal=nativos
    // cuando se abre con showModal(). Añadimos aria-label por accesibilidad
    // (g06 #13) para describir el tipo de diagrama que se está viendo.
    const dlg = this.shadowRoot?.querySelector<HTMLDialogElement>('.lb');
    if (dlg && !dlg.getAttribute('aria-label')) {
      dlg.setAttribute('aria-label', `Visor de diagrama: ${this.kind}`);
    }
    this.#mountDiagram();
  }

  /**
   * Monta la barra de diagramas y el panel de código en los slots PÚBLICOS del
   * genérico (`toolbar-lead` y `code-panel`): el visor no toca el shadow del
   * `iswc-lightbox`, solo le añade contenido.
   */
  #ensureDiagramToolbar(): void {
    if (this.#toolbarReady) return;
    this.#toolbarReady = true;

    // Lead: play/pause/stop/prev/next + anillo + contador + botón de código.
    const nav = document.createElement('div');
    nav.className = 'lb-nav';
    nav.setAttribute('slot', 'toolbar-lead');
    nav.innerHTML = /* html */ `
      <button type="button" class="lb-btn" data-act="prev" title="Tramo anterior" aria-label="Tramo anterior">
        <iswc-icon icon="${ICON.prev}"></iswc-icon>
      </button>
      <button type="button" class="lb-btn" data-act="play" title="Reproducir" aria-label="Reproducir">
        <iswc-icon icon="${ICON.play}"></iswc-icon>
      </button>
      <button type="button" class="lb-btn" data-act="stop" title="Detener" aria-label="Detener" hidden>
        <iswc-icon icon="${ICON.stop}"></iswc-icon>
      </button>
      <button type="button" class="lb-btn" data-act="next" title="Tramo siguiente" aria-label="Tramo siguiente">
        <iswc-icon icon="${ICON.next}"></iswc-icon>
      </button>
      <span class="lb-ring" title="Cuenta regresiva del auto-replay">
        <svg viewBox="0 0 22 22" aria-hidden="true">
          <circle class="lb-ring__track" cx="11" cy="11" r="${RING_R}"></circle>
          <circle class="lb-ring__fill" cx="11" cy="11" r="${RING_R}"
                  stroke-dasharray="${RING_C}" stroke-dashoffset="${RING_C}"></circle>
        </svg>
        <iswc-icon icon="${ICON.turtle}" class="lb-ring__icon"></iswc-icon>
      </span>
      <span class="lb-step" aria-live="polite"></span>
      <button type="button" class="lb-btn" data-act="code" title="Ver / editar código" aria-label="Ver o editar código">
        <iswc-icon icon="${ICON.code}"></iswc-icon>
      </button>
    `;
    this.appendChild(nav);

    // Panel de código: va al slot `code-panel` del genérico (lo muestra y lo esconde).
    const panel = document.createElement('div');
    panel.className = 'lb-code__panel';
    panel.setAttribute('slot', 'code-panel');
    panel.innerHTML = `
      <div class="lb-code__head">
        <strong>Código del diagrama</strong>
        <span class="lb-code__hint">editable · no se guarda en BD</span>
      </div>
      <textarea class="lb-code__area" spellcheck="false" aria-label="Código JSON del diagrama"></textarea>
      <div class="lb-code__foot">
        <p class="lb-code__err" hidden></p>
        <div class="lb-code__actions">
          <iswc-button variant="text" color="text" data-act="code-cancel">Descartar</iswc-button>
          <iswc-button variant="filled" color="brand" data-act="code-save">Guardar</iswc-button>
        </div>
      </div>
    `;
    this.appendChild(panel);

    this.#btnPlay = nav.querySelector<HTMLElement>('[data-act="play"]');
    this.#btnStop = nav.querySelector<HTMLElement>('[data-act="stop"]');
    this.#ring = nav.querySelector<HTMLElement>('.lb-ring__fill');
    this.#ringLabel = nav.querySelector<HTMLElement>('.lb-step');
  }

  /** Click delegado. Gestiona los actos específicos del diagrama antes de
   *  caer al comportamiento del lightbox base (zoom, share, close, etc.).
   *  Se registra con capture:true y corta la propagación para que el padre
   *  no procese dos veces los actos que redefinimos (share, etc.). */
  #onClick = (e: MouseEvent): void => {
    const btn = e.composedPath().find(isActionable);
    if (!btn) return;
    const act = btn.dataset.act;
    switch (act) {
      case 'prev': this.#turtle()?.prev();
       e.stopImmediatePropagation();
       break;
      case 'next': this.#turtle()?.next();
       e.stopImmediatePropagation();
       break;
      case 'stop': this.#turtle()?.stop();
       e.stopImmediatePropagation();
       break;
      case 'play':
        if (this.#turtleState.playing) this.#turtle()?.pause();
        else this.#turtle()?.play();
        e.stopImmediatePropagation();
        break;
      case 'code': this.#openCode();
       e.stopImmediatePropagation();
       break;
      case 'code-cancel': {
        this.#setCodePanelOpen(false);
        e.stopImmediatePropagation();
        break;
      }
      case 'code-save': this.#saveCode();
       e.stopImmediatePropagation();
       break;
      case 'share':
        // iswc-share-button del lightbox base; solo refrescar URL del viewer.
        this.#refreshShareUrl();
        break;
      default: break;
    }
  };

  #mountDiagram(): void {
    if (!this.isConnected || !this.shadowRoot) return;
    const host = this.shadowRoot.querySelector<HTMLElement>('.lb-host');
    if (!host) return;
    const tag = getDiagramTag(this.kind);
    host.innerHTML = '';
    this.#diagramEl = null;
    if (!tag) {
      const msg = document.createElement('p');
      msg.className = 'lb-unsupported';
      msg.textContent = `Tipo de diagrama aún no soportado en el visor: ${this.kind}`;
      host.appendChild(msg);
      this.#onTurtleState({ playing: false, replay: 0, idx: 0, total: 0 });
      return;
    }
    const el = document.createElement(tag) as DiagramHost;
    el.setAttribute('color', 'viewer');
    // Propagar efectos opt-in (animation) para que la copia del visor
    // conserve el dashed flow animado que pidió la fuente.
    const anim = this.getAttribute('animation');
    if (anim) el.setAttribute('animation', anim);
    const minGap = this.getAttribute('min-gap');
    if (minGap) el.setAttribute('min-gap', minGap);
    // theme (p.ej. iswc) vive en el host del lightbox tras openOwnViewer;
    // sin esto el DER del visor cae a colores default.
    const theme = this.getAttribute('theme');
    if (theme) el.setAttribute('theme', theme);
    el.payload = this.#basePayload;
    el.hiddenGroups = this.#hiddenGroups;
    el.addEventListener('iswc-turtle-state', (e: Event) => {
      const detail = (e as CustomEvent<TurtleStateDetail>).detail;
      this.#onTurtleState(detail);
    });
    el.addEventListener('iswc-toggle-group', (e: Event) => {
      const detail = (e as CustomEvent<ToggleGroupDetail>).detail;
      this.#onToggleGroup(detail.id);
    });
    host.appendChild(el);
    this.#diagramEl = el;
    this.#refreshShareUrl();
    // Diagramas sin API turtle (DER, org-chart, mindmap…) nunca emiten
    // `iswc-turtle-state` accionable: ocultamos la barra ya mismo.
    if (!el.turtle) this.#onTurtleState({ playing: false, replay: 0, idx: 0, total: 0 });
  }

  #onToggleGroup(id: string): void {
    const next = new Set(this.#hiddenGroups);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    this.#hiddenGroups = next;
    if (this.#diagramEl) this.#diagramEl.hiddenGroups = next;
  }

  #onTurtleState(state: TurtleStateDetail): void {
    this.#turtleState = state;
    // Sin tramos que recorrer (barras, rebanadas) los controles no aplican.
    const playable = (state.total || 0) > 0;
    for (const act of ['prev', 'play', 'next']) {
      const btn = this.querySelector<HTMLElement>(`[data-act="${act}"]`);
      if (btn) btn.hidden = !playable;
    }
    const ring = this.querySelector<HTMLElement>('.lb-ring');
    if (ring) ring.hidden = !playable;
    if (!playable) {
      if (this.#btnStop) this.#btnStop.hidden = true;
      if (this.#ringLabel) this.#ringLabel.textContent = '';
      return;
    }
    if (!this.#btnPlay) return;
    const playIcon = findPlayIcon(this.#btnPlay);
    if (playIcon) playIcon.setAttribute('icon', state.playing ? ICON.pause : ICON.play);
    this.#btnPlay.title = state.playing ? 'Pausar' : 'Reproducir';
    this.#btnPlay.setAttribute('aria-label', this.#btnPlay.title);
    if (this.#btnStop) this.#btnStop.hidden = !state.playing;
    if (this.#ring) {
      this.#ring.setAttribute('stroke-dashoffset', String(RING_C * (1 - (state.replay || 0))));
    }
    if (this.#ringLabel) {
      this.#ringLabel.textContent = state.total ? `${Math.min(state.idx + 1, state.total)}/${state.total}` : '';
    }
  }

  #turtle(): TurtleApi | null {
    return this.#diagramEl?.turtle ?? null;
  }

  #refreshShareUrl(): void {
    try {
      const url = buildViewerUrl(this.kind, this.#basePayload);
      this.setShareUrl(url, document.title, url);
    } catch { /* payload aún vacío */ }
  }

  /** Muestra u oculta el panel de código del genérico (el contenedor `.lb-code` de su shadow). */
  #setCodePanelOpen(open: boolean): void {
    const code = this.shadowRoot?.querySelector<HTMLElement>('.lb-code');
    if (code) code.hidden = !open;
  }

  #openCode(): void {
    const area = this.querySelector<HTMLTextAreaElement>('.lb-code__area');
    const err = this.querySelector<HTMLElement>('.lb-code__err');
    if (!area || !err) return;
    area.value = diagramCodeJson(this.kind, this.#basePayload);
    err.hidden = true;
    this.#setCodePanelOpen(true);
  }

  #saveCode(): void {
    const area = this.querySelector<HTMLTextAreaElement>('.lb-code__area');
    const err = this.querySelector<HTMLElement>('.lb-code__err');
    if (!area || !err) return;
    let parsed: unknown;
    try { parsed = JSON.parse(area.value); }
    catch (e) {
      err.textContent = `JSON inválido: ${(e as Error)?.message ?? String(e)}`;
      err.hidden = false;
      return;
    }
    const next: unknown = parsed && typeof parsed === 'object' && 'payload' in (parsed as Record<string, unknown>)
      ? (parsed as { payload: unknown }).payload
      : parsed;
    this.#basePayload = next;
    this.#hiddenGroups = new Set();
    this.#setCodePanelOpen(false);
    this.#mountDiagram();
  }
}

define(IswdDiagramLightbox, 'IswdDiagramLightbox');

export { IswdDiagramLightbox };
