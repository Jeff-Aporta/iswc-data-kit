// @contexto INDICE.md · src/components/data/kpi-dashboard.md
import { emit, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { pedirTag } from '@jeff-aporta/iswc-base/core/pedir-tag.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { crearNodo } from '@jeff-aporta/iswc-base/core/dom.min.mjs';
import { atributosDe, PropsElement } from '@jeff-aporta/iswc-base/core/props-element.min.mjs';
import { KpiDashboardItemSchema, KpiDashboardPropsSchema } from './schemas/kpi-dashboard.schemas.js';
import type { KpiDashboardEventos, KpiDashboardFiltro, KpiDashboardItem, KpiDashboardPeriodo, KpiDashboardProps } from './schemas/kpi-dashboard.schemas.js';
import { comparacionDe } from './utils/comparacion.js';
import type { Comparacion } from './utils/comparacion.js';
import './stat.js';
import '../../iswd/charts/sparkline.js';
import css from 'iswc:css';

// La rejilla (el armazón del kit) se pide por tag al loader, no se importa por ruta.
void Promise.all(['iswc-grid-layout'].map((t) => pedirTag(t)));

// Los textos del componente, en su propio diccionario (el del kit los resuelve por idioma).
registrarTerminos('es', {
  kpiDashboardIndicadores: 'Indicadores',
  kpiDashboardVariacion: 'Variación contra el periodo anterior',
});

/**
 * <iswc-kpi-dashboard> — tablero de indicadores: una fila de KPIs con la variación contra el periodo anterior
 * y un gráfico por indicador.
 *
 * Cada celda es un `iswc-stat` (la cifra y su variación) con un `iswc-sparkline` (el gráfico de la serie).
 * Con `items: null` pinta esqueletos. Un refresco con los mismos `id` en el mismo orden solo actualiza los
 * atributos: ni repinta ni parpadea.
 *
 * Respeta el filtro activo (el que avisa `iswc-report-filters` con `iswc-filtro-cambio` en el documento) y
 * avisa con `iswc-kpi-dashboard-cambio` cuando el filtro o el periodo cambian.
 *
 * CSS parts: tablero, cabecera, titulo, periodo, filtro, rejilla, celda, grafico.
 * CSS custom properties: --iswc-kpi-dashboard-radius, --iswc-kpi-dashboard-border, --iswc-kpi-dashboard-gap,
 *   --iswc-kpi-dashboard-chart-height.
 */

/** El evento con el que la barra de filtros avisa del filtro activo (en el documento). */
export const EVENTO_FILTRO = 'iswc-filtro-cambio';

const INICIAL: KpiDashboardProps = {
  items: null,
  esqueletos: 4,
  comparacion: 'auto',
  periodo: null,
  filtro: null,
  grafico: 'sparkline',
  titulo: '',
};
const CELDAS = 'repeat(auto-fit, minmax(min(100%, 11em), 1fr))';

/** El filtro activo manda: un indicador de otro filtro no se pinta. */
const delFiltro = (k: KpiDashboardItem, filtro: KpiDashboardFiltro | null): boolean => {
  if (!filtro || !filtro.id) return true;
  if (!k.filtroId) return true;
  return k.filtroId === filtro.id;
};

/** La tendencia del gráfico: el color sigue a la dirección de la variación. */
const tendenciaDe = (comparacion: Comparacion): string => {
  if (comparacion.direccion === 'up') return 'positive';
  if (comparacion.direccion === 'down') return 'negative';
  if (comparacion.direccion === 'flat') return 'neutral';
  return '';
};

/** La serie del gráfico, como la lee el `iswc-sparkline` (valores separados por espacios). */
const serieDe = (k: KpiDashboardItem): string => k.serie.map((v) => String(v)).join(' ');

class IswcKpiDashboard extends PropsElement<KpiDashboardProps> {
  static override tag = 'iswc-kpi-dashboard';
  static override css = css;
  static override deps = ['iswc-skeleton'];
  static override observed = atributosDe(INICIAL);
  declare static events: KpiDashboardEventos;

  #root: ShadowRoot;

  constructor() {
    super(INICIAL, KpiDashboardPropsSchema.partial());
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

  /** La barra de filtros avisa del filtro activo: el tablero lo adopta y avisa para que recarguen los datos. */
  #alFiltrar = (evento: Event): void => {
    const detalle = (evento as CustomEvent<{ id?: string; etiqueta?: string; valor?: string }>).detail;
    if (!detalle) return;
    this.props = { filtro: { id: detalle.id ?? '', etiqueta: detalle.etiqueta ?? '', valor: detalle.valor ?? '' } };
  };

  protected override pintar(previos: KpiDashboardProps): void {
    const { items, esqueletos, comparacion: modo, periodo, filtro, grafico, titulo } = this.props;
    const visibles = this.#visiblesDe(items, filtro);
    const comparaciones = visibles ? visibles.map((k) => comparacionDe(k, modo, periodo, this.locale)) : [];
    const tablero = this.#root.querySelector<HTMLElement>('.tablero') ?? crearNodo('div', { class: 'tablero', part: 'tablero' });
    const anterior = tablero.firstElementChild;
    const cabeceraPrevia = anterior?.classList.contains('cabecera') ? (anterior as HTMLElement) : null;
    const cabecera = this.#cabecera(cabeceraPrevia, titulo, periodo, filtro);
    const rejilla = this.#rejilla(visibles, comparaciones, esqueletos, grafico);
    tablero.replaceChildren(...(cabecera ? [cabecera, rejilla] : [rejilla]));
    if (!tablero.isConnected) this.#root.replaceChildren(tablero);
    this.setAttribute('role', 'group');
    this.setAttribute('aria-label', titulo || this.t('kpiDashboardIndicadores'));
    if (this.#cambioDeContexto(previos)) this.#avisa();
  }

  /** Los indicadores visibles: los del filtro activo, con los datos normalizados. */
  #visiblesDe(valor: KpiDashboardItem[] | null, filtro: KpiDashboardFiltro | null): KpiDashboardItem[] | null {
    if (valor === null) return null;
    const bruto: unknown = valor;
    let lista: KpiDashboardItem[];
    try {
      lista = typeof bruto === 'string' ? KpiDashboardItemSchema.array().parse(JSON.parse(bruto)) : KpiDashboardItemSchema.array().parse(bruto);
    } catch {
      return null;
    }
    return lista.filter((k) => delFiltro(k, filtro));
  }

  /** La rejilla de indicadores: si los `id` no cambian, solo se actualizan los atributos (ni repinta ni parpadea). */
  #rejilla(visibles: KpiDashboardItem[] | null, comparaciones: Comparacion[], esqueletos: number, grafico: KpiDashboardProps['grafico']): HTMLElement {
    const rejilla = this.#root.querySelector<HTMLElement>('.rejilla');
    if (!visibles) {
      const celdas = Array.from({ length: esqueletos }, () => crearNodo('iswc-skeleton', { class: 'esqueleto' }));
      const nueva = crearNodo('iswc-grid-layout', { class: 'rejilla', part: 'rejilla', cells: CELDAS, 'aria-busy': 'true' }, ...celdas);
      return nueva;
    }
    const celdas = [...(rejilla?.querySelectorAll<HTMLElement>('.celda') ?? [])];
    if (rejilla && celdas.length === visibles.length && celdas.every((c, i) => c.dataset.id === visibles[i]!.id)) {
      visibles.forEach((k, i) => this.#actualizarCelda(celdas[i]!, k, comparaciones[i]!, grafico));
      rejilla.setAttribute('aria-busy', 'false');
      return rejilla;
    }
    const nuevas = visibles.map((k, i) => this.#celda(k, comparaciones[i]!, grafico));
    return crearNodo('iswc-grid-layout', { class: 'rejilla', part: 'rejilla', cells: CELDAS, 'aria-busy': 'false' }, ...nuevas);
  }

  /** La celda de un indicador: la cifra con su variación y el gráfico de la serie. */
  #celda(k: KpiDashboardItem, comparacion: Comparacion, grafico: KpiDashboardProps['grafico']): HTMLElement {
    const celda = crearNodo('div', { class: 'celda', part: 'celda', 'data-id': k.id });
    const stat = crearNodo('iswc-stat', { class: 'kpi' });
    this.#aplicarStat(stat, k, comparacion);
    celda.appendChild(stat);
    if (grafico !== 'ninguno') celda.appendChild(this.#grafico(k, comparacion, grafico));
    return celda;
  }

  /** Actualiza la celda que ya está en la pantalla (sin rehacerla). */
  #actualizarCelda(celda: HTMLElement, k: KpiDashboardItem, comparacion: Comparacion, grafico: KpiDashboardProps['grafico']): void {
    const stat = celda.querySelector<HTMLElement>('iswc-stat');
    if (stat) this.#aplicarStat(stat, k, comparacion);
    const hayGrafico = grafico !== 'ninguno';
    const actual = celda.querySelector<HTMLElement>('iswc-sparkline');
    if (hayGrafico && actual) this.#aplicarGrafico(actual, k, comparacion, grafico);
    else if (hayGrafico && !actual) celda.appendChild(this.#grafico(k, comparacion, grafico));
    else if (!hayGrafico && actual) actual.remove();
  }

  /** Lo que se le dice al `iswc-stat`: la cifra, la variación y el valor del periodo anterior. */
  #aplicarStat(stat: HTMLElement, k: KpiDashboardItem, comparacion: Comparacion): void {
    const atributos: Record<string, string> = {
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
      if (!valor) stat.removeAttribute(nombre);
      else if (stat.getAttribute(nombre) !== valor) stat.setAttribute(nombre, valor);
    }
  }

  /** El gráfico del indicador: el `iswc-sparkline` con la serie y el color de la variación. */
  #grafico(k: KpiDashboardItem, comparacion: Comparacion, grafico: KpiDashboardProps['grafico']): HTMLElement {
    const linea = crearNodo('iswc-sparkline', { class: 'grafico', part: 'grafico' });
    this.#aplicarGrafico(linea, k, comparacion, grafico);
    return linea;
  }

  /** Los atributos del gráfico: la serie, su nombre y la tendencia (el color). */
  #aplicarGrafico(linea: HTMLElement, k: KpiDashboardItem, comparacion: Comparacion, grafico: KpiDashboardProps['grafico']): void {
    const serie = serieDe(k);
    // El alto del grafico lo pide el tablero (el `iswc-sparkline` trae el suyo por defecto).
    const estilo = 'inline-size:100%;block-size:var(--iswc-kpi-dashboard-chart-height, 2.5em)';
    if (linea.getAttribute('style') !== estilo) linea.setAttribute('style', estilo);
    if (linea.getAttribute('data') !== serie) linea.setAttribute('data', serie);
    const etiqueta = k.serieLabel || k.label;
    if (linea.getAttribute('label') !== etiqueta) linea.setAttribute('label', etiqueta);
    const tipo = grafico === 'bar' ? 'bar' : 'line';
    if (linea.getAttribute('type') !== tipo) linea.setAttribute('type', tipo);
    const tendencia = tendenciaDe(comparacion);
    if (!tendencia) linea.removeAttribute('trend');
    else if (linea.getAttribute('trend') !== tendencia) linea.setAttribute('trend', tendencia);
  }

  /** El encabezado: título, periodo actual y el filtro activo (lo que se está mirando). */
  #cabecera(existente: HTMLElement | null, titulo: string, periodo: KpiDashboardPeriodo | null, filtro: KpiDashboardFiltro | null): HTMLElement | null {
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

  /** ¿Cambió el contexto (el filtro o el periodo)? Entonces la app tiene que recargar los datos. */
  #cambioDeContexto(previos: KpiDashboardProps): boolean {
    if (JSON.stringify(previos.filtro ?? null) !== JSON.stringify(this.props.filtro ?? null)) return true;
    if (JSON.stringify(previos.periodo ?? null) !== JSON.stringify(this.props.periodo ?? null)) return true;
    return false;
  }

  /** Avisa de que el filtro o el periodo cambiaron: quien lo escucha recarga los indicadores. */
  #avisa(): void {
    emit(this, 'iswc-kpi-dashboard-cambio', {
      filtro: this.props.filtro ?? null,
      periodo: this.props.periodo ?? null,
      comparacion: this.props.comparacion,
    });
  }
}

define(IswcKpiDashboard, 'IswcKpiDashboard');
