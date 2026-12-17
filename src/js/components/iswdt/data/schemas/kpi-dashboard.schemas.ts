// @contexto INDICE.md · src/components/data/README.md
/**
 * kpi-dashboard.schemas.ts — props de `<iswc-kpi-dashboard>`.
 */
import { z } from "zod";
import { DEFAULT_INTENT, INTENT_VALUES } from '@jeff-aporta/iswc-base/core/attrs.min.mjs';

/** El filtro activo de la vista: qué datos se están mirando. */
export const KpiDashboardFiltroSchema = z.object({
  /** Identificador del filtro: los indicadores con otro `filtroId` no se pintan. */
  id: z.string().default(""),
  /** Nombre del filtro («Local», «Canal»…). */
  etiqueta: z.string().default(""),
  /** Valor activo del filtro («Centro», «Delivery»…). */
  valor: z.string().default(""),
});
export type KpiDashboardFiltro = z.infer<typeof KpiDashboardFiltroSchema>;

/** Los dos periodos que se comparan: el actual y el anterior. */
export const KpiDashboardPeriodoSchema = z.object({
  /** Etiqueta del periodo actual («diciembre 2026»). */
  actual: z.string().default(""),
  /** Etiqueta del periodo anterior («noviembre 2026»). */
  anterior: z.string().default(""),
});
export type KpiDashboardPeriodo = z.infer<typeof KpiDashboardPeriodoSchema>;

/** Un indicador del tablero: la cifra, su variación y la serie del gráfico. */
export const KpiDashboardItemSchema = z.object({
  /** Identificador del indicador: la celda se reconoce entre refrescos. */
  id: z.string(),
  /** Nombre del indicador («Ventas brutas»). */
  label: z.string(),
  /** Cifra ya formateada por la app («$ 31.780.000»). */
  value: z.string(),
  /** Valor actual en número: con `previous` el tablero calcula la variación. */
  actual: z.number().nullable().default(null),
  /** Valor del periodo anterior en número: con `actual` el tablero calcula la variación. */
  previous: z.number().nullable().default(null),
  /** Valor del periodo anterior, ya formateado por la app («$ 28.000.000»). */
  previousValue: z.string().default(""),
  /** Texto de apoyo («vs. mes anterior»). */
  helper: z.string().default(""),
  /** Ícono del indicador (id de iconify). */
  icon: z.string().default(""),
  /** Tono del indicador. */
  /** Tono del indicador: la familia sale del catálogo del núcleo (una sola fuente). */
  color: z.enum(INTENT_VALUES).default(DEFAULT_INTENT),
  /** Variación ya calculada por la app (manda sobre la calculada por el tablero). */
  trend: z.string().default(""),
  /** Dirección de la variación: `up`, `down` o `flat`. */
  trendDirection: z.enum(["up", "down", "flat", ""]).default(""),
  /** A qué filtro pertenece el indicador: vacío = sirve para todos los filtros. */
  filtroId: z.string().default(""),
  /** La serie del gráfico del indicador (los valores del periodo, del mas antiguo al mas nuevo). */
  serie: z.array(z.number()).default([]),
  /** Nombre accesible de la serie (lo lee el lector de pantalla). */
  serieLabel: z.string().default(""),
});
export type KpiDashboardItem = z.infer<typeof KpiDashboardItemSchema>;

export const KpiDashboardPropsSchema = z.object({
  /** `null` pinta esqueletos: los datos aún no llegan. */
  items: z.array(KpiDashboardItemSchema).nullable(),
  /** Cuántos esqueletos se pintan mientras cargan los datos. */
  esqueletos: z.number().int().nonnegative(),
  /** `auto` compara solo los indicadores que tienen periodo anterior; `periodo` lo exige; `ninguna` no compara. */
  comparacion: z.enum(["auto", "periodo", "ninguna"]).default("auto"),
  /** Etiquetas de los dos periodos que se comparan. */
  periodo: KpiDashboardPeriodoSchema.nullable().default(null),
  /** El filtro activo: el tablero solo pinta los indicadores de ese filtro. */
  filtro: KpiDashboardFiltroSchema.nullable().default(null),
  /** El gráfico de cada indicador: `sparkline` (línea), `bar` (barras) o `ninguno`. */
  grafico: z.enum(["sparkline", "bar", "ninguno"]).default("sparkline"),
  /** Título del tablero (encabezado). */
  titulo: z.string().default(""),
});
export type KpiDashboardProps = z.infer<typeof KpiDashboardPropsSchema>;

/** Eventos del componente: `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type KpiDashboardEventos = { /** El filtro o el periodo cambiaron: quien muestra los datos los recarga. */ "iswc-kpi-dashboard-cambio": { filtro: KpiDashboardFiltro | null; periodo: KpiDashboardPeriodo | null; comparacion: KpiDashboardProps["comparacion"]; }; };
