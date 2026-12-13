// @contexto INDICE.md · src/components/data/README.md
/**
 * export-bar.schemas.ts — props y eventos de `<iswc-export-bar>`.
 */
import { z } from "zod";

/** Los formatos de la exportación: CSV o Excel (hoja XML que Excel abre). */
export const ExportFormatoSchema = z.enum(["csv", "excel"]);
export type ExportFormato = z.infer<typeof ExportFormatoSchema>;

/** El estado de la barra: quieta, preparando la descarga, lista, sin filas o con error. */
export const ExportEstadoSchema = z.enum(["inactivo", "preparando", "listo", "vacio", "error"]);
export type ExportEstado = z.infer<typeof ExportEstadoSchema>;

export const ExportBarPropsSchema = z.object({
  /** El rótulo de la barra (el texto visible). */
  titulo: z.string(),
  /** El conjunto filtrado que se exporta: una lista de registros (objetos). */
  filas: z.array(z.looseObject({})),
  /** Las columnas que se exportan, separadas por comas (si no, todas las que traen las filas). */
  columnas: z.string(),
  /** El nombre del archivo (sin extensión): `exportacion` por defecto. */
  nombre: z.string(),
  /** La descripción del filtro aplicado (lo que se ve al lado del rótulo). */
  filtros: z.string(),
  /** Si la barra dispara la descarga del navegador (si no, solo prepara el archivo). */
  descargar: z.boolean(),
});
export type ExportBarProps = z.infer<typeof ExportBarPropsSchema>;

/** Lo que devuelve una exportación (y lo que lleva el evento de exportación). */
export interface ExportDetalle {
  /** El formato del archivo (`csv` o `excel`). */
  formato: ExportFormato;
  /** Cuántas filas se exportaron. */
  filas: number;
  /** Las columnas del archivo, en orden. */
  columnas: string[];
  /** El nombre del archivo (con extensión). */
  nombre: string;
  /** El contenido del archivo (el texto del CSV o el XML de Excel). */
  contenido: string;
  /** El tamaño del contenido, en caracteres. */
  tamano: number;
  /** El motivo del fallo (si lo hubo). */
  error?: string;
}

/** Eventos del componente: `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type ExportBarEventos = {
  /** Cada cambio de estado de la descarga (preparando, listo, sin filas o con error). */
  "iswc-export-bar-estado": {
    estado: ExportEstado;
    mensaje: string;
    formato: ExportFormato;
    filas: number;
  };
  /** El archivo que se ha preparado (con su contenido). */
  "iswc-export-bar-export": ExportDetalle;
};
