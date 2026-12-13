// @contexto INDICE.md · src/components/data/warehouse-tree.md
/**
 * warehouse-tree.schemas.ts — los tipos del arbol de bodegas (Zod) y el tipo de sus eventos.
 *
 * Una bodega puede estar dentro de otra (`padre`: el id de la bodega que la contiene). El stock
 * son las existencias de un insumo en una bodega (`bodega_id`, `insumo_id`, `cantidad`, `unidad`
 * y el `minimo` que avisa cuando la existencia se queda corta).
 */
import { z } from 'zod';

/** Una bodega (una hoja del arbol). */
export const BodegaSchema = z.object({
  id: z.string().min(1),
  nombre: z.string().default(''),
  /** El id de la bodega que la contiene (vacio = bodega raiz). */
  padre: z.string().default(''),
  orden: z.number().default(0),
  tipo: z.string().default(''),
  activo: z.boolean().default(true),
});

/** Las bodegas (el arbol, en plano: cada una dice quien es su padre). */
export const BodegasSchema = z.array(BodegaSchema);

/** Las existencias de un insumo en una bodega. */
export const StockSchema = z.object({
  id: z.string().min(1),
  bodega_id: z.string().default(''),
  insumo_id: z.string().default(''),
  insumo: z.string().default(''),
  cantidad: z.number().default(0),
  unidad: z.string().default(''),
  /** La existencia minima: por debajo de ella la bodega queda en corto. */
  minimo: z.number().default(0),
});

/** Las existencias (las de todas las bodegas). */
export const StockSchemaLista = z.array(StockSchema);

export type Bodega = z.infer<typeof BodegaSchema>;
export type Stock = z.infer<typeof StockSchema>;

/** Los eventos del arbol de bodegas. */
export type WarehouseTreeEventos = {
  /** Se eligio una bodega del arbol. */
  'iswc-warehouse-select': { id: string; nombre: string; bodega: Bodega };
  /** Se pidio un traspaso entre dos bodegas (quien escucha lo guarda en la base de datos). */
  'iswc-warehouse-transfer': {
    origen: string;
    destino: string;
    insumo_id: string;
    insumo: string;
    cantidad: number;
    unidad: string;
  };
  /** El traspaso no se pudo hacer (y por que). */
  'iswc-warehouse-error': { motivo: string };
};
