// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * diagram-palette.ts — tema de diagrama leído de los tokens del kit. Mismos colores que las gráficas,
 * resueltos a literales porque el SVG de un diagrama se exporta y debe verse igual fuera de la página.
 * Sin tokens (headless, export en Deno) quedan los temas base de sequence-spec.
 */
import { colorContrast, fijarSerieColores, flattenColors, legibleInk, SERIE_HUES } from '@jeff-aporta/iswc-base/core/color.min.mjs';
// La paleta de graficos es de esta LIB (los graficos se movieron aqui desde iswc-base): import local.
import { resolveColor, seriesColor } from '../../components/iswd/charts/utils/chart-palette.js';
import type { DiagramTheme } from '../../consts/schemas/diagram-base.schemas.js';
import { sequenceThemeDark, sequenceThemeLight } from './sequence-spec.js';

/** Fondo del sitio donde vive `el` (`--iswc-surface-bg`), o null si la página no lo declara. */
export function surfaceColor(el: Element): string | null {
  if (typeof document === 'undefined' || !getComputedStyle(el).getPropertyValue('--iswc-surface-bg').trim()) return null;
  return resolveColor(el, 'var(--iswc-surface-bg)', 'transparent');
}

/** `ink` legible sobre lo que hay detrás: las capas de `layers` (de abajo arriba) sobre el fondo del sitio. */
export function inkOver(theme: DiagramTheme, ink: string, ...layers: string[]): string {
  return legibleInk(ink, flattenColors(theme.surface ?? '#ffffff', ...layers));
}

/** Tema del diagrama `el` con la paleta activa, y las series listas para los tonos automáticos. */
export function paletteTheme(el: Element, dark: boolean): DiagramTheme {
  const base = dark ? sequenceThemeDark() : sequenceThemeLight();
  if (typeof document === 'undefined') return base;
  fijarSerieColores(SERIE_HUES.map((_h, i) => resolveColor(el, seriesColor(i), base.accent)));
  const elev = 'var(--iswc-bg-elev)';
  const surface = surfaceColor(el) ?? (dark ? '#0d1117' : '#ffffff');
  const text = resolveColor(el, 'var(--iswc-text)', base.text);
  const mezcla = (color: string, pct: number): string => `color-mix(in srgb, ${color} ${pct}%, transparent)`;
  // La caja elevada es papel; si la letra del sitio no se lee en ella (Panda), la caja sale de esa letra.
  const chip = (pct: number, tint: number): string => {
    const elevated = resolveColor(el, mezcla(elev, pct), base.chipFill);
    return colorContrast(text, flattenColors(surface, elevated)) >= 4.5 ? elevated : resolveColor(el, mezcla('var(--iswc-text)', tint), base.chipFill);
  };
  return {
    ...base,
    surface,
    text,
    muted: resolveColor(el, 'var(--iswc-text-dim)', base.muted),
    grid: resolveColor(el, mezcla('var(--iswc-border)', 85), base.grid),
    border: resolveColor(el, 'var(--iswc-border)', base.border),
    accent: resolveColor(el, 'var(--iswc-chart-1)', base.accent),
    altFill: resolveColor(el, mezcla('var(--iswc-chart-1)', 8), base.altFill),
    altBorder: resolveColor(el, mezcla('var(--iswc-chart-1)', 55), base.altBorder),
    chipFill: chip(90, 10),
    chipFillSoft: chip(50, 5),
    dotText: resolveColor(el, 'var(--iswc-chart-on-1)', base.dotText),
  };
}
