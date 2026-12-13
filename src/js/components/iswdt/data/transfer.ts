// @contexto INDICE.md · src/components/data/transfer.md
import { emit, IswcElement, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { pedirTag } from '@jeff-aporta/iswc-base/core/pedir-tag.min.mjs';
import { observarIdioma, registrarTerminos, resolverLocale, termino } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import css from 'iswc:css';
import type { TransferEventos, TransferFilters } from './schemas/transfer.schemas.js';

// Los controles viven en la LIB iswc-ui (protocolo 17): se piden por tag al loader, no se importan por ruta.
void Promise.all(['iswc-input', 'iswc-select', 'iswc-option'].map((t) => pedirTag(t)));

// Los textos del componente, en su propio diccionario (el del kit los resuelve por idioma).
registrarTerminos('es', {
  transferSourceTitle: 'Disponibles',
  transferTargetTitle: 'Asignados',
  transferSearch: 'Buscar…',
  transferAll: 'Todos',
  transferNoResults: 'Sin resultados',
  transferNoItems: 'Sin elementos',
  transferMoveAllToTarget: 'Mover todos a destino',
  transferMoveAllToSource: 'Mover todos a origen',
  transferMaxReached: 'Se alcanzó el máximo de elementos asignados',
  transferMovedTo: (n: unknown, destino: unknown, lista: unknown) => `Movidos ${String(n)} elemento${Number(n) === 1 ? '' : 's'} a ${String(destino)}: ${String(lista)}`,
  transferItemMoved: (label: unknown, destino: unknown) => `${String(label)} movido a ${String(destino)}`,
  transferFilterApplied: (label: unknown, value: unknown, n: unknown) => `Filtro ${String(label)}: ${String(value)} (${String(n)} elementos visibles)`,
  transferFilterCleared: (label: unknown) => `Filtro ${String(label)}: todos`,
  transferSourceLocal: 'Local de origen',
  transferTargetLocal: 'Local de destino',
  transferSend: 'Enviar el traspaso',
  transferSendEmpty: 'No hay nada que enviar',
  transferLocalChanged: (panel: unknown, local: unknown) => `${String(panel) === 'source' ? 'Local de origen' : 'Local de destino'}: ${String(local)}`,
  transferSent: (origen: unknown, destino: unknown, n: unknown) => `Traspaso enviado de ${String(origen)} a ${String(destino)}: ${String(n)} elementos`,
});

/**
 * <iswc-transfer> — Doble lista de selección (vanilla, zero dependencies).
 *
 * Mueve elementos entre una lista de origen y una lista de destino.
 *
 *   <iswc-transfer id="t1">
 *     <iswc-transfer-item value="a">Alpha</iswc-transfer-item>
 *     <iswc-transfer-item value="b" selected>Beta</iswc-transfer-item>
 *   </iswc-transfer>
 *
 * Con filtros (por turno y por tipo de movimiento, o por lo que se le pida):
 *
 *   <iswc-transfer filter-attributes="turno,tipo" filter-labels="Turno,Tipo">
 *     <iswc-transfer-item value="m1" turno="t1" tipo="egreso">Egreso caja</iswc-transfer-item>
 *   </iswc-transfer>
 *
 * Atributos <iswc-transfer>
 *   source-title       string
 *   target-title       string
 *   searchable         boolean
 *   without-buttons    boolean  — sin botones prev/next
 *   without-headings   boolean
 *   max-target         number   — máximo de items en target.
 *   filter-attributes  string   — atributos del item que filtran (separados por comas).
 *   filter-labels      string   — etiqueta de cada filtro (mismo orden).
 *   filter-values      string   — valor inicial de cada filtro ("turno=t1,tipo=egreso").
 *   locales            string   — locales disponibles (ids separados por comas).
 *   local-labels       string   — nombre visible de cada local (mismo orden).
 *   source-local       string   — local del panel de origen.
 *   target-local       string   — local del panel de destino.
 *   without-local-selectors boolean — sin desplegables de local.
 *   without-send       boolean  — sin botón de enviar.
 *
 * Atributos <iswc-transfer-item>
 *   value        string
 *   disabled     boolean
 *   local        string   — local al que pertenece el item.
 *
 * Slots
 *   <iswc-transfer-item>
 *     (default)   label.
 *
 * Eventos
 *   iswc-transfer-change      detail: { item, source, target, values, filters, sourceLocal, targetLocal }
 *   iswc-transfer-filter      detail: { attributes, filters, visible }
 *   iswc-transfer-local-change detail: { source, target, panel }
 *   iswc-transfer-send        detail: { origen, destino, items }
 */
(() => {
  const TRANSFER_TEMPLATE = document.createElement('template');
  TRANSFER_TEMPLATE.innerHTML = /* html */ `
    <div class="transfer" part="base">
      <!-- Los items de origen (los <iswc-transfer-item> del consumidor): el componente los copia a las
           listas, aquí solo quedan ocultos (1 px y recortados) para que no ocupen sitio. -->
      <slot class="origen" aria-hidden="true"></slot>
      <div class="filters" part="filters" hidden></div>
      <div class="pane source" part="pane">
        <div class="pane-head" part="pane-head">
          <span class="title" part="title">Source</span>
          <span class="count" part="count">0</span>
        </div>
        <div class="locals" part="locals" hidden></div>
        <div class="search" part="search">
          <iswc-input type="search" density="compact" placeholder="Buscar…" aria-label="Buscar" clearable></iswc-input>
        </div>
        <div class="list" part="list" role="listbox" aria-multiselectable="true"></div>
      </div>
      <div class="controls" part="controls">
        <iswc-button class="ctrl" data-action="to-target" variant="soft" color="neutral" padding="square" aria-label="Mover todos a destino" title="Mover todos a destino">
          <iswc-icon slot="start" icon="mdi:chevron-double-right" aria-hidden="true"></iswc-icon>
        </iswc-button>
        <iswc-button class="ctrl" data-action="to-source" variant="soft" color="neutral" padding="square" aria-label="Mover todos a origen" title="Mover todos a origen">
          <iswc-icon slot="start" icon="mdi:chevron-double-left" aria-hidden="true"></iswc-icon>
        </iswc-button>
        <iswc-button class="ctrl" data-action="send" variant="soft" color="brand" padding="square" aria-label="Enviar el traspaso" title="Enviar el traspaso" hidden>
          <iswc-icon slot="start" icon="mdi:check" aria-hidden="true"></iswc-icon>
        </iswc-button>
      </div>
      <div class="pane target" part="pane">
        <div class="pane-head" part="pane-head">
          <span class="title" part="title">Target</span>
          <span class="count" part="count">0</span>
        </div>
        <div class="locals" part="locals" hidden></div>
        <div class="search" part="search">
          <iswc-input type="search" density="compact" placeholder="Buscar…" aria-label="Buscar" clearable></iswc-input>
        </div>
        <div class="list" part="list" role="listbox" aria-multiselectable="true"></div>
      </div>
      <div class="sr-status" part="sr-status" aria-live="polite" aria-atomic="true"></div>
    </div>
  `;

  const TRANSFER_OBSERVED = ['source-title', 'target-title', 'searchable', 'without-buttons', 'without-headings', 'max-target', 'filter-attributes', 'filter-labels', 'filter-values', 'locales', 'local-labels', 'source-local', 'target-local', 'without-local-selectors', 'without-send'];

  /** Valor centinela del desplegable de un filtro: "todos" (nunca vacío: el select no admite valor vacío). */
  const FILTRO_TODOS = '__todos__';

  class IswcTransfer extends IswcElement {
    static override tag = 'iswc-transfer';
    declare static events: TransferEventos;
    static override css = css;
    static override deps = ['iswc-button', 'iswc-empty-state', 'iswc-icon'];

    static override observed = [...TRANSFER_OBSERVED];
    #panelSource!: HTMLElement;
    #panelTarget!: HTMLElement;
    #searchSource!: HTMLElement & { value?: string };
    #searchTarget!: HTMLElement & { value?: string };
    #listSource!: HTMLElement;
    #listTarget!: HTMLElement;
    #countSource!: HTMLElement;
    #countTarget!: HTMLElement;
    #titleSource!: HTMLElement;
    #titleTarget!: HTMLElement;
    #srStatus!: HTMLElement;
    #filtersBar!: HTMLElement;
    /** Filtros activos: atributo del item → valor elegido (FILTRO_TODOS = todos). */
    #filters = new Map<string, string>();
    /** Firma de la barra de filtros: si no cambia, no se reconstruye (el foco no se pierde). */
    #filtersSignature = '';
    /** Los desplegables de filtro, por atributo. */
    #filterSelects = new Map<string, HTMLElement>();
    /** Firma de los locales: si no cambia, no se reconstruyen los desplegables (el foco no se pierde). */
    #localesSignature = '';
    /** Los desplegables de local (origen y destino). */
    #localSelects = new Map<'source' | 'target', HTMLElement>();

    constructor() {
      super();
      const shadow = this.shadowRoot!;
      shadow.appendChild(TRANSFER_TEMPLATE.content.cloneNode(true));
      this.#panelSource = shadow.querySelector<HTMLElement>('.pane.source')!;
      this.#panelTarget = shadow.querySelector<HTMLElement>('.pane.target')!;
      this.#searchSource = this.#panelSource.querySelector<HTMLElement>('.search iswc-input')!;
      this.#searchTarget = this.#panelTarget.querySelector<HTMLElement>('.search iswc-input')!;
      this.#listSource = this.#panelSource.querySelector<HTMLElement>('.list')!;
      this.#listTarget = this.#panelTarget.querySelector<HTMLElement>('.list')!;
      this.#countSource = this.#panelSource.querySelector<HTMLElement>('.count')!;
      this.#countTarget = this.#panelTarget.querySelector<HTMLElement>('.count')!;
      this.#titleSource = this.#panelSource.querySelector<HTMLElement>('.title')!;
      this.#titleTarget = this.#panelTarget.querySelector<HTMLElement>('.title')!;
      this.#srStatus = shadow.querySelector<HTMLElement>('.sr-status')!;
      this.#filtersBar = shadow.querySelector<HTMLElement>('.filters')!;
      shadow.querySelector('[data-action="to-target"]')!.addEventListener('click', () => this.#move(true));
      shadow.querySelector('[data-action="to-source"]')!.addEventListener('click', () => this.#move(false));
      shadow.querySelector('[data-action="send"]')!.addEventListener('click', () => this.#enviar());
      this.#searchSource.addEventListener('iswc-input', () => this.#render());
      this.#searchTarget.addEventListener('iswc-input', () => this.#render());
    }

    override onConnected() {
      if (!this.hasAttribute('source-title')) this.setAttribute('source-title', this.#t('transferSourceTitle'));
      if (!this.hasAttribute('target-title')) this.setAttribute('target-title', this.#t('transferTargetTitle'));
      this.#readFilterValues();
      observarIdioma(this, true);
      this.#render();
    }

    override onDisconnected() {
      observarIdioma(this, false);
    }

    override onAttributeChanged(name: string, oldVal: string | null, newVal: string | null) {
      if (name === 'filter-values') this.#readFilterValues();
      this.#sync();
      this.#render();
    }

    /** El idioma cambió (o el observador lo pide): se repinta. */
    solicitarRender(): void {
      this.#render();
    }

    /** Texto del componente en el idioma heredado. */
    #t(clave: string, ...args: unknown[]): string {
      return termino(resolverLocale(this), clave, ...args);
    }

    get values(): string[] {
      return this.#itemsDestino().map((it: HTMLElement) => it.getAttribute('value') ?? '');
    }

    /** Filtros activos: atributo del item → valor elegido (FILTRO_TODOS = todos). */
    get filters(): TransferFilters {
      const out: TransferFilters = {};
      for (const [attr, value] of this.#filters) out[attr] = value === FILTRO_TODOS ? '' : value;
      return out;
    }

    set filters(valores: TransferFilters) {
      this.#filters = new Map();
      for (const attr of this.#filterAttributes()) {
        const value = (valores[attr] ?? '').toString().trim();
        this.#filters.set(attr, value || FILTRO_TODOS);
      }
      this.#render();
    }

    /** Aplica un filtro (valor vacío = todos) y repinta. */
    filterBy(attribute: string, value: string): void {
      if (!this.#filterAttributes().includes(attribute)) return;
      this.#filters.set(attribute, value.trim() || FILTRO_TODOS);
      this.#render();
      this.#emitFilter(attribute);
    }

    /** Local del panel de origen (el atributo `source-local`; por defecto, el primero de `locales`). */
    get sourceLocal(): string {
      const declarado = (this.getAttribute('source-local') ?? '').trim();
      if (declarado) return declarado;
      return this.#locales()[0]?.id ?? '';
    }

    set sourceLocal(valor: string) {
      this.setAttribute('source-local', valor.trim());
    }

    /** Local del panel de destino (el atributo `target-local`; por defecto, el segundo de `locales`). */
    get targetLocal(): string {
      const declarado = (this.getAttribute('target-local') ?? '').trim();
      if (declarado) return declarado;
      const lista = this.#locales();
      return lista[1]?.id ?? lista[0]?.id ?? '';
    }

    set targetLocal(valor: string) {
      this.setAttribute('target-local', valor.trim());
    }

    /** Los locales disponibles (el atributo `locales`: ids separados por comas). */
    #locales(): { id: string; label: string }[] {
      const ids = (this.getAttribute('locales') ?? '').split(',').map((l) => l.trim()).filter((l) => l !== '');
      const labels = (this.getAttribute('local-labels') ?? '').split(',').map((l) => l.trim());
      return ids.map((id, i) => ({ id, label: labels[i] || id }));
    }

    /** ¿El traspaso trabaja por locales (el atributo `locales` con alguna lista)? */
    #hayLocales(): boolean {
      return this.#locales().length > 0;
    }

    /** El local de un item (el atributo `local`; si no lo tiene, es del local de origen). */
    #localDe(it: HTMLElement): string {
      const propio = (it.getAttribute('local') ?? '').trim();
      return propio || this.sourceLocal;
    }

    /**
     * ¿El item es del panel de origen?
     *
     * Sin locales, el panel lo decide `selected`. Con locales, el panel lo decide el local del item
     * (salvo que origen y destino sean el mismo local: entonces los parte `selected`).
     */
    #enOrigen(it: HTMLElement): boolean {
      if (!this.#hayLocales()) return !it.hasAttribute('selected');
      if (this.sourceLocal === this.targetLocal) return !it.hasAttribute('selected') && this.#localDe(it) === this.sourceLocal;
      return this.#localDe(it) === this.sourceLocal;
    }

    /** ¿El item es del panel de destino? (el simétrico de `#enOrigen`). */
    #enDestino(it: HTMLElement): boolean {
      if (!this.#hayLocales()) return it.hasAttribute('selected');
      if (this.sourceLocal === this.targetLocal) return it.hasAttribute('selected') && this.#localDe(it) === this.targetLocal;
      return this.#localDe(it) === this.targetLocal;
    }

    /** ¿El item está en el panel que le toca? */
    #enSuPanel(it: HTMLElement): boolean {
      return this.#enOrigen(it) || this.#enDestino(it);
    }

    /** Los items del panel de origen (los que no están seleccionados y son del local de origen). */
    #itemsOrigen(): HTMLElement[] {
      return this.#items().filter((it) => this.#enOrigen(it));
    }

    /** Los items del panel de destino (los seleccionados y del local de destino). */
    #itemsDestino(): HTMLElement[] {
      return this.#items().filter((it) => this.#enDestino(it));
    }

    #sync() {
      const titleSource = this.getAttribute('source-title') || this.#t('transferSourceTitle');
      const titleTarget = this.getAttribute('target-title') || this.#t('transferTargetTitle');
      this.#titleSource.textContent = titleSource;
      this.#titleTarget.textContent = titleTarget;
      // aria-label de los listboxes (las etiquetas accesibles).
      this.#listSource.setAttribute('aria-label', `${titleSource}: lista de elementos disponibles`);
      this.#listTarget.setAttribute('aria-label', `${titleTarget}: lista de elementos asignados`);
      this.#panelSource.querySelector<HTMLElement>('.search')?.toggleAttribute('hidden', !this.hasAttribute('searchable'));
      this.#panelTarget.querySelector<HTMLElement>('.search')?.toggleAttribute('hidden', !this.hasAttribute('searchable'));
      this.shadowRoot!.querySelector<HTMLElement>('.controls')?.toggleAttribute('hidden', this.hasAttribute('without-buttons'));
      this.#panelSource.querySelector<HTMLElement>('.pane-head')?.toggleAttribute('hidden', this.hasAttribute('without-headings'));
      this.#panelTarget.querySelector<HTMLElement>('.pane-head')?.toggleAttribute('hidden', this.hasAttribute('without-headings'));
      const search = this.shadowRoot!.querySelectorAll<HTMLElement>('.search iswc-input');
      search.forEach((el) => el.setAttribute('placeholder', this.#t('transferSearch')));
      const moveTarget = this.shadowRoot!.querySelector<HTMLElement>('[data-action="to-target"]');
      const moveSource = this.shadowRoot!.querySelector<HTMLElement>('[data-action="to-source"]');
      moveTarget?.setAttribute('aria-label', this.#t('transferMoveAllToTarget'));
      moveTarget?.setAttribute('title', this.#t('transferMoveAllToTarget'));
      moveSource?.setAttribute('aria-label', this.#t('transferMoveAllToSource'));
      moveSource?.setAttribute('title', this.#t('transferMoveAllToSource'));
    }

    /** Anuncia un mensaje al lector de pantalla (región aria-live). */
    #announce(msg: string): void {
      if (!this.#srStatus) return;
      this.#srStatus.textContent = '';
      // Forzar re-announce en sucesivas llamadas idénticas.
      setTimeout(() => { if (this.#srStatus) this.#srStatus.textContent = msg; }, 30);
    }

    #items(): HTMLElement[] {
      return [...this.querySelectorAll<HTMLElement>(':scope > iswc-transfer-item')];
    }

    /** Atributos del item que filtran (los declarados en `filter-attributes`). */
    #filterAttributes(): string[] {
      return (this.getAttribute('filter-attributes') ?? '').split(',').map((a) => a.trim()).filter((a) => a !== '');
    }

    /** Etiqueta visible de cada filtro (en el orden de los atributos). */
    #filterLabels(): string[] {
      const labels = (this.getAttribute('filter-labels') ?? '').split(',').map((l) => l.trim());
      return this.#filterAttributes().map((attr, i) => labels[i] || (attr.charAt(0).toUpperCase() + attr.slice(1)));
    }

    /** Lee los valores iniciales de los filtros (`filter-values="turno=t1,tipo=egreso"`). */
    #readFilterValues(): void {
      const leidos = new Map<string, string>();
      for (const par of (this.getAttribute('filter-values') ?? '').split(',')) {
        const partes = par.split('=');
        const attr = (partes[0] ?? '').trim();
        if (!attr) continue;
        leidos.set(attr, partes.slice(1).join('=').trim());
      }
      this.#filters = new Map();
      for (const attr of this.#filterAttributes()) {
        const valor = (leidos.get(attr) ?? '').trim();
        this.#filters.set(attr, valor || FILTRO_TODOS);
      }
      this.#filtersSignature = '';
    }

    /** Valores distintos que tienen los items para un atributo (en el orden en que aparecen). */
    #distinctValues(attribute: string): string[] {
      const values: string[] = [];
      for (const it of this.#items()) {
        const value = (it.getAttribute(attribute) ?? '').trim();
        if (value && !values.includes(value)) values.push(value);
      }
      return values;
    }

    /** ¿El item pasa los filtros activos? */
    #matches(it: HTMLElement): boolean {
      for (const [attr, value] of this.#filters) {
        if (value === FILTRO_TODOS) continue;
        if ((it.getAttribute(attr) ?? '').trim() !== value) return false;
      }
      return true;
    }

    /** Items que pasan los filtros activos (el texto de búsqueda va aparte). */
    #filteredItems(): HTMLElement[] {
      return this.#items().filter((it) => this.#matches(it) && this.#enSuPanel(it));
    }

    #visibleItems(enDestino: boolean): HTMLElement[] {
      const term = (enDestino ? this.#searchTarget : this.#searchSource).value?.trim().toLowerCase() ?? '';
      return this.#filteredItems().filter((it: HTMLElement) => this.#enDestino(it) === enDestino)
        .filter((it) => !term || (it.textContent ?? '').toLowerCase().includes(term));
    }

    #render() {
      this.#sync();
      this.#paintFilters();
      this.#paintLocales();
      const source = this.#visibleItems(false);
      const target = this.#visibleItems(true);
      this.#listSource.innerHTML = '';
      this.#listTarget.innerHTML = '';
      this.#pintarLista(this.#listSource, source, this.#searchSource.value ?? '');
      this.#pintarLista(this.#listTarget, target, this.#searchTarget.value ?? '');
      this.#countSource.textContent = String(source.length);
      this.#countTarget.textContent = String(target.length);
      // Bloquear el paso a target al alcanzar el máximo.
      this.shadowRoot!.querySelector('[data-action="to-target"]')?.toggleAttribute('disabled', this.#lleno());
      this.#paintSend();
    }

    /** Construye (o actualiza) la barra de filtros: un desplegable por atributo. */
    #paintFilters(): void {
      const attributes = this.#filterAttributes();
      const labels = this.#filterLabels();
      const values = attributes.map((a) => this.#distinctValues(a).join('|'));
      const signature = `${attributes.join(',')}|${values.join(',')}|${labels.join(',')}`;
      if (signature !== this.#filtersSignature) {
        this.#filtersSignature = signature;
        this.#filtersBar.innerHTML = '';
        this.#filterSelects.clear();
        if (!attributes.length) {
          this.#filtersBar.setAttribute('hidden', '');
          return;
        }
        this.#filtersBar.removeAttribute('hidden');
        attributes.forEach((attribute, i) => {
          const label = labels[i] ?? attribute;
          const select = document.createElement('iswc-select');
          select.setAttribute('label', label);
          select.setAttribute('name', `filtro-${attribute}`);
          select.setAttribute('aria-label', label);
          const todos = document.createElement('iswc-option');
          todos.setAttribute('value', FILTRO_TODOS);
          todos.textContent = this.#t('transferAll');
          select.appendChild(todos);
          for (const value of this.#distinctValues(attribute)) {
            const option = document.createElement('iswc-option');
            option.setAttribute('value', value);
            option.textContent = value;
            select.appendChild(option);
          }
          select.addEventListener('iswc-change', (ev) => {
            const detail = (ev as CustomEvent<{ value?: string }>).detail;
            const value = (detail?.value ?? FILTRO_TODOS).toString();
            this.#filters.set(attribute, value || FILTRO_TODOS);
            this.#render();
            this.#emitFilter(attribute);
          });
          this.#filterSelects.set(attribute, select);
          this.#filtersBar.appendChild(select);
        });
      }
      // El desplegable muestra el filtro activo (tambien cuando lo cambia la app, no el usuario).
      for (const [attribute, select] of this.#filterSelects) {
        const active = this.#filters.get(attribute) ?? FILTRO_TODOS;
        if (select.getAttribute('value') !== active) select.setAttribute('value', active);
      }
    }

    /** Avisa del filtro que cambia (qué filtro, qué valor y cuántos items quedan visibles). */
    #emitFilter(attribute: string): void {
      const value = this.#filters.get(attribute) ?? FILTRO_TODOS;
      const label = this.#filterLabels()[this.#filterAttributes().indexOf(attribute)] ?? attribute;
      const visibles = this.#filteredItems().length;
      if (value === FILTRO_TODOS) this.#announce(this.#t('transferFilterCleared', label));
      else this.#announce(this.#t('transferFilterApplied', label, value, visibles));
      emit(this, 'iswc-transfer-filter', { attributes: this.#filterAttributes(), filters: this.filters, visible: visibles });
    }

    /** El panel de un lado (origen o destino). */
    #panelDe(panel: 'source' | 'target'): HTMLElement {
      return panel === 'source' ? this.#panelSource : this.#panelTarget;
    }

    /** Construye (o actualiza) los desplegables de local: uno por panel (el local de cada lista). */
    #paintLocales(): void {
      const locales = this.#locales();
      const signature = locales.map((l) => `${l.id}:${l.label}`).join('|');
      if (signature !== this.#localesSignature) {
        this.#localesSignature = signature;
        this.#localSelects.clear();
        for (const panel of ['source', 'target'] as const) {
          const fila = this.#panelDe(panel).querySelector<HTMLElement>('.locals');
          if (!fila) continue;
          fila.innerHTML = '';
          if (!locales.length) continue;
          const select = document.createElement('iswc-select');
          const etiqueta = panel === 'source' ? this.#t('transferSourceLocal') : this.#t('transferTargetLocal');
          select.setAttribute('label', etiqueta);
          select.setAttribute('name', `local-${panel}`);
          select.setAttribute('aria-label', etiqueta);
          for (const local of locales) {
            const option = document.createElement('iswc-option');
            option.setAttribute('value', local.id);
            option.textContent = local.label;
            select.appendChild(option);
          }
          select.addEventListener('iswc-change', (ev) => {
            const detail = (ev as CustomEvent<{ value?: string }>).detail;
            const value = (detail?.value ?? '').toString();
            if (!value) return;
            if (panel === 'source') this.sourceLocal = value;
            else this.targetLocal = value;
            this.#emitirLocal(panel);
          });
          this.#localSelects.set(panel, select);
          fila.appendChild(select);
        }
      }
      // Las filas se ven si hay locales y no se han pedido esconderlas.
      const visible = locales.length > 0 && !this.hasAttribute('without-local-selectors');
      for (const panel of ['source', 'target'] as const) {
        const fila = this.#panelDe(panel).querySelector<HTMLElement>('.locals');
        fila?.toggleAttribute('hidden', !visible);
      }
      // El desplegable muestra el local activo (tambien cuando lo cambia la app, no el usuario).
      for (const [panel, select] of this.#localSelects) {
        const activo = panel === 'source' ? this.sourceLocal : this.targetLocal;
        if (select.getAttribute('value') !== activo) select.setAttribute('value', activo);
      }
    }

    /** Avisa de que un panel cambia de local. */
    #emitirLocal(panel: 'source' | 'target'): void {
      const local = panel === 'source' ? this.sourceLocal : this.targetLocal;
      this.#announce(this.#t('transferLocalChanged', panel, local));
      emit(this, 'iswc-transfer-local-change', { source: this.sourceLocal, target: this.targetLocal, panel });
    }

    /** El botón de enviar (solo tiene sentido si el origen y el destino son locales distintos). */
    #paintSend(): void {
      const boton = this.shadowRoot!.querySelector<HTMLElement>('[data-action="send"]');
      if (!boton) return;
      const visible = this.#hayLocales() && this.sourceLocal !== this.targetLocal && !this.hasAttribute('without-send');
      boton.toggleAttribute('hidden', !visible);
      if (!visible) return;
      const vacio = this.#itemsDestino().length === 0;
      boton.toggleAttribute('disabled', vacio);
      const etiqueta = vacio ? this.#t('transferSendEmpty') : this.#t('transferSend');
      boton.setAttribute('aria-label', etiqueta);
      boton.setAttribute('title', etiqueta);
    }

    /** Envía el traspaso: el destino y el origen son locales distintos. */
    #enviar(): void {
      if (!this.#hayLocales() || this.sourceLocal === this.targetLocal) return;
      const items = this.values;
      if (!items.length) {
        this.#announce(this.#t('transferSendEmpty'));
        return;
      }
      this.#announce(this.#t('transferSent', this.sourceLocal, this.targetLocal, items.length));
      emit(this, 'iswc-transfer-send', { origen: this.sourceLocal, destino: this.targetLocal, items });
    }

    #pintarLista(lista: HTMLElement, items: HTMLElement[], termino: string): void {
      if (items.length) {
        items.forEach((it) => lista.appendChild(this.#renderItem(it)));
        return;
      }
      const vacio = document.createElement('iswc-empty-state');
      vacio.setAttribute('titulo', termino.trim() ? this.#t('transferNoResults') : this.#t('transferNoItems'));
      lista.appendChild(vacio);
    }

    /** Tope de `max-target` alcanzado. */
    #lleno(): boolean {
      const max = parseInt(this.getAttribute('max-target') || '0', 10);
      return max > 0 && this.#itemsDestino().length >= max;
    }

    #renderItem(it: HTMLElement) {
      const div = document.createElement('div');
      div.className = 'item';
      div.setAttribute('role', 'option');
      div.setAttribute('aria-selected', String(it.hasAttribute('selected')));
      div.dataset.value = it.getAttribute('value') || '';
      div.textContent = it.textContent;
      const meta = this.#itemMeta(it);
      if (meta) {
        const span = document.createElement('span');
        span.className = 'meta';
        span.textContent = meta;
        div.appendChild(span);
      }
      if (it.hasAttribute('disabled')) {
        div.classList.add('disabled');
        div.setAttribute('aria-disabled', 'true');
        return div;
      }
      div.tabIndex = 0;
      div.addEventListener('click', () => this.#alternar(it));
      div.addEventListener('keydown', (ev) => {
        if (ev.key !== 'Enter' && ev.key !== ' ') return;
        ev.preventDefault();
        this.#alternar(it);
      });
      return div;
    }

    /** Los valores de filtro del item, como etiqueta (lo que el filtro muestra). */
    #itemMeta(it: HTMLElement): string {
      const attributes = this.#filterAttributes();
      if (!attributes.length) return '';
      const labels = this.#filterLabels();
      const parts: string[] = [];
      attributes.forEach((attribute, i) => {
        const value = (it.getAttribute(attribute) ?? '').trim();
        if (!value) return;
        parts.push(`${labels[i] ?? attribute}: ${value}`);
      });
      return parts.join(' · ');
    }

    /** Pasa un elemento a la otra lista; el foco queda en él para seguir con el teclado. */
    #alternar(it: HTMLElement): void {
      const alDestino = !this.#enDestino(it);
      if (alDestino && this.#lleno()) {
        this.#announce(this.#t('transferMaxReached'));
        return;
      }
      if (alDestino) it.setAttribute('selected', '');
      else it.removeAttribute('selected');
      this.#asignarLocal(it, alDestino);
      this.#render();
      this.#emitChange(it, alDestino);
      const valor = it.getAttribute('value') || '';
      const movido = [...this.shadowRoot!.querySelectorAll<HTMLElement>('.item')].find((d) => d.dataset.value === valor);
      movido?.focus();
    }

    /** El item pasa a ser del local del panel donde queda (origen o destino). */
    #asignarLocal(it: HTMLElement, alDestino: boolean): void {
      if (!this.#hayLocales()) return;
      const local = alDestino ? this.targetLocal : this.sourceLocal;
      if (!local) return;
      it.setAttribute('local', local);
    }

    #move(toTarget: boolean): void {
      const items = this.#filteredItems();
      const movedLabels: string[] = [];
      items.forEach((it: HTMLElement) => {
        if (it.hasAttribute('disabled')) return;
        if (toTarget) {
          if (this.#enDestino(it)) return;
          if (this.#lleno()) return;
          movedLabels.push((it.textContent || it.getAttribute('value') || '').trim());
          it.setAttribute('selected', '');
        } else {
          if (!this.#enDestino(it)) return;
          movedLabels.push((it.textContent || it.getAttribute('value') || '').trim());
          it.removeAttribute('selected');
        }
        this.#asignarLocal(it, toTarget);
      });
      this.#render();
      // Anuncio al lector de pantalla.
      if (movedLabels.length > 0) {
        const dest = toTarget ? 'destino' : 'origen';
        this.#announce(this.#t('transferMovedTo', movedLabels.length, dest, `${movedLabels.slice(0, 3).join(', ')}${movedLabels.length > 3 ? '…' : ''}`));
      }
      emit(this, 'iswc-transfer-change', this.#detalleChange());
    }

    #emitChange(item: HTMLElement, alDestino: boolean): void {
      const label = (item.textContent || item.getAttribute('value') || '').trim();
      this.#announce(this.#t('transferItemMoved', label, alDestino ? 'destino' : 'origen'));
      emit(this, 'iswc-transfer-change', { ...this.#detalleChange(), item });
    }

    /** El detalle del evento de cambio (los conteos y los locales de los dos paneles). */
    #detalleChange(): { source: number; target: number; values: string[]; filters: TransferFilters; sourceLocal: string; targetLocal: string } {
      return {
        source: this.#itemsOrigen().length,
        target: this.#itemsDestino().length,
        values: this.values,
        filters: this.filters,
        sourceLocal: this.sourceLocal,
        targetLocal: this.targetLocal,
      };
    }
  }

  define(IswcTransfer, 'IswcTransfer');

  // ============ <iswc-transfer-item> ============
  const ITEM_OBSERVED = ['value', 'selected', 'disabled'];

  class IswcTransferItem extends IswcElement {
    static override tag = 'iswc-transfer-item';
    static override shadowInit: ShadowRootInit | null = null;
    static override observed = ITEM_OBSERVED;

    override connectedCallback(): void {
      this.setAttribute('role', 'presentation');
    }

    override attributeChangedCallback() {}
  }

  define(IswcTransferItem, 'IswcTransferItem');
})();
