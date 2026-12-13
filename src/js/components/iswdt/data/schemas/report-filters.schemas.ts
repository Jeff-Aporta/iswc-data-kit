// @contexto INDICE.md · src/components/data/README.md
/**
 * report-filters.schemas.ts — props de `<iswc-report-filters>`.
 */
import { z } from "zod";

/** Los periodos cortos que calcula el propio componente (el rango por defecto). */
export const REPORT_PERIODOS = ["hoy", "7d", "30d", "mes", "anio", "personal"] as const;
const ReportPeriodoSchema = z.enum(REPORT_PERIODOS);
export type ReportPeriodo = z.infer<typeof ReportPeriodoSchema>;

/** Una opción de un filtro (local, canal, usuario o turno): su id y su nombre visible. */
export const ReportOpcionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
});
export type ReportOpcion = z.infer<typeof ReportOpcionSchema>;

/** El rango de fechas aplicado. */
export const ReportRangoSchema = z.object({
  desde: z.string(),
  hasta: z.string(),
});
export type ReportRango = z.infer<typeof ReportRangoSchema>;

/** Un filtro aplicado: su clave, su etiqueta y el valor (con su texto visible). */
export const ReportAplicadoSchema = z.object({
  clave: z.enum(["rango", "local", "canal", "usuario", "turno"]),
  etiqueta: z.string(),
  valor: z.string(),
  texto: z.string(),
});
export type ReportAplicado = z.infer<typeof ReportAplicadoSchema>;

export const ReportFiltersPropsSchema = z.object({
  /** Título del grupo de filtros (lo lee el `aria-label`). */
  titulo: z.string(),
  /** Periodo corto: el componente calcula el rango (salvo `personal`). */
  periodo: ReportPeriodoSchema,
  /** Inicio del rango (ISO `aaaa-mm-dd`); con `periodo: personal` manda sobre el periodo. */
  desde: z.string(),
  /** Fin del rango (ISO `aaaa-mm-dd`). */
  hasta: z.string(),
  /** Ids de los locales (separados por comas). */
  locales: z.string(),
  /** Nombres visibles de los locales (mismo orden que `locales`). */
  localLabels: z.string(),
  /** Ids de los canales (separados por comas). */
  canales: z.string(),
  /** Nombres visibles de los canales (mismo orden que `canales`). */
  canalLabels: z.string(),
  /** Ids de los usuarios (separados por comas). */
  usuarios: z.string(),
  /** Nombres visibles de los usuarios (mismo orden que `usuarios`). */
  usuarioLabels: z.string(),
  /** Ids de los turnos (separados por comas). */
  turnos: z.string(),
  /** Nombres visibles de los turnos (mismo orden que `turnos`). */
  turnoLabels: z.string(),
  /** Valores iniciales de los filtros (`"local=l1,canal=pos"`). */
  valores: z.string(),
});
export type ReportFiltersProps = z.infer<typeof ReportFiltersPropsSchema>;

/** El conjunto de filtros aplicados (lo que emite el componente). */
export const ReportFiltrosSchema = z.object({
  rango: ReportRangoSchema,
  periodo: ReportPeriodoSchema,
  local: z.string(),
  canal: z.string(),
  usuario: z.string(),
  turno: z.string(),
});
export type ReportFiltros = z.infer<typeof ReportFiltrosSchema>;

/** Eventos del componente: `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type ReportFiltersEventos = {
  "iswc-report-filters-change": {
    rango: ReportRango;
    periodo: ReportPeriodo;
    local: string;
    canal: string;
    usuario: string;
    turno: string;
    filtros: ReportFiltros;
    aplicados: ReportAplicado[];
    resumen: string;
  };
};
