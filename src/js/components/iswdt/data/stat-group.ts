// @contexto INDICE.md · src/components/data/stat-group.md
import { crearNodo } from '@jeff-aporta/iswc-base/core/dom.min.mjs';
import { atributosDe, PropsElement } from '@jeff-aporta/iswc-base/core/props-element.min.mjs';
import { StatGroupItemSchema, StatGroupPropsSchema } from './schemas/stat-group.schemas.js';
import type { StatGroupFiltro, StatGroupItem, StatGroupPeriodo, StatGroupProps } from './schemas/stat-group.schemas.js';
import './stat.js';
import { pedirTag } from '@jeff-aporta/iswc-base/core/pedir-tag.min.mjs';
// Los controles viven en la LIB iswc-ui (protocolo 17): se piden por tag al loader, no se importan por ruta.
void Promise.all(['iswc-grid-layout'].map((t) => pedirTag(t)));
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { formato } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import css from 'iswc:css';

/**
 * <iswc-stat-group> — fila de indicadores: `iswc-stat` en una rejilla que se acomoda al ancho. Con `items: null` pinta
 * esqueletos. Un refresco con los mismos `id` en el mismo orden solo actualiza los atributos: ni repinta ni parpadea.
 *
 * Variante de dashboard: compara cada indicador contra el periodo anterior y respeta el filtro activo
 * (`filtro`: solo se pintan los indicadores de ese filtro; el filtro también puede llegar por el evento
 * `iswc-filtro-cambio` del documento).
 *
 * CSS parts: grupo, cabecera, titulo, periodo, filtro, rejilla, kpi.
 * CSS custom properties: --iswc-stat-group-radius, --iswc-stat-group-border, --iswc-stat-group-tint,
 *   --iswc-stat-group-shadow, --iswc-stat-group-value-font, --iswc-stat-group-value-spacing, --iswc-stat-group-value-glow.
 */

const INICIAL: StatGroupProps = {
  items: null,
  esqueletos: 4,
  comparacion: 'auto',
  periodo: { actual: '', anterior: '' },
  filtro: { id: '', etiqueta: '', valor: '' },
  titulo: '',
};
const CELDAS = 'repeat(auto-fit, minmax(min(100%, 9.5em), 1fr))';

/** El evento con el que la barra de filtros avisa del filtro activo (en el documento). */
export const EVENTO_FILTRO = 'iswc-filtro-cambio';

function aplicar(el: Element, k: StatGroupItem, comparacion: Comparacion): void {
  const atributos = {
    label: k.label,
    value: k.value,
    helper: k.helper,
    icon: k.icon,
    color: k.color,
    trend: comparacion.trend,
    'trend-direction': comparacion.direccion,
    'previous-value': comparacion.previousValue,
    'previous-label': comparacion.previousLabel,
  };
  for (const [nombre, valor] of Object.entries(atributos)) {
    if (!valor) el.removeAttribute(nombre);
    else if (el.getAttribute(nombre) !== valor) el.setAttribute(nombre, valor);
  }
}

/** Lo que se le dice a un `iswc-stat`: la variación, su dirección y el valor del periodo anterior. */
type Comparacion = {
  trend: string;
  direccion: string;
  previousValue: string;
  previousLabel: string;
};

const SIN_COMPARACION: Comparacion = { trend: '', direccion: '', previousValue: '', previousLabel: '' };

/** El filtro activo manda: un indicador de otro filtro no se pinta. */
function delFiltro(k: StatGroupItem, filtro: StatGroupFiltro | null): boolean {
  if (!filtro || !filtro.id) return true;
  if (!k.filtroId) return true;
  return k.filtroId === filtro.id;
}

class IswcStatGroup extends PropsElement<StatGroupProps> {
  static override tag = 'iswc-stat-group';
  static override css = css;
  static override deps = ['iswc-skeleton'];
  static override observed = atributosDe(INICIAL);

  #root: ShadowRoot;

  constructor() {
    super(INICIAL, StatGroupPropsSchema.partial());
    this.#root = this.shadowRoot!;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener(EVENTO_FILTRO, this.#alFiltrar);
  }

  override disconnectedCallback(): void {
    document.removeEventListener(EVENTO_FILTRO, this.#alFiltrar);
    super.disconnectedCallback();
  }

  /** La barra de filtros avisa del filtro activo: el grupo lo adopta y avisa para que recarguen los datos. */
  #alFiltrar = (evento: Event): void => {
    const detalle = (evento as CustomEvent<{ id?: string; etiqueta?: string; valor?: string }>).detail;
    if (!detalle) return;
    this.props = { filtro: { id: detalle.id ?? '', etiqueta: detalle.etiqueta ?? '', valor: detalle.valor ?? '' } };
  };

  protected override pintar(previos: StatGroupProps): void {
    const { items, esqueletos, comparacion: modo, periodo, filtro, titulo } = this.props;
    const visibles = this.#visiblesDe(items, filtro);
    const comparaciones = visibles ? visibles.map((k) => this.#comparacionDe(k, modo, periodo)) : [];
    const grupo = this.#root.querySelector<HTMLElement>('.grupo') ?? crearNodo('div', { class: 'grupo', part: 'grupo' });
    const rejilla = this.#rejilla(visibles, comparaciones, esqueletos);
    const anterior = grupo.firstElementChild;
    const cabeceraPrevia = anterior?.classList.contains('cabecera') ? (anterior as HTMLElement) : null;
    const cabecera = this.#cabecera(cabeceraPrevia, titulo, periodo, filtro);
    grupo.replaceChildren(...(cabecera ? [cabecera, rejilla] : [rejilla]));
    if (!grupo.isConnected) this.#root.replaceChildren(grupo);
    this.setAttribute('role', 'group');
    this.setAttribute('aria-label', titulo || this.t('indicadores'));
    if (this.#cambioDeContexto(previos)) this.#avisa();
  }

  /** Los indicadores visibles: los del filtro activo, con los datos normalizados. */
  #visiblesDe(valor: StatGroupItem[] | null, filtro: StatGroupFiltro | null): StatGroupItem[] | null {
    if (valor === null) return null;
    const bruto: unknown = valor;
    let lista: StatGroupItem[];
    try {
      lista = typeof bruto === 'string' ? StatGroupItemSchema.array().parse(JSON.parse(bruto)) : StatGroupItemSchema.array().parse(bruto);
    } catch {
      return null;
    }
    return lista.filter((k) => delFiltro(k, filtro));
  }

  /** La rejilla de indicadores: si los `id` no cambian, solo se actualizan los atributos (ni repinta ni parpadea). */
  #rejilla(visibles: StatGroupItem[] | null, comparaciones: Comparacion[], esqueletos: number): HTMLElement {
    const rejilla = this.#root.querySelector<HTMLElement>('.rejilla');
    if (!visibles) {
      const celdas = Array.from({ length: esqueletos }, () => crearNodo('iswc-skeleton', { class: 'esqueleto' }));
      const nueva = crearNodo('iswc-grid-layout', { class: 'rejilla', part: 'rejilla', cells: CELDAS, 'aria-busy': 'true' }, ...celdas);
      return nueva;
    }
    const stats = [...(rejilla?.querySelectorAll<HTMLElement>('.kpi') ?? [])];
    if (rejilla && stats.length === visibles.length && stats.every((s, i) => s.dataset.id === visibles[i]!.id)) {
      visibles.forEach((k, i) => aplicar(stats[i]!, k, comparaciones[i]!));
      rejilla.setAttribute('aria-busy', 'false');
      return rejilla;
    }
    const celdas = visibles.map((k, i) => {
      const stat = crearNodo('iswc-stat', { class: 'kpi', part: 'kpi', 'data-id': k.id });
      aplicar(stat, k, comparaciones[i]!);
      return stat;
    });
    return crearNodo('iswc-grid-layout', { class: 'rejilla', part: 'rejilla', cells: CELDAS, 'aria-busy': 'false' }, ...celdas);
  }

  /** El encabezado: título, periodo actual y el filtro activo (lo que se está mirando). */
  #cabecera(existente: HTMLElement | null, titulo: string, periodo: StatGroupPeriodo | null, filtro: StatGroupFiltro | null): HTMLElement | null {
    const filtroTexto = filtro ? (filtro.etiqueta && filtro.valor ? `${filtro.etiqueta}: ${filtro.valor}` : filtro.etiqueta || filtro.valor) : '';
    const periodoTexto = periodo?.actual ?? '';
    if (!titulo && !filtroTexto && !periodoTexto) return null;
    const cabecera = existente ?? crearNodo('div', { class: 'cabecera', part: 'cabecera', 'aria-live': 'polite' });
    this.#textoEn(cabecera, 'titulo', titulo);
    this.#textoEn(cabecera, 'periodo', periodoTexto);
    this.#textoEn(cabecera, 'filtro', filtroTexto);
    return cabecera;
  }

  /** Un texto del encabezado: se crea la primera vez y después solo se actualiza. */
  #textoEn(cabecera: HTMLElement, clase: string, texto: string): void {
    let nodo = cabecera.querySelector<HTMLElement>(`.${clase}`);
    if (!nodo) {
      nodo = crearNodo('span', { class: clase, part: clase });
      cabecera.appendChild(nodo);
    }
    nodo.textContent = texto;
    nodo.hidden = !texto;
  }

  /** La variación contra el periodo anterior: la cifra, su dirección y el valor previo. */
  #comparacionDe(k: StatGroupItem, modo: StatGroupProps['comparacion'], periodo: StatGroupPeriodo | null): Comparacion {
    const trendPropio = k.trend ? k.trend : '';
    const direccionPropia = k.trendDirection ? k.trendDirection : '';
    if (modo === 'ninguna') return { ...SIN_COMPARACION, trend: trendPropio, direccion: direccionPropia };
    const anterior = periodo?.anterior ?? '';
    const hayNumero = k.actual !== null && k.previous !== null && k.previous !== 0;
    const previousValue = k.previousValue || (k.previous !== null ? this.#numero(k.previous) : '');
    let trend = trendPropio;
    let direccion = direccionPropia;
    if (!trend && hayNumero) {
      const variacion = (k.actual! - k.previous!) / Math.abs(k.previous!);
      trend = this.#porcentaje(variacion);
      direccion = variacion > 0 ? 'up' : variacion < 0 ? 'down' : 'flat';
    }
    const muestraAnterior = modo === 'periodo' || !!previousValue;
    return {
      trend,
      direccion,
      previousValue: muestraAnterior ? previousValue : '',
      previousLabel: muestraAnterior ? anterior : '',
    };
  }

  #numero(valor: number): string {
    return formato('number', this.locale, { maximumFractionDigits: 2 }).format(valor);
  }

  #porcentaje(valor: number): string {
    return formato('number', this.locale, { style: 'percent', maximumFractionDigits: 1 }).format(valor);
  }

  /** ¿Cambió el contexto (el filtro o el periodo)? Entonces la app tiene que recargar los datos. */
  #cambioDeContexto(previos: StatGroupProps): boolean {
    if (JSON.stringify(previos.filtro ?? null) !== JSON.stringify(this.props.filtro ?? null)) return true;
    if (JSON.stringify(previos.periodo ?? null) !== JSON.stringify(this.props.periodo ?? null)) return true;
    return false;
  }

  /** Avisa de que el filtro o el periodo cambiaron: quien lo escucha recarga los indicadores. */
  #avisa(): void {
    this.dispatchEvent(new CustomEvent('iswc-stat-group-cambio', {
      detail: { filtro: this.props.filtro ?? null, periodo: this.props.periodo ?? null, comparacion: this.props.comparacion },
      bubbles: true,
      composed: true,
    }));
  }
}

define(IswcStatGroup, 'IswcStatGroup');
