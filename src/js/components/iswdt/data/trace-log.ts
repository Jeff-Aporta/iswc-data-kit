// @contexto INDICE.md · src/components/data/trace-log.md
import { emit, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { copyText, crearNodo as createNode } from '@jeff-aporta/iswc-base/core/dom.min.mjs';
import { atributosDe, PropsElement } from '@jeff-aporta/iswc-base/core/props-element.min.mjs';
import { TraceLogPropsSchema } from './schemas/trace-log.schemas.js';
import type { TraceEvent, TraceFilter, TraceLogProps, TraceLevel, TraceTexts } from './schemas/trace-log.schemas.js';
import css from 'iswc:css';
import type { TraceLogEvents } from './schemas/trace-log.schemas.js';

/**
 * <iswc-trace-log> — log de un proceso: cabecera plegable con el resumen y, desplegada, cada paso con su tiempo, nivel,
 * etapa, mensaje, duración y datos. Sirve para ver qué hizo un proceso, cuánto tardó cada paso y dónde falló.
 *
 * Evento: `iswc-trace-copy { json }` al copiar la traza.
 * CSS parts: traza, cabecera, barra, eventos.
 */

const INICIAL: TraceLogProps = { eventos: [], titulo: 'Traza', filtro: 'todo', abierto: false, enVivo: false, textos: {} };

const TEXTOS: TraceTexts = {
  evento: 'evento', eventos: 'eventos', aviso: 'aviso', avisos: 'avisos', error: 'error', errores: 'errores', enVivo: 'en vivo',
  filtrar: 'Filtrar por nivel', todo: 'Todo', info: 'Info', warn: 'Avisos', soloErrores: 'Errores',
  copiar: 'Copiar la traza en JSON', listado: 'Eventos de la traza', datos: 'datos', vacio: 'Sin eventos para este filtro.',
  carga: 'Carga útil', resultado: 'Resultado', webhook: 'Webhook',
};

const ICONOS: Record<TraceLevel, string> = { debug: 'mdi:bug-outline', info: 'mdi:information-outline', warn: 'mdi:alert-outline', error: 'mdi:alert-circle-outline' };

/** `1234` → `1,2 s`; menos de un segundo, en ms. */
export function formatMs(ms: number): string {
  return ms < 1000 ? `${ms} ms` : `${(ms / 1000).toLocaleString(undefined, { maximumFractionDigits: 1 })} s`;
}

/** Eventos que pasan el filtro: `warn` incluye errores; `info` excluye `debug`. */
export function filterEvents(eventos: readonly TraceEvent[], filtro: TraceFilter): TraceEvent[] {
  if (filtro === 'todo') return [...eventos];
  if (filtro === 'error') return eventos.filter((e) => e.nivel === 'error');
  if (filtro === 'warn') return eventos.filter((e) => e.nivel === 'warn' || e.nivel === 'error');
  return eventos.filter((e) => e.nivel !== 'debug');
}

class IswcTraceLog extends PropsElement<TraceLogProps> {
  static override tag = 'iswc-trace-log';
  declare static events: TraceLogEvents;
  static override css = css;
  static override deps = ['iswc-badge', 'iswc-icon'];
  static override observed = atributosDe(INICIAL);

  #root: ShadowRoot;
  #abierto = false;
  #filtro: TraceFilter = 'todo';
  #iniciada = false;

  constructor() {
    super(INICIAL, TraceLogPropsSchema.partial());
    this.#root = this.shadowRoot!;
  }

  /** Si está desplegada (quien repinte alrededor la puede conservar). */
  get abierta(): boolean { return this.#abierto; }

  #buttonControl(clase: string, attrs: Record<string, string>, alPulsar: () => void, ...hijos: (Node | string)[]): HTMLElement {
    const b = createNode('button', { type: 'button', class: clase, ...attrs }, ...hijos);
    b.addEventListener('click', alPulsar);
    return b;
  }

  /** La insignia del estado HTTP de la respuesta (2xx va bien, 4xx avisa, 5xx falla). */
  #insigniaEstado(estado: number): HTMLElement {
    const color = estado >= 500 ? 'danger' : estado >= 400 ? 'warning' : 'success';
    return createNode('iswc-badge', { class: 'estado', part: 'estado', color }, String(estado));
  }

  /** El bloque del webhook: la carga útil que se envió y el resultado que volvió. */
  #webhook(e: TraceEvent, t: TraceTexts): HTMLElement {
    const bloques: Node[] = [];
    if (e.carga !== undefined) {
      bloques.push(createNode('div', { class: 'bloque' }, createNode('span', { class: 'rotulo' }, t.carga), createNode('pre', {}, JSON.stringify(e.carga, null, 2))));
    }
    if (e.resultado) {
      const linea = e.resultado.ms !== undefined ? `HTTP ${e.resultado.estado} · ${formatMs(e.resultado.ms)}` : `HTTP ${e.resultado.estado}`;
      const cuerpo = e.resultado.cuerpo !== undefined ? createNode('pre', {}, JSON.stringify(e.resultado.cuerpo, null, 2)) : null;
      bloques.push(createNode('div', { class: 'bloque' }, createNode('span', { class: 'rotulo' }, t.resultado), createNode('span', { class: 'linea' }, linea), cuerpo));
    }
    const rotulo = e.destino ? `${t.webhook} · ${e.destino}` : t.webhook;
    return createNode('details', { class: 'webhook', part: 'webhook' }, createNode('summary', {}, rotulo), ...bloques);
  }

  #fila(e: TraceEvent, marcado: boolean, t: TraceTexts): HTMLElement {
    const webhook = e.tipo === 'webhook';
    return createNode(
      'li',
      { class: webhook ? 'evento webhook' : 'evento', 'data-nivel': e.nivel, 'data-etapa': e.etapa, 'data-tipo': webhook ? 'webhook' : 'paso', 'data-ultimo': marcado },
      createNode('span', { class: 'ms' }, `+${formatMs(e.ms)}`),
      createNode('iswc-icon', { class: 'nivel', icon: ICONOS[e.nivel], title: e.nivel }),
      createNode('span', { class: 'etapa' }, e.etapa),
      createNode('span', { class: 'mensaje' }, e.mensaje),
      webhook && e.resultado ? this.#insigniaEstado(e.resultado.estado) : e.dur !== undefined ? createNode('span', { class: 'dur' }, formatMs(e.dur)) : null,
      webhook ? this.#webhook(e, t) : e.datos !== undefined ? createNode('details', { class: 'datos' }, createNode('summary', {}, t.datos), createNode('pre', {}, JSON.stringify(e.datos, null, 2))) : null,
    );
  }

  #cuerpo(t: TraceTexts, ultimo: number | undefined): Node[] {
    const { eventos, enVivo } = this.props;
    const filtros: Array<[TraceFilter, string]> = [['todo', t.todo], ['info', t.info], ['warn', t.warn], ['error', t.soloErrores]];
    const copiar = (): void => {
      const json = JSON.stringify(eventos, null, 2);
      void copyText(json);
      emit(this, 'iswc-trace-copy', { json });
    };
    const barra = createNode(
      'div',
      { class: 'barra', part: 'barra' },
      createNode('div', { class: 'filtros', role: 'group', 'aria-label': t.filtrar }, ...filtros.map(([id, rotulo]) => this.#buttonControl('filtro', { 'aria-pressed': String(this.#filtro === id) }, () => { this.#filtro = id; this.#render(); }, rotulo))),
      this.#buttonControl('copiar', { 'aria-label': t.copiar }, copiar, createNode('iswc-icon', { icon: 'mdi:content-copy' }), 'JSON'),
    );
    const visibles = filterEvents(eventos, this.#filtro);
    const filas = visibles.length ? visibles.map((e) => this.#fila(e, enVivo && e.seq === ultimo, t)) : [createNode('li', { class: 'vacio' }, t.vacio)];
    return [barra, createNode('ol', { class: 'eventos', part: 'eventos', 'aria-label': t.listado }, ...filas)];
  }

  #render(): void {
    const { eventos, titulo, enVivo, textos } = this.props;
    const t: TraceTexts = { ...TEXTOS, ...textos };
    const avisos = eventos.filter((e) => e.nivel === 'warn').length;
    const errores = eventos.filter((e) => e.nivel === 'error').length;
    const estado = errores ? 'error' : avisos ? 'warn' : 'ok';
    const cabecera = this.#buttonControl(
      'cabecera',
      { part: 'cabecera', 'aria-expanded': String(this.#abierto) },
      () => { this.#abierto = !this.#abierto; this.#render(); },
      createNode('iswc-icon', { icon: this.#abierto ? 'mdi:chevron-down' : 'mdi:chevron-right' }),
      createNode('span', { class: 'titulo' }, titulo),
      createNode('span', { class: 'resumen' }, `${eventos.length} ${eventos.length === 1 ? t.evento : t.eventos} · ${formatMs(eventos.at(-1)?.ms ?? 0)}`),
    );
    if (avisos) cabecera.append(createNode('iswc-badge', { class: 'cuenta', color: 'warning' }, `${avisos} ${avisos === 1 ? t.aviso : t.avisos}`));
    if (errores) cabecera.append(createNode('iswc-badge', { class: 'cuenta', color: 'danger' }, `${errores} ${errores === 1 ? t.error : t.errores}`));
    if (enVivo) cabecera.append(createNode('span', { class: 'vivo' }, t.enVivo));
    const seccion = createNode('section', { class: 'traza', part: 'traza', 'data-estado': estado }, cabecera);
    if (this.#abierto) seccion.append(...this.#cuerpo(t, eventos.at(-1)?.seq));
    this.#root.replaceChildren(seccion);
  }

  protected override pintar(previos: TraceLogProps): void {
    const { filtro, abierto, enVivo } = this.props;
    if (!this.#iniciada || filtro !== previos.filtro) this.#filtro = filtro;
    this.#iniciada = true;
    if (abierto || enVivo) this.#abierto = true;
    this.#render();
  }
}

define(IswcTraceLog, 'IswcTraceLog');
