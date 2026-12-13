// @contexto INDICE.md · src/components/data/unit-converter.md
import { define, emit } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, state, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { formato, registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { pedirTag } from '@jeff-aporta/iswc-base/core/pedir-tag.min.mjs';
import type { Unidad, UnitConverterEventos } from './schemas/unit-converter.schemas.js';
import { UnidadesSchema } from './schemas/unit-converter.schemas.js';
import css from 'iswc:css';

// Los controles viven en la LIB iswc-ui (protocolo 17): se piden por tag al loader, no se importan por ruta.
void Promise.all(['iswc-input', 'iswc-select', 'iswc-option'].map((t) => pedirTag(t)));

// Los textos del componente, en su propio diccionario (el del kit los resuelve por idioma).
registrarTerminos('es', {
  unitConverterCantidad: 'Cantidad',
  unitConverterEquivale: 'Equivale a',
  unitConverterUnidadOrigen: 'Unidad de origen',
  unitConverterUnidadDestino: 'Unidad de destino',
  unitConverterIntercambiar: 'Intercambiar las unidades',
  unitConverterSinUnidades: 'El insumo no tiene unidades de medida',
  unitConverterPorciones: 'porciones',
  unitConverterPorRendimiento: (cantidad: unknown, unidad: unknown, etiqueta: unknown) => `Por ${String(etiqueta)}: ${String(cantidad)} ${String(unidad)}`,
  unitConverterAnunciado: (cantidad: unknown, origen: unknown, resultado: unknown, destino: unknown) => `${String(cantidad)} ${String(origen)} equivalen a ${String(resultado)} ${String(destino)}`,
});

/** El máximo de decimales que se muestran (los decimales de más no aportan en una cocina). */
const DECIMALES = 6;

/**
 * <iswc-unit-converter> — convierte una cantidad entre las unidades de un mismo insumo y aplica el
 * rendimiento de la receta (cuántas porciones rinde).
 *
 *   <iswc-unit-converter
 *     units='[{"id":"g","nombre":"Gramo","abreviatura":"g","factor":1},{"id":"kg","nombre":"Kilogramo","abreviatura":"kg","factor":1000}]'
 *     value="500" from="g" to="kg" rendimiento="12" rendimiento-label="porciones">
 *   </iswc-unit-converter>
 *
 * El `factor` de una unidad dice cuántas unidades BASE representa: 1 kg son 1000 g (el factor del kg
 * es 1000 y el de la unidad base, 1). La conversión es `valor × factor(origen) ÷ factor(destino)`.
 *
 * Atributos <iswc-unit-converter>
 *   units             string  — las unidades del insumo (JSON: id, nombre, abreviatura, factor).
 *   value             number  — la cantidad, en la unidad de origen.
 *   from              string  — el id de la unidad de origen.
 *   to                string  — el id de la unidad de destino.
 *   rendimiento       number  — cuántas unidades rinde la receta (0 = sin rendimiento).
 *   rendimiento-label string  — qué rinde la receta ("porciones", "servicios").
 *
 * Eventos
 *   iswc-unit-convert  detail: { value, from, to, result, factor, rendimiento, porRendimiento }
 */
class IswcUnitConverter extends IswcReactive {
  static override tag = 'iswc-unit-converter';
  static override css = css;
  static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };
  static override deps = ['iswc-button', 'iswc-icon'];
  declare static events: UnitConverterEventos;

  /** Las unidades del insumo (JSON). */
  @prop() accessor units = '';
  /** La cantidad, en la unidad de origen. */
  @prop({ type: 'num' }) accessor value = 0;
  /** El id de la unidad de origen. */
  @prop() accessor from = '';
  /** El id de la unidad de destino. */
  @prop() accessor to = '';
  /** Cuántas unidades rinde la receta (0 = la receta no rinde). */
  @prop({ type: 'num' }) accessor rendimiento = 0;
  /** Qué rinde la receta ("porciones", "servicios"). */
  @prop() accessor rendimientoLabel = '';
  /** La cantidad convertida a la unidad de destino. */
  @state() accessor resultado = 0;

  /** Cache de las unidades ya parseadas (la lista solo se vuelve a leer si cambia el atributo). */
  #claveUnidades = '';
  #unidadesCache: Unidad[] = [];

  override connectedCallback(): void {
    super.connectedCallback();
    this.#recalcular();
  }

  /** Cambió algo de la conversión: se recalcula y se avisa. */
  @watch(['value', 'from', 'to', 'rendimiento', 'units'])
  alCambiar(): void {
    this.#recalcular();
    this.#avisa();
  }

  /** El factor de conversión de la unidad de origen a la de destino (0 si alguna no existe). */
  get factor(): number {
    const origen = this.#unidad(this.from);
    const destino = this.#unidad(this.to);
    if (!origen || !destino) return 0;
    return origen.factor / destino.factor;
  }

  /** La cantidad por unidad rendida (la receta); `null` si la receta no rinde. */
  get porRendimiento(): number | null {
    if (!(this.rendimiento > 0)) return null;
    return this.resultado / this.rendimiento;
  }

  /** La etiqueta de lo que rinde la receta ("porciones" si no se dice otra cosa). */
  get etiquetaRendimiento(): string {
    return this.rendimientoLabel || this.t('unitConverterPorciones');
  }

  override render() {
    const unidades = this.#unidades();
    const origen = this.#unidad(this.from);
    const destino = this.#unidad(this.to);
    const porRendimiento = this.porRendimiento;
    const abreviaturaDestino = destino?.abreviatura || destino?.nombre || '';
    return html`<div class="base" part="base">
      <iswc-input
        class="entrada"
        part="entrada"
        name="origen"
        type="number"
        inputmode="decimal"
        label=${this.t('unitConverterCantidad')}
        value=${this.#numero(this.value)}
        @iswc-input=${this.#alEscribirOrigen}
      ></iswc-input>
      <iswc-select
        class="unidad"
        part="unidad"
        name="from"
        label=${this.t('unitConverterUnidadOrigen')}
        value=${origen?.id ?? ''}
        @iswc-change=${this.#alCambiarOrigen}
      >
        ${repetir(unidades, (u) => u.id, (u) => html`<iswc-option value=${u.id}><span class="etiqueta">${u.abreviatura || u.nombre}</span></iswc-option>`)}
      </iswc-select>
      <iswc-button
        class="intercambiar"
        part="intercambiar"
        variant="soft"
        color="neutral"
        padding="square"
        aria-label=${this.t('unitConverterIntercambiar')}
        title=${this.t('unitConverterIntercambiar')}
        @click=${this.#intercambiar}
      >
        <iswc-icon slot="start" icon="mdi:arrow-expand-horizontal" aria-hidden="true"></iswc-icon>
      </iswc-button>
      <iswc-select
        class="unidad"
        part="unidad"
        name="to"
        label=${this.t('unitConverterUnidadDestino')}
        value=${destino?.id ?? ''}
        @iswc-change=${this.#alCambiarDestino}
      >
        ${repetir(unidades, (u) => u.id, (u) => html`<iswc-option value=${u.id}><span class="etiqueta">${u.abreviatura || u.nombre}</span></iswc-option>`)}
      </iswc-select>
      <iswc-input
        class="entrada"
        part="entrada"
        name="destino"
        type="number"
        inputmode="decimal"
        label=${this.t('unitConverterEquivale')}
        value=${this.#numero(this.resultado)}
        @iswc-input=${this.#alEscribirDestino}
      ></iswc-input>
      <p class="rendimiento" part="rendimiento" ?hidden=${porRendimiento === null}>
        ${porRendimiento === null ? '' : this.t('unitConverterPorRendimiento', this.#texto(porRendimiento), abreviaturaDestino, this.etiquetaRendimiento)}
      </p>
      <p class="sin-unidades" part="sin-unidades" ?hidden=${unidades.length > 0}>${this.t('unitConverterSinUnidades')}</p>
      <span class="sr" part="anuncio" aria-live="polite" aria-atomic="true">
        ${origen && destino ? this.t('unitConverterAnunciado', this.#texto(this.value), origen.abreviatura || origen.nombre, this.#texto(this.resultado), abreviaturaDestino) : ''}
      </span>
    </div>`;
  }

  /** Tras cada pintado: el estado `invalid` avisa de que las unidades no cuadran. */
  override actualizado(): void {
    this.estado('invalid', this.#unidades().length === 0 || !this.factor);
  }

  /** Las unidades del insumo (las valida el esquema; una lista mala se trata como lista vacía). */
  #unidades(): Unidad[] {
    if (this.#claveUnidades === this.units) return this.#unidadesCache;
    this.#claveUnidades = this.units;
    this.#unidadesCache = this.#parsea(this.units);
    return this.#unidadesCache;
  }

  /** Parsea el JSON de las unidades (o devuelve lista vacía si no es válido). */
  #parsea(texto: string): Unidad[] {
    if (!texto) return [];
    try {
      const bruto: unknown = JSON.parse(texto);
      const parseo = UnidadesSchema.safeParse(bruto);
      return parseo.success ? parseo.data : [];
    } catch {
      return [];
    }
  }

  /** La unidad de un id (o `null` si no existe). */
  #unidad(id: string): Unidad | null {
    if (!id) return null;
    return this.#unidades().find((u) => u.id === id) ?? null;
  }

  /** Recalcula el resultado (y deja las unidades de origen y destino coherentes). */
  #recalcular(): void {
    const unidades = this.#unidades();
    if (this.from && !this.#unidad(this.from)) this.from = '';
    if (this.to && !this.#unidad(this.to)) this.to = '';
    if (!this.from && unidades[0]) this.from = unidades[0].id;
    if (!this.to && unidades[1]) this.to = unidades[1].id;
    if (!this.to && unidades[0]) this.to = unidades[0].id;
    this.resultado = this.value * this.factor;
  }

  /** Avisa de la conversión (quien lo escucha guarda el dato). */
  #avisa(): void {
    emit(this, 'iswc-unit-convert', {
      value: this.value,
      from: this.from,
      to: this.to,
      result: this.resultado,
      factor: this.factor,
      rendimiento: this.rendimiento,
      porRendimiento: this.porRendimiento,
    });
  }

  /** El usuario escribe la cantidad de origen. */
  #alEscribirOrigen = (evento: Event): void => {
    const valor = Number((evento as CustomEvent<{ value?: string }>).detail?.value ?? '');
    if (!Number.isFinite(valor)) return;
    this.value = valor;
    this.#recalcular();
    this.#avisa();
  };

  /** El usuario escribe la cantidad de destino: se recalcula la de origen. */
  #alEscribirDestino = (evento: Event): void => {
    const valor = Number((evento as CustomEvent<{ value?: string }>).detail?.value ?? '');
    if (!Number.isFinite(valor)) return;
    this.resultado = valor;
    const factor = this.factor;
    if (factor) this.value = valor / factor;
    this.#avisa();
  };

  /** Elige la unidad de origen. */
  #alCambiarOrigen = (evento: Event): void => {
    const valor = String((evento as CustomEvent<{ value?: string }>).detail?.value ?? '');
    if (!valor) return;
    this.from = valor;
    this.#recalcular();
    this.#avisa();
  };

  /** Elige la unidad de destino. */
  #alCambiarDestino = (evento: Event): void => {
    const valor = String((evento as CustomEvent<{ value?: string }>).detail?.value ?? '');
    if (!valor) return;
    this.to = valor;
    this.#recalcular();
    this.#avisa();
  };

  /** Intercambia las dos unidades (y las dos cantidades). */
  #intercambiar = (): void => {
    const valor = this.value;
    const resultado = this.resultado;
    const origen = this.from;
    this.from = this.to;
    this.to = origen;
    this.value = resultado;
    this.resultado = valor;
    this.#recalcular();
    this.#avisa();
  };

  /** El número tal como va en un campo de formulario (punto decimal, sin separadores). */
  #numero(valor: number): string {
    if (!Number.isFinite(valor)) return '';
    return String(Number(valor.toFixed(DECIMALES)));
  }

  /** El número como se lee (con el formato del idioma). */
  #texto(valor: number): string {
    if (!Number.isFinite(valor)) return '';
    return formato('number', this.locale, { maximumFractionDigits: DECIMALES }).format(valor);
  }
}

define(IswcUnitConverter);
