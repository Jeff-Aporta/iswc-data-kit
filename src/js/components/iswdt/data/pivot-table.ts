// @contexto INDICE.md · src/components/data/pivot-table.md
import { emit, IswcElement, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import css from 'iswc:css';
// La tabla dinamica vive en el data-grid: el puente solo la usa.
import './data-grid.js';
import type { PivotTableEventos } from './schemas/pivot-table.schemas.js';

type Row = Record<string, unknown>;

/** Los atributos que la tabla dinamica necesita (los demas se ignoran). */
const ATRIBUTOS: readonly string[] = ['rows', 'cols', 'measure', 'agg', 'format', 'decimals'];

(() => {
  /**
   * <iswc-pivot-table> — PUENTE (11-dic-2026): la tabla dinamica es `<iswc-data-grid mode="pivot">`.
   *
   * Este tag queda como alias de compatibilidad: no tiene logica propia, solo mete un
   * `<iswc-data-grid mode="pivot">` y le pasa los atributos y los datos. Se retira el 31-ene-2027.
   *
   * Atributos
   *   rows    nombre del campo para filas      (requerido)
   *   cols    nombre del campo para columnas   (requerido)
   *   measure nombre del campo a agregar       (default = cuenta filas)
   *   agg     sum (default) | avg | count | min | max
   *   format  es-CO (Intl.NumberFormat locale) — default 'es-CO'
   *   decimals digitos (default 0)
   *
   * Datos
   *   <script type="application/json">[{...}, ...]</script>
   *
   * Eventos
   *   iswc-cell-click    detail: { row, col, value } (la forma de siempre del puente)
   */
  class IswcPivotTable extends IswcElement {
    static override tag = 'iswc-pivot-table';
    static override css = css;
    declare static events: PivotTableEventos;

    #grid: HTMLElement | null = null;

    constructor() {
      super();
      this.shadowRoot!.innerHTML = `
        <div part="base" class="bridge">
          <slot></slot>
        </div>
      `;
    }

    override onConnected() {
      const grid = document.createElement('iswc-data-grid');
      grid.setAttribute('mode', 'pivot');
      // La tabla dinamica avisa con su forma; el puente la vuelve a emitir con la de siempre.
      grid.addEventListener('iswc-cell-click', (event: Event) => {
        event.stopPropagation();
        const detail = (event as CustomEvent<{ rowLabel?: string; colLabel?: string; value?: unknown }>).detail || {};
        emit(this, 'iswc-cell-click', { row: detail.rowLabel ?? '', col: detail.colLabel ?? '', value: detail.value });
      });
      this.shadowRoot!.querySelector('.bridge')!.appendChild(grid);
      this.#grid = grid;
      this.#sync();
    }

    override onAttributeChanged() {
      this.#sync();
    }

    /** Pasa al grid interior los atributos de la tabla dinamica y los datos. */
    #sync() {
      const grid = this.#grid;
      if (!grid) return;
      for (const name of ATRIBUTOS) {
        const value = this.getAttribute(name);
        if (value == null) grid.removeAttribute(name);
        else grid.setAttribute(name, value);
      }
      const data = this.#data();
      if (data) (grid as unknown as { rows: Row[] }).rows = data;
    }

    /** Los datos del `<script type="application/json">` hijo (si hay). */
    #data(): Row[] | null {
      const script = [...this.children].find(
        (c): c is HTMLScriptElement => c.tagName === 'SCRIPT' && /json/i.test((c as HTMLScriptElement).type || ''),
      );
      if (!script) return null;
      try {
        const parsed = JSON.parse(script.textContent || '[]') as unknown;
        return Array.isArray(parsed) ? (parsed as Row[]) : [];
      } catch {
        return [];
      }
    }
  }

  define(IswcPivotTable, 'IswcPivotTable');
})();
