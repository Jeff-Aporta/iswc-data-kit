// @contexto INDICE.md · src/components/data/README.md
import { formato } from '@jeff-aporta/iswc-base/core/localize.min.mjs';

/**
 * comparacion.ts — la variación de un indicador contra el periodo anterior.
 *
 * Es la UNA implementación del cálculo: la usan `iswc-stat-group` y `iswc-kpi-dashboard`.
 */

/** Lo mínimo que hace falta de un indicador para calcular su variación. */
export type IndicadorComparable = {
  /** Valor actual en número (con `previous` se calcula la variación). */
  actual: number | null;
  /** Valor del periodo anterior en número (con `actual` se calcula la variación). */
  previous: number | null;
  /** Valor del periodo anterior, ya formateado por la app. */
  previousValue: string;
  /** Variación ya calculada por la app (manda sobre la calculada aquí). */
  trend: string;
  /** Dirección de la variación: `up`, `down` o `flat`. */
  trendDirection: string;
};

/** La variación de un indicador: la cifra, su dirección y el valor del periodo anterior. */
export type Comparacion = {
  trend: string;
  direccion: string;
  previousValue: string;
  previousLabel: string;
};

/** Sin comparación: nada que pintar. */
export const SIN_COMPARACION: Comparacion = { trend: '', direccion: '', previousValue: '', previousLabel: '' };

/** Los dos periodos que se comparan: el actual y el anterior. */
export type PeriodoComparado = { actual: string; anterior: string } | null;

/** Cómo se compara: `auto` solo con los indicadores que tienen periodo anterior, `periodo` lo exige, `ninguna` no compara. */
export type ModoComparacion = 'auto' | 'periodo' | 'ninguna';

/**
 * La variación de un indicador contra el periodo anterior.
 *
 * - `auto`: compara los indicadores que traen `actual` y `previous`.
 * - `periodo`: además muestra el valor del periodo anterior aunque no haya variación.
 * - `ninguna`: no compara (pero respeta la variación que traiga el propio indicador).
 */
export const comparacionDe = (k: IndicadorComparable, modo: ModoComparacion, periodo: PeriodoComparado, locale: string): Comparacion => {
  const trendPropio = k.trend ? k.trend : '';
  const direccionPropia = k.trendDirection ? k.trendDirection : '';
  if (modo === 'ninguna') return { ...SIN_COMPARACION, trend: trendPropio, direccion: direccionPropia };
  const anterior = periodo?.anterior ?? '';
  const hayNumero = k.actual !== null && k.previous !== null && k.previous !== 0;
  const previousValue = k.previousValue || (k.previous !== null ? numero(k.previous, locale) : '');
  let trend = trendPropio;
  let direccion = direccionPropia;
  if (!trend && hayNumero) {
    const variacion = (k.actual! - k.previous!) / Math.abs(k.previous!);
    trend = porcentaje(variacion, locale);
    direccion = variacion > 0 ? 'up' : variacion < 0 ? 'down' : 'flat';
  }
  const muestraAnterior = modo === 'periodo' || !!previousValue;
  return {
    trend,
    direccion,
    previousValue: muestraAnterior ? previousValue : '',
    previousLabel: muestraAnterior ? anterior : '',
  };
};

/** Un número con el formato del locale (dos decimales como mucho). */
const numero = (valor: number, locale: string): string => formato('number', locale, { maximumFractionDigits: 2 }).format(valor);

/** Un porcentaje con el formato del locale (un decimal). */
const porcentaje = (valor: number, locale: string): string => formato('number', locale, { style: 'percent', maximumFractionDigits: 1 }).format(valor);
