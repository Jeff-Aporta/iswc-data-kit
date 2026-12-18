// @contexto INDICE.md · src/components/data/README.md
/**
 * stock-count.schemas.ts — los tipos de la toma de inventario (Zod) y el tipo de sus eventos.
 *
 * Una toma de inventario es una bodega, una fecha y sus lineas (el insumo, la existencia, el conteo
 * y la diferencia). La diferencia es el conteo menos la existencia: si es negativa falta mercaderia
 * (faltante) y si es positiva sobra (sobrante).
 */
import { z } from 'zod';

/** Una existencia: lo que hay de un insumo en la bodega que se cuenta. */
export const ExistenciaSchema = z.object({
  id: z.string().min(1),
  nombre: z.string().default(''),
  unidad: z.string().default(''),
  cantidad: z.number().default(0),
});
export type Existencia = z.infer<typeof ExistenciaSchema>;

/** Las existencias (una por insumo). */
export const ExistenciasSchema = z.array(ExistenciaSchema);

/** Un conteo ya tomado (el insumo y lo que se conto). */
export const CountSchema = z.object({
  id: z.string().min(1),
  conteo: z.number().default(0),
});
export type Count = z.infer<typeof CountSchema>;

/** Los conteos ya tomados. */
export const CountsSchema = z.array(CountSchema);

/** El tipo de una linea: sin contar, contada, faltante o sobrante. */
export const LINE_TYPES = ['sin-contar', 'contado', 'faltante', 'sobrante'] as const;
export type LineType = (typeof LINE_TYPES)[number];

/** Una linea de la toma: el insumo, la existencia, el conteo y la diferencia. */
export const CountLineSchema = z.object({
  id: z.string().min(1),
  nombre: z.string().default(''),
  unidad: z.string().default(''),
  existencia: z.number().default(0),
  conteo: z.number().default(0),
  diferencia: z.number().default(0),
  tipo: z.enum(LINE_TYPES).default('sin-contar'),
});
export type CountLine = z.infer<typeof CountLineSchema>;

/** Las lineas de la toma (las que van al ajuste). */
export const CountLinesSchema = z.array(CountLineSchema);

/** Los eventos de la toma de inventario. */
export type StockCountEvents = { /** Se conto un insumo (quien escucha lo guarda en la base de datos). */ 'iswc-stock-count-count': { insumo_id: string; insumo: string; conteo: number; diferencia: number; }; /** Se genero el ajuste (quien escucha lo guarda en la base de datos). */ 'iswc-stock-count-adjust': { id: string; fecha: string; bodega: string; lineas: CountLine[]; total_lineas: number; faltantes: number; sobrantes: number; diferencia_neta: number; }; /** No se pudo generar el ajuste (y por que). */ 'iswc-stock-count-error': { motivo: string }; };
