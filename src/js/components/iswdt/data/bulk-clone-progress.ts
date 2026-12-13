// @contexto INDICE.md · src/components/data/bulk-clone-progress.md
import { define, emit } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, state, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { pedirTag } from '@jeff-aporta/iswc-base/core/pedir-tag.min.mjs';
import type { BulkCloneProgressEventos, Clonacion, EstadoClonacion, TipoClonacion } from './schemas/bulk-clone-progress.schemas.js';
import { ClonacionesSchema } from './schemas/bulk-clone-progress.schemas.js';
import css from 'iswc:css';

// Los controles y la barra de progreso viven en el kit y en la LIB iswc-ui (protocolo 17): se piden por tag.
void Promise.all(['iswc-button', 'iswc-progress-bar'].map((t) => pedirTag(t)));

// Los textos del componente, en su propio diccionario (el del kit los resuelve por idioma).
registrarTerminos('es', {
  bulkCloneTitle: 'Clonación masiva',
  bulkCloneCurrent: 'En curso',
  bulkCloneHistory: 'Historial de clonaciones',
  bulkCloneEmpty: 'No hay clonaciones que mostrar',
  bulkCloneDate: 'Fecha',
  bulkCloneOrigin: 'Origen',
  bulkCloneTarget: 'Destino',
  bulkCloneType: 'Datos',
  bulkCloneProgress: 'Progreso',
  bulkCloneState: 'Estado',
  bulkCloneActions: 'Acciones',
  bulkCloneTypeProducts: 'Productos',
  bulkCloneTypeSuppliers: 'Proveedores',
  bulkCloneTypeIngredients: 'Ingredientes',
  bulkCloneStatePending: 'Pendiente',
  bulkCloneStateRunning: 'En proceso',
  bulkCloneStateDone: 'Completada',
  bulkCloneStateError: 'Con error',
  bulkCloneStateCancelled: 'Cancelada',
  bulkCloneProgressOf: (c: unknown, t: unknown) => `${String(c)} de ${String(t)}`,
  bulkClonePercent: (p: unknown) => `${String(p)}%`,
  bulkCloneRemaining: (n: unknown) => `Faltan ${String(n)}`,
  bulkCloneErrors: (n: unknown) => `Con error: ${String(n)}`,
  bulkCloneView: 'Ver',
  bulkCloneCancel: 'Cancelar',
  bulkCloneRetry: 'Reintentar',
  bulkCloneRoute: (o: unknown, d: unknown) => `${String(o)} → ${String(d)}`,
  bulkCloneAnnounce: (n: unknown, c: unknown, t: unknown, e: unknown) => `Clonación: ${String(n)} de ${String(c)} elementos, ${String(t)}`,
});

/** Los tipos de datos que se clonan (el texto de cada uno). */
const TEXTOS_TIPO: Record<TipoClonacion, string> = {
  productos: 'bulkCloneTypeProducts',
  proveedores: 'bulkCloneTypeSuppliers',
  ingredientes: 'bulkCloneTypeIngredients',
};

/** Los estados de una clonación (el texto de cada uno). */
const TEXTOS_ESTADO: Record<EstadoClonacion, string> = {
  pendiente: 'bulkCloneStatePending',
  'en-proceso': 'bulkCloneStateRunning',
  completada: 'bulkCloneStateDone',
  error: 'bulkCloneStateError',
  cancelada: 'bulkCloneStateCancelled',
};

/**
 * <iswc-bulk-clone-progress> — el progreso de la clonación masiva entre locales y su historial.
 *
 *   <iswc-bulk-clone-progress
 *     clonaciones='[{"id":"cl1","origen":"Local Norte","destino":"Local Sur","tipo":"productos","estado":"en-proceso","total":120,"completados":78}]'>
 *   </iswc-bulk-clone-progress>
 *
 * El componente NO guarda nada: avisa con `iswc-bulk-clone-progress-select`, `…-cancel` y `…-retry`
 * y quien lo escucha lo guarda en la base de datos (el motor de navegador de DER).
 *
 * CSS parts: base, actual, actual-ruta, actual-tipo, barra, actual-cifras, actual-estado, historial,
 * tabla, fila, celda-fecha, celda-origen, celda-destino, celda-tipo, celda-progreso, celda-estado,
 * celda-acciones, accion, vacio, anuncio.
 */
class IswcBulkCloneProgress extends IswcReactive {
  static override tag = 'iswc-bulk-clone-progress';
  static override css = css;
  static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };
  static override deps = ['iswc-button'];
  declare static events: BulkCloneProgressEventos;

  /** Las clonaciones (la que va en curso y el historial), en JSON. */
  @prop() accessor clonaciones = '';
  /** El id de la clonación que se muestra en el panel de progreso (si no, la primera en curso). */
  @prop() accessor actual = '';

  /** Lo que se anuncia a los lectores de pantalla. */
  @state() accessor anuncio = '';

  /** Cache de las clonaciones ya parseadas. */
  #clave = '';
  #cache: Clonacion[] = [];

  /** Las clonaciones ya parseadas (una lista mala se trata como lista vacia). */
  get clonacionesDatos(): Clonacion[] {
    if (this.#clave === this.clonaciones) return this.#cache;
    this.#clave = this.clonaciones;
    this.#cache = this.#parsea(this.clonaciones);
    return this.#cache;
  }

  /** La clonación que se muestra en el panel de progreso. */
  get enCurso(): Clonacion | null {
    const lista = this.clonacionesDatos;
    if (!lista.length) return null;
    const elegida = lista.find((c) => c.id === this.actual);
    if (elegida) return elegida;
    const enProceso = lista.find((c) => c.estado === 'en-proceso');
    return enProceso ?? lista[0] ?? null;
  }

  /** Los cambios de las clonaciones: se vuelve a pintar y se anuncia el avance. */
  @watch('clonaciones')
  alCambiar(): void {
    this.#anuncia();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#anuncia();
  }

  override actualizado(): void {
    const actual = this.enCurso;
    this.estado('en-proceso', actual?.estado === 'en-proceso');
    this.estado('vacio', this.clonacionesDatos.length === 0);
  }

  override render() {
    const lista = this.clonacionesDatos;
    const actual = this.enCurso;
    return html`<div class="base" part="base">
      <section class="actual" part="actual" aria-label=${this.t('bulkCloneCurrent')}>
        <h3 class="titulo" part="titulo">${this.t('bulkCloneCurrent')}</h3>
        ${actual ? this.#panel(actual) : html`<p class="vacio" part="vacio">${this.t('bulkCloneEmpty')}</p>`}
      </section>
      <section class="historial" part="historial" aria-label=${this.t('bulkCloneHistory')}>
        <h3 class="titulo" part="titulo">${this.t('bulkCloneHistory')}</h3>
        <table class="tabla" part="tabla">
          <caption class="sr">${this.t('bulkCloneHistory')}</caption>
          <thead>
            <tr>
              <th scope="col">${this.t('bulkCloneDate')}</th>
              <th scope="col">${this.t('bulkCloneOrigin')}</th>
              <th scope="col">${this.t('bulkCloneTarget')}</th>
              <th scope="col">${this.t('bulkCloneType')}</th>
              <th scope="col">${this.t('bulkCloneProgress')}</th>
              <th scope="col">${this.t('bulkCloneState')}</th>
              <th scope="col">${this.t('bulkCloneActions')}</th>
            </tr>
          </thead>
          <tbody>
            ${repetir(lista, (c) => c.id, (c) => this.#fila(c))}
          </tbody>
        </table>
        <p class="vacio" part="vacio" ?hidden=${lista.length > 0}>${this.t('bulkCloneEmpty')}</p>
      </section>
      <span class="sr" part="anuncio" aria-live="polite" aria-atomic="true">${this.anuncio}</span>
    </div>`;
  }

  /** El panel de la clonación en curso: la ruta, el tipo, la barra y las cifras. */
  #panel(clon: Clonacion): ReturnType<typeof html> {
    const porcentaje = this.#porcentaje(clon);
    const pendientes = Math.max(0, clon.total - clon.completados);
    return html`<div class="panel" part="panel" data-estado=${clon.estado}>
      <p class="actual-ruta" part="actual-ruta">${this.t('bulkCloneRoute', clon.origen, clon.destino)}</p>
      <p class="actual-tipo" part="actual-tipo">${this.t(TEXTOS_TIPO[clon.tipo])}</p>
      <iswc-progress-bar
        class="barra"
        part="barra"
        value=${porcentaje}
        color=${this.#colorBarra(clon)}
        label=${this.t('bulkCloneProgressOf', String(clon.completados), String(clon.total))}
      ></iswc-progress-bar>
      <p class="actual-cifras" part="actual-cifras">
        <span class="cifra" part="cifra">${this.t('bulkCloneProgressOf', String(clon.completados), String(clon.total))}</span>
        <span class="cifra" part="cifra">${this.t('bulkClonePercent', String(porcentaje))}</span>
        <span class="cifra" part="cifra">${this.t('bulkCloneRemaining', String(pendientes))}</span>
        <span class="cifra" part="cifra">${this.t('bulkCloneErrors', String(clon.errores))}</span>
      </p>
      <p class="actual-estado" part="actual-estado" data-estado=${clon.estado}>${this.t(TEXTOS_ESTADO[clon.estado])}</p>
      ${clon.estado === 'en-proceso'
        ? html`<iswc-button
            class="accion"
            part="accion"
            variant="outlined"
            color="danger"
            @click=${() => this.#cancelar(clon)}
          >${this.t('bulkCloneCancel')}</iswc-button>`
        : html``}
    </div>`;
  }

  /** Una fila del historial: la clonación con su ruta, su progreso, su estado y sus acciones. */
  #fila(clon: Clonacion): ReturnType<typeof html> {
    const porcentaje = this.#porcentaje(clon);
    return html`<tr class="fila" part="fila" data-estado=${clon.estado} data-id=${clon.id}>
      <td class="celda-fecha" part="celda-fecha">${clon.fecha}</td>
      <td class="celda-origen" part="celda-origen">${clon.origen}</td>
      <td class="celda-destino" part="celda-destino">${clon.destino}</td>
      <td class="celda-tipo" part="celda-tipo">${this.t(TEXTOS_TIPO[clon.tipo])}</td>
      <td class="celda-progreso" part="celda-progreso">
        ${this.t('bulkCloneProgressOf', String(clon.completados), String(clon.total))} (${this.t('bulkClonePercent', String(porcentaje))})
      </td>
      <td class="celda-estado" part="celda-estado" data-estado=${clon.estado}>${this.t(TEXTOS_ESTADO[clon.estado])}</td>
      <td class="celda-acciones" part="celda-acciones">
        <iswc-button
          class="accion"
          part="accion"
          variant="plain"
          @click=${() => this.#seleccionar(clon)}
        >${this.t('bulkCloneView')}</iswc-button>
        ${clon.estado === 'en-proceso'
          ? html`<iswc-button
              class="accion"
              part="accion"
              variant="plain"
              color="danger"
              @click=${() => this.#cancelar(clon)}
            >${this.t('bulkCloneCancel')}</iswc-button>`
          : html``}
        ${clon.estado === 'error'
          ? html`<iswc-button
              class="accion"
              part="accion"
              variant="plain"
              @click=${() => this.#reintentar(clon)}
            >${this.t('bulkCloneRetry')}</iswc-button>`
          : html``}
      </td>
    </tr>`;
  }

  /** El color de la barra (el del estado de la clonación). */
  #colorBarra(clon: Clonacion): string {
    if (clon.estado === 'completada') return 'success';
    if (clon.estado === 'error') return 'danger';
    if (clon.estado === 'cancelada') return 'warning';
    return 'brand';
  }

  /** El porcentaje de la clonación (de 0 a 100). */  #porcentaje(clon: Clonacion): number {
    if (clon.total <= 0) return clon.estado === 'completada' ? 100 : 0;
    const pct = Math.round((clon.completados / clon.total) * 100);
    return Math.min(100, Math.max(0, pct));
  }

  /** Elige una clonación del historial (y avisa). */
  #seleccionar(clon: Clonacion): void {
    this.actual = clon.id;
    emit(this, 'iswc-bulk-clone-progress-select', {
      id: clon.id,
      origen: clon.origen,
      destino: clon.destino,
      tipo: clon.tipo,
      estado: clon.estado,
    });
  }

  /** Pide cancelar una clonación en curso (y avisa). */
  #cancelar(clon: Clonacion): void {
    emit(this, 'iswc-bulk-clone-progress-cancel', {
      id: clon.id,
      origen: clon.origen,
      destino: clon.destino,
      completados: clon.completados,
      total: clon.total,
    });
  }

  /** Pide reintentar una clonación que fallo (y avisa). */
  #reintentar(clon: Clonacion): void {
    emit(this, 'iswc-bulk-clone-progress-retry', {
      id: clon.id,
      origen: clon.origen,
      destino: clon.destino,
      tipo: clon.tipo,
    });
  }

  /** Anuncia el avance de la clonación en curso. */
  #anuncia(): void {
    const actual = this.enCurso;
    if (!actual) {
      this.anuncio = '';
      return;
    }
    this.anuncio = this.t('bulkCloneAnnounce', String(actual.completados), String(actual.total), this.t(TEXTOS_ESTADO[actual.estado]));
  }

  /** Parsea el JSON de las clonaciones (una lista mala se trata como lista vacia). */
  #parsea(texto: string): Clonacion[] {
    if (!texto) return [];
    try {
      const bruto: unknown = JSON.parse(texto);
      const parseo = ClonacionesSchema.safeParse(bruto);
      return parseo.success ? parseo.data : [];
    } catch {
      return [];
    }
  }
}

define(IswcBulkCloneProgress);
