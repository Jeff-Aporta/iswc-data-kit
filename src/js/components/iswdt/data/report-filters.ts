// @contexto INDICE.md · src/components/data/report-filters.md
import { emit, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { pedirTag } from '@jeff-aporta/iswc-base/core/pedir-tag.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { crearNodo as createNode } from '@jeff-aporta/iswc-base/core/dom.min.mjs';
import { atributosDe, PropsElement } from '@jeff-aporta/iswc-base/core/props-element.min.mjs';
import { ReportFiltersPropsSchema } from './schemas/report-filters.schemas.js';
import type { ReportAplicado, ReportFiltersEvents, ReportFiltersProps, ReportOption, ReportPeriod } from './schemas/report-filters.schemas.js';
import css from 'iswc:css';

// Los controles viven en la LIB iswc-ui (protocolo 17): se piden por tag al loader, no se importan por ruta.
// El popover es del kit: es la capa flotante donde vive el calendario, para que no empuje la barra.
void Promise.all(['iswc-select', 'iswc-option', 'iswc-date-range-picker', 'iswc-button', 'iswc-popover'].map((t) => pedirTag(t)));

// Los textos del componente, en su propio diccionario (el del kit los resuelve por idioma).
registrarTerminos('es', {
  reportFiltersTitulo: 'Filtros',
  reportFiltersPeriodo: 'Periodo',
  reportFiltersRango: 'Rango de fechas',
  reportFiltersLocal: 'Local',
  reportFiltersCanal: 'Canal',
  reportFiltersUsuario: 'Usuario',
  reportFiltersTurno: 'Turno',
  reportFiltersTodos: 'Todos',
  reportFiltersLimpiar: 'Limpiar',
  reportFiltersSinFiltros: 'Sin filtros',
  reportFiltersSinRango: 'Sin rango',
  reportFiltersPeriodoHoy: 'Hoy',
  reportFiltersPeriodo7d: 'Últimos 7 días',
  reportFiltersPeriodo30d: 'Últimos 30 días',
  reportFiltersPeriodoMes: 'Este mes',
  reportFiltersPeriodoAnio: 'Este año',
  reportFiltersPeriodoPersonal: 'Personalizado',
  reportFiltersCantidad: (n: unknown) => `${String(n)} filtro${Number(n) === 1 ? '' : 's'} aplicado${Number(n) === 1 ? '' : 's'}`,
  reportFiltersAplicado: (etiqueta: unknown, valor: unknown) => `${String(etiqueta)}: ${String(valor)}`,
});

/**
 * <iswc-report-filters> — barra de filtros de los reportes: rango de fechas, local, canal, usuario y turno.
 *
 * Emite `iswc-report-filters-change` con el CONJUNTO de filtros aplicados (los que tienen valor), y avisa en el
 * documento con `iswc-filtro-cambio` (lo que escucha `iswc-stat-group`).
 *
 * CSS parts: barra, campo, resumen.
 * CSS custom properties: --iswc-report-filters-radius, --iswc-report-filters-border, --iswc-report-filters-gap.
 */

/** Valor centinela del desplegable: "todos" (el `iswc-select` no admite valor vacío). */
const TODOS = '__todos__';

/** Los periodos cortos que el componente sabe calcular. */
const PERIODOS: { id: ReportPeriod; texto: string }[] = [
  { id: 'hoy', texto: 'reportFiltersPeriodoHoy' },
  { id: '7d', texto: 'reportFiltersPeriodo7d' },
  { id: '30d', texto: 'reportFiltersPeriodo30d' },
  { id: 'mes', texto: 'reportFiltersPeriodoMes' },
  { id: 'anio', texto: 'reportFiltersPeriodoAnio' },
  { id: 'personal', texto: 'reportFiltersPeriodoPersonal' },
];

/** Las dimensiones del filtro (local, canal, usuario y turno): su clave, su etiqueta y sus atributos. */
const DIMENSIONES: { clave: 'local' | 'canal' | 'usuario' | 'turno'; etiqueta: string; ids: string; labels: string }[] = [
  { clave: 'local', etiqueta: 'reportFiltersLocal', ids: 'locales', labels: 'localLabels' },
  { clave: 'canal', etiqueta: 'reportFiltersCanal', ids: 'canales', labels: 'canalLabels' },
  { clave: 'usuario', etiqueta: 'reportFiltersUsuario', ids: 'usuarios', labels: 'usuarioLabels' },
  { clave: 'turno', etiqueta: 'reportFiltersTurno', ids: 'turnos', labels: 'turnoLabels' },
];

const INICIAL: ReportFiltersProps = {
  titulo: 'Filtros',
  periodo: '30d',
  desde: '',
  hasta: '',
  locales: '',
  localLabels: '',
  canales: '',
  canalLabels: '',
  usuarios: '',
  usuarioLabels: '',
  turnos: '',
  turnoLabels: '',
  valores: '',
};

/** Una fecha en ISO local (`aaaa-mm-dd`): sin desplazamiento de zona horaria. */
const isoDe = (fecha: Date): string => `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;

/** El rango de fechas de un periodo corto (hoy es el día 0). */
const rangoDePeriodo = (periodo: ReportPeriod, hoy: Date): { desde: string; hasta: string } => {
  const hasta = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  const desde = new Date(hasta);
  if (periodo === 'hoy') return { desde: isoDe(hasta), hasta: isoDe(hasta) };
  if (periodo === '7d') desde.setDate(desde.getDate() - 6);
  else if (periodo === '30d') desde.setDate(desde.getDate() - 29);
  else if (periodo === 'mes') desde.setDate(1);
  else if (periodo === 'anio') {
    desde.setMonth(0);
    desde.setDate(1);
  } else return { desde: '', hasta: '' };
  return { desde: isoDe(desde), hasta: isoDe(hasta) };
};

/** Las opciones de una dimensión: los ids con su nombre visible (si no hay nombre, el id). */
const optionsOf = (ids: string, labels: string): ReportOption[] => {
  const listaIds = ids.split(',').map((s) => s.trim()).filter((s) => s !== '');
  const listaLabels = labels.split(',').map((s) => s.trim());
  return listaIds.map((id, i) => ({ id, label: listaLabels[i] ?? id }));
};

/** Los valores iniciales (`"local=l1,canal=pos"`): un valor por clave. */
const valoresDe = (texto: string): Record<string, string> => {
  const salida: Record<string, string> = {};
  for (const trozo of texto.split(',')) {
    const [clave, ...resto] = trozo.split('=');
    const valor = resto.join('=').trim();
    if (!clave || !valor) continue;
    salida[clave.trim()] = valor;
  }
  return salida;
};

class IswcReportFilters extends PropsElement<ReportFiltersProps> {
  static override tag = 'iswc-report-filters';
  static override css = css;
  static override observed = atributosDe(INICIAL);
  declare static events: ReportFiltersEvents;

  #root: ShadowRoot;
  /** El conjunto de filtros aplicado (la verdad del componente). */
  #filtros: ReportFiltersEvents['iswc-report-filters-change']['filtros'] = {
    rango: { desde: '', hasta: '' },
    periodo: '30d',
    local: '',
    canal: '',
    usuario: '',
    turno: '',
  };
  /** Los controles ya pintados (se actualizan en vez de rehacerse, para no perder el foco). */
  #controles: { periodo?: HTMLElement; rango?: HTMLElement; rangoDisparador?: HTMLElement; limpiar?: HTMLElement; resumen?: HTMLElement; dimensiones: Map<string, { campo: HTMLElement; select: HTMLElement }> } = { dimensiones: new Map() };
  #pintado = false;

  constructor() {
    super(INICIAL, ReportFiltersPropsSchema.partial());
    this.#root = this.shadowRoot!;
  }

  /** El conjunto de filtros aplicado (solo lectura). */
  get filtros(): Readonly<ReportFiltersEvents['iswc-report-filters-change']['filtros']> {
    return this.#filtros;
  }

  protected override pintar(previos: ReportFiltersProps): void {
    const primera = !this.#pintado;
    const antes = JSON.stringify(this.#filtros);
    if (primera) this.#estadoInicial();
    else this.#estadoDeProps(previos);
    if (primera) {
      this.#pintado = true;
      this.#construir();
      queueMicrotask(() => this.#avisa());
      return;
    }
    if (this.#opcionesCambiaron(previos)) this.#pintarDesplegables();
    this.#actualizarControles();
    if (JSON.stringify(this.#filtros) !== antes) this.#avisa();
  }

  /** El estado inicial: el periodo (o el rango dado), con los valores iniciales de cada dimensión. */
  #estadoInicial(): void {
    const { periodo, desde, hasta, valores } = this.props;
    const iniciales = valoresDe(valores);
    const rango = periodo === 'personal' || desde || hasta ? { desde, hasta } : rangoDePeriodo(periodo, new Date());
    this.#filtros = {
      rango,
      periodo,
      local: iniciales.local ?? '',
      canal: iniciales.canal ?? '',
      usuario: iniciales.usuario ?? '',
      turno: iniciales.turno ?? '',
    };
  }

  /** Los props que cambian el estado: el periodo, el rango y los valores iniciales. */
  #estadoDeProps(previos: ReportFiltersProps): void {
    const { periodo, desde, hasta, valores } = this.props;
    if (periodo === previos.periodo && desde === previos.desde && hasta === previos.hasta && valores === previos.valores) return;
    const iniciales = valoresDe(valores);
    const rango = periodo === 'personal' || desde || hasta
      ? { desde: desde || this.#filtros.rango.desde, hasta: hasta || this.#filtros.rango.hasta }
      : rangoDePeriodo(periodo, new Date());
    this.#filtros = {
      rango,
      periodo,
      local: iniciales.local ?? this.#filtros.local,
      canal: iniciales.canal ?? this.#filtros.canal,
      usuario: iniciales.usuario ?? this.#filtros.usuario,
      turno: iniciales.turno ?? this.#filtros.turno,
    };
  }

  /** ¿Cambiaron las opciones de alguna dimensión (sus ids o sus nombres)? */
  #opcionesCambiaron(previos: ReportFiltersProps): boolean {
    return DIMENSIONES.some((dim) => String(this.props[dim.ids as keyof ReportFiltersProps]) !== String(previos[dim.ids as keyof ReportFiltersProps])
      || String(this.props[dim.labels as keyof ReportFiltersProps]) !== String(previos[dim.labels as keyof ReportFiltersProps]));
  }

  /** La barra: los controles (periodo, rango y una dimensión por cada una), el botón de limpiar y el resumen. */
  #construir(): void {
    const barra = createNode('div', { class: 'barra', part: 'barra', role: 'group' });
    barra.setAttribute('aria-label', this.props.titulo || this.t('reportFiltersTitulo'));

    const periodo = createNode('iswc-select', { class: 'periodo', name: 'periodo', label: this.t('reportFiltersPeriodo') });
    for (const p of PERIODOS) periodo.appendChild(createNode('iswc-option', { value: p.id }, this.t(p.texto)));
    periodo.addEventListener('iswc-change', this.#alPeriodo);
    this.#controles.periodo = periodo;
    barra.appendChild(createNode('div', { class: 'campo', part: 'campo' }, periodo));

    // El rango: un boton (el disparador) y el calendario dentro de un popover del kit, que es una capa
    // flotante: el calendario no empuja la barra ni la pagina.
    const disparador = createNode('iswc-button', { class: 'rango-disparador', id: 'rango-disparador', variant: 'outlined', color: 'neutral' });
    disparador.appendChild(document.createTextNode(this.t('reportFiltersSinRango')));
    const rango = createNode('iswc-date-range-picker', { class: 'rango', name: 'rango' });
    rango.setAttribute('aria-label', this.t('reportFiltersRango'));
    rango.addEventListener('iswc-change', this.#alRango);
    // El calendario se ve de UN mes en pantallas estrechas (a 390 px el de dos meses no cabe bajo el
    // campo) y de dos en las anchas: el alto lo toma el propio calendario, aqui solo se le pide el alto.
    const mesesVisibles = window.innerWidth <= 480 ? 1 : 2;
    rango.style.setProperty('--iswc-date-range-picker-height', `calc(var(--iswc-month-h, 19.5em) * ${mesesVisibles})`);
    // El calendario abre DEBAJO del campo: con el volteo del popover se iba a la derecha (el volteo elige
    // el lado con mas hueco y ahi el alto es toda la ventana) y a 390 px se estrujaba.
    const popover = createNode('iswc-popover', { class: 'rango-popover', for: 'rango-disparador', placement: 'bottom-start', flip: 'false', shift: true });
    popover.appendChild(rango);
    this.#controles.rango = rango;
    this.#controles.rangoDisparador = disparador;
    barra.appendChild(createNode('div', { class: 'campo campo-rango', part: 'campo' },
      createNode('span', { class: 'etiqueta' }, this.t('reportFiltersRango')),
      disparador,
      popover));

    const limpiar = createNode('iswc-button', { class: 'limpiar', 'data-action': 'clear', variant: 'soft', color: 'neutral' }, this.t('reportFiltersLimpiar'));
    limpiar.addEventListener('click', this.#alLimpiar);
    this.#controles.limpiar = limpiar;
    barra.appendChild(limpiar);

    const resumen = createNode('p', { class: 'resumen', part: 'resumen', 'aria-live': 'polite' });
    this.#controles.resumen = resumen;
    barra.appendChild(resumen);

    this.#root.replaceChildren(barra);
    this.#pintarDesplegables();
    this.#actualizarControles();
  }

  /** Un desplegable por dimensión (solo si hay opciones): se rehace si cambian sus opciones. */
  #pintarDesplegables(): void {
    for (const dim of DIMENSIONES) {
      const opciones = optionsOf(String(this.props[dim.ids as keyof ReportFiltersProps]), String(this.props[dim.labels as keyof ReportFiltersProps]));
      const previo = this.#controles.dimensiones.get(dim.clave);
      if (!opciones.length) {
        previo?.campo.remove();
        this.#controles.dimensiones.delete(dim.clave);
        continue;
      }
      const select = createNode('iswc-select', { class: `dim dim-${dim.clave}`, name: dim.clave, label: this.t(dim.etiqueta) });
      select.appendChild(createNode('iswc-option', { value: TODOS }, this.t('reportFiltersTodos')));
      for (const opcion of opciones) select.appendChild(createNode('iswc-option', { value: opcion.id }, opcion.label));
      select.addEventListener('iswc-change', this.#alDimension);
      if (previo) {
        previo.campo.replaceChildren(select);
        previo.select = select;
        continue;
      }
      const campo = createNode('div', { class: 'campo', part: 'campo' }, select);
      this.#controles.dimensiones.set(dim.clave, { campo, select });
      const barra = this.#root.querySelector('.barra');
      barra?.insertBefore(campo, this.#controles.limpiar ?? null);
    }
  }

  /** Los controles reflejan el estado (sin rehacerlos: el foco no se pierde). */
  #actualizarControles(): void {
    const { rango, periodo } = this.#filtros;
    this.#controles.periodo?.setAttribute('value', periodo);
    const valorRango = rango.desde && rango.hasta ? `${rango.desde}/${rango.hasta}` : '';
    if (valorRango) this.#controles.rango?.setAttribute('value', valorRango);
    else this.#controles.rango?.removeAttribute('value');
    const textoRango = rango.desde && rango.hasta ? `${rango.desde} - ${rango.hasta}` : this.t('reportFiltersSinRango');
    this.#controles.rangoDisparador?.setAttribute('aria-label', `${this.t('reportFiltersRango')}: ${textoRango}`);
    if (this.#controles.rangoDisparador) {
      this.#controles.rangoDisparador.textContent = textoRango;
      // Sin rango el disparador es un placeholder (gris); con rango, el valor va en el color normal.
      if (rango.desde && rango.hasta) this.#controles.rangoDisparador.removeAttribute('data-vacio');
      else this.#controles.rangoDisparador.setAttribute('data-vacio', '');
    }
    for (const dim of DIMENSIONES) {
      const control = this.#controles.dimensiones.get(dim.clave);
      if (!control) continue;
      const valor = this.#filtros[dim.clave];
      control.select.setAttribute('value', valor || TODOS);
    }
    if (this.#controles.resumen) this.#controles.resumen.textContent = this.#textoResumen();
  }

  /** El resumen: cuántos filtros hay y cuáles son. */
  #textoResumen(): string {
    const aplicados = this.#aplicados();
    if (!aplicados.length) return this.t('reportFiltersSinFiltros');
    const lista = aplicados.map((a) => this.t('reportFiltersAplicado', a.etiqueta, a.texto)).join(' · ');
    return `${this.t('reportFiltersCantidad', aplicados.length)} · ${lista}`;
  }

  /** Los filtros con valor (el rango cuenta si tiene alguna fecha). */
  #aplicados(): ReportAplicado[] {
    const { rango } = this.#filtros;
    const aplicados: ReportAplicado[] = [];
    if (rango.desde || rango.hasta) {
      aplicados.push({ clave: 'rango', etiqueta: this.t('reportFiltersRango'), valor: `${rango.desde}/${rango.hasta}`, texto: `${rango.desde} - ${rango.hasta}` });
    }
    for (const dim of DIMENSIONES) {
      const valor = this.#filtros[dim.clave];
      if (!valor) continue;
      aplicados.push({ clave: dim.clave, etiqueta: this.t(dim.etiqueta), valor, texto: this.#textoDe(dim.clave, valor) });
    }
    return aplicados;
  }

  /** El nombre visible de un valor de una dimensión (si no está, el id). */
  #textoDe(clave: string, valor: string): string {
    const dim = DIMENSIONES.find((d) => d.clave === clave);
    if (!dim) return valor;
    const opciones = optionsOf(String(this.props[dim.ids as keyof ReportFiltersProps]), String(this.props[dim.labels as keyof ReportFiltersProps]));
    return opciones.find((o) => o.id === valor)?.label ?? valor;
  }

  /** El detalle que emite el componente: el conjunto de filtros aplicados. */
  #detalle(): ReportFiltersEvents['iswc-report-filters-change'] {
    const aplicados = this.#aplicados();
    return {
      rango: { ...this.#filtros.rango },
      periodo: this.#filtros.periodo,
      local: this.#filtros.local,
      canal: this.#filtros.canal,
      usuario: this.#filtros.usuario,
      turno: this.#filtros.turno,
      filtros: { ...this.#filtros, rango: { ...this.#filtros.rango } },
      aplicados,
      resumen: aplicados.length ? this.t('reportFiltersCantidad', aplicados.length) : this.t('reportFiltersSinFiltros'),
    };
  }

  /** Avisa del conjunto de filtros aplicados (en el componente y en el documento). */
  #avisa(): void {
    const detalle = this.#detalle();
    emit(this, 'iswc-report-filters-change', detalle);
    document.dispatchEvent(new CustomEvent('iswc-filtro-cambio', { detail: { id: 'filtros', etiqueta: this.props.titulo, valor: detalle.resumen } }));
    this.estado('aplicado', detalle.aplicados.length > 0);
  }

  /** Elige un periodo corto: el componente calcula el rango. */
  #alPeriodo = (evento: Event): void => {
    const detalle = (evento as CustomEvent<{ value?: string }>).detail;
    const periodo = (detalle?.value ?? '') as ReportPeriod;
    if (!PERIODOS.some((p) => p.id === periodo)) return;
    this.#filtros = { ...this.#filtros, periodo, rango: periodo === 'personal' ? this.#filtros.rango : rangoDePeriodo(periodo, new Date()) };
    this.#actualizarControles();
    this.#avisa();
  };

  /** Elige un rango a mano: el periodo pasa a «personalizado». */
  #alRango = (evento: Event): void => {
    const detalle = (evento as CustomEvent<{ start?: string | null; end?: string | null }>).detail;
    const desde = detalle?.start ?? '';
    const hasta = detalle?.end ?? '';
    this.#filtros = { ...this.#filtros, periodo: 'personal', rango: { desde, hasta } };
    this.#actualizarControles();
    this.#avisa();
  };

  /** Elige un valor de una dimensión (local, canal, usuario o turno). */
  #alDimension = (evento: Event): void => {
    const select = evento.currentTarget as HTMLElement;
    const clave = select.getAttribute('name') ?? '';
    if (!DIMENSIONES.some((d) => d.clave === clave)) return;
    const detalle = (evento as CustomEvent<{ value?: string }>).detail;
    const bruto = detalle?.value ?? select.getAttribute('value') ?? '';
    const valor = bruto === TODOS ? '' : bruto;
    this.#filtros = { ...this.#filtros, [clave]: valor };
    this.#actualizarControles();
    this.#avisa();
  };

  /** Limpia los filtros: vuelve al periodo por defecto y quita las dimensiones. */
  #alLimpiar = (): void => {
    const rango = rangoDePeriodo(INICIAL.periodo, new Date());
    this.#filtros = { rango, periodo: INICIAL.periodo, local: '', canal: '', usuario: '', turno: '' };
    this.#actualizarControles();
    this.#avisa();
  };
}

define(IswcReportFilters, 'IswcReportFilters');
