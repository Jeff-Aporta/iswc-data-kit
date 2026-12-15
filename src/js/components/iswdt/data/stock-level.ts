// @contexto INDICE.md · src/components/data/stock-level.md
import { emit, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { atributosDe, PropsElement } from '@jeff-aporta/iswc-base/core/props-element.min.mjs';
import { StockLevelPropsSchema } from './schemas/stock-level.schemas.js';
import type { StockLevelEstado, StockLevelEventos, StockLevelProps } from './schemas/stock-level.schemas.js';
import css from 'iswc:css';

// Los textos del componente, en su propio diccionario (el del kit los resuelve por idioma).
registrarTerminos('es', {
  stockLevelEstadoOk: 'Correcto',
  stockLevelEstadoAlerta: 'En alerta',
  stockLevelEstadoBajo: 'Stock bajo',
  stockLevelEstadoSinStock: 'Sin stock',
  stockLevelMinimo: 'Mínimo',
  stockLevelAviso: 'Aviso',
  stockLevelCantidad: (n: unknown, u: unknown) => `${String(n)} ${String(u)}`.trim(),
  stockLevelValor: (n: unknown, u: unknown, m: unknown) => `${String(n)} ${String(u)} de un mínimo de ${String(m)} ${String(u)}`.trim(),
});

/**
 * <iswc-stock-level> — el nivel de stock de un insumo: la cantidad, el mínimo, el aviso y la unidad de medida.
 *
 *   <iswc-stock-level etiqueta="Harina" cantidad="3" minimo="5" alerta="10" unidad="kg"></iswc-stock-level>
 *
 * El estado sale de los números: por debajo del mínimo es `bajo`, por debajo del aviso es `alerta` y si no `ok`.
 * Cada vez que cambia el nivel (o al pintarse) emite `iswc-stock-level-change` con el detalle.
 *
 * CSS parts: base, head, label, status, value, unit, bar, fill, marker-minimum, marker-alert, footer.
 */
const INICIAL: StockLevelProps = {
  etiqueta: '',
  cantidad: 0,
  minimo: 0,
  alerta: 0,
  unidad: '',
  decimales: 0,
};

/** El estado del nivel: `bajo` manda sobre `alerta` (el mínimo es lo crítico). */
const estadoDe = (cantidad: number, minimo: number, alerta: number): StockLevelEstado => {
  if (minimo > 0 && cantidad < minimo) return 'bajo';
  if (alerta > 0 && cantidad < alerta) return 'alerta';
  return 'ok';
};

/** El número con sus decimales (sin depender del locale del navegador). */
const numero = (valor: number, decimales: number): string => (decimales > 0 ? valor.toFixed(decimales) : String(Math.round(valor)));

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = /* html */ `
  <div class="nivel" part="base">
    <div class="cabecera" part="head">
      <span class="etiqueta" part="label"><slot name="label"></slot></span>
      <span class="estado" part="status"></span>
    </div>
    <div class="valor" part="value"><slot name="value"></slot></div>
    <div class="barra" part="bar" role="progressbar">
      <div class="relleno" part="fill"></div>
      <div class="marca marca-minimo" part="marker-minimum"></div>
      <div class="marca marca-alerta" part="marker-alert"></div>
    </div>
    <div class="pies" part="footer"><slot name="footer"></slot></div>
  </div>
`;

class IswcStockLevel extends PropsElement<StockLevelProps> {
  static override tag = 'iswc-stock-level';
  static override css = css;
  static override observed = atributosDe(INICIAL);
  declare static events: StockLevelEventos;
  #root!: HTMLElement;
  /** La firma de los números pintados: si cambia, el componente avisa. */
  #firma = '';

  constructor() {
    super(INICIAL, StockLevelPropsSchema.partial());
    const shadow = this.shadowRoot!;
    shadow.appendChild(TEMPLATE.content.cloneNode(true));
    this.#root = shadow.querySelector<HTMLElement>('.nivel')!;
  }

  protected override pintar(): void {
    const { etiqueta, cantidad, minimo, alerta, unidad, decimales } = this.props;
    const estado = estadoDe(cantidad, minimo, alerta);
    this.#root.dataset.estado = estado;
    this.estado('ok', estado === 'ok');
    this.estado('alerta', estado === 'alerta');
    this.estado('bajo', estado === 'bajo');
    const textoEstado = this.#textoEstado(estado, cantidad);
    this.#root.querySelector<HTMLElement>('.estado')!.textContent = textoEstado;
    this.#pintarBarra(etiqueta, cantidad, minimo, alerta, unidad, decimales);
    this.#pintarSlots(etiqueta, cantidad, minimo, alerta, unidad, decimales);
    if (etiqueta && !this.hasAttribute('aria-label')) {
      this.setAttribute('aria-label', etiqueta);
      this.setAttribute('role', 'group');
    }
    const firma = `${cantidad}|${minimo}|${alerta}|${unidad}|${estado}`;
    if (firma === this.#firma) return;
    this.#firma = firma;
    emit(this, 'iswc-stock-level-change', { etiqueta, cantidad, minimo, alerta, unidad, estado, estadoTexto: textoEstado });
  }

  /** El texto visible del estado (el que se ve y el que se avisa). */
  #textoEstado(estado: StockLevelEstado, cantidad: number): string {
    if (cantidad <= 0) return this.t('stockLevelEstadoSinStock');
    if (estado === 'bajo') return this.t('stockLevelEstadoBajo');
    if (estado === 'alerta') return this.t('stockLevelEstadoAlerta');
    return this.t('stockLevelEstadoOk');
  }

  /** La barra: el relleno según el nivel y las marcas del mínimo y del aviso. */
  #pintarBarra(etiqueta: string, cantidad: number, minimo: number, alerta: number, unidad: string, decimales: number): void {
    const escala = Math.max(cantidad, minimo, alerta, 1);
    const barra = this.#root.querySelector<HTMLElement>('.barra')!;
    const relleno = this.#root.querySelector<HTMLElement>('.relleno')!;
    relleno.style.inlineSize = `${(cantidad / escala) * 100}%`;
    barra.setAttribute('aria-valuemin', '0');
    barra.setAttribute('aria-valuemax', String(escala));
    barra.setAttribute('aria-valuenow', String(cantidad));
    barra.setAttribute('aria-valuetext', this.t('stockLevelValor', numero(cantidad, decimales), unidad, numero(minimo, decimales)));
    // role=progressbar necesita nombre accesible propio (aria-label o aria-labelledby).
    barra.setAttribute('aria-label', etiqueta || this.t('stockLevelEstadoOk'));
    const marcaMinimo = this.#root.querySelector<HTMLElement>('.marca-minimo')!;
    marcaMinimo.style.insetInlineStart = `${(minimo / escala) * 100}%`;
    marcaMinimo.hidden = minimo <= 0;
    const marcaAlerta = this.#root.querySelector<HTMLElement>('.marca-alerta')!;
    marcaAlerta.style.insetInlineStart = `${(alerta / escala) * 100}%`;
    marcaAlerta.hidden = alerta <= 0;
  }

  /** Los slots: lo proyectado manda; si no hay nada, los atributos llenan el hueco. */
  #pintarSlots(etiqueta: string, cantidad: number, minimo: number, alerta: number, unidad: string, decimales: number): void {
    const slotDe = (nombre: string): HTMLSlotElement => this.shadowRoot!.querySelector<HTMLSlotElement>(`slot[name="${nombre}"]`)!;
    const proyectado = (nombre: string): boolean => slotDe(nombre).assignedNodes().length > 0;
    if (!proyectado('label')) slotDe('label').textContent = etiqueta;
    if (!proyectado('value')) slotDe('value').textContent = this.t('stockLevelCantidad', numero(cantidad, decimales), unidad);
    if (!proyectado('footer')) {
      const partes = [`${this.t('stockLevelMinimo')}: ${this.t('stockLevelCantidad', numero(minimo, decimales), unidad)}`];
      if (alerta > 0) partes.push(`${this.t('stockLevelAviso')}: ${this.t('stockLevelCantidad', numero(alerta, decimales), unidad)}`);
      slotDe('footer').textContent = partes.join(' · ');
    }
  }
}

define(IswcStockLevel, 'IswcStockLevel');
