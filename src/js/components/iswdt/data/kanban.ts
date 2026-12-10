// @contexto INDICE.md · src/components/data/kanban.md
import { emit, IswcElement, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { ocultarSlotsVacios } from '@jeff-aporta/iswc-base/core/dom.min.mjs';
import css from 'iswc:css';
import { pedirTag } from '@jeff-aporta/iswc-base/core/pedir-tag.min.mjs';
void Promise.all(['iswc-button', 'iswc-icon', 'iswc-switch'].map((t) => pedirTag(t)));
import type { KanbanColumnEventos, KanbanCardEventos } from './schemas/kanban.schemas.js';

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
 *
 * Atributos <iswc-kanban-column>
 *   title          string
 *   accent         string (color, e.g. dodgerblue, #0bb783)
 *   badge          string — opcional en el header.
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
 * Eventos
 *   iswc-kanban-card-click  detail: { card, column }
 *   iswc-kanban-move        detail: { card, from, to } — card soltada en otra
 *                         columna (o reordenada en la misma).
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
      </div>
      <div class="footer" part="footer" hidden><slot name="footer"></slot></div>
    </div>
  `;

  const BOARD_OBSERVED = ['columns', 'orientation', 'layout', 'variant', 'toolbar', 'autosave', 'selection'];
  const COLUMN_OBSERVED = ['title', 'accent', 'badge', 'variant'];
  const CARD_OBSERVED = ['heading', 'meta', 'tag', 'tag-color', 'cover', 'without-shadow'];

  type Pos = { col: HTMLElement | null; sig: Node | null };
  type Movimiento = { cards: HTMLElement[]; antes: Pos[]; despues: Pos[] };
  // Historial de cada tablero (las columnas registran aquí sus movimientos).
  const historiales = new WeakMap<HTMLElement, (m: Movimiento) => void>();
  const posDe = (c: HTMLElement): Pos => ({ col: c.parentElement, sig: c.nextSibling });

  class IswcKanban extends IswcElement {
    static override tag = 'iswc-kanban';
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
          <label class="auto"><iswc-switch class="auto-sw" size="small"></iswc-switch><span>Autoguardado</span></label>
          <iswc-button class="save" variant="soft" color="brand" size="small" title="Guardar (Ctrl+S)"><iswc-icon slot="start" name="mdi:content-save-outline"></iswc-icon>Guardar</iswc-button>
        </div>
        <div class="board" part="board"><slot></slot></div>`;
      this.#barra = sh.querySelector<HTMLElement>('.toolbar')!;
      historiales.set(this, (m) => this.#registrar(m));
      sh.querySelector('.undo')!.addEventListener('click', () => this.undo());
      sh.querySelector('.redo')!.addEventListener('click', () => this.redo());
      sh.querySelector('.save')!.addEventListener('click', () => this.save());
      sh.querySelector('.auto-sw')!.addEventListener('change', (e) => this.toggleAttribute('autosave', !!(e.target as HTMLInputElement).checked));
      this.addEventListener('click', (e) => this.#clic(e));
      this.addEventListener('keydown', (e) => this.#tecla(e));
      // Perder el foco (Tab, otra ventana del documento) deselecciona, como en un explorador de archivos.
      this.addEventListener('focusout', (e) => {
        const rel = e.relatedTarget as Node | null;
        if (rel && (this.contains(rel) || this.shadowRoot!.contains(rel))) return;
        this.clearSelection();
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
    }
    override disconnectedCallback(): void {
      super.disconnectedCallback();
      this.#mo?.disconnect();
      this.#mo = null;
      document.removeEventListener('pointerdown', this.#fuera, true);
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
      const sw = this.shadowRoot!.querySelector<HTMLElement & { checked: boolean }>('.auto-sw');
      if (sw) sw.checked = this.hasAttribute('autosave');
      this.#pintarBarra();
    }
    #pintarBarra() {
      const sh = this.shadowRoot!;
      sh.querySelector('.undo')?.toggleAttribute('disabled', !this.canUndo);
      sh.querySelector('.redo')?.toggleAttribute('disabled', !this.canRedo);
      sh.querySelector('.save')?.toggleAttribute('disabled', !this.#sucio);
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
        if (a >= 0) { for (const c of todas.slice(a, b + 1)) this.#marcar(c, true); this.#avisarSeleccion(); }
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
        const p = pos[i];
        if (!p.col) continue;
        const sig = p.sig && p.sig.parentNode === p.col ? p.sig : null;
        p.col.insertBefore(m.cards[i], sig);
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

    // ── Guardado ───────────────────────────────────────────────────────────────
    /** Estado serializable: columnas con sus tarjetas en orden. */
    toJSON() {
      return { columns: this.#columnas.map((col) => ({
        id: col.id || undefined,
        title: col.getAttribute('title') || '',
        cards: [...col.querySelectorAll<HTMLElement>(':scope > iswc-kanban-card')].map((c) => ({ id: c.id || undefined, heading: c.getAttribute('heading') || '' })),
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
    constructor() {
      super();
      const shadow = this.shadowRoot!;
      shadow.appendChild(CARD_TEMPLATE.content.cloneNode(true));
      this.#root = shadow.querySelector<HTMLElement>('.card')!;
      this.#cover = shadow.querySelector<HTMLElement>('.cover')!;
      this.#heading = shadow.querySelector<HTMLElement>('.heading')!;
      this.#meta = shadow.querySelector<HTMLElement>('.meta')!;
      this.#tag = shadow.querySelector<HTMLElement>('.tag')!;
      this.#footer = shadow.querySelector<HTMLElement>('.footer')!;
    }

    override onConnected() {
      this.setAttribute('role', 'listitem');
      this.setAttribute('aria-grabbed', 'false');
      if (!this.hasAttribute('tabindex')) this.tabIndex = 0;
      this.dataset.variant = this.parentElement?.getAttribute('variant') || 'accent';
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
      });
      this.addEventListener('dragend', () => {
        dragCard = null;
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

    #sync() {
      const heading = this.getAttribute('heading') || '';
      const meta = this.getAttribute('meta') || '';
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
      const footerSlot = this.shadowRoot!.querySelector<HTMLSlotElement>('slot[name="footer"]');
      this.#footer.hidden = !footerSlot || footerSlot.assignedNodes().length === 0;
    }
  }
  define(IswcKanbanCard);
})();
