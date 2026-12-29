// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * iswdt-panel.ts — el shell de la vista `panel`: indicadores, tabla y metadatos con los componentes
 * de la LIB (`iswc-stat-group`, `iswc-data-grid`, `iswc-meta-list`).
 *
 * La vista `panel` existe para auditar los componentes de datos TOGETOS (visual y funcionalmente),
 * que es lo que no se puede ver en la galeria (donde cada componente va suelto).
 *
 *   <iswdt-panel titulo="Panel de ventas"></iswdt-panel>
 *   <iswdt-panel>
 *     <script type="application/json">{ "titulo": "…", "kpis": [...], "columnas": [...], "filas": [...] }</script>
 *   </iswdt-panel>
 *
 * Los hijos se PIDEN AL LOADER (`static deps`), no se importan: asi el shell no arrastra a los
 * componentes de la LIB y el loader los trae cuando la pagina los necesita. Los datos llegan por la
 * prop `datos` o por el `<script type="application/json">` hijo; en los dos casos se PARSEAN con Zod
 * (`src/js/consts/schemas/panel.schemas.ts`): nunca se castean.
 *
 * CSS parts: panel, cabecera, titulo, kpis, tabla, meta.
 */
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { Componente } from '@jeff-aporta/iswc-base/core/componente.min.mjs';
import '../../../base/props-registro.js';
import { PanelDatosSchema, type PanelDatos, type PanelProps } from '../../../consts/schemas/panel.schemas.js';
import css from 'iswc:css';

/** Los componentes de la LIB que compone el panel: se piden al loader al conectar. */
const DEPS = ['iswc-stat-group', 'iswc-data-grid', 'iswc-meta-list'] as const;

/** Cuánto se espera a los hijos antes de darlos por perdidos (no llegan: se avisa, no se rompe). */
const ESPERA_MS = 3000;

class IswdtPanel extends Componente<PanelProps> {
  static override tag = 'iswdt-panel';
  static override css = css;
  /** Los hijos que el loader trae al conectar. */
  static override deps = [...DEPS];
  /** Solo el titulo se puede poner como atributo: los datos son un objeto (van por la prop o por el JSON hijo). */
  static override observed = ['titulo'];

  #root: ShadowRoot | null = null;

  constructor() {
    super();
    this.#root = this.shadow;
  }

  protected override inicial(): PanelProps {
    return { titulo: '', datos: null };
  }

  /** Los datos: la prop `datos` o, si no hay, el `<script type="application/json">` hijo. */
  #datos(): PanelDatos | null {
    const bruto: unknown = this.props.datos;
    if (bruto && typeof bruto === 'object') {
      const r = PanelDatosSchema.safeParse(bruto);
      return r.success ? r.data : null;
    }
    const fuente = this.querySelector('script[type="application/json"]');
    if (!fuente) return null;
    try {
      const r = PanelDatosSchema.safeParse(JSON.parse(fuente.textContent ?? '{}'));
      return r.success ? r.data : null;
    } catch {
      return null;
    }
  }

  override onConnected(): void {
    super.onConnected();
    void this.#esperarHijos();
  }

  /** Espera a que los componentes de la LIB estén definidos y les pasa sus datos. */
  async #esperarHijos(): Promise<void> {
    const listo = Promise.all(DEPS.map((t) => customElements.whenDefined(t)));
    const espera = new Promise<void>((r) => setTimeout(r, ESPERA_MS));
    await Promise.race([listo, espera]);
    const faltan = DEPS.filter((t) => !customElements.get(t));
    if (faltan.length) console.warn(`[iswdt-panel] no llegaron: ${faltan.join(', ')}`);
    this.#datosAHijo();
  }

  /** Pasa los datos a los hijos (solo si ya estan definidos: si no, se pierden). */
  #datosAHijo(): void {
    const datos = this.#datos();
    if (!datos || !this.#root) return;
    const stat = this.#root.querySelector('iswc-stat-group');
    if (stat && customElements.get('iswc-stat-group')) Object.assign(stat, { props: { items: datos.kpis } });
    const tabla = this.#root.querySelector('iswc-data-grid');
    if (tabla && customElements.get('iswc-data-grid')) Object.assign(tabla, { columns: datos.columnas, rows: datos.filas });
    const meta = this.#root.querySelector('iswc-meta-list');
    if (meta && customElements.get('iswc-meta-list')) Object.assign(meta, { groups: datos.meta });
  }

  protected override pintar(root: ShadowRoot, props: PanelProps): void {
    this.#root = root;
    const datos = this.#datos();
    const titulo = props.titulo || datos?.titulo || '';
    const partes: Node[] = [];

    const cabecera = document.createElement('header');
    cabecera.className = 'cabecera';
    cabecera.part.add('cabecera');
    if (titulo) {
      const h = document.createElement('h2');
      h.className = 'titulo';
      h.part.add('titulo');
      h.textContent = titulo;
      cabecera.append(h);
    }
    partes.push(cabecera);

    if (datos?.kpis.length) {
      const kpis = document.createElement('iswc-stat-group');
      kpis.className = 'kpis';
      kpis.part.add('kpis');
      partes.push(kpis);
    }

    if (datos?.columnas.length) {
      const tabla = document.createElement('iswc-data-grid');
      tabla.className = 'tabla';
      tabla.part.add('tabla');
      partes.push(tabla);
    }

    if (datos?.meta.length) {
      const meta = document.createElement('iswc-meta-list');
      meta.className = 'meta';
      meta.part.add('meta');
      partes.push(meta);
    }

    root.replaceChildren(...partes);
    this.#datosAHijo();
  }
}

define(IswdtPanel, 'IswdtPanel');
