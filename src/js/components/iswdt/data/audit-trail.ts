// @contexto INDICE.md · src/components/data/audit-trail.md
import { emit, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { crearNodo } from '@jeff-aporta/iswc-base/core/dom.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { atributosDe, PropsElement } from '@jeff-aporta/iswc-base/core/props-element.min.mjs';
import { AuditTrailPropsSchema } from './schemas/audit-trail.schemas.js';
import type { AuditMovimiento, AuditTrailEventos, AuditTrailProps } from './schemas/audit-trail.schemas.js';
import css from 'iswc:css';

// Los textos del componente, en su propio diccionario (el del kit los resuelve por idioma).
registrarTerminos('es', {
  auditTrailTitulo: 'Auditoría',
  auditTrailLocal: 'Local',
  auditTrailUsuario: 'Usuario',
  auditTrailAccion: 'Acción',
  auditTrailTodos: 'Todos',
  auditTrailLimpiar: 'Limpiar los filtros',
  auditTrailSinMovimientos: 'Sin movimientos para este filtro.',
  auditTrailSinCambios: 'Este movimiento no tiene cambios registrados.',
  auditTrailCambios: 'Cambios',
  auditTrailMovimientos: (n: unknown) => `${String(n)} movimiento${Number(n) === 1 ? '' : 's'}`,
  auditTrailVisibles: (n: unknown, total: unknown) => `${String(n)} de ${String(total)} movimientos`,
  auditTrailLista: 'Movimientos auditados',
  auditTrailFiltroLocal: 'Filtrar por local',
  auditTrailFiltroUsuario: 'Filtrar por usuario',
  auditTrailFiltroAccion: 'Filtrar por acción',
  auditTrailVerCambios: 'Ver los cambios del movimiento',
  auditTrailOcultarCambios: 'Ocultar los cambios del movimiento',
});

/**
 * <iswc-audit-trail> — la trazabilidad de los movimientos: quién los hizo, cuándo, qué cambió y desde qué local.
 *
 *   <iswc-audit-trail movimientos='[{"id":"m1","ts":"2026-12-01T10:00:00Z","usuario":"Ana","accion":"editó","entidad":"Pedido A-1042","local":"Local centro"}]'></iswc-audit-trail>
 *
 * Los movimientos los lee la app (del DER del navegador) y los pasa en `movimientos`: el componente no guarda nada.
 * Cada movimiento se ve con su actor, su fecha, su acción y su local, y al desplegarlo, el cambio de cada campo.
 * Los filtros son por local, por usuario y por acción; cada cambio de filtro se avisa con `iswc-audit-trail-filtro`
 * y cada movimiento que se abre o se cierra, con `iswc-audit-trail-movimiento`.
 *
 * CSS parts: base, cabecera, titulo, cuenta, filtros, grupo, ficha, lista, movimiento, boton, actor, accion, entidad, fecha, local, cambios, cambio, campo, antes, despues.
 * CSS custom properties: --iswc-audit-trail-radius, --iswc-audit-trail-border, --iswc-audit-trail-gap.
 */

const INICIAL: AuditTrailProps = {
  titulo: 'Auditoría',
  movimientos: [],
  locales: [],
  filtroLocal: '',
  filtroUsuario: '',
  filtroAccion: '',
};

/** Los valores unicos de una lista, en el orden en que aparecen (sin vacios). */
const unicos = (valores: readonly string[]): string[] => {
  const salida: string[] = [];
  for (const valor of valores) {
    const limpio = valor.trim();
    if (limpio === '' || salida.includes(limpio)) continue;
    salida.push(limpio);
  }
  return salida;
};

/** La fecha de un movimiento: el ISO (para el `datetime`) y el texto que se ve. */
const fechaDe = (ts: string): { iso: string; texto: string } => {
  const fecha = new Date(ts);
  if (Number.isNaN(fecha.getTime())) return { iso: ts, texto: ts };
  let texto = ts;
  try {
    texto = new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeStyle: 'short' }).format(fecha);
  } catch {
    texto = ts;
  }
  return { iso: fecha.toISOString(), texto };
};

class IswcAuditTrail extends PropsElement<AuditTrailProps> {
  static override tag = 'iswc-audit-trail';
  static override css = css;
  static override observed = atributosDe(INICIAL);
  declare static events: AuditTrailEventos;

  /** La raiz del shadow (donde vive la traza). */
  #raiz: ShadowRoot;
  /** El movimiento que esta desplegado (su id; vacio: ninguno). */
  #abierto = '';
  /** La clave del elemento que hay que dejar con el foco tras repintar. */
  #foco = '';

  constructor() {
    super(INICIAL, AuditTrailPropsSchema.partial());
    this.#raiz = this.shadowRoot!;
  }

  /** Los movimientos que pasan los filtros (los que se ven). */
  get visibles(): AuditMovimiento[] {
    const { movimientos, filtroLocal, filtroUsuario, filtroAccion } = this.props;
    return movimientos.filter((movimiento) => {
      if (filtroLocal !== '' && movimiento.local !== filtroLocal) return false;
      if (filtroUsuario !== '' && movimiento.usuario !== filtroUsuario) return false;
      if (filtroAccion !== '' && movimiento.accion !== filtroAccion) return false;
      return true;
    });
  }

  /** El id del movimiento que esta desplegado (vacio: ninguno). */
  get movimientoAbierto(): string {
    return this.#abierto;
  }

  protected override pintar(): void {
    this.#render();
  }

  /** Un boton (el de los filtros y el del movimiento). */
  #boton(clase: string, clave: string, atributos: Record<string, string | boolean>, alPulsar: () => void, ...hijos: (Node | string)[]): HTMLElement {
    const boton = crearNodo('button', { type: 'button', class: clase, 'data-clave': clave, ...atributos }, ...hijos);
    boton.addEventListener('click', alPulsar);
    return boton;
  }

  /** Un grupo de filtros: su rotulo, la ficha de «todos» y una ficha por valor. */
  #grupo(rotulo: string, clave: string, valores: readonly string[], seleccionado: string, alFiltrar: (valor: string) => void): HTMLElement {
    const fichas = [
      this.#boton('ficha', `${clave}:__todos__`, { 'aria-pressed': String(seleccionado === '') }, () => alFiltrar(''), this.t('auditTrailTodos')),
    ];
    for (const valor of valores) {
      fichas.push(this.#boton('ficha', `${clave}:${valor}`, { 'aria-pressed': String(seleccionado === valor) }, () => alFiltrar(valor), valor));
    }
    return crearNodo('div', { class: 'grupo', part: 'grupo', role: 'group', 'aria-label': rotulo }, crearNodo('span', { class: 'grupo-titulo' }, rotulo), ...fichas);
  }

  /** Los cambios de un movimiento: el campo, como estaba y como quedo. */
  #cambios(movimiento: AuditMovimiento): HTMLElement {
    if (!movimiento.cambios.length) {
      return crearNodo('div', { class: 'cambios', part: 'cambios' }, crearNodo('span', { class: 'cambios-titulo' }, this.t('auditTrailSinCambios')));
    }
    const filas = movimiento.cambios.map((cambio) =>
      crearNodo(
        'li',
        { class: 'cambio', part: 'cambio' },
        crearNodo('span', { class: 'campo', part: 'campo' }, cambio.campo),
        crearNodo('span', { class: 'antes', part: 'antes' }, cambio.antes),
        crearNodo('span', { class: 'despues', part: 'despues' }, cambio.despues),
      )
    );
    return crearNodo(
      'div',
      { class: 'cambios', part: 'cambios' },
      crearNodo('span', { class: 'cambios-titulo' }, this.t('auditTrailCambios')),
      crearNodo('ul', { class: 'cambio-lista' }, ...filas),
    );
  }

  /** Un movimiento: su boton (quien, cuando, que y desde que local) y sus cambios. */
  #movimiento(movimiento: AuditMovimiento): HTMLElement {
    const abierto = this.#abierto === movimiento.id;
    const fecha = fechaDe(movimiento.ts);
    const boton = this.#boton(
      'movimiento-btn',
      `mov:${movimiento.id}`,
      {
        'aria-expanded': String(abierto),
        'aria-label': `${movimiento.usuario} · ${movimiento.accion} · ${movimiento.entidad} · ${fecha.texto} · ${movimiento.local}`,
      },
      () => this.#abre(movimiento),
      crearNodo('span', { class: 'actor', part: 'actor' }, movimiento.usuario),
      crearNodo('span', { class: 'accion', part: 'accion' }, movimiento.accion),
      crearNodo('span', { class: 'entidad', part: 'entidad' }, movimiento.entidad),
      crearNodo('time', { class: 'fecha', part: 'fecha', datetime: fecha.iso }, fecha.texto),
      crearNodo('span', { class: 'local', part: 'local' }, movimiento.local),
    );
    const item = crearNodo('li', { class: 'movimiento', part: 'movimiento', 'data-id': movimiento.id }, boton);
    if (abierto) item.appendChild(this.#cambios(movimiento));
    return item;
  }

  /** Abre un movimiento (o lo cierra si ya estaba abierto) y lo avisa. */
  #abre(movimiento: AuditMovimiento): void {
    const abierto = this.#abierto !== movimiento.id;
    this.#abierto = abierto ? movimiento.id : '';
    this.#foco = `mov:${movimiento.id}`;
    this.#render();
    emit(this, 'iswc-audit-trail-movimiento', { id: movimiento.id, movimiento, abierto });
  }

  /** Cambia un filtro y lo avisa. */
  #filtra(clave: 'filtroLocal' | 'filtroUsuario' | 'filtroAccion', valor: string): void {
    this.#foco = `${clave}:${valor === '' ? '__todos__' : valor}`;
    if (clave === 'filtroLocal') this.props = { filtroLocal: valor };
    else if (clave === 'filtroUsuario') this.props = { filtroUsuario: valor };
    else this.props = { filtroAccion: valor };
    emit(this, 'iswc-audit-trail-filtro', {
      local: this.props.filtroLocal,
      usuario: this.props.filtroUsuario,
      accion: this.props.filtroAccion,
      visibles: this.visibles.length,
    });
  }

  /** Pinta la traza entera (cabecera, filtros y lista). */
  #render(): void {
    const { titulo, movimientos, locales, filtroLocal, filtroUsuario, filtroAccion } = this.props;
    const visibles = this.visibles;
    const hayFiltro = filtroLocal !== '' || filtroUsuario !== '' || filtroAccion !== '';

    const cuenta = crearNodo('span', { class: 'cuenta', part: 'cuenta' }, this.t('auditTrailMovimientos', movimientos.length));
    const cabecera = crearNodo(
      'header',
      { class: 'cabecera', part: 'cabecera' },
      crearNodo('h3', { class: 'titulo', part: 'titulo' }, titulo || this.t('auditTrailTitulo')),
      cuenta,
    );

    const usuarios = unicos(movimientos.map((movimiento) => movimiento.usuario));
    const acciones = unicos(movimientos.map((movimiento) => movimiento.accion));
    const localesFiltro = locales.length ? unicos(locales) : unicos(movimientos.map((movimiento) => movimiento.local));
    const filtros = crearNodo(
      'div',
      { class: 'filtros', part: 'filtros' },
      this.#grupo(this.t('auditTrailFiltroLocal'), 'filtroLocal', localesFiltro, filtroLocal, (valor) => this.#filtra('filtroLocal', valor)),
      this.#grupo(this.t('auditTrailFiltroUsuario'), 'filtroUsuario', usuarios, filtroUsuario, (valor) => this.#filtra('filtroUsuario', valor)),
      this.#grupo(this.t('auditTrailFiltroAccion'), 'filtroAccion', acciones, filtroAccion, (valor) => this.#filtra('filtroAccion', valor)),
      this.#boton('limpiar', 'limpiar', { hidden: hayFiltro ? false : true }, () => {
        this.#foco = 'limpiar';
        this.props = { filtroLocal: '', filtroUsuario: '', filtroAccion: '' };
        emit(this, 'iswc-audit-trail-filtro', { local: '', usuario: '', accion: '', visibles: this.visibles.length });
      }, this.t('auditTrailLimpiar')),
    );

    const lista = crearNodo(
      'ol',
      { class: 'lista', part: 'lista', 'aria-label': this.t('auditTrailLista') },
      ...(visibles.length
        ? visibles.map((movimiento) => this.#movimiento(movimiento))
        : [crearNodo('li', { class: 'vacio', part: 'vacio' }, this.t('auditTrailSinMovimientos'))]),
    );

    const seccion = crearNodo(
      'section',
      { class: 'traza', part: 'base', 'aria-label': titulo || this.t('auditTrailTitulo'), 'data-cuenta': String(visibles.length) },
      cabecera,
      filtros,
      lista,
    );
    this.#raiz.replaceChildren(seccion);

    this.estado('vacio', visibles.length === 0);
    this.estado('filtrado', hayFiltro);
    if (hayFiltro) cuenta.textContent = this.t('auditTrailVisibles', visibles.length, movimientos.length);

    const foco = this.#foco;
    this.#foco = '';
    if (!foco) return;
    for (const nodo of this.#raiz.querySelectorAll<HTMLElement>('[data-clave]')) {
      if (nodo.dataset.clave !== foco) continue;
      nodo.focus();
      break;
    }
  }
}

define(IswcAuditTrail, 'IswcAuditTrail');
