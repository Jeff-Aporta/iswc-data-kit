// @contexto INDICE.md · src/components/data/stat.md
import { DEFAULT_INTENT, INTENT, normalizeIntent } from '@jeff-aporta/iswc-base/core/attrs.min.mjs';
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { atributosDe, PropsElement } from '@jeff-aporta/iswc-base/core/props-element.min.mjs';
import { StatPropsSchema } from './schemas/stat.schemas.js';
import type { StatProps } from './schemas/stat.schemas.js';
import css from 'iswc:css';

/**
 * <iswc-stat> — Stat / KPI Card (vanilla, zero dependencies).
 *
 * Bloque para KPI en dashboards: label, número principal, helper text,
 * cambio/trend opcional, icono y el valor del periodo anterior (la comparación).
 *
 *   <iswc-stat label="Ingresos" value="€ 1.249,00" helper="vs mes anterior" trend="+12.5"></iswc-stat>
 *
 * Atributos
 *   label       string
 *   value       string (texto del número principal)
 *   helper      string
 *   trend       string (e.g. "+12.5%" o "-3.2%")
 *   trend-direction up | down | flat   (auto-detect si trend empieza con + o -)
 *   icon        string (iconify id)
 *   color     brand | neutral | text | success | warning | danger | info | error (default 'brand')
 *   previous-value string (cifra del periodo anterior)
 *   previous-label string (etiqueta del periodo anterior)
 *
 * Slots
 *   label       override del label
 *   value       override del valor
 *   helper      override del helper
 *   trend       override del trend
 *   icon        override del icono
 *   previous    override de la línea del periodo anterior
 *
 * CSS Parts
 *   ::part(base) ::part(label) ::part(value) ::part(helper) ::part(trend) ::part(icon) ::part(previous)
 */
(() => {
  const TEMPLATE = document.createElement('template');
  TEMPLATE.innerHTML = /* html */ `
    <div class="stat" part="base">
      <div class="head" part="head">
        <div class="label" part="label"><slot name="label">Label</slot></div>
        <span class="icon" part="icon"><slot name="icon"></slot></span>
      </div>
      <div class="value" part="value"><slot name="value">—</slot></div>
      <div class="foot" part="foot">
        <span class="trend" part="trend"><slot name="trend"></slot></span>
        <span class="helper" part="helper"><slot name="helper"></slot></span>
      </div>
      <div class="previous" part="previous"><slot name="previous"></slot></div>
    </div>
  `;

  const INICIAL: StatProps = {
    label: '',
    value: '',
    helper: '',
    trend: '',
    trendDirection: '',
    icon: '',
    color: DEFAULT_INTENT,
    previousValue: '',
    previousLabel: '',
  };

  class IswcStat extends PropsElement<StatProps> {
    static override tag = 'iswc-stat';
    static override css = css;
    static override deps = ['iswc-icon'];
    static override observed = atributosDe(INICIAL);
    #root!: HTMLElement;

    constructor() {
      super(INICIAL, StatPropsSchema.partial());
      // El atributo `color` lo pone el primer pintado (#sync), no el constructor: un elemento
      // personalizado que nace con atributos ya puestos no se puede registrar (jsdom y el DOM lo rechazan).
      const shadow = this.shadowRoot!;
      shadow.appendChild(TEMPLATE.content.cloneNode(true));
      this.#root = shadow.querySelector<HTMLElement>('.stat')!;
    }

    protected override pintar(): void {
      this.#sync();
    }

    /** Un color fuera del catálogo no se cuela: vuelve al del catálogo. */
    override onAttributeChanged(name: string): void {
      if (name === 'color') {
        const bruto = this.getAttribute('color');
        if (bruto !== null && !INTENT.includes(bruto)) {
          this.setAttribute('color', DEFAULT_INTENT);
          return;
        }
      }
      super.onAttributeChanged(name);
    }

    #sync(): void {
      const { label, value, helper, trend, icon, previousValue, previousLabel } = this.props;
      // La familia la manda el catálogo del núcleo; el atributo del host la refleja para el mixin de variantes.
      const color = normalizeIntent(this.props.color);
      this.#root.dataset.color = color;
      if (this.getAttribute('color') !== color) this.setAttribute('color', color);
      const direction = this.#detectTrendDirection(trend);
      this.#root.dataset.trend = direction;
      // El lector de pantalla oye el nombre y la cifra: el autor que ponga su propio `aria-label` manda.
      if (label && value && !this.hasAttribute('aria-label')) this.setAttribute('aria-label', `${label}: ${value}`);
      // Los atributos llenan el contenido de reserva del slot: siguen vivos en cada cambio y lo proyectado manda.
      const slotDe = (slotName: string): HTMLSlotElement => this.shadowRoot!.querySelector<HTMLSlotElement>(`slot[name="${slotName}"]`)!;
      const proyectado = (slotName: string): boolean => slotDe(slotName).assignedNodes().length > 0;
      const setSlot = (slotName: string, attrVal: string | null): void => {
        const slot = slotDe(slotName);
        if (!proyectado(slotName) && attrVal) slot.textContent = attrVal;
      };
      setSlot('label', label);
      setSlot('value', value);
      setSlot('helper', helper);
      setSlot('trend', trend);
      // Sin contenido, su caja no se pinta.
      const hayHelper = !!helper || proyectado('helper');
      const hayTrend = !!trend || proyectado('trend');
      if (!helper) slotDe('helper').textContent = '';
      if (!trend) slotDe('trend').textContent = '';
      this.#root.querySelector<HTMLElement>('.helper')!.hidden = !hayHelper;
      this.#root.querySelector<HTMLElement>('.trend')!.hidden = !hayTrend;
      this.#root.querySelector<HTMLElement>('.foot')!.hidden = !hayHelper && !hayTrend;
      // La comparación contra el periodo anterior: cifra y etiqueta del periodo previo.
      const anterior = previousValue || proyectado('previous');
      this.#root.querySelector<HTMLElement>('.previous')!.hidden = !anterior;
      if (!proyectado('previous')) {
        const texto = anterior ? `${this.t('anterior')}: ${previousValue}${previousLabel ? ` · ${previousLabel}` : ''}` : '';
        slotDe('previous').textContent = texto;
      }
      // Icon
      const slotIcono = slotDe('icon');
      this.#root.querySelector<HTMLElement>('.icon')!.hidden = !icon && !proyectado('icon');
      if (proyectado('icon')) return;
      if (!icon) {
        slotIcono.replaceChildren();
        return;
      }
      const actual = slotIcono.querySelector('iswc-icon');
      if (actual) {
        actual.setAttribute('icon', icon);
        return;
      }
      const ic = document.createElement('iswc-icon');
      ic.setAttribute('icon', icon);
      ic.setAttribute('aria-hidden', 'true');
      slotIcono.replaceChildren(ic);
    }

    #detectTrendDirection(trend: string): 'up' | 'down' | 'flat' {
      const explicit = this.props.trendDirection;
      if (explicit === 'up' || explicit === 'down' || explicit === 'flat') return explicit;
      if (!trend) return 'flat';
      const trimmed = trend.trim();
      if (trimmed.startsWith('+')) return 'up';
      if (trimmed.startsWith('-')) return 'down';
      return 'flat';
    }
  }

  define(IswcStat, 'IswcStat');
})();
