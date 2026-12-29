// @contexto INDICE.md · src/js/components/iswdt/data/db-explorer.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, state, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { DB_VIEWS, type Database, type DbExplorerEventos, type DbRows, type DbTable, type DbView } from './schemas/db-explorer.schemas.js';
import { bytesLabel, erPayload, fullValue, hubs, neighbours, readDatabases } from './utils/db-explorer.js';
import css from 'iswc:css';

registrarTerminos('es', {
  dbTables: 'Tablas', dbFind: 'Buscar tabla', dbSearch: 'Buscar en las filas', dbNoTables: 'Ninguna tabla coincide.', dbPick: 'Elige una tabla para ver sus filas.', dbNoRows: 'No hay filas.',
  dbView: (v: unknown) => ({ rows: 'Filas', columns: 'Columnas', diagram: 'Diagrama' })[String(v)] ?? String(v),
  dbCount: (n: unknown) => `${String(n)} filas`, dbColumn: 'Columna', dbType: 'Tipo', dbNotes: 'Detalle', dbKey: 'Llave', dbNullable: 'Puede ir vacía', dbSecret: 'No se enseña', dbPoints: (t: unknown) => `Apunta a ${String(t)}`,
  dbNear: 'Esta tabla y sus vecinas', dbWhole: 'Toda la base', dbDashed: 'Punteada: la base no la hace cumplir.', dbHubs: (names: unknown) => `Sin las líneas hacia ${String(names)}: casi todas las tablas las usan.`, dbDrawing: 'Dibujando el diagrama', dbFit: 'Ver el mapa entero', dbReal: 'Ver a tamaño real', dbAlone: 'Esta tabla no se relaciona con otras.', dbCopy: 'Copiar', dbCopied: 'Copiado', dbClose: 'Cerrar',
});
registrarTerminos('en', {
  dbTables: 'Tables', dbFind: 'Find a table', dbSearch: 'Search the rows', dbNoTables: 'No table matches.', dbPick: 'Pick a table to see its rows.', dbNoRows: 'No rows.',
  dbView: (v: unknown) => ({ rows: 'Rows', columns: 'Columns', diagram: 'Diagram' })[String(v)] ?? String(v),
  dbCount: (n: unknown) => `${String(n)} rows`, dbColumn: 'Column', dbType: 'Type', dbNotes: 'Details', dbKey: 'Key', dbNullable: 'Can be empty', dbSecret: 'Not shown', dbPoints: (t: unknown) => `Points to ${String(t)}`,
  dbNear: 'This table and its neighbours', dbWhole: 'Whole database', dbDashed: 'Dashed: not enforced by the database.', dbHubs: (names: unknown) => `Lines to ${String(names)} are left out: most tables use them.`, dbDrawing: 'Drawing the diagram', dbFit: 'Fit the whole map', dbReal: 'Actual size', dbAlone: 'This table has no relations.', dbCopy: 'Copy', dbCopied: 'Copied', dbClose: 'Close',
});

const TYPING = 350;
/** Lo que se usa de `<iswc-data-grid>`. */
type Grid = HTMLElement & { columns: unknown[]; rows: unknown[]; hooks: unknown; sortModel: unknown[]; loading: boolean };

/**
 * `<iswc-db-explorer>` — una base de datos para mirarla: sus tablas, las filas de cada una, sus columnas y el diagrama que las une.
 *
 *   explorer.databases = [{ name: 'principal', tables: [{ name: 'clientes', rows: 120, columns: [{ name: 'id', type: 'TEXT', key: true }], relations: [] }] }];
 *   explorer.addEventListener('iswc-db-query', async (e) => { explorer.page = await rowsOf(e.detail); });
 *
 * Solo lee. No pide nada: avisa qué filas hacen falta y quien lo usa pone `page`. El diagrama se rehace cuando cambia `databases`.
 */
class IswcDbExplorer extends IswcReactive {
  static override tag = 'iswc-db-explorer';
  static override css = css;
  static override deps = ['iswc-data-grid', 'iswd-er-diagram', 'iswc-icon'];
  declare static events: DbExplorerEventos;

  /** El esquema: `{ name, bytes, tables: [{ name, rows, bytes, columns, relations }] }[]`. */
  @prop({ type: 'json', reflect: false }) accessor databases: unknown[] = [];
  /** Las filas de la tabla abierta traídas hasta ahora: `{ columns, rows, total }`. */
  @prop({ type: 'json', reflect: false }) accessor page: DbRows | null = null;
  @prop({ type: 'bool' }) accessor more = false;
  @prop({ type: 'bool' }) accessor loading = false;

  @state() accessor bases: Database[] = [];
  @state() accessor base = '';
  @state() accessor table = '';
  @state() accessor view: DbView = 'rows';
  @state() accessor whole = false;
  @state() accessor fitted = false;
  @state() accessor find = '';
  @state() accessor cell: { column: string; value: string } | null = null;
  @state() accessor copied = false;

  #timer = 0;
  #drawing = 0;
  readonly #waiting = new Set<string>();
  #sort = '';
  #text = '';
  /** Lo que ya tiene cada pieza: volver a dárselo la haría pintarse otra vez. */
  #drawn = '';
  #shown: DbRows | null = null;

  override onDisconnected(): void {
    clearTimeout(this.#timer);
    clearTimeout(this.#drawing);
  }

  @watch('databases')
  onDatabases(): void {
    this.bases = readDatabases(this.databases);
    if (!this.bases.some((b) => b.name === this.base)) this.base = this.bases[0]?.name ?? '';
    // La que ya no existe se cierra; si nada estaba abierto, se abre la primera con filas.
    if (!this.#own) this.#open(this.#tables.find((t) => t.rows > 0)?.name ?? this.#tables[0]?.name ?? '');
  }

  get #tables(): DbTable[] {
    return this.bases.find((b) => b.name === this.base)?.tables ?? [];
  }

  get #own(): DbTable | undefined {
    return this.#tables.find((t) => t.name === this.table);
  }

  get #lang(): string {
    return this.lang || document.documentElement.lang || 'es';
  }

  #number(n: number): string {
    return new Intl.NumberFormat(this.#lang).format(n);
  }

  #ask(): void {
    this.cell = null;
    if (this.table) this.emit('iswc-db-query', { database: this.base, table: this.table, sort: this.#sort, text: this.#text });
  }

  #open(name: string, base = this.base): void {
    if (name === this.table && base === this.base) return;
    this.base = base;
    this.table = name;
    this.#sort = this.#text = '';
    this.page = null;
    this.actualizarAhora();
    const field = this.shadowRoot?.querySelector<HTMLInputElement>('.search input');
    if (field) field.value = '';
    this.#ask();
  }

  #typed(e: Event): void {
    const text = (e.target as HTMLInputElement).value.trim();
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => {
      if (text === this.#text) return;
      this.#text = text;
      this.#ask();
    }, TYPING);
  }

  #sorted(e: CustomEvent<{ sortModel?: { field: string; sort: string }[] }>): void {
    const first = e.detail.sortModel?.[0];
    const sort = first?.sort ? `${first.sort === 'desc' ? '-' : ''}${first.field}` : '';
    if (sort === this.#sort) return;
    this.#sort = sort;
    this.#ask();
  }

  #pick(e: CustomEvent<{ field: string; row: number }>): void {
    const { field, row } = e.detail;
    const value = this.page?.rows[row]?.[field];
    this.copied = false;
    this.cell = { column: field, value: fullValue(value) };
  }

  async #copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.cell?.value ?? '');
      this.copied = true;
    } catch { /* sin permiso de portapapeles: el texto se puede seleccionar */ }
  }

  /** El mapa entero se ve a tamaño real, empezando por la tabla abierta. */
  #fit(): void {
    const box = this.shadowRoot?.querySelector<HTMLElement>('.map');
    const diagram = box?.querySelector<HTMLElement & { layout?: { width: number; entities: { id: string; x: number; y: number; w: number; h: number }[] } }>('iswd-er-diagram');
    const layout = diagram?.layout;
    if (!box || !layout) return;
    const real = this.whole && !this.fitted;
    diagram.style.inlineSize = real ? `${layout.width}px` : '';
    const own = real ? layout.entities.find((x) => x.id === this.table) : null;
    if (own) box.scrollTo(own.x + own.w / 2 - box.clientWidth / 2, own.y + own.h / 2 - box.clientHeight / 2);
  }

  /** Tocar una tabla del diagrama la abre. */
  #jump(e: Event): void {
    const id = e.composedPath().map((n) => (n as HTMLElement).dataset?.['entityId']).find(Boolean);
    if (id && this.#tables.some((t) => t.name === id)) this.#open(id);
  }

  /** Una pieza que aún no ha cargado perdería lo que se le dé: se le entrega cuando exista. */
  #ready(tag: string): boolean {
    if (customElements.get(tag)) return true;
    if (!this.#waiting.has(tag)) {
      this.#waiting.add(tag);
      void customElements.whenDefined(tag).then(() => this.isConnected && this.actualizado());
    }
    return false;
  }

  override actualizado(): void {
    const grid = this.shadowRoot?.querySelector<Grid>('iswc-data-grid');
    if (grid && this.#ready('iswc-data-grid')) {
      grid.loading = this.loading;
      if (this.page !== this.#shown) {
        const same = !!this.#shown && this.#shown.columns.join() === this.page?.columns.join();
        if (!same) {
          grid.hooks = { getRowId: (r: Record<string, unknown>) => r['__row'] };
          grid.columns = (this.page?.columns ?? []).map((field) => ({ field, headerName: field, width: Math.min(260, Math.max(110, field.length * 9 + 50)) }));
          if (!this.#sort) grid.sortModel = [];
        }
        grid.rows = (this.page?.rows ?? []).map((r, i) => ({ ...r, __row: i }));
        this.#shown = this.page;
      }
    }
    const diagram = this.shadowRoot?.querySelector<HTMLElement & { payload: unknown }>('iswd-er-diagram');
    if (!diagram) return void (this.#drawn = '');
    if (!this.#ready('iswd-er-diagram')) return;
    const tables = this.whole ? this.#tables : neighbours(this.#tables, this.table);
    const payload = erPayload(tables, this.whole, this.table);
    const key = JSON.stringify(payload);
    if (key === this.#drawn) return;
    this.#drawn = key;
    clearTimeout(this.#drawing);
    // Dibujar toda la base tarda: primero se ve que se pidió.
    const box = diagram.parentElement;
    box?.toggleAttribute('data-drawing', this.whole);
    this.#drawing = setTimeout(() => {
      diagram.payload = payload;
      box?.removeAttribute('data-drawing');
    }, this.whole ? 60 : 0);
  }

  #columns(t: DbTable) {
    return html`<table class="columns"><thead><tr><th>${this.t('dbColumn')}</th><th>${this.t('dbType')}</th><th>${this.t('dbNotes')}</th></tr></thead><tbody>${t.columns.map((c) => {
      const r = t.relations.find((x) => x.column === c.name);
      return html`<tr><th scope="row">${c.name}</th><td><code>${c.type}</code></td><td>${[c.key ? this.t('dbKey') : '', c.nullable ? this.t('dbNullable') : '', c.secret ? this.t('dbSecret') : ''].filter(Boolean).join(' · ')}${r ? html` <button type="button" class="link" @click=${() => this.#open(r.table)}>${this.t('dbPoints', `${r.table}.${r.targetColumn}`)}</button>` : ''}</td></tr>`;
    })}</tbody></table>`;
  }

  #diagram() {
    const left = this.whole ? new Intl.ListFormat(this.#lang).format(hubs(this.#tables)) : '';
    const alone = !this.whole && neighbours(this.#tables, this.table).length < 2;
    return html`<div class="scope"><button type="button" aria-pressed=${String(!this.whole)} @click=${() => { this.whole = false; }}>${this.t('dbNear')}</button><button type="button" aria-pressed=${String(this.whole)} @click=${() => { this.whole = true; }}>${this.t('dbWhole')}</button><button type="button" ?hidden=${!this.whole} aria-label=${this.t(this.fitted ? 'dbReal' : 'dbFit')} @click=${() => { this.fitted = !this.fitted; this.#fit(); }}><iswc-icon icon=${this.fitted ? 'mdi:magnify-plus-outline' : 'mdi:fit-to-screen-outline'}></iswc-icon></button><small>${alone ? this.t('dbAlone') : this.t('dbDashed')} ${left ? this.t('dbHubs', left) : ''}</small></div>
      <div class="map" data-wait=${this.t('dbDrawing')} ?data-whole=${this.whole} @iswc-render=${() => this.#fit()} @click=${(e: Event) => this.#jump(e)}><iswd-er-diagram part="diagram"></iswd-er-diagram></div>`;
  }

  override render() {
    const own = this.#own;
    const tables = this.#tables.filter((t) => t.name.toLowerCase().includes(this.find.toLowerCase()));
    return html`<section part="base">
      <nav class="tables" part="tables" aria-label=${this.t('dbTables')}>
        <div class="bases" ?hidden=${this.bases.length < 2}>${repetir(this.bases, (b) => b.name, (b) => html`<button type="button" aria-pressed=${String(b.name === this.base)} @click=${() => this.#open(b.tables[0]?.name ?? '', b.name)}>${b.name}<small>${bytesLabel(b.bytes, this.#lang)}</small></button>`)}</div>
        <label class="field"><iswc-icon icon="mdi:magnify"></iswc-icon><input type="search" placeholder=${this.t('dbFind')} aria-label=${this.t('dbFind')} @input=${(e: Event) => { this.find = (e.target as HTMLInputElement).value.trim(); }}></label>
        <ul>${repetir(tables, (t) => t.name, (t) => html`<li><button type="button" aria-current=${String(t.name === this.table)} @click=${() => this.#open(t.name)}><span>${t.name}</span><small>${this.#number(t.rows)}</small></button></li>`)}</ul>
        <p class="none" ?hidden=${tables.length > 0 || !this.find}>${this.t('dbNoTables')}</p>
      </nav>
      <div class="table" part="table">
        <p class="none" ?hidden=${!!own || !this.#tables.length}>${this.t('dbPick')}</p>
        <header ?hidden=${!own}><h3>${own?.name ?? ''}</h3><p>${this.t('dbCount', this.#number(own?.rows ?? 0))}${own?.bytes ? ` · ${bytesLabel(own.bytes, this.#lang)}` : ''}</p>
          <div class="views" role="tablist">${DB_VIEWS.map((v) => html`<button type="button" role="tab" aria-selected=${String(this.view === v)} @click=${() => { this.view = v; }}>${this.t('dbView', v)}</button>`)}</div></header>
        <div class="rows" ?hidden=${!own || this.view !== 'rows'}>
          <label class="field search"><iswc-icon icon="mdi:magnify"></iswc-icon><input type="search" placeholder=${this.t('dbSearch')} aria-label=${this.t('dbSearch')} @input=${(e: Event) => this.#typed(e)}></label>
          <iswc-data-grid part="grid" density="compact" sorting-mode="server" filter-mode="server" disable-multiple-sorting disable-column-filter hide-footer virtualize clipboard @iswc-sort-change=${(e: CustomEvent) => this.#sorted(e)} @iswc-cell-click=${(e: CustomEvent) => this.#pick(e)} @iswc-rows-scroll-end=${() => this.more && !this.loading && this.emit('iswc-db-more', { database: this.base, table: this.table })}></iswc-data-grid>
          <p class="none" ?hidden=${this.loading || !this.page || this.page.rows.length > 0}>${this.t('dbNoRows')}</p>
          <aside class="cell" part="cell" ?hidden=${!this.cell} aria-live="polite"><header><strong>${this.cell?.column ?? ''}</strong><button type="button" @click=${() => void this.#copy()}>${this.t(this.copied ? 'dbCopied' : 'dbCopy')}</button><button type="button" aria-label=${this.t('dbClose')} @click=${() => { this.cell = null; }}><iswc-icon icon="mdi:close"></iswc-icon></button></header><pre>${this.cell?.value ?? ''}</pre></aside>
        </div>
        ${own && this.view === 'columns' ? this.#columns(own) : ''}
        ${own && this.view === 'diagram' ? this.#diagram() : ''}
      </div>
    </section>`;
  }
}

define(IswcDbExplorer, 'IswcDbExplorer');
