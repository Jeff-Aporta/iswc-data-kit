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
export const ConteoSchema = z.object({
  id: z.string().min(1),
  conteo: z.number().default(0),
});
export type Conteo = z.infer<typeof ConteoSchema>;

/** Los conteos ya tomados. */
export const ConteosSchema = z.array(ConteoSchema);

/** El tipo de una linea: sin contar, contada, faltante o sobrante. */
export const TIPOS_LINEA = ['sin-contar', 'contado', 'faltante', 'sobrante'] as const;
export type TipoLinea = (typeof TIPOS_LINEA)[number];

/** Una linea de la toma: el insumo, la existencia, el conteo y la diferencia. */
export const LineaTomaSchema = z.object({
  id: z.string().min(1),
  nombre: z.string().default(''),
  unidad: z.string().default(''),
  existencia: z.number().default(0),
  conteo: z.number().default(0),
  diferencia: z.number().default(0),
  tipo: z.enum(TIPOS_LINEA).default('sin-contar'),
});
export type LineaToma = z.infer<typeof LineaTomaSchema>;

/** Las lineas de la toma (las que van al ajuste). */
export const LineasTomaSchema = z.array(LineaTomaSchema);

/** Los eventos de la toma de inventario. */
export type StockCountEventos = {
  /** Se conto un insumo (quien escucha lo guarda en la base de datos). */
  'iswc-stock-count-count': {
    insumo_id: string;
    insumo: string;
    conteo: number;
    diferencia: number;
  };
  /** Se genero el ajuste (quien escucha lo guarda en la base de datos). */
  'iswc-stock-count-adjust': {
    id: string;
    fecha: string;
    bodega: string;
    lineas: LineaToma[];
    total_lineas: number;
    faltantes: number;
    sobrantes: number;
    diferencia_neta: number;
  };
  /** No se pudo generar el ajuste (y por que). */
  'iswc-stock-count-error': { motivo: string };
};
