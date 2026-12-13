// @contexto INDICE.md · src/components/data/README.md
/**
 * stock-level.schemas.ts — props y eventos de `<iswc-stock-level>`.
 */
import { z } from "zod";

/** El estado del nivel: por debajo del mínimo (bajo), por debajo del aviso (alerta) o correcto (ok). */
export const StockLevelEstadoSchema = z.enum(["ok", "alerta", "bajo"]);
export type StockLevelEstado = z.infer<typeof StockLevelEstadoSchema>;

export const StockLevelPropsSchema = z.object({
  /** Nombre del insumo (la etiqueta visible). */
  etiqueta: z.string(),
  /** Nivel actual de existencias. */
  cantidad: z.number(),
  /** Nivel mínimo: por debajo de él el estado es `bajo`. */
  minimo: z.number(),
  /** Nivel de aviso: por debajo de él el estado es `alerta` (si es mayor que el mínimo). */
  alerta: z.number(),
  /** Unidad de medida (`kg`, `u`, `L`…). */
  unidad: z.string(),
  /** Decimales con los que se muestra el nivel. */
  decimales: z.number(),
});
export type StockLevelProps = z.infer<typeof StockLevelPropsSchema>;

/** Eventos del componente: `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type StockLevelEventos = {
  "iswc-stock-level-change": {
    etiqueta: string;
    cantidad: number;
    minimo: number;
    alerta: number;
    unidad: string;
    estado: StockLevelEstado;
    estadoTexto: string;
  };
};
