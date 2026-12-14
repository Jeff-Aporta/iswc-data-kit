// @contexto INDICE.md · src/components/data/kanban.md
import { emit, IswcElement, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { ocultarSlotsVacios } from '@jeff-aporta/iswc-base/core/dom.min.mjs';
import css from 'iswc:css';
import { pedirTag } from '@jeff-aporta/iswc-base/core/pedir-tag.min.mjs';
import { dialogoAvance, dialogoCancelacion, dialogoDetalle, dialogoRechazo, reloj } from './utils/kanban-flujo.js';
import type { Cancelacion, EntradaCancelada, EventoTablero, FichaDetalle, ModoPaso, NotaPaso, Rechazo, ResultadoAvance, Tramo } from './utils/kanban-flujo.js';
void Promise.all(['iswc-button', 'iswc-icon', 'iswc-dropdown', 'iswc-dropdown-item', 'iswc-progress-bar'].map((t) => pedirTag(t)));
import type { KanbanColumnEventos, KanbanCardEventos, KanbanEventos } from './schemas/kanban.schemas.js';
import { ItemsComandaSchema } from './schemas/kanban.schemas.js';
import type { ItemComanda } from './schemas/kanban.schemas.js';

/**
 * <iswc-kanban> + <iswc-kanban-column> + <iswc-kanban-card> — Tablero (vanilla, zero dependencies).
 *
 *   <iswc-kanban>
 *     <iswc-kanban-column title="Pendiente">
 *       <iswc-kanban-card heading="Tarea 1">Descripción</iswc-kanban-card>
 *     </iswc-kanban-column>
 *   </iswc-kanban>
 *
 * Atributos <iswc-kanban>
 *   columns        number — nº columnas visibles al estilo "compact".
 *   orientation    column | row — layout de los stacks (default column:
 *                  stacks lado a lado; row: stacks apilados en filas).
 *   cancelable     muestra el botón de cancelar en las tarjetas.
 *   flow           ids de las etapas en orden (la ruta del tablero).
 *   group-policy   together (default) | individual — si las etapas que exigen el grupo
 *                  (`requires-group`) lo bloquean y lo agrupan, o cada tarjeta avanza sola.
 *
 * Atributos <iswc-kanban-column>
 *   title          string
 *   accent         string (color, e.g. dodgerblue, #0bb783)
 *   badge          string — opcional en el header.
 *   stage          string — id de la etapa.
 *   sla            number — segundos de atención de la etapa.
 *   next-label     string — rótulo del botón «siguiente» de esta etapa.
 *   requires-group  la etapa solo entra cuando TODO el grupo está en la etapa previa (y lo agrupa).
 *   step-dialog    confirm (default) | evidence — el criterio del diálogo del paso:
 *                  `confirm` (rutinario: solo «Continuar / Cancelar») o
 *                  `evidence` (incidencia o evidencia útil: notas y adjuntos, siempre opcionales).
 *
 * Alertas
 *   La alerta es de la TARJETA: cuando se vence o se avisa, la tarjeta afectada titila (pulso).
 *   Ni la columna ni el tablero titilan nunca.
 *
 * Ancho de columna
 *   Todas las columnas miden lo mismo: el token `--iswc-kanban-column-width` (por defecto 17.5em),
 *   tengan o no tarjetas y sea cual sea su contenido.
 *
 * Atributos <iswc-kanban-card>
 *   heading        string
 *   meta           string — bajo el heading.
 *   tag            string — texto de la badge lateral.
 *   tag-color    brand | neutral | success | warning | danger
 *   cover          string — URL de imagen de cabecera.
 *   without-shadow boolean
 *
 * Slots
 *   <iswc-kanban-column>
 *     (default)       cards.
 *     header-actions  elementos en la cabecera.
 *   <iswc-kanban-card>
 *     (default)        descripción.
 *     footer           pie de la card.
 *
 * Cancelación (atributo `cancelable` en el tablero)
 *   tablero.canCancel = (card) => ({ permitido, motivo })   regla de la app: si no se puede, el motivo
 *                                                     sale en el tooltip del botón (queda deshabilitado).
 *   tablero.cancel(card, { by, reason })                 cancela: sale del flujo y queda como dato muerto
 *                                                     al pie de la tarjeta que lo hospeda.
 *   Evento `iswc-kanban-cancel` (cancelable): la app puede impedir la cancelación con preventDefault().
 *
 * Eventos
 *   iswc-kanban-card-click  detail: { card, column }
 *   iswc-kanban-move        detail: { card, from, to } — card soltada en otra
 *                         columna (o reordenada en la misma).
 *
 * Comanda (la variante con ítems y bloqueo por grupo)
 *   <iswc-kanban-card> items='[{"nombre":"Sopa","cantidad":2,"nota":"sin picante"}]'
 *                        → los ítems de la comanda, cada uno con su nota de cocción.
 *                        card.items   → los mismos datos (validados).
 *                        card.ready   → ¿está lista? (sin ítems por terminar, o con `ready`).
 *   <iswc-kanban> group-block  → la tarjeta no avanza si su grupo no está completo
 *                        (todas en la misma etapa y todas listas).
 *                        tablero.canAdvance(card) → { ok, motivo }
 *                        tablero.groupComplete(card) · tablero.groupMissing(card)
 *   Evento `iswc-kanban-item-change` detail: { card, index, nombre, hecho }
 */
(() => {
  // Card en vuelo durante un drag (una sola por documento).
  let dragCard: HTMLElement | null = null;
  const BOARD_TEMPLATE = document.createElement('template');
  BOARD_TEMPLATE.innerHTML = /* html */ `
    <div class="board" part="base">
      <slot></slot>
    </div>
  `;

  const COLUMN_TEMPLATE = document.createElement('template');
  COLUMN_TEMPLATE.innerHTML = /* html */ `
    <div class="column" part="column">
      <header class="col-head" part="col-head">
        <span class="title" part="title"></span>
        <span class="badge" part="badge"></span>
        <span class="actions" part="actions"><slot name="header-actions"></slot></span>
      </header>
      <div class="lane" part="lane" role="list" aria-label="">
        <slot></slot>
      </div>
      <footer class="col-foot" part="col-foot">
        <slot name="footer"></slot>
      </footer>
    </div>
  `;

  const CARD_TEMPLATE = document.createElement('template');
  CARD_TEMPLATE.innerHTML = /* html */ `
    <div class="card" part="card">
      <div class="cover" part="cover" hidden></div>
      <div class="body">
        <div class="head" part="head">
          <div class="heading" part="heading"></div>
          <span class="tag" part="tag" hidden></span>
        </div>
        <div class="meta" part="meta"></div>
        <div class="content"><slot></slot></div>
        <ul class="items" part="items" hidden></ul>
      </div>
      <div class="bloqueo" part="blocked" role="status" hidden></div>
      <button type="button" class="nota" part="note" hidden><iswc-icon name="mdi:note-text-outline"></iswc-icon><span class="mq"><span class="mq-txt"></span></span></button>
      <div class="tiempo" part="timer" hidden>
        <div class="t-fila"><iswc-icon name="mdi:timer-outline"></iswc-icon><span class="t-usado"></span><span class="t-resta"></span></div>
        <iswc-progress-bar class="t-barra" label="Tiempo de la etapa"></iswc-progress-bar>
      </div>
      <div class="acciones" part="actions" hidden>
        <slot name="actions"></slot>
        <span class="acc-fin">
          <iswc-button class="cancelar" variant="text" color="neutral" padding="square" size="small" title="Cancelar" aria-label="Cancelar" hidden><iswc-icon name="mdi:cancel"></iswc-icon></iswc-button>
          <iswc-button class="rechazar" variant="text" color="danger" padding="square" size="small" title="Rechazar" aria-label="Rechazar" hidden><iswc-icon name="mdi:close-circle-outline"></iswc-icon></iswc-button>
          <iswc-button class="siguiente" variant="soft" color="brand" size="small" part="next" hidden><iswc-icon slot="end" name="mdi:arrow-right"></iswc-icon><span class="sig-txt"></span></iswc-button>
        </span>
      </div>
      <div class="cancelados" part="cancelled" hidden></div>
      <div class="footer" part="footer" hidden><slot name="footer"></slot></div>
    </div>
  `;

  const BOARD_OBSERVED = ['columns', 'orientation', 'layout', 'variant', 'toolbar', 'autosave', 'selection', 'flow', 'next-button', 'rejectable', 'cancelable', 'move-dialog', 'group-block', 'group-policy'];
  const COLUMN_OBSERVED = ['title', 'accent', 'badge', 'variant', 'stage', 'sla', 'next-label', 'step-dialog'];
  const CARD_OBSERVED = ['heading', 'meta', 'tag', 'tag-color', 'cover', 'without-shadow', 'note', 'rejected', 'cancelled', 'items', 'ready'];
  /** Tarjeta con su estado de flujo (propiedades de IswcKanbanCard). */
  type CardFlujo = HTMLElement & { track: Tramo[]; notes: NotaPaso[]; rejection: Rechazo | null; cancellation: Cancelacion | null; cancelados: EntradaCancelada[]; members: CardFlujo[]; estimates: Record<string, number>; ready: boolean; items: ItemComanda[]; setTimer(u: number | null, b?: number, estado?: string): void; setControls(sig: string | null, rechazable: boolean, cancelacion?: { permitido: boolean; motivo?: string } | null, bloqueo?: string | null): void; setBloqueo(motivo: string | null): void; addCancelado(e: EntradaCancelada): void };
  /** Regla de cancelación de la app: si no se puede, el motivo sale en el tooltip del botón. */
  type ReglaCancelacion = { permitido: boolean; motivo?: string };
  /** Argumento del gancho beforeMove del consumidor. */
  type AvanceKanban = { cards: HTMLElement[]; from: string; to: string; via: 'next' | 'drag' | 'api' };

  type Pos = { col: HTMLElement | null; sig: Node | null };
  type Movimiento = { cards: HTMLElement[]; antes: Pos[]; despues: Pos[] };
  // Historial de cada tablero (las columnas registran aquí sus movimientos).
  const historiales = new WeakMap<HTMLElement, (m: Movimiento) => void>();
  /** Pila visual de las tarjetas del lote para setDragImage (máx. 4 visibles + contador). */
  const fantasmaDe = (origen: HTMLElement, lote: HTMLElement[]): HTMLElement => {
    const ancho = origen.getBoundingClientRect().width;
    const caja = document.createElement('div');
    caja.style.cssText = 'position:fixed;inset-block-start:-200vh;inset-inline-start:0;display:flex;flex-direction:column;gap:.375em;padding:1.5em 0;' +
      'inline-size:' + ancho + 'px;mask-image:linear-gradient(transparent,#000 1.5em,#000 calc(100% - 1.5em),transparent);pointer-events:none;';
    const visibles = [origen, ...lote.filter((c) => c !== origen)].slice(0, 4);
    for (const c of visibles) {
      const copia = c.cloneNode(true) as HTMLElement;
      copia.removeAttribute('id');
      copia.classList.remove('iswc-dragging');
      // El clon no está en su columna: se le copian tono y variante calculados.
      const cs = getComputedStyle(c);
      copia.style.setProperty('--iswc-kanban-accent', cs.getPropertyValue('--iswc-kanban-accent'));
      copia.dataset.variant = c.dataset.variant || 'accent';
      caja.appendChild(copia);
    }
    if (lote.length > visibles.length) {
      const mas = document.createElement('div');
      mas.textContent = '+' + (lote.length - visibles.length);
      mas.style.cssText = 'align-self:center;font:600 .8em system-ui;padding:.2em .7em;border-radius:99em;background:var(--iswc-color-brand,#3b82f6);color:#fff;';
      caja.appendChild(mas);
    }
    return caja;
  };
  const posDe = (c: HTMLElement): Pos => ({ col: c.parentElement, sig: c.nextSibling });

  class IswcKanban extends IswcElement {
    static override tag = 'iswc-kanban';
    declare static events: KanbanEventos;
    // Con shadow y su hoja: sin ella las reglas .board / ::slotted no aplicaban y las columnas caían apiladas.
    static override css = css;
    static override observed = BOARD_OBSERVED;
    #mo: MutationObserver | null = null;
    #pila: Movimiento[] = [];
    #rehacer: Movimiento[] = [];
    #ancla: HTMLElement | null = null;
    #sucio = false;
    #tAuto = 0;
    #barra!: HTMLElement;
    constructor() {
      super();
      const sh = this.shadowRoot!;
      sh.innerHTML = /* html */ `
        <div class="toolbar" part="toolbar" hidden>
          <slot name="toolbar-start"></slot>
          <iswc-button class="undo" variant="text" color="neutral" padding="square" title="Deshacer (Ctrl+Z)" aria-label="Deshacer"><iswc-icon name="mdi:undo"></iswc-icon></iswc-button>
          <iswc-button class="redo" variant="text" color="neutral" padding="square" title="Rehacer (Ctrl+Y)" aria-label="Rehacer"><iswc-icon name="mdi:redo"></iswc-icon></iswc-button>
          <span class="sel-info" part="selection-info"></span>
          <span class="spacer"></span>
          <slot name="toolbar-end"></slot>
          <iswc-button class="save" variant="plain" color="neutral" padding="square" title="Guardar (Ctrl+S)" aria-label="Guardar"><iswc-icon name="mdi:content-save-outline"></iswc-icon></iswc-button>
          <iswc-dropdown class="cfg" placement="bottom-end">
            <iswc-button slot="trigger" variant="plain" color="neutral" padding="square" title="Configuración" aria-label="Configuración"><iswc-icon name="mdi:cog-outline"></iswc-icon></iswc-button>
            <iswc-dropdown-item class="auto-item" type="checkbox" value="autosave">Autoguardado</iswc-dropdown-item>
          </iswc-dropdown>
        </div>
        <div class="board" part="board"><slot></slot></div>
        <div class="rechazados" part="rejected-strip" hidden>
          <button type="button" class="rch-titulo" part="rejected-title"><iswc-icon name="mdi:cancel"></iswc-icon><span>Rechazados</span><span class="rch-n"></span></button>
          <div class="rch-lista"><slot name="rejected"></slot></div>
        </div>`;
      this.#barra = sh.querySelector<HTMLElement>('.toolbar')!;
      historiales.set(this, (m) => this.#registrar(m));
      sh.querySelector('.undo')!.addEventListener('click', () => this.undo());
      sh.querySelector('.redo')!.addEventListener('click', () => this.redo());
      sh.querySelector('.save')!.addEventListener('click', () => this.save());
      sh.querySelector('.rch-titulo')!.addEventListener('click', () => this.openDetail('rechazos'));
      // Pedidos de las tarjetas (botones propios del kit dentro de cada una).
      this.addEventListener('iswc-kanban-next-request', (e) => { e.stopPropagation(); void this.next((e as CustomEvent).detail.card); });
      this.addEventListener('iswc-kanban-reject-request', (e) => { e.stopPropagation(); void this.openReject((e as CustomEvent).detail.card); });
      this.addEventListener('iswc-kanban-cancel-request', (e) => { e.stopPropagation(); void this.openCancel((e as CustomEvent).detail.card); });
      // Doble clic en una tarjeta: «iswc-kanban-card-open» (cancelable). Si nadie lo cancela, abre el detalle.
      this.addEventListener('dblclick', (e) => {
        const card = (e.target as HTMLElement).closest?.('iswc-kanban-card') as CardFlujo | null;
        if (!card || card.parentElement?.parentElement !== this) return;
        if (e.composedPath().some((n) => (n as HTMLElement).classList?.contains('acciones'))) return;
        const ev = new CustomEvent('iswc-kanban-card-open', { detail: { card, stage: this.stageOf(card.parentElement) }, cancelable: true, bubbles: true, composed: true });
        if (this.dispatchEvent(ev)) this.openDetail(card.rejection ? 'rechazos' : 'notas');
      });
      this.addEventListener('iswc-kanban-note-click', (e) => { const c = (e as CustomEvent).detail.card as CardFlujo; this.openDetail(c.rejection ? 'rechazos' : 'notas'); });
      // Un ítem de la comanda cambia: el tablero repinta botones y bloqueos al instante.
      this.addEventListener('iswc-kanban-item-change', () => this.#tic());
      // Menú de configuración (como el engranaje de un editor): por ahora, autoguardado.
      sh.querySelector('.cfg')!.addEventListener('iswc-dropdown-item-select', (e) => {
        const item = (e as CustomEvent).detail?.item ?? e.target;
        if ((item as HTMLElement).getAttribute?.('value') === 'autosave') this.toggleAttribute('autosave', !this.hasAttribute('autosave'));
      });
      this.addEventListener('click', (e) => this.#clic(e));
      this.addEventListener('keydown', (e) => this.#tecla(e));
      // Perder el foco (Tab, otra ventana del documento) deselecciona, como en un explorador de archivos.
      this.addEventListener('focusout', (e) => {
        const rel = e.relatedTarget as Node | null;
        if (rel && (this.contains(rel) || this.shadowRoot!.contains(rel))) return;
        // Sin destino: puede ser un arrastre (la tarjeta enfocada cambió de columna) o que la pestaña o la
        // ventana perdió el foco. Ninguno de los dos es "salir del tablero": se decide un tick después.
        setTimeout(() => {
          if (dragCard || !document.hasFocus()) return;
          const activo = document.activeElement;
          if (activo && (activo === this || this.contains(activo))) return;
          this.clearSelection();
        }, 0);
      });
    }
    // Clic fuera del tablero deselecciona.
    #fuera = (e: PointerEvent) => { if (this.selected.length && !e.composedPath().includes(this)) this.clearSelection(); };
    override connectedCallback(): void {
      super.connectedCallback();
      if (!this.hasAttribute('role')) this.setAttribute('role', 'list');
      if (!this.hasAttribute('aria-label')) this.setAttribute('aria-label', 'Tablero kanban');
      this.#sync();
      this.#mo = new MutationObserver(() => this.#sync());
      this.#mo.observe(this, { childList: true });
      document.addEventListener('pointerdown', this.#fuera, true);
      this.#reloj = setInterval(() => this.#tic(), 1000) as unknown as number;
      queueMicrotask(() => this.#tic());
    }
    override disconnectedCallback(): void {
      super.disconnectedCallback();
      this.#mo?.disconnect();
      this.#mo = null;
      document.removeEventListener('pointerdown', this.#fuera, true);
      clearInterval(this.#reloj);
    }
    override attributeChangedCallback(name: string, oldVal: string | null, newVal: string | null): void {
      super.attributeChangedCallback(name, oldVal, newVal);
      this.#sync();
    }
    /** row (columnas lado a lado, default) | column (apiladas) | grid (rejilla que se acomoda al ancho). */
    get layout(): 'row' | 'column' | 'grid' {
      const l = this.getAttribute('layout');
      if (l === 'column' || l === 'grid' || l === 'row') return l;
      return this.getAttribute('orientation') === 'row' ? 'column' : 'row';
    }
    set layout(v: string) { this.setAttribute('layout', v); }
    get #columnas() { return [...this.querySelectorAll<HTMLElement>(':scope > iswc-kanban-column')]; }
    get #cards() { return [...this.querySelectorAll<HTMLElement>(':scope > iswc-kanban-column > iswc-kanban-card')]; }
    /** Propaga disposición y variante a las columnas (y de ahí a sus tarjetas). */
    #sync() {
      this.dataset.layout = this.layout;
      const apiladas = this.layout === 'column';
      const v = this.getAttribute('variant');
      for (const col of this.#columnas) {
        if (apiladas) col.setAttribute('data-orientation', 'row');
        else col.removeAttribute('data-orientation');
        if (v && (!col.hasAttribute('variant') || col.dataset.variantHeredada)) { col.setAttribute('variant', v); col.dataset.variantHeredada = '1'; }
      }
      this.#barra.hidden = !this.hasAttribute('toolbar');
      this.shadowRoot!.querySelector('.auto-item')?.toggleAttribute('checked', this.hasAttribute('autosave'));
      this.#pintarBarra();
    }
    #pintarBarra() {
      const sh = this.shadowRoot!;
      sh.querySelector('.undo')?.toggleAttribute('disabled', !this.canUndo);
      sh.querySelector('.redo')?.toggleAttribute('disabled', !this.canRedo);
      const save = sh.querySelector<HTMLElement>('.save');
      save?.toggleAttribute('disabled', !this.#sucio || this.hasAttribute('autosave'));
      if (save) save.title = this.hasAttribute('autosave') ? 'Autoguardado activo' : 'Guardar (Ctrl+S)';
      const n = this.selected.length;
      const info = sh.querySelector('.sel-info');
      if (info) info.textContent = n ? n + (n === 1 ? ' seleccionada' : ' seleccionadas') : '';
    }

    // ── Selección ──────────────────────────────────────────────────────────────
    /** none | single | multiple (default). */
    get selection(): string { return this.getAttribute('selection') || 'multiple'; }
    get selected(): HTMLElement[] { return this.#cards.filter((c) => c.hasAttribute('selected')); }
    /** Selecciona tarjetas; con add=true las suma a la selección actual. */
    select(cards: HTMLElement | HTMLElement[], add = false) {
      const lista = Array.isArray(cards) ? cards : [cards];
      if (this.selection === 'none') return;
      if (!add) for (const c of this.selected) this.#marcar(c, false);
      for (const c of this.selection === 'single' ? lista.slice(-1) : lista) this.#marcar(c, true);
      this.#ancla = lista[lista.length - 1] ?? this.#ancla;
      this.#avisarSeleccion();
    }
    selectAll() { if (this.selection === 'multiple') this.select(this.#cards); }
    clearSelection() { const habia = this.selected; if (!habia.length) return; for (const c of habia) this.#marcar(c, false); this.#ancla = null; this.#avisarSeleccion(); }
    #marcar(c: HTMLElement, on: boolean) { c.toggleAttribute('selected', on); c.setAttribute('aria-selected', String(on)); }
    #avisarSeleccion() { this.#pintarBarra(); emit(this, 'iswc-kanban-selection-change', { selected: this.selected }); }
    #clic(e: MouseEvent) {
      if (e.composedPath().some((n) => (n as HTMLElement).classList?.contains('acciones') || (n as HTMLElement).classList?.contains('nota'))) return;
      const card = e.composedPath().find((n) => (n as HTMLElement).tagName === 'ISWC-KANBAN-CARD') as HTMLElement | undefined;
      if (this.selection === 'none') return;
      if (!card) {
        // Clic en el fondo del tablero o de una columna (no en la barra): deselecciona salvo con Ctrl/Shift.
        const enBarra = e.composedPath().some((n) => (n as HTMLElement).classList?.contains('toolbar'));
        if (!enBarra && !e.ctrlKey && !e.metaKey && !e.shiftKey) this.clearSelection();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && this.selection === 'multiple') {
        this.#marcar(card, !card.hasAttribute('selected'));
        this.#ancla = card;
        this.#avisarSeleccion();
      } else if (e.shiftKey && this.#ancla && this.selection === 'multiple') {
        const todas = this.#cards;
        const [a, b] = [todas.indexOf(this.#ancla), todas.indexOf(card)].sort((x, y) => x - y);
        if (a !== undefined && b !== undefined && a >= 0) { for (const c of todas.slice(a, b + 1)) this.#marcar(c, true); this.#avisarSeleccion(); }
      } else this.select(card);
    }
    #tecla(e: KeyboardEvent) {
      if ((e.target as HTMLElement)?.closest?.('input, textarea, [contenteditable]')) return;
      const mod = e.ctrlKey || e.metaKey;
      const k = e.key.toLowerCase();
      const todoKey = (this.getAttribute('select-all-key') || 'a').toLowerCase();
      if (mod && k === todoKey) { e.preventDefault(); this.selectAll(); }
      else if (mod && k === 'z' && !e.shiftKey) { e.preventDefault(); this.undo(); }
      else if (mod && (k === 'y' || (k === 'z' && e.shiftKey))) { e.preventDefault(); this.redo(); }
      else if (mod && k === 's') { e.preventDefault(); this.save(); }
      else if (k === 'escape') this.clearSelection();
    }

    // ── Historial ──────────────────────────────────────────────────────────────
    get canUndo() { return this.#pila.length > 0; }
    get canRedo() { return this.#rehacer.length > 0; }
    get dirty() { return this.#sucio; }
    #registrar(m: Movimiento) { this.#pila.push(m); this.#rehacer = []; this.#cambio(); }
    #aplicar(m: Movimiento, pos: Pos[]) {
      for (let i = m.cards.length - 1; i >= 0; i--) {
        const p = pos[i]!;
        if (!p.col) continue;
        const sig = p.sig && p.sig.parentNode === p.col ? p.sig : null;
        p.col.insertBefore(m.cards[i]!, sig);
      }
      for (const col of this.#columnas) (col as HTMLElement & { refreshBadge?: () => void }).refreshBadge?.();
    }
    undo() { const m = this.#pila.pop(); if (!m) return; this.#aplicar(m, m.antes); this.#rehacer.push(m); this.#cambio(); }
    redo() { const m = this.#rehacer.pop(); if (!m) return; this.#aplicar(m, m.despues); this.#pila.push(m); this.#cambio(); }
    clearHistory() { this.#pila = []; this.#rehacer = []; this.#pintarBarra(); }
    #cambio() {
      this.#sucio = true;
      this.#pintarBarra();
      emit(this, 'iswc-kanban-history-change', { canUndo: this.canUndo, canRedo: this.canRedo, size: this.#pila.length });
      if (this.hasAttribute('autosave')) {
        clearTimeout(this.#tAuto);
        this.#tAuto = setTimeout(() => this.save('auto'), Number(this.getAttribute('autosave-delay')) || 800) as unknown as number;
      }
    }

    // ── Flujo: etapas, avance, tiempos, rechazos, grupos ─────────────────────────────────────────
    #reloj = 0;
    #bitacora: EventoTablero[] = [];
    #recordado = new Map<string, number>();
    /** Tarjetas con recordatorio: titilan ellas (nunca la columna ni el tablero). */
    #recordatorio = new Set<HTMLElement>();
    /** Gancho del consumidor antes de cada cambio de etapa: devuelve false para cancelar o { note, files }. */
    beforeMove: ((a: AvanceKanban) => ResultadoAvance | Promise<ResultadoAvance>) | null = null;
    /** Bitácora de eventos (avances, alertas, rechazos, recordatorios). */
    get log(): EventoTablero[] { return [...this.#bitacora]; }
    #anotar(type: string, text: string, card?: HTMLElement) {
      this.#bitacora.push({ at: Date.now(), type, text, card: card?.getAttribute('heading') || undefined });
      if (this.#bitacora.length > 500) this.#bitacora.shift();
    }
    /** Id de etapa de una columna: stage, id o título. */
    stageOf(col: Element | null): string { return col ? col.getAttribute('stage') || col.id || col.getAttribute('title') || '' : ''; }
    /** Etapas en orden: atributo flow (ids separados por coma) o el orden de las columnas. */
    get stages(): string[] {
      const f = this.getAttribute('flow');
      return f ? f.split(',').map((x) => x.trim()).filter(Boolean) : this.#columnas.map((c) => this.stageOf(c));
    }
    columnOf(stage: string): HTMLElement | null { return this.#columnas.find((c) => this.stageOf(c) === stage) ?? null; }
    stageName(stage: string): string { return this.columnOf(stage)?.getAttribute('title') || stage; }
    nextStage(stage: string): string | null { const e = this.stages; const i = e.indexOf(stage); return i >= 0 && i < e.length - 1 ? e[i + 1] ?? null : null; }
    #presupuesto(card: CardFlujo, stage: string): number {
      const propio = card.estimates?.[stage];
      if (propio != null) return Number(propio);
      return Number(this.columnOf(stage)?.getAttribute('sla')) || 0;
    }
    /** Todas las tarjetas: en columnas, rechazadas y las agrupadas dentro de unidades. */
    get #todas(): CardFlujo[] {
      const vistas = [...this.querySelectorAll<CardFlujo>('iswc-kanban-card')];
      return [...vistas, ...vistas.flatMap((c) => c.members ?? [])];
    }
    // ── Comanda: los ítems de la tarjeta y el bloqueo por grupo ──────────────────
    /** ¿El bloqueo por grupo está activo para esta tarjeta? */
    #bloqueoActivo(card: HTMLElement): boolean {
      return this.hasAttribute('group-block') || card.hasAttribute('group-block');
    }
    /** Las tarjetas del mismo grupo que la dada (la incluida; sin unidades ni muertas). */
    groupMembers(card: HTMLElement): HTMLElement[] {
      const g = card.getAttribute('group');
      if (!g) return [card];
      return this.#todas.filter((c) => c.getAttribute('group') === g && !c.hasAttribute('unit') && c.isConnected && !c.hasAttribute('rejected') && !c.hasAttribute('cancelled'));
    }
    /**
     * Por qué la tarjeta no puede avanzar (motivo vacío si puede). El grupo está completo cuando
     * todas sus tarjetas están en la misma etapa y todas están listas (sin ítems por terminar).
     * Además, si la etapa siguiente exige el grupo entero (columna con `requires-group`), el motivo
     * sale mientras falten tarjetas por llegar a la etapa previa.
     */
    canAdvance(card: HTMLElement): { ok: boolean; motivo: string } {
      const c = card as CardFlujo;
      const motivos: string[] = [];
      if (this.#bloqueoActivo(card)) {
        const pendientes = (c.items ?? []).filter((i) => !i.hecho).length;
        if (!c.ready && pendientes) motivos.push(`Faltan ${pendientes} ítem${pendientes === 1 ? '' : 's'} por terminar`);
        const etapa = this.stageOf(card.parentElement);
        const otros = this.groupMembers(card).filter((m) => m !== card);
        const atrasados = otros.filter((m) => this.stageOf(m.parentElement) !== etapa);
        const noListos = otros.filter((m) => !(m as CardFlujo).ready);
        if (atrasados.length) motivos.push(`${atrasados.length} del grupo van en otra etapa`);
        if (noListos.length) motivos.push(`${noListos.length} del grupo no están listos`);
      }
      motivos.push(...this.#motivoGrupoSiguiente(card));
      return { ok: motivos.length === 0, motivo: motivos.join(' · ') };
    }
    /**
     * Política de grupo del tablero: `together` (el grupo avanza junto: la etapa que exige el grupo
     * entero bloquea y la agrupa) o `individual` (cada tarjeta avanza sola, aunque la etapa lo pida).
     */
    get groupPolicy(): 'together' | 'individual' {
      return this.getAttribute('group-policy') === 'individual' ? 'individual' : 'together';
    }
    /** El motivo por el que la tarjeta no puede pasar a la etapa siguiente si esa etapa exige el grupo entero. */
    #motivoGrupoSiguiente(card: HTMLElement): string[] {
      if (this.groupPolicy !== 'together') return [];
      const etapa = this.stageOf(card.parentElement);
      const sig = this.nextStage(etapa);
      if (!sig) return [];
      const destino = this.columnOf(sig);
      if (!destino?.hasAttribute('requires-group')) return [];
      const previa = this.stages[this.stages.indexOf(sig) - 1] ?? etapa;
      const faltan = this.groupMembers(card).filter((m) => this.stageOf(m.parentElement) !== previa);
      if (!faltan.length) return [];
      return [`Faltan ${faltan.length} por pasar a «${this.stageName(previa)}»`];
    }
    /** El criterio del diálogo de un paso, declarado por la columna que lo recibe. */
    #modoPaso(etapa: string): ModoPaso {
      return this.columnOf(etapa)?.getAttribute('step-dialog') === 'evidence' ? 'evidence' : 'confirm';
    }
    /** El grupo de la tarjeta está completo (todas en su etapa y todas listas). */
    groupComplete(card: HTMLElement): boolean {
      return this.canAdvance(card).ok;
    }
    /** Las tarjetas del grupo que impiden el avance (las que faltan). */
    groupMissing(card: HTMLElement): HTMLElement[] {
      const etapa = this.stageOf(card.parentElement);
      return this.groupMembers(card).filter((m) => m !== card && (this.stageOf(m.parentElement) !== etapa || !(m as CardFlujo).ready));
    }
    /** El diálogo por defecto del avance (nota y adjuntos), para usarlo desde un beforeMove propio. */
    promptMove(a: AvanceKanban): Promise<ResultadoAvance> {
      const nombres = a.cards.map((c) => c.getAttribute('heading')).join(', ');
      return dialogoAvance(this.shadowRoot!, 'Pasar a ' + this.stageName(a.to), nombres + ' · de ' + this.stageName(a.from) + ' a ' + this.stageName(a.to), this.#modoPaso(a.to));
    }
    /** Avanza una tarjeta (o el lote seleccionado de su columna) a la etapa siguiente. */
    async next(card: HTMLElement): Promise<boolean> {
      const desde = this.stageOf(card.parentElement);
      const hacia = this.nextStage(desde);
      if (!hacia) return false;
      const lote = card.hasAttribute('selected') ? this.selected.filter((c) => c.parentElement === card.parentElement) : [card];
      return this.move(lote.length ? lote : [card], hacia, { via: 'next' });
    }
    /**
     * Cambia de etapa. Pasa por la regla de grupo, el gancho beforeMove (o el diálogo con nota si hay
     * move-dialog), registra tiempos y notas, deja historial y emite iswc-kanban-stage-change.
     */
    async move(cards: HTMLElement[], to: string | HTMLElement, opts: { via?: 'next' | 'drag' | 'api'; before?: Node | null } = {}): Promise<boolean> {
      const via = opts.via ?? 'api';
      const destino = typeof to === 'string' ? this.columnOf(to) : to;
      if (!destino) return false;
      const etapa = this.stageOf(destino);
      let lote = (cards as CardFlujo[]).filter((c) => !c.rejection && c.parentElement !== destino);
      if (!lote.length) return false;
      const desde = this.stageOf(lote[0]!.parentElement);
      // Regla de grupo: entran todas juntas y solo si todas están listas en la etapa anterior.
      // Con la política `individual` cada tarjeta avanza sola (la etapa no agrupa ni exige el grupo).
      if (destino.hasAttribute('requires-group') && this.groupPolicy === 'together') {
        const previa = this.stages[this.stages.indexOf(etapa) - 1];
        const grupos = [...new Set(lote.map((c) => c.getAttribute('group')).filter(Boolean))] as string[];
        const completo: CardFlujo[] = [];
        for (const g of grupos) {
          const miembros = this.#todas.filter((c) => c.getAttribute('group') === g && !c.rejection && !c.hasAttribute('unit') && c.isConnected);
          const faltan = miembros.filter((c) => this.stageOf(c.parentElement) !== previa);
          if (faltan.length) {
            const nombres = faltan.map((c) => c.getAttribute('heading')).join(', ');
            this.#anotar('bloqueo', 'No pasa a ' + this.stageName(etapa) + ': faltan ' + nombres);
            emit(this, 'iswc-kanban-blocked', { cards: lote, to: etapa, missing: faltan, reason: 'group-incomplete' });
            return false;
          }
          completo.push(...miembros);
        }
        if (grupos.length) lote = completo;
      }
      // Bloqueo por grupo (comanda): la tarjeta no avanza si su grupo no está completo.
      const bloqueada = lote.find((c) => !this.canAdvance(c).ok);
      if (bloqueada) {
        const motivo = this.canAdvance(bloqueada).motivo;
        this.#anotar('bloqueo', (bloqueada.getAttribute('heading') || '') + ' no pasa a ' + this.stageName(etapa) + ': ' + motivo);
        emit(this, 'iswc-kanban-blocked', { cards: lote, to: etapa, missing: this.groupMissing(bloqueada), reason: 'group-incomplete' });
        return false;
      }
      // Una unidad que entra a una columna ungroup se abre en sus tarjetas (heredan el tiempo vivido juntas).
      // En cualquier otra etapa sigue siendo una sola unidad.
      const abiertas: CardFlujo[] = [];
      if (destino.hasAttribute('ungroup')) {
        lote = lote.flatMap((c) => {
          if (!c.hasAttribute('unit') || !c.members?.length) return [c];
          abiertas.push(c);
          return c.members.map((m) => { const mm = m as CardFlujo; mm.track = [...mm.track, ...c.track.map((t) => ({ ...t }))]; mm.notes = [...mm.notes, ...c.notes]; return mm; });
        });
      }
      let res: ResultadoAvance = {};
      if (this.beforeMove) res = await this.beforeMove({ cards: lote, from: desde, to: etapa, via });
      else if (this.hasAttribute('move-dialog')) {
        const nombres = lote.map((c) => c.getAttribute('heading')).join(', ');
        res = await dialogoAvance(this.shadowRoot!, 'Pasar a ' + this.stageName(etapa), nombres + ' · de ' + this.stageName(desde) + ' a ' + this.stageName(etapa), this.#modoPaso(etapa));
      }
      if (res === false) {
        // Cancelado: las tarjetas abiertas vuelven a ser solo miembros (su tiempo queda en la unidad).
        for (const u of abiertas) for (const m of u.members as CardFlujo[]) { m.track = m.track.slice(0, m.track.length - u.track.length); m.notes = m.notes.slice(0, m.notes.length - u.notes.length); }
        this.#anotar('cancelado', 'Cancelado el paso a ' + this.stageName(etapa));
        return false;
      }
      for (const u of abiertas) { u.remove(); u.members = []; }
      const ahora = Date.now();
      const antes = lote.map(posDe);
      const nota: NotaPaso = { at: ahora, from: desde, to: etapa, text: res?.note || '', files: res?.files || [] };
      for (const c of lote) {
        const t = c.track.at(-1);
        if (t && !t.leave) t.leave = ahora;
        c.track.push({ stage: etapa, enter: ahora, budget: this.#presupuesto(c, etapa) });
        c.notes.push(nota);
        c.classList.remove('iswc-fx-pulse', 'iswc-fx-radar', 'iswc-fx-danger', 'iswc-fx-warning');
        destino.insertBefore(c, opts.before && opts.before.parentNode === destino ? opts.before : null);
      }
      let movidas: HTMLElement[] = lote;
      if (destino.hasAttribute('requires-group') && this.groupPolicy === 'together') movidas = this.#agrupar(lote, destino, etapa, nota);
      else if (abiertas.length) this.clearHistory();
      else this.#registrar({ cards: lote, antes, despues: lote.map(posDe) });
      for (const col of this.#columnas) (col as HTMLElement & { refreshBadge?: () => void }).refreshBadge?.();
      this.#anotar('etapa', lote.map((c) => c.getAttribute('heading')).join(', ') + ': ' + this.stageName(desde) + ' → ' + this.stageName(etapa) + (nota.text ? ' · «' + nota.text + '»' : ''));
      emit(this, 'iswc-kanban-stage-change', { cards: movidas, from: desde, to: etapa, note: nota.text, files: nota.files, via });
      this.#tic();
      return true;
    }
    /** Junta en una unidad las tarjetas dadas que comparten grupo, en su columna actual (p. ej. un pedido que entra). */
    unite(cards: HTMLElement[]): HTMLElement[] {
      const lista = cards as CardFlujo[];
      const col = lista[0]?.parentElement;
      if (!col) return [];
      const etapa = this.stageOf(col);
      const ahora = Date.now();
      const r = this.#agrupar(lista, col, etapa, { at: ahora, from: '', to: etapa, text: '', files: [] });
      this.#tic();
      return r;
    }
    /** Junta las tarjetas de cada grupo en una unidad (una sola tarjeta que lleva a las demás). */
    #agrupar(lote: CardFlujo[], destino: HTMLElement, etapa: string, nota: NotaPaso): HTMLElement[] {
      const unidades: HTMLElement[] = [];
      const grupos = new Map<string, CardFlujo[]>();
      for (const c of lote) { const g = c.getAttribute('group') || ''; grupos.set(g, [...(grupos.get(g) ?? []), c]); }
      for (const [g, miembros] of grupos) {
        if (!g) { unidades.push(...miembros); continue; }
        const u = document.createElement('iswc-kanban-card') as CardFlujo;
        u.setAttribute('unit', '');
        u.setAttribute('group', g);
        u.setAttribute('heading', miembros[0]!.getAttribute('group-label') || g);
        u.setAttribute('meta', miembros.length + ' en una sola unidad');
        u.innerHTML = '<ul class="iswc-kanban-unidad">' + miembros.map((m) => '<li>' + (m.getAttribute('heading') || '') + '</li>').join('') + '</ul>';
        destino.insertBefore(u, miembros[0]!);
        for (const m of miembros) { const t = m.track.at(-1); if (t && !t.leave) t.leave = nota.at; m.remove(); }
        u.members = miembros;
        u.track = [{ stage: etapa, enter: nota.at, budget: Number(destino.getAttribute('sla')) || 0 }];
        u.notes = [nota];
        unidades.push(u);
        this.#anotar('grupo', 'Grupo ' + (u.getAttribute('heading') || g) + ' pasa como una unidad (' + miembros.length + ')');
        emit(this, 'iswc-kanban-group', { unit: u, members: miembros, stage: etapa });
      }
      // Agrupar no se deshace con Ctrl+Z.
      this.clearHistory();
      return unidades;
    }
    /** Rechaza una tarjeta: deja de contar tiempo, no avanza y pasa a la franja de rechazados. */
    reject(card: HTMLElement, r: Partial<Rechazo> & { reason: string }) {
      const c = card as CardFlujo;
      const rechazo: Rechazo = { by: r.by || 'admin', reason: r.reason, note: r.note || '', at: r.at || Date.now() };
      const t = c.track.at(-1);
      if (t && !t.leave) t.leave = rechazo.at;
      const desde = this.stageOf(c.parentElement);
      c.rejection = rechazo;
      c.setAttribute('rejected', '');
      c.removeAttribute('selected');
      c.classList.remove('iswc-fx-pulse', 'iswc-fx-radar', 'iswc-fx-danger', 'iswc-fx-warning');
      c.slot = 'rejected';
      this.appendChild(c);
      for (const col of this.#columnas) (col as HTMLElement & { refreshBadge?: () => void }).refreshBadge?.();
      this.#anotar('rechazo', (c.getAttribute('heading') || '') + ' rechazada por ' + (rechazo.by === 'cliente' ? 'el cliente' : 'administración') + ': ' + rechazo.reason, c);
      emit(this, 'iswc-kanban-reject', { card: c, from: desde, ...rechazo });
      this.#tic();
    }
    /** Abre el diálogo de rechazo y rechaza si se confirma. */
    async openReject(card: HTMLElement): Promise<boolean> {
      const r = await dialogoRechazo(this.shadowRoot!, card.getAttribute('heading') || '');
      if (!r) return false;
      this.reject(card, r);
      return true;
    }
    /** Regla de cancelación de la app: si no se puede, el motivo (lo muestra el tooltip del botón). */
    canCancel?: (card: HTMLElement) => ReglaCancelacion;
    /**
     * La tarjeta que hospeda el dato muerto de `card`: la unidad que lo agrupa o la primera tarjeta
     * del mismo grupo (p. ej. del mismo pedido). Si no hay ninguna, el cancelado se queda en su sitio.
     */
    cancelOwner(card: HTMLElement): HTMLElement | null {
      for (const u of this.#cards) {
        const miembros = (u as CardFlujo).members;
        if (miembros?.includes(card as CardFlujo)) return u;
      }
      const g = card.getAttribute('group');
      if (!g) return null;
      return this.#cards.find((c) => c !== card && c.getAttribute('group') === g && !c.hasAttribute('cancelled')) ?? null;
    }
    /**
     * Cancela una tarjeta: sale del flujo (deja de contar tiempo y no avanza) y queda como dato muerto
     * al pie de la tarjeta que lo hospeda. Emite `iswc-kanban-cancel` (cancelable): si alguien lo
     * impide con preventDefault(), la cancelación no ocurre y se devuelve false.
     */
    cancel(card: HTMLElement, info: Partial<Cancelacion> = {}): boolean {
      const el = card as CardFlujo;
      const cancelacion: Cancelacion = { by: info.by || 'admin', reason: info.reason || '', at: info.at || Date.now() };
      const ev = new CustomEvent('iswc-kanban-cancel', { detail: { card: el, ...cancelacion }, cancelable: true, bubbles: true, composed: true });
      if (!this.dispatchEvent(ev)) return false;
      const t = el.track.at(-1);
      if (t && !t.leave) t.leave = cancelacion.at;
      el.cancellation = cancelacion;
      el.setAttribute('cancelled', '');
      el.removeAttribute('selected');
      el.classList.remove('iswc-fx-pulse', 'iswc-fx-radar', 'iswc-fx-danger', 'iswc-fx-warning');
      const duena = this.cancelOwner(el);
      const entrada: EntradaCancelada = { texto: el.getAttribute('heading') || '', by: cancelacion.by, reason: cancelacion.reason, at: cancelacion.at };
      if (duena && duena !== el) {
        const unidad = (duena as CardFlujo).members?.includes(el) ? (duena as CardFlujo) : null;
        if (unidad) {
          // El plato sale de la lista de la unidad; la unidad muestra el dato muerto al pie.
          unidad.members = unidad.members.filter((m) => m !== el);
          this.#pintarUnidad(unidad);
        } else {
          el.remove();
        }
        (duena as CardFlujo).addCancelado(entrada);
      } else {
        // Nadie lo hospeda: el cancelado se queda donde estaba, muerto (gris y tachado).
        el.addCancelado(entrada);
      }
      for (const col of this.#columnas) (col as HTMLElement & { refreshBadge?: () => void }).refreshBadge?.();
      this.#anotar('cancelacion', (el.getAttribute('heading') || '') + ' cancelada por ' + (cancelacion.by === 'cliente' ? 'el cliente' : 'la administración') + (cancelacion.reason ? ': ' + cancelacion.reason : ''), el);
      emit(this, 'iswc-kanban-cancelled', { card: el, host: duena ?? el, ...cancelacion });
      this.#tic();
      return true;
    }
    /** Abre el diálogo de confirmación y cancela si se acepta. */
    async openCancel(card: HTMLElement): Promise<boolean> {
      const r = await dialogoCancelacion(this.shadowRoot!, card.getAttribute('heading') || '');
      if (!r) return false;
      return this.cancel(card, r);
    }
    /** Vuelve a pintar la lista de platos de una unidad (al cancelar uno sale de la lista). */
    #pintarUnidad(u: CardFlujo): void {
      const lista = u.querySelector('ul.iswc-kanban-unidad');
      if (lista) {
        lista.replaceChildren(...u.members.map((m) => {
          const li = document.createElement('li');
          li.textContent = m.getAttribute('heading') || '';
          return li;
        }));
      }
      u.setAttribute('meta', u.members.length + ' en una sola unidad');
    }
    /** Métricas por tarjeta: tramos por etapa, tiempo usado y estimado total (suma de etapas del flujo). */
    metrics(): FichaDetalle[] {
      const ahora = Date.now();
      return this.#todas.map((c) => {
        const usado = (c.track ?? []).reduce((s, t) => s + ((t.leave ?? ahora) - t.enter) / 1000, 0);
        const estimado = this.stages.reduce((s, e) => s + this.#presupuesto(c, e), 0);
        const t = c.track?.at(-1);
        const restante = t && !t.leave && t.budget ? t.budget - (ahora - t.enter) / 1000 : null;
        return { heading: c.getAttribute('heading') || '', stage: c.rejection ? '' : (t?.stage ?? this.stageOf(c.parentElement)), note: c.getAttribute('note') || '', notes: c.notes ?? [], rechazo: c.rejection, tramos: c.track ?? [], estimado, usado, restante };
      });
    }
    /** Diálogo de detalle (pestañas Notas · Rechazos · Métricas) abierto en «tab». */
    openDetail(tab: 'notas' | 'rechazos' | 'metricas' = 'notas') {
      return dialogoDetalle(this.shadowRoot!, this.metrics(), this.#bitacora, tab, (s) => this.stageName(s));
    }
    /** Cada segundo: tramos, cronómetros, alertas, recordatorios y franja de rechazados. */
    #tic() {
      const ahora = Date.now();
      const conBoton = this.hasAttribute('next-button');
      const rechazable = this.hasAttribute('rejectable');
      for (const c of this.querySelectorAll<CardFlujo>(':scope > iswc-kanban-column > iswc-kanban-card')) {
        if (!c.track) continue;
        const etapa = this.stageOf(c.parentElement);
        let t = c.track.at(-1);
        if (!t || t.stage !== etapa || t.leave) {
          if (t && !t.leave) t.leave = ahora;
          t = { stage: etapa, enter: ahora, budget: this.#presupuesto(c, etapa) };
          c.track.push(t);
        }
        const sig = this.nextStage(etapa);
        // Cancelación: la regla es de la app; si no se puede, el motivo sale en el tooltip del botón.
        const cancelable = this.hasAttribute('cancelable');
        const regla: ReglaCancelacion | null = cancelable ? (this.canCancel?.(c) ?? { permitido: true }) : null;
        // Comanda: si el grupo no está completo, la tarjeta no avanza (el botón queda deshabilitado con el motivo).
        const avance = this.canAdvance(c);
        c.setControls(conBoton && sig ? (this.columnOf(etapa)?.getAttribute('next-label') || '') : null, rechazable, regla, avance.ok ? null : avance.motivo);
        c.setBloqueo(avance.ok ? null : avance.motivo);
        if (!t.budget) { c.setTimer(null); continue; }
        const usado = (ahora - t.enter) / 1000;
        const columna = this.columnOf(etapa);
        // no-alerts: etapas con factores externos (p. ej. el reparto) muestran el tiempo pero nunca alertan.
        const sinAlertas = !!columna?.hasAttribute('no-alerts');
        const aviso = Number(columna?.getAttribute('warn')) || 0.75;
        const estado = sinAlertas ? 'ok' : usado > t.budget ? 'over' : usado > t.budget * aviso ? 'warn' : 'ok';
        c.setTimer(usado, t.budget, estado);
        // Solo pulso (titila hacia el tono); sin aura de radar.
        // La alerta es de la TARJETA: ni la columna ni el tablero titilan.
        const enRecordatorio = this.#recordatorio.has(c);
        c.classList.toggle('iswc-fx-pulse', estado !== 'ok' || enRecordatorio);
        c.classList.toggle('iswc-fx-warning', estado === 'warn' || enRecordatorio);
        c.classList.toggle('iswc-fx-danger', estado === 'over');
        const marca = t as Tramo & { avisado?: string; repetido?: number };
        // overdue-repeat (s): mientras siga vencida, el aviso de retraso se repite cada tanto.
        const repetir = Number(columna?.getAttribute('overdue-repeat')) * 1000;
        if (estado === 'over' && repetir && marca.avisado === 'over' && ahora - (marca.repetido ?? ahora) >= repetir) {
          marca.repetido = ahora;
          const tarde = Math.round(usado - t.budget);
          this.#anotar('retraso', (c.getAttribute('heading') || '') + ' sigue con retraso en ' + this.stageName(etapa) + ' (' + reloj(tarde) + ' tarde)', c);
          emit(this, 'iswc-kanban-overdue', { card: c, stage: etapa, used: usado, budget: t.budget, repeat: true, late: tarde });
        }
        if (estado !== 'ok' && marca.avisado !== estado) {
          marca.avisado = estado;
          if (estado === 'over') marca.repetido = ahora;
          this.#anotar(estado === 'over' ? 'vencida' : 'aviso', (c.getAttribute('heading') || '') + (estado === 'over' ? ' superó el tiempo de ' : ' está por vencer en ') + this.stageName(etapa), c);
          emit(this, estado === 'over' ? 'iswc-kanban-overdue' : 'iswc-kanban-warning', { card: c, stage: etapa, used: usado, budget: t.budget });
        }
      }
      // Recordatorios periódicos por columna (p. ej. pendientes sin atender).
      for (const col of this.#columnas) {
        const cada = Number(col.getAttribute('reminder')) * 1000;
        if (!cada) continue;
        const cards = [...col.querySelectorAll<HTMLElement>(':scope > iswc-kanban-card')];
        const etapa = this.stageOf(col);
        if (!cards.length) { this.#recordado.delete(etapa); continue; }
        const ultimo = this.#recordado.get(etapa) ?? ahora;
        if (!this.#recordado.has(etapa)) this.#recordado.set(etapa, ahora);
        else if (ahora - ultimo >= cada) {
          this.#recordado.set(etapa, ahora);
          this.#anotar('recordatorio', cards.length + ' en ' + this.stageName(etapa) + ' sin atender');
          emit(this, 'iswc-kanban-reminder', { stage: etapa, column: col, cards });
          // El recordatorio titila las TARJETAS afectadas (nunca la columna ni el tablero).
          for (const c of cards) this.#recordatorio.add(c);
          setTimeout(() => { for (const c of cards) this.#recordatorio.delete(c); }, 3300);
        }
      }
      const rech = this.querySelectorAll(':scope > iswc-kanban-card[rejected]').length;
      const franja = this.shadowRoot!.querySelector<HTMLElement>('.rechazados')!;
      franja.hidden = !rech;
      franja.querySelector('.rch-n')!.textContent = String(rech);
    }

    // ── Guardado ───────────────────────────────────────────────────────────────
    /** Estado serializable: columnas con sus tarjetas en orden. */
    toJSON() {
      return { columns: this.#columnas.map((col) => ({
        id: col.id || undefined,
        title: col.getAttribute('title') || '',
        cards: [...col.querySelectorAll<HTMLElement>(':scope > iswc-kanban-card')].map((c) => {
          const items = (c as CardFlujo).items ?? [];
          const base = { id: c.id || undefined, heading: c.getAttribute('heading') || '' };
          return items.length ? { ...base, group: c.getAttribute('group') || undefined, items } : base;
        }),
      })) };
    }
    /** Avisa al consumidor que hay que guardar (evento iswc-kanban-save). El tablero no persiste nada. */
    save(reason: 'manual' | 'auto' = 'manual') {
      clearTimeout(this.#tAuto);
      emit(this, 'iswc-kanban-save', { state: this.toJSON(), reason });
      this.#sucio = false;
      this.#pintarBarra();
    }
  }
  define(IswcKanban);

  class IswcKanbanColumn extends IswcElement {
    static override tag = 'iswc-kanban-column';
    declare static events: KanbanColumnEventos;
    static override css = css;
    static override observed = COLUMN_OBSERVED;
    #root!: HTMLElement | null;
    #title!: HTMLElement;
    #badge!: HTMLElement;
    constructor() {
      super();
      const shadow = this.shadowRoot!;
      shadow.appendChild(COLUMN_TEMPLATE.content.cloneNode(true));
      this.#root = shadow.querySelector<HTMLElement>('.column')!;
      this.#title = shadow.querySelector<HTMLElement>('.title')!;
      this.#badge = shadow.querySelector<HTMLElement>('.badge')!;
      // El pie y las acciones solo ocupan sitio con contenido.
      ocultarSlotsVacios(shadow, '.col-foot > slot');
    }

    override onConnected() {
      this.setAttribute('role', 'listitem');
      this.#sync();
      this.#bindDrop();
    }

    /** Etiqueta accesible de la lane (lista de cards de esta columna). */
    get #lane(): HTMLElement | null {
      return this.shadowRoot!.querySelector<HTMLElement>('.lane');
    }

    override onAttributeChanged(name: string, oldVal: string | null, newVal: string | null) {
      this.#sync();
    }

    /** Zona de drop: la lane acepta cards arrastradas desde cualquier columna. */
    #bindDrop() {
      const lane = this.shadowRoot!.querySelector<HTMLElement>('.lane');
      if (!lane) return;
      lane.addEventListener('dragover', (e: DragEvent) => {
        if (!dragCard) return;
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
        this.#root?.classList.add('drop-target');
      });
      lane.addEventListener('dragleave', () => this.#root?.classList.remove('drop-target'));
      lane.addEventListener('drop', (e: DragEvent) => {
        if (!dragCard) return;
        e.preventDefault();
        this.#root?.classList.remove('drop-target');
        const from = dragCard.parentElement;
        const tablero = this.closest<HTMLElement & { selected?: HTMLElement[] }>('iswc-kanban');
        // Si la card arrastrada está seleccionada, viaja todo el lote seleccionado.
        const grupo = dragCard.hasAttribute('selected') && tablero?.selected?.length ? tablero.selected : [dragCard];
        const antes = grupo.map(posDe);
        // Insertar antes de la card bajo el cursor; si no hay, al final.
        const cards = [...this.querySelectorAll<HTMLElement>(':scope > iswc-kanban-card')].filter((c) => !grupo.includes(c));
        const horizontal = this.getAttribute('data-orientation') === 'row';
        const after = cards.find((c) => {
          const r = c.getBoundingClientRect();
          return horizontal ? e.clientX < r.left + r.width / 2 : e.clientY < r.top + r.height / 2;
        });
        const tableroFlujo = tablero as (HTMLElement & { move?: (c: HTMLElement[], t: HTMLElement, o: object) => Promise<boolean> }) | null;
        if (tableroFlujo?.move && grupo.some((c) => c.parentElement !== this)) {
          void tableroFlujo.move(grupo, this, { via: 'drag', before: after ?? null });
          return;
        }
        for (const c of grupo) this.insertBefore(c, after ?? null);
        this.#sync();
        for (const col of tablero?.querySelectorAll<HTMLElement & { refreshBadge?: () => void }>(':scope > iswc-kanban-column') ?? []) col.refreshBadge?.();
        if (tablero) historiales.get(tablero)?.({ cards: grupo, antes, despues: grupo.map(posDe) });
        if (from && from !== this && typeof (from as HTMLElement & { refreshBadge?: () => void }).refreshBadge === 'function') {
          (from as HTMLElement & { refreshBadge: () => void }).refreshBadge();
        }
        emit(dragCard, 'iswc-kanban-move', { card: dragCard, from, to: this });
      });
    }

    /** Recalcula el contador del badge (p. ej. tras perder una card). */
    refreshBadge() { this.#sync(); }

    #sync() {
      const title = this.getAttribute('title') || '';
      const badge = this.getAttribute('badge');
      const accent = this.getAttribute('accent');
      this.#title.textContent = title;
      if (badge) {
        this.#badge.textContent = badge;
        this.#badge.hidden = false;
      } else {
        this.#badge.hidden = true;
      }
      if (accent && this.#root) {
        this.#root.style.setProperty('--accent', accent);
        // Las tarjetas (light DOM) heredan el tono de su columna.
        this.style.setProperty('--iswc-kanban-accent', accent);
      }
      const variante = this.getAttribute('variant') || 'accent';
      for (const c of this.querySelectorAll<HTMLElement>(':scope > iswc-kanban-card')) c.dataset.variant = variante;
      // Update badge count
      const cards = this.querySelectorAll<HTMLElement>(':scope > iswc-kanban-card');
      this.#badge.textContent = badge || String(cards.length);
      // aria-label accesible de la lane (lista de cards).
      const lane = this.#lane;
      if (lane) {
        const count = cards.length;
        lane.setAttribute('aria-label', `Tarjetas en ${title || 'columna'} (${count})`);
      }
    }
  }
  define(IswcKanbanColumn);

  class IswcKanbanCard extends IswcElement {
    static override tag = 'iswc-kanban-card';
    declare static events: KanbanCardEventos;
    static override css = css;
    static override observed = CARD_OBSERVED;
    #root!: HTMLElement;
    #cover!: HTMLElement;
    #heading!: HTMLElement;
    #meta!: HTMLElement;
    #tag!: HTMLElement;
    #footer!: HTMLElement;
    /** La lista de ítems de la comanda (se pinta al vuelo). */
    #items!: HTMLElement;
    /** El aviso de bloqueo (por qué la tarjeta no avanza). */
    #bloqueo!: HTMLElement;
    /** Firma de los ítems pintados (para no rehacer la lista y perder el foco). */
    #firma = '';
    /** Tramos de tiempo por etapa (los llena el tablero). */
    track: Tramo[] = [];
    /** Notas de cada paso (las llena el tablero). */
    notes: NotaPaso[] = [];
    /** Rechazo, si lo hubo. */
    rejection: Rechazo | null = null;
    /** Cancelación, si la hubo (sale del flujo). */
    cancellation: Cancelacion | null = null;
    /** Datos muertos que esta tarjeta hospeda (los cancelados, en gris y tachados). */
    cancelados: EntradaCancelada[] = [];
    /** Tarjetas que esta unidad agrupa. */
    members: HTMLElement[] = [];
    /** Estimado propio por etapa en segundos: { preparacion: 90 } (atributo estimates en JSON). */
    get estimates(): Record<string, number> { try { return JSON.parse(this.getAttribute('estimates') || '{}'); } catch { return {}; } }
    set estimates(v: Record<string, number>) { this.setAttribute('estimates', JSON.stringify(v)); }
    /**
     * Los ítems de la comanda (los platos): `{ nombre, cantidad?, nota?, hecho? }`.
     * Viven en el atributo `items` (JSON); lo que no encaja se descarta (nunca se inventa).
     */
    get items(): ItemComanda[] {
      const bruto = this.getAttribute('items');
      if (!bruto) return [];
      try {
        const datos: unknown = JSON.parse(bruto);
        const r = ItemsComandaSchema.safeParse(datos);
        return r.success ? r.data : [];
      } catch {
        return [];
      }
    }
    set items(v: ItemComanda[]) {
      const r = ItemsComandaSchema.safeParse(v);
      this.setAttribute('items', JSON.stringify(r.success ? r.data : []));
    }
    /** La tarjeta está lista: sin ítems por terminar, o con el atributo `ready` (lo decide la app). */
    get ready(): boolean {
      if (this.hasAttribute('ready')) return true;
      const items = this.items;
      if (!items.length) return true;
      return items.every((i) => i.hecho === true);
    }
    constructor() {
      super();
      const shadow = this.shadowRoot!;
      shadow.appendChild(CARD_TEMPLATE.content.cloneNode(true));
      shadow.querySelector('.siguiente')!.addEventListener('click', (e) => { e.stopPropagation(); emit(this, 'iswc-kanban-next-request', { card: this }); });
      shadow.querySelector('.rechazar')!.addEventListener('click', (e) => { e.stopPropagation(); emit(this, 'iswc-kanban-reject-request', { card: this }); });
      shadow.querySelector('.cancelar')!.addEventListener('click', (e) => { e.stopPropagation(); emit(this, 'iswc-kanban-cancel-request', { card: this }); });
      shadow.querySelector('.nota')!.addEventListener('click', (e) => { e.stopPropagation(); emit(this, 'iswc-kanban-note-click', { card: this }); });
      this.#root = shadow.querySelector<HTMLElement>('.card')!;
      this.#cover = shadow.querySelector<HTMLElement>('.cover')!;
      this.#heading = shadow.querySelector<HTMLElement>('.heading')!;
      this.#meta = shadow.querySelector<HTMLElement>('.meta')!;
      this.#tag = shadow.querySelector<HTMLElement>('.tag')!;
      this.#footer = shadow.querySelector<HTMLElement>('.footer')!;
      this.#items = shadow.querySelector<HTMLElement>('.items')!;
      this.#bloqueo = shadow.querySelector<HTMLElement>('.bloqueo')!;
      // Marcar un ítem como terminado (teclado y ratón): se guarda y se avisa.
      this.#items.addEventListener('change', (e) => {
        const caja = e.target as HTMLInputElement;
        if (caja.dataset.i === undefined) return;
        const indice = Number(caja.dataset.i);
        const items = [...this.items];
        const item = items[indice];
        if (!item) return;
        items[indice] = { ...item, hecho: caja.checked };
        this.items = items;
        emit(this, 'iswc-kanban-item-change', { card: this, index: indice, nombre: item.nombre, hecho: caja.checked });
      });
    }

    override onConnected() {
      this.setAttribute('role', 'listitem');
      this.setAttribute('aria-grabbed', 'false');
      if (!this.hasAttribute('tabindex')) this.tabIndex = 0;
      this.dataset.variant ||= this.parentElement?.getAttribute('variant') || 'accent';
      this.#sync();
      // Transferible entre stacks vía HTML5 drag & drop.
      this.setAttribute('draggable', 'true');
      this.addEventListener('dragstart', (e: DragEvent) => {
        dragCard = this;
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', this.getAttribute('heading') || 'card');
        }
        this.setAttribute('aria-grabbed', 'true');
        this.classList.add('iswc-dragging');
        // Lote: el fantasma muestra todas las seleccionadas juntas, desvanecidas arriba y abajo.
        const tablero = this.closest<HTMLElement & { selected?: HTMLElement[] }>('iswc-kanban');
        const lote = this.hasAttribute('selected') ? tablero?.selected ?? [] : [];
        if (lote.length > 1 && e.dataTransfer) {
          for (const c of lote) c.classList.add('iswc-dragging');
          const fantasma = fantasmaDe(this, lote);
          document.body.appendChild(fantasma);
          e.dataTransfer.setDragImage(fantasma, fantasma.offsetWidth / 2, Math.min(40, fantasma.offsetHeight / 2));
          setTimeout(() => fantasma.remove(), 0);
        }
      });
      this.addEventListener('dragend', () => {
        dragCard = null;
        for (const c of document.querySelectorAll('iswc-kanban-card.iswc-dragging')) if (c !== this) c.classList.remove('iswc-dragging');
        // El foco vuelve a la tarjeta movida: el teclado (Ctrl+Z, Esc) sigue en el tablero.
        this.focus({ preventScroll: true });
        this.setAttribute('aria-grabbed', 'false');
        this.classList.remove('iswc-dragging');
      });
      this.#root.addEventListener('click', (e) => {
        const column = this.parentElement;
        emit(this, 'iswc-kanban-card-click', { card: this, column });
      });
    }

    override onAttributeChanged(name: string, oldVal: string | null, newVal: string | null) {
      this.#sync();
    }

    /** Pinta el cronómetro: usado, restante y barra. null lo oculta. */
    setTimer(usado: number | null, budget = 0, estado = 'ok') {
      const caja = this.shadowRoot!.querySelector<HTMLElement>('.tiempo')!;
      caja.hidden = usado == null;
      if (usado == null) return;
      const resta = budget - usado;
      caja.dataset.estado = estado;
      caja.querySelector('.t-usado')!.textContent = reloj(usado) + ' / ' + reloj(budget);
      caja.querySelector('.t-resta')!.textContent = resta >= 0 ? 'quedan ' + reloj(resta) : 'tarde ' + reloj(-resta);
      const barra = caja.querySelector<HTMLElement>('.t-barra')!;
      barra.setAttribute('value', String(Math.max(0, Math.round((resta / budget) * 100))));
      barra.setAttribute('color', estado === 'over' ? 'danger' : estado === 'warn' ? 'warning' : 'success');
    }
    /** Muestra el botón siguiente (con rótulo opcional) y el de rechazo. */
    setControls(siguiente: string | null, rechazable: boolean, cancelacion?: { permitido: boolean; motivo?: string } | null, bloqueo?: string | null) {
      const sh = this.shadowRoot!;
      const sig = sh.querySelector<HTMLElement>('.siguiente')!;
      const off = siguiente == null || this.hasAttribute('rejected');
      sig.hidden = off;
      if (!off) {
        sh.querySelector('.sig-txt')!.textContent = siguiente || '';
        sig.toggleAttribute('padding', !siguiente);
        if (!siguiente) sig.setAttribute('padding', 'square');
        sig.title = siguiente || 'Siguiente etapa';
        sig.setAttribute('aria-label', siguiente || 'Siguiente etapa');
      }
      // Bloqueo por grupo: el botón queda deshabilitado y el motivo, en el tooltip.
      if (bloqueo) {
        sig.toggleAttribute('disabled', true);
        sig.title = bloqueo;
        sig.setAttribute('aria-label', bloqueo);
      } else {
        sig.toggleAttribute('disabled', false);
      }
      sh.querySelector<HTMLElement>('.rechazar')!.hidden = !rechazable || this.hasAttribute('rejected') || this.hasAttribute('unit');
      // Cancelar: si la regla no lo permite, el botón queda deshabilitado y el motivo en el tooltip.
      const btn = sh.querySelector<HTMLElement>('.cancelar')!;
      const puede = !!cancelacion && !this.hasAttribute('rejected') && !this.hasAttribute('cancelled');
      btn.hidden = !puede;
      if (puede) {
        const permitido = cancelacion?.permitido !== false;
        btn.toggleAttribute('disabled', !permitido);
        const motivo = permitido ? 'Cancelar' : (cancelacion?.motivo || 'No se puede cancelar');
        btn.title = motivo;
        btn.setAttribute('aria-label', motivo);
      }
      const propias = sh.querySelector<HTMLSlotElement>('slot[name="actions"]')!.assignedElements().length;
      sh.querySelector<HTMLElement>('.acciones')!.hidden = off && sh.querySelector<HTMLElement>('.rechazar')!.hidden && btn.hidden && !propias;
    }
    /** Añade un dato muerto al pie de la tarjeta (gris y tachado) y lo pinta. */
    addCancelado(entrada: EntradaCancelada): void {
      this.cancelados = [...this.cancelados, entrada];
      this.#pintarCancelados();
    }
    /**
     * Muestra (o quita) el aviso de bloqueo: por qué la tarjeta no puede avanzar
     * (el grupo de la comanda no está completo).
     */
    setBloqueo(motivo: string | null): void {
      this.#bloqueo.textContent = motivo || '';
      this.#bloqueo.hidden = !motivo;
      this.#root.classList.toggle('bloqueada', !!motivo);
    }
    /** Pinta los ítems de la comanda (con su nota de cocción) sin rehacer la lista si no cambia. */
    #pintarItems(): void {
      const items = this.items;
      this.#items.hidden = items.length === 0;
      this.#items.setAttribute('aria-label', (this.getAttribute('heading') || 'Comanda') + ': ítems');
      const firma = items.map((i) => `${i.nombre}|${i.cantidad ?? ''}|${i.nota ?? ''}`).join('§');
      if (firma !== this.#firma) {
        this.#firma = firma;
        this.#items.replaceChildren(...items.map((item, indice) => {
          const li = document.createElement('li');
          li.className = 'item';
          li.setAttribute('part', 'item');
          const caja = document.createElement('input');
          caja.type = 'checkbox';
          caja.className = 'item-done';
          caja.setAttribute('part', 'item-done');
          caja.dataset.i = String(indice);
          caja.checked = item.hecho === true;
          caja.setAttribute('aria-label', (item.hecho ? 'Terminado: ' : 'Terminar: ') + item.nombre);
          const nombre = document.createElement('span');
          nombre.className = 'item-name';
          nombre.setAttribute('part', 'item-name');
          if (item.cantidad) {
            const cantidad = document.createElement('span');
            cantidad.className = 'item-qty';
            cantidad.setAttribute('part', 'item-qty');
            cantidad.textContent = item.cantidad + '×';
            nombre.append(cantidad, document.createTextNode(item.nombre));
          } else {
            nombre.textContent = item.nombre;
          }
          li.append(caja, nombre);
          if (item.nota) {
            const nota = document.createElement('span');
            nota.className = 'item-note';
            nota.setAttribute('part', 'item-note');
            nota.textContent = item.nota;
            li.append(nota);
          }
          if (item.hecho) li.classList.add('hecho');
          return li;
        }));
        return;
      }
      // Solo cambia el estado: se actualiza en sitio (el foco no se pierde).
      [...this.#items.children].forEach((li, indice) => {
        const item = items[indice];
        if (!item) return;
        const caja = li.querySelector<HTMLInputElement>('.item-done');
        if (caja) caja.checked = item.hecho === true;
        li.classList.toggle('hecho', item.hecho === true);
      });
    }
    /** Pinta la franja de datos muertos del pie de la tarjeta. */
    #pintarCancelados(): void {
      const caja = this.shadowRoot!.querySelector<HTMLElement>('.cancelados')!;
      if (caja.childElementCount === this.cancelados.length) { caja.hidden = this.cancelados.length === 0; return; }
      caja.replaceChildren(...this.cancelados.map((e) => {
        const chip = document.createElement('span');
        chip.className = 'cx';
        chip.title = (e.texto || 'Cancelado') + ' · cancelado por ' + (e.by === 'cliente' ? 'el cliente' : 'la administración') + (e.reason ? ' · ' + e.reason : '');
        const txt = document.createElement('span');
        txt.className = 'cx-txt';
        txt.textContent = e.texto || 'Cancelado';
        const quien = document.createElement('span');
        quien.className = 'cx-quien';
        quien.textContent = e.by === 'cliente' ? 'cliente' : 'admin';
        chip.append(txt, quien);
        return chip;
      }));
      caja.hidden = this.cancelados.length === 0;
    }
    #sync() {
      const heading = this.getAttribute('heading') || '';
      const meta = this.getAttribute('meta') || '';
      const nota = this.hasAttribute('rejected') && this.rejection ? 'Motivo: ' + this.rejection.reason + (this.rejection.note ? ' · ' + this.rejection.note : '') : this.getAttribute('note') || '';
      const bNota = this.shadowRoot!.querySelector<HTMLElement>('.nota')!;
      bNota.hidden = !nota;
      bNota.querySelector('.mq-txt')!.textContent = nota;
      bNota.title = nota;
      if (this.hasAttribute('rejected')) this.shadowRoot!.querySelector<HTMLElement>('.tiempo')!.hidden = true;
      if (this.hasAttribute('cancelled')) this.shadowRoot!.querySelector<HTMLElement>('.tiempo')!.hidden = true;
      const tag = this.getAttribute('tag') || '';
      const tv = this.getAttribute('tag-color') || 'neutral';
      const cover = this.getAttribute('cover') || '';
      this.#heading.textContent = heading;
      this.#meta.textContent = meta;
      if (tag) {
        this.#tag.textContent = tag;
        this.#tag.dataset.color = tv;
        this.#tag.hidden = false;
      } else {
        this.#tag.hidden = true;
      }
      if (cover) {
        this.#cover.style.backgroundImage = `url(${cover})`;
        this.#cover.hidden = false;
      } else {
        this.#cover.hidden = true;
      }
      this.#root.classList.toggle('no-shadow', this.hasAttribute('without-shadow'));
      this.#pintarItems();
      this.#pintarCancelados();
      const footerSlot = this.shadowRoot!.querySelector<HTMLSlotElement>('slot[name="footer"]');
      this.#footer.hidden = !footerSlot || footerSlot.assignedNodes().length === 0;
    }
  }
  define(IswcKanbanCard);
})();
