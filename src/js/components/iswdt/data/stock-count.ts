// @contexto INDICE.md · src/components/data/stock-count.md
import { define, emit } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, state, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { pedirTag } from '@jeff-aporta/iswc-base/core/pedir-tag.min.mjs';
import type { Existencia, LineaToma, StockCountEventos, TipoLinea } from './schemas/stock-count.schemas.js';
import { ConteosSchema, ExistenciasSchema } from './schemas/stock-count.schemas.js';
import css from 'iswc:css';

// Los controles viven en la LIB iswc-ui (protocolo 17): se piden por tag al loader, no se importan por ruta.
void Promise.all(['iswc-input', 'iswc-button', 'iswc-icon'].map((t) => pedirTag(t)));

// Los textos del componente, en su propio diccionario (el del kit los resuelve por idioma).
registrarTerminos('es', {
  stockCountTitle: 'Toma de inventario',
  stockCountWarehouse: 'Bodega',
  stockCountDate: 'Fecha',
  stockCountItem: 'Insumo',
  stockCountStock: 'Existencia',
  stockCountCount: 'Conteo',
  stockCountDifference: 'Diferencia',
  stockCountState: 'Estado',
  stockCountStateUncounted: 'Sin contar',
  stockCountStateCounted: 'Contado',
  stockCountStateShort: 'Faltante',
  stockCountStateOver: 'Sobrante',
  stockCountCountOf: (n: unknown) => `Conteo de ${String(n)}`,
  stockCountQuantity: (n: unknown, u: unknown) => `${String(n)} ${String(u)}`.trim(),
  stockCountEmpty: 'No hay insumos que contar',
  stockCountShortTotal: 'Faltantes',
  stockCountOverTotal: 'Sobrantes',
  stockCountNet: 'Diferencia neta',
  stockCountGenerate: 'Generar ajuste',
  stockCountNoCounts: 'Cuenta al menos un insumo antes de generar el ajuste',
  stockCountGenerated: (n: unknown) => `Ajuste generado con ${String(n)} lineas`,
  stockCountCounted: (n: unknown, d: unknown) => `Conteo de ${String(n)}: diferencia ${String(d)}`,
});

/** Los decimales con los que se ven las cantidades (los de la diferencia son los que se guardan). */
const DECIMALES = 3;

/** La fecha de hoy (AAAA-MM-DD, la hora local). */
const hoy = (): string => {
  const ahora = new Date();
  const mes = String(ahora.getMonth() + 1).padStart(2, '0');
  const dia = String(ahora.getDate()).padStart(2, '0');
  return `${String(ahora.getFullYear())}-${mes}-${dia}`;
};

/** El numero redondeado (los decimales de la resta no son ruido que se guarde). */
const redondea = (valor: number): number => (Number.isFinite(valor) ? Number(valor.toFixed(DECIMALES)) : 0);

/**
 * <iswc-stock-count> — la toma de inventario: se cuenta insumo por insumo, se ve la diferencia
 * (el conteo menos la existencia) y se genera el ajuste.
 *
 *   <iswc-stock-count
 *     existencias='[{"id":"in1","nombre":"Harina","unidad":"kg","cantidad":20}]'
 *     bodega="Bodega central"
 *     fecha="2026-12-11">
 *   </iswc-stock-count>
 *
 * El componente NO guarda nada: avisa con `iswc-stock-count-count` (cada conteo) y con
 * `iswc-stock-count-adjust` (el ajuste completo) y quien lo escucha lo guarda en la base de datos
 * (el motor de navegador de DER).
 *
 * CSS parts: base, toma, campos, campo, tabla, linea, celda-insumo, celda-existencia, celda-conteo,
 * celda-diferencia, celda-estado, vacio, resumen, resumen-item, ajustar, error, anuncio.
 */
class IswcStockCount extends IswcReactive {
  static override tag = 'iswc-stock-count';
  static override css = css;
  static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };
  static override deps = ['iswc-input', 'iswc-button'];
  declare static events: StockCountEventos;

  /** Las existencias de la bodega (JSON: `id`, `nombre`, `unidad`, `cantidad`). */
  @prop() accessor existencias = '';
  /** Los conteos ya tomados (JSON: `id` del insumo y `conteo`). */
  @prop() accessor conteos = '';
  /** La bodega que se esta contando. */
  @prop() accessor bodega = '';
  /** La fecha de la toma (`AAAA-MM-DD`; si no se pone, la de hoy). */
  @prop() accessor fecha = '';

  /** Los conteos que se han escrito (por id de insumo). */
  @state() accessor conteo: Record<string, number> = {};
  /** El motivo del ultimo error (o vacio). */
  @state() accessor error = '';
  /** Lo que se anuncia a los lectores de pantalla. */
  @state() accessor anuncio = '';

  /** Cache de las existencias ya parseadas. */
  #claveExistencias = '';
  #existenciasCache: Existencia[] = [];
  /** Cache de los conteos ya parseados. */
  #claveConteos = '';
  #conteosCache: { id: string; conteo: number }[] = [];

  /** Las existencias ya parseadas (una lista mala se trata como lista vacia). */
  get existenciasDatos(): Existencia[] {
    if (this.#claveExistencias === this.existencias) return this.#existenciasCache;
    this.#claveExistencias = this.existencias;
    this.#existenciasCache = this.#parseaExistencias(this.existencias);
    return this.#existenciasCache;
  }

  /** Los conteos ya parseados (una lista mala se trata como lista vacia). */
  get conteosDatos(): { id: string; conteo: number }[] {
    if (this.#claveConteos === this.conteos) return this.#conteosCache;
    this.#claveConteos = this.conteos;
    this.#conteosCache = this.#parseaConteos(this.conteos);
    return this.#conteosCache;
  }

  /** Las lineas de la toma: cada insumo con su existencia, su conteo y su diferencia. */
  get lineas(): LineaToma[] {
    return this.existenciasDatos.map((existencia) => {
      const contado = Object.prototype.hasOwnProperty.call(this.conteo, existencia.id);
      const conteo = contado ? redondea(this.conteo[existencia.id] ?? 0) : 0;
      const diferencia = contado ? redondea(conteo - existencia.cantidad) : 0;
      return {
        id: existencia.id,
        nombre: existencia.nombre,
        unidad: existencia.unidad,
        existencia: existencia.cantidad,
        conteo,
        diferencia,
        tipo: this.#tipo(contado, diferencia),
      };
    });
  }

  /** Las lineas contadas (las que van al ajuste). */
  get lineasContadas(): LineaToma[] {
    return this.lineas.filter((linea) => linea.tipo !== 'sin-contar');
  }

  /** La suma de lo que falta (en valor absoluto). */
  get totalFaltante(): number {
    return redondea(this.lineasContadas.filter((l) => l.diferencia < 0).reduce((suma, l) => suma + Math.abs(l.diferencia), 0));
  }

  /** La suma de lo que sobra. */
  get totalSobrante(): number {
    return redondea(this.lineasContadas.filter((l) => l.diferencia > 0).reduce((suma, l) => suma + l.diferencia, 0));
  }

  /** La diferencia neta (lo que sobra menos lo que falta). */
  get diferenciaNeta(): number {
    return redondea(this.lineasContadas.reduce((suma, l) => suma + l.diferencia, 0));
  }

  /** Los cambios de los datos de entrada (las existencias o los conteos): se vuelven a pintar. */
  @watch(['existencias', 'conteos'])
  alCambiar(): void {
    this.#cargaConteos();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.fecha) this.fecha = hoy();
    this.#cargaConteos();
  }

  override actualizado(): void {
    this.estado('contando', this.lineasContadas.length > 0);
    this.estado('diferencia', this.lineasContadas.some((linea) => linea.diferencia !== 0));
  }

  override render() {
    const lineas = this.lineas;
    const contadas = this.lineasContadas.length;
    return html`<div class="base" part="base">
      <section class="toma" part="toma" aria-label=${this.t('stockCountTitle')}>
        <h3 class="titulo" part="titulo">${this.t('stockCountTitle')}</h3>
        <div class="campos" part="campos">
          <iswc-input
            class="campo"
            part="campo"
            name="bodega"
            label=${this.t('stockCountWarehouse')}
            value=${this.bodega}
            @iswc-input=${this.#alEscribirBodega}
          ></iswc-input>
          <iswc-input
            class="campo"
            part="campo"
            name="fecha"
            label=${this.t('stockCountDate')}
            value=${this.fecha}
            @iswc-input=${this.#alEscribirFecha}
          ></iswc-input>
        </div>
        <table class="tabla" part="tabla">
          <caption class="sr">${this.t('stockCountTitle')}</caption>
          <thead>
            <tr>
              <th scope="col">${this.t('stockCountItem')}</th>
              <th scope="col">${this.t('stockCountStock')}</th>
              <th scope="col">${this.t('stockCountCount')}</th>
              <th scope="col">${this.t('stockCountDifference')}</th>
              <th scope="col">${this.t('stockCountState')}</th>
            </tr>
          </thead>
          <tbody>
            ${repetir(lineas, (l) => l.id, (l) => this.#linea(l))}
          </tbody>
        </table>
        <p class="vacio" part="vacio" ?hidden=${lineas.length > 0}>${this.t('stockCountEmpty')}</p>
        <p class="resumen" part="resumen">
          <span class="resumen-item" part="resumen-item">${this.t('stockCountShortTotal')}: ${this.#numero(this.totalFaltante)}</span>
          <span class="resumen-item" part="resumen-item">${this.t('stockCountOverTotal')}: ${this.#numero(this.totalSobrante)}</span>
          <span class="resumen-item" part="resumen-item">${this.t('stockCountNet')}: ${this.#numero(this.diferenciaNeta)}</span>
        </p>
        <iswc-button
          class="ajustar"
          part="ajustar"
          variant="solid"
          color="brand"
          @click=${this.#generarAjuste}
        >${this.t('stockCountGenerate')}</iswc-button>
        <p class="error" part="error" ?hidden=${!this.error}>${this.error}</p>
        <span class="sr" part="anuncio" aria-live="polite" aria-atomic="true">${this.anuncio}</span>
      </section>
    </div>`;
  }

  /** Una linea de la toma (un insumo con su existencia, su conteo y su diferencia). */
  #linea(linea: LineaToma): ReturnType<typeof html> {
    const contado = linea.tipo !== 'sin-contar';
    return html`<tr class="linea" part="linea" data-tipo=${linea.tipo}>
      <td class="celda-insumo" part="celda-insumo">${linea.nombre}</td>
      <td class="celda-existencia" part="celda-existencia">${this.#numero(linea.existencia)} ${linea.unidad}</td>
      <td class="celda-conteo" part="celda-conteo">
        <iswc-input
          class="conteo"
          part="conteo"
          name=${`conteo-${linea.id}`}
          type="number"
          inputmode="decimal"
          min="0"
          label-placement="float"
          label=${this.t('stockCountCountOf', linea.nombre)}
          value=${contado ? this.#numero(linea.conteo) : ''}
          @iswc-input=${(evento: Event) => this.#contar(linea.id, evento)}
        ></iswc-input>
      </td>
      <td class="celda-diferencia" part="celda-diferencia">${contado ? this.#conSigno(linea.diferencia) : '—'}</td>
      <td class="celda-estado" part="celda-estado">${this.#textoEstado(linea.tipo)}</td>
    </tr>`;
  }

  /** El tipo de la linea: sin contar, contada, faltante o sobrante. */
  #tipo(contado: boolean, diferencia: number): TipoLinea {
    if (!contado) return 'sin-contar';
    if (diferencia < 0) return 'faltante';
    if (diferencia > 0) return 'sobrante';
    return 'contado';
  }

  /** El texto visible del estado de la linea. */
  #textoEstado(tipo: TipoLinea): string {
    if (tipo === 'faltante') return this.t('stockCountStateShort');
    if (tipo === 'sobrante') return this.t('stockCountStateOver');
    if (tipo === 'contado') return this.t('stockCountStateCounted');
    return this.t('stockCountStateUncounted');
  }

  /** Carga los conteos que vienen de fuera (los que ya se habían tomado). */
  #cargaConteos(): void {
    const cargados: Record<string, number> = { ...this.conteo };
    for (const conteo of this.conteosDatos) cargados[conteo.id] = redondea(conteo.conteo);
    this.conteo = cargados;
  }

  /** Cuenta un insumo (y avisa del conteo con su diferencia). */
  #contar(id: string, evento: Event): void {
    const bruto = String((evento as CustomEvent<{ value?: string }>).detail?.value ?? '');
    if (!bruto.trim()) {
      const sinConteo = { ...this.conteo };
      delete sinConteo[id];
      this.conteo = sinConteo;
      this.error = '';
      return;
    }
    const valor = Number(bruto);
    const conteo = Number.isFinite(valor) ? redondea(valor) : 0;
    this.conteo = { ...this.conteo, [id]: conteo };
    const linea = this.lineas.find((l) => l.id === id);
    this.error = '';
    this.anuncio = this.t('stockCountCounted', linea?.nombre ?? id, this.#conSigno(linea?.diferencia ?? 0));
    emit(this, 'iswc-stock-count-count', {
      insumo_id: id,
      insumo: linea?.nombre ?? '',
      conteo,
      diferencia: linea?.diferencia ?? 0,
    });
  }

  /** Escribe la bodega que se cuenta. */
  #alEscribirBodega = (evento: Event): void => {
    this.bodega = String((evento as CustomEvent<{ value?: string }>).detail?.value ?? '');
  };

  /** Escribe la fecha de la toma. */
  #alEscribirFecha = (evento: Event): void => {
    this.fecha = String((evento as CustomEvent<{ value?: string }>).detail?.value ?? '');
  };

  /** Genera el ajuste (y avisa de lo que no se puede generar). */
  #generarAjuste = (): void => {
    const lineas = this.lineasContadas;
    if (!lineas.length) {
      const motivo = this.t('stockCountNoCounts');
      this.error = motivo;
      this.anuncio = motivo;
      emit(this, 'iswc-stock-count-error', { motivo });
      return;
    }
    this.error = '';
    const faltantes = lineas.filter((l) => l.diferencia < 0).length;
    const sobrantes = lineas.filter((l) => l.diferencia > 0).length;
    const id = `ti-${String(Date.now().toString(36))}`;
    this.anuncio = this.t('stockCountGenerated', String(lineas.length));
    emit(this, 'iswc-stock-count-adjust', {
      id,
      fecha: this.fecha,
      bodega: this.bodega,
      lineas: lineas.map((linea) => ({ ...linea })),
      total_lineas: lineas.length,
      faltantes,
      sobrantes,
      diferencia_neta: this.diferenciaNeta,
    });
  };


  /** Parsea el JSON de las existencias (una lista mala se trata como lista vacia). */
  #parseaExistencias(texto: string): Existencia[] {
    if (!texto) return [];
    try {
      const bruto: unknown = JSON.parse(texto);
      const parseo = ExistenciasSchema.safeParse(bruto);
      return parseo.success ? parseo.data : [];
    } catch {
      return [];
    }
  }

  /** Parsea el JSON de los conteos (una lista mala se trata como lista vacia). */
  #parseaConteos(texto: string): { id: string; conteo: number }[] {
    if (!texto) return [];
    try {
      const bruto: unknown = JSON.parse(texto);
      const parseo = ConteosSchema.safeParse(bruto);
      return parseo.success ? parseo.data : [];
    } catch {
      return [];
    }
  }

  /** El numero tal como se ve (coma decimal, sin separadores de miles). */
  #numero(valor: number): string {
    if (!Number.isFinite(valor)) return '0';
    return String(Number(valor.toFixed(DECIMALES)));
  }

  /** El numero con su signo (la diferencia: lo que falta va en negativo). */
  #conSigno(valor: number): string {
    if (valor > 0) return `+${this.#numero(valor)}`;
    return this.#numero(valor);
  }
}

define(IswcStockCount);
