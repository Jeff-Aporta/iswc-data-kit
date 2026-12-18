// @contexto INDICE.md · src/components/data/README.md
/**
 * ag-grid/celdas-renderers — Renderers declarativos: `cellRenderer: 'delta'`.
 *
 * Todos devuelven string y no crean custom elements (salvo el icono Iconify de
 * una accion que lo pida): el pool recicla el DOM y un scroll repinta decenas de
 * celdas por cuadro. Los parametros llegan en `ctx.params` (cellRendererParams).
 */
import type { Options } from './cells-renderers.schemas.js';
import type { CellContext, CellRenderer } from '../core/contract.schemas.js';
import { fmtDate, fmtCurrency, fmtNumber, fmtPorcentaje, fmtValue } from './cells-formats.js';
import { toNumber, escaparHtml, limpiarCss, urlSegura } from './cells-html.js';
import { htmlSparkline, normalizeSeries, seriesSummary } from './cells-spark.js';
import type { CellAction, CellChange, DateFormat, CurrencyFormat, NumberFormat, PercentFormat, ValueFormat, SparklineOptions, Umbral } from './cells.schemas.js';
import { cellParams } from './cells-values.js';
import { INTENT } from '@jeff-aporta/iswc-base/core/attrs.min.mjs';

/* Los tonos de celda son las familias del catalogo del nucleo: una sola fuente. */
const TONOS = new Set<string>(INTENT);
const FLECHA_ARRIBA = '<svg class="iswc-ag-flecha" viewBox="0 0 10 10" aria-hidden="true"><path d="M5 1.5 9.5 8.5H.5z"/></svg>';
const FLECHA_ABAJO = '<svg class="iswc-ag-flecha" viewBox="0 0 10 10" aria-hidden="true"><path d="M5 8.5.5 1.5h9z"/></svg>';
const MARCA = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.5 5 9l4.5-5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const COLORES_LOGO = 7;

function textoDe(ctx: CellContext, clave: string, porDefecto: string): string {
  return ctx.grid.texto(clave, porDefecto);
}

/** Lee un parametro que puede ser dato fijo, funcion(params) o, con `campo`, ruta en la fila. */
function resolve(ctx: CellContext, opcion: unknown): unknown {
  return typeof opcion === 'function' ? (opcion as (p: unknown) => unknown)(cellParams(ctx)) : opcion;
}

function campo(ctx: CellContext, nombre: unknown): unknown {
  return typeof nombre === 'string' ? ctx.data?.[nombre] : undefined;
}

function tonoHtml(tono: string | undefined): { clase: string; estilo: string } {
  if (!tono) return { clase: 'iswc-ag-tono-neutral', estilo: '' };
  if (TONOS.has(tono)) return { clase: `iswc-ag-tono-${tono}`, estilo: '' };
  return { clase: '', estilo: ` style="--iswc-ag-tono:${escaparHtml(limpiarCss(tono))}"` };
}

function iniciales(texto: string): string {
  const palabras = texto.trim().split(/[\s._-]+/).filter(Boolean);
  if (palabras.length > 1) return `${palabras[0]?.[0] ?? ''}${palabras[1]?.[0] ?? ''}`.toUpperCase();
  return texto.trim().slice(0, 2).toUpperCase();
}

function indiceColor(texto: string): number {
  let h = 0;
  for (let i = 0; i < texto.length; i++) h = (h * 31 + texto.charCodeAt(i)) | 0;
  return Math.abs(h) % COLORES_LOGO;
}

function logoHtml(url: unknown, texto: string): string {
  const seguro = urlSegura(url);
  const imagen = seguro ? `<img src="${escaparHtml(seguro)}" alt="" loading="lazy" decoding="async">` : '';
  return `<span class="iswc-ag-logo iswc-ag-logo-${indiceColor(texto)}" aria-hidden="true">${escaparHtml(iniciales(texto))}${imagen}</span>`;
}

/** Logo + texto + subtexto, p. ej. ticker y nombre de empresa. El logo roto deja las iniciales. */
const logoTexto: CellRenderer = (ctx) => {
  const p = ctx.params;
  const principal = ctx.texto;
  if (!principal) return '';
  const logo = resolve(ctx, p['logo']) ?? campo(ctx, p['logoField']);
  const sub = resolve(ctx, p['sub']) ?? campo(ctx, p['subField']);
  const secundario = sub == null || sub === '' ? '' : `<span class="iswc-ag-sub">${escaparHtml(sub)}</span>`;
  const enLinea = p['enLinea'] === true ? ' iswc-ag-logotexto-linea' : '';
  return `<span class="iswc-ag-logotexto${enLinea}">${logoHtml(logo, principal)}<span class="iswc-ag-logotexto-txt"><span class="iswc-ag-principal">${escaparHtml(principal)}</span>${secundario}</span></span>`;
};

export const sparkline: CellRenderer = (ctx) => {
  const p = ctx.params;
  const o = (p['sparklineOptions'] ?? {}) as SparklineOptions;
  const opciones: SparklineOptions = p['tipo'] ? { ...o, type: p['tipo'] as SparklineOptions['type'] } : o;
  const serie = normalizeSeries(ctx.value, opciones);
  const r = seriesSummary(serie);
  if (r.n === 0) return '';
  const plantilla = textoDe(ctx, 'sparklineResumen', '{n} valores, ultimo {ultimo}');
  const etiqueta = plantilla.replace('{n}', String(r.n)).replace('{ultimo}', fmtNumber(r.ultimo, { maxDecimales: 2 }));
  return htmlSparkline(ctx.value, opciones, etiqueta);
};

function direccion(n: number, umbral: number): 'up' | 'down' | 'flat' {
  if (Math.abs(n) <= umbral) return 'flat';
  return n > 0 ? 'up' : 'down';
}

function deltaHtml(n: number, texto: string, invertir: boolean, umbral: number, soloIcono: boolean): string {
  const d = direccion(n, umbral);
  const flecha = d === 'up' ? FLECHA_ARRIBA : d === 'down' ? FLECHA_ABAJO : '';
  const bueno = invertir ? d === 'down' : d === 'up';
  const clase = d === 'flat' ? 'iswc-ag-flat' : bueno ? 'iswc-ag-up' : 'iswc-ag-down';
  const contenido = soloIcono ? '' : `<span>${escaparHtml(texto)}</span>`;
  return `<span class="iswc-ag-delta ${clase}">${flecha}${contenido}</span>`;
}

/** Variacion con flecha y color. `invertir`: para costos, bajar es lo bueno. */
export const delta: CellRenderer = (ctx) => {
  const p = ctx.params;
  const n = toNumber(ctx.value);
  if (n == null) return ctx.texto ? escaparHtml(ctx.texto) : '';
  const formato = p['formato'] as ValueFormat | undefined;
  const con = p as CurrencyFormat & PercentFormat;
  const absoluto = p['conSigno'] === true ? n : Math.abs(n);
  const texto = formato || p['decimales'] != null ? fmtValue(absoluto, formato, { ...con, signo: p['conSigno'] === true }) : (ctx.def['valueFormatter'] ? ctx.texto : fmtNumber(absoluto, con));
  return deltaHtml(n, texto, p['invertir'] === true, toNumber(p['umbral']) ?? 0, p['soloIcono'] === true);
};

function pillHtml(ctx: CellContext, valor: unknown): string {
  const p = ctx.params;
  const clave = String(valor);
  const colores = p['colores'] as Record<string, string> | undefined;
  const etiquetas = p['etiquetas'] as Record<string, string> | undefined;
  const { clase, estilo } = tonoHtml(colores?.[clave] ?? (p['tono'] as string | undefined));
  const texto = etiquetas?.[clave] ?? (Array.isArray(ctx.value) ? clave : ctx.texto || clave);
  const punto = p['punto'] === true ? '<i class="iswc-ag-pill-punto"></i>' : '';
  return `<span class="iswc-ag-pill ${clase}"${estilo}>${punto}${escaparHtml(texto)}</span>`;
}

/** Estado o etiquetas. `colores` admite tonos del kit o un color CSS; un arreglo pinta varias. */
export const pill: CellRenderer = (ctx) => {
  if (ctx.value == null || ctx.value === '') return '';
  if (!Array.isArray(ctx.value)) return pillHtml(ctx, ctx.value);
  return `<span class="iswc-ag-pills">${ctx.value.map((v: unknown) => pillHtml(ctx, v)).join('')}</span>`;
};

function tonoPorUmbral(porcentaje: number, umbrales: Umbral[] | undefined): string | undefined {
  return umbrales?.find((u) => porcentaje <= u.hasta)?.tono;
}

export const progreso: CellRenderer = (ctx) => {
  const p = ctx.params;
  const n = toNumber(ctx.value);
  if (n == null) return '';
  const min = toNumber(p['min']) ?? 0;
  const max = toNumber(p['max']) ?? 100;
  const porcentaje = Math.max(0, Math.min(100, ((n - min) / (max - min || 1)) * 100));
  const { clase, estilo } = tonoHtml(tonoPorUmbral(porcentaje, p['umbrales'] as Umbral[] | undefined) ?? (p['tono'] as string | undefined) ?? 'brand');
  const etiqueta = p['sinTexto'] === true ? '' : `<span class="iswc-ag-progreso-txt">${escaparHtml(ctx.texto || fmtNumber(n, { maxDecimales: 1 }))}</span>`;
  return `<span class="iswc-ag-progreso ${clase}"${estilo} role="progressbar" aria-valuemin="${min}" aria-valuemax="${max}" aria-valuenow="${n}"><span class="iswc-ag-progreso-riel"><span style="inline-size:${Math.round(porcentaje * 10) / 10}%"></span></span>${etiqueta}</span>`;
};

const rating: CellRenderer = (ctx) => {
  const n = toNumber(ctx.value);
  if (n == null) return '';
  const max = toNumber(ctx.params['max']) ?? 5;
  const estrellas = '★'.repeat(max);
  const porcentaje = Math.max(0, Math.min(100, (n / max) * 100));
  const etiqueta = textoDe(ctx, 'ratingResumen', '{n} de {max}').replace('{n}', String(n)).replace('{max}', String(max));
  return `<span class="iswc-ag-rating" role="img" aria-label="${escaparHtml(etiqueta)}"><span aria-hidden="true">${estrellas}</span><span class="iswc-ag-rating-lleno" aria-hidden="true" style="inline-size:${porcentaje}%">${estrellas}</span></span>`;
};

/** Casilla de solo lectura; si la columna es editable, un clic alterna (ver `instalar`). */
export const booleano: CellRenderer = (ctx) => {
  if (ctx.value == null && ctx.params['mostrarVacio'] !== true) return '';
  const marcado = ctx.value === true || ctx.value === 'true';
  const editable = ctx.def['editable'] === true;
  const clase = `iswc-ag-check${marcado ? ' iswc-ag-check-on' : ''}${editable ? ' iswc-ag-check-editable' : ''}`;
  return `<span class="${clase}" role="checkbox" aria-checked="${marcado}" aria-readonly="${!editable}">${marcado ? MARCA : ''}</span>`;
};

function numerico(ctx: CellContext, texto: string, opciones: Options): string {
  if (!texto) return '';
  const clase = opciones['colorSigno'] === true ? ` ${claseSigno(ctx.value)}` : '';
  return `<span class="iswc-ag-num${clase}">${escaparHtml(texto)}</span>`;
}

function claseSigno(valor: unknown): string {
  const n = toNumber(valor) ?? 0;
  if (n === 0) return 'iswc-ag-flat';
  return n > 0 ? 'iswc-ag-up' : 'iswc-ag-down';
}

const numero: CellRenderer = (ctx) => numerico(ctx, ctx.def['valueFormatter'] ? ctx.texto : fmtNumber(ctx.value, ctx.params as NumberFormat), ctx.params);
const moneda: CellRenderer = (ctx) => numerico(ctx, ctx.def['valueFormatter'] ? ctx.texto : fmtCurrency(ctx.value, ctx.params as CurrencyFormat), ctx.params);
export const porcentaje: CellRenderer = (ctx) => numerico(ctx, ctx.def['valueFormatter'] ? ctx.texto : fmtPorcentaje(ctx.value, ctx.params as PercentFormat), ctx.params);

export const fecha: CellRenderer = (ctx) => {
  const texto = ctx.def['valueFormatter'] ? ctx.texto : fmtDate(ctx.value, ctx.params as DateFormat);
  return texto ? `<span class="iswc-ag-num">${escaparHtml(texto)}</span>` : '';
};

export const renderLink: CellRenderer = (ctx) => {
  const p = ctx.params;
  const url = urlSegura(resolve(ctx, p['href']) ?? ctx.value);
  const texto = resolve(ctx, p['texto']) ?? ctx.texto;
  if (!url) return escaparHtml(texto);
  const externo = p['target'] ?? '_blank';
  return `<a class="iswc-ag-link" href="${escaparHtml(url)}" target="${escaparHtml(externo)}" rel="noopener noreferrer">${escaparHtml(texto)}</a>`;
};

function iconoAccion(a: CellAction): string {
  if (a.svg) return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${escaparHtml(a.svg)}"/></svg>`;
  if (a.icono) return `<iswc-icon icon="${escaparHtml(a.icono)}"></iswc-icon>`;
  return escaparHtml(a.texto ?? a.id);
}

/** Botones por fila. El clic se delega en `instalar`: aqui no hay listeners por celda. */
export const actions: CellRenderer = (ctx) => {
  const lista = (resolve(ctx, ctx.params['acciones']) ?? []) as CellAction[];
  const botones: string[] = [];
  for (const a of lista) {
    if (a.visible != null && !resolve(ctx, a.visible)) continue;
    const apagado = a.deshabilitado != null && resolve(ctx, a.deshabilitado) ? ' disabled' : '';
    const { clase, estilo } = tonoHtml(a.tono);
    const titulo = escaparHtml(a.texto ?? a.id);
    botones.push(`<button class="iswc-ag-accion ${a.tono ? clase : ''}"${estilo} type="button" data-accion="${escaparHtml(a.id)}" title="${titulo}" aria-label="${titulo}"${apagado}>${iconoAccion(a)}</button>`);
  }
  return `<span class="iswc-ag-acciones">${botones.join('')}</span>`;
};

/** Equivale a agAnimateShowChangeCellRenderer: la diferencia junto al valor, y luego se apaga. */
const animarCambio: CellRenderer = (ctx) => {
  const valor = `<span class="iswc-ag-num">${escaparHtml(ctx.texto)}</span>`;
  const cambio = ctx.params['cambio'] as CellChange | undefined;
  const nuevo = toNumber(cambio?.nuevo);
  const anterior = toNumber(cambio?.anterior);
  if (nuevo == null || anterior == null || nuevo === anterior) return valor;
  const diferencia = nuevo - anterior;
  const texto = fmtNumber(Math.abs(diferencia), { maxDecimales: 2 });
  return `<span class="iswc-ag-cambio">${deltaHtml(diferencia, texto, false, 0, false)}${valor}</span>`;
};

/** Equivale a agAnimateSlideCellRenderer: el valor previo se desliza y se desvanece. */
const animarDeslizar: CellRenderer = (ctx) => {
  const valor = `<span class="iswc-ag-num">${escaparHtml(ctx.texto)}</span>`;
  const cambio = ctx.params['cambio'] as CellChange | undefined;
  if (cambio == null || cambio.anterior == null) return valor;
  return `<span class="iswc-ag-deslizar"><span class="iswc-ag-deslizar-viejo" aria-hidden="true">${escaparHtml(cambio.anterior)}</span>${valor}</span>`;
};

/** Botón de tres puntos del menú de fila: la app abre su menú al recibir el evento. */
const menuFila: CellRenderer = (ctx) => {
  const etiqueta = escaparHtml(textoDe(ctx, 'menuFilaMasOpciones', 'Más opciones'));
  return '<button class="mim-dg__row-menu" type="button" data-row-menu="1" title="' + etiqueta + '" aria-label="' + etiqueta + '"><iswc-icon icon="mdi:dots-vertical"></iswc-icon></button>';
};

export const RENDERERS: Record<string, CellRenderer> = {
  logoTexto,
  ticker: logoTexto,
  sparkline,
  agSparklineCellRenderer: sparkline,
  delta,
  pill,
  progreso,
  rating,
  booleano,
  agCheckboxCellRenderer: booleano,
  numero,
  moneda,
  porcentaje,
  fecha,
  renderLink,
  link: renderLink,
  actions,
  menuFila,
  animarCambio,
  agAnimateShowChangeCellRenderer: animarCambio,
  animarDeslizar,
  agAnimateSlideCellRenderer: animarDeslizar,
};
