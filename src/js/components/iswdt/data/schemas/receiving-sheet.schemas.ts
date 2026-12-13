// @contexto INDICE.md · src/components/data/README.md
/**
 * receiving-sheet.schemas.ts — los tipos del ingreso de mercaderia (`<iswc-receiving-sheet>`).
 *
 * Las bodegas y las existencias son las mismas del arbol de bodegas (`warehouse-tree.schemas.ts`): una sola
 * definicion para el `bodega_id`, el `insumo_id` y la `cantidad`. Aqui solo se anaden las lineas de la factura,
 * el reparto de cada linea entre bodegas y el tipo de los eventos.
 */
import { z } from 'zod';

/** Una linea de la factura (o de la mercaderia que entra). */
export const LineaFacturaSchema = z.object({
  id: z.string().min(1),
  /** El id del insumo (para sumarlo a su existencias). */
  insumo_id: z.string().default(''),
  /** El nombre del insumo (lo que se ve). */
  insumo: z.string().default(''),
  /** La cantidad que entra. */
  cantidad: z.number().default(0),
  /** La unidad de medida (`kg`, `u`, `L`…). */
  unidad: z.string().default(''),
  /** El precio unitario (para el total de la factura). */
  precio: z.number().default(0),
});
export type LineaFactura = z.infer<typeof LineaFacturaSchema>;

/** Las lineas de la factura. */
export const LineasFacturaSchema = z.array(LineaFacturaSchema);

/** El reparto: la parte de una linea que entra a una bodega. */
export const RepartoSchema = z.object({
  /** El id de la linea repartida. */
  linea_id: z.string().default(''),
  /** El id de la bodega que recibe. */
  bodega_id: z.string().min(1),
  /** El nombre de la bodega (lo que se ve). */
  bodega: z.string().default(''),
  /** El id del insumo. */
  insumo_id: z.string().default(''),
  /** El nombre del insumo. */
  insumo: z.string().default(''),
  /** La cantidad que entra a esa bodega. */
  cantidad: z.number().default(0),
  /** La unidad de medida. */
  unidad: z.string().default(''),
});
export type Reparto = z.infer<typeof RepartoSchema>;

/** Los repartos (todas las lineas repartidas). */
export const RepartosSchema = z.array(RepartoSchema);

/** Una existencia despues del ingreso: lo que habia, lo que entra y lo que queda. */
export const StockIngresadoSchema = z.object({
  id: z.string().default(''),
  bodega_id: z.string().default(''),
  bodega: z.string().default(''),
  insumo_id: z.string().default(''),
  insumo: z.string().default(''),
  /** La existencia antes del ingreso. */
  anterior: z.number().default(0),
  /** La cantidad que entra con este ingreso. */
  ingreso: z.number().default(0),
  /** La existencia despues del ingreso. */
  cantidad: z.number().default(0),
  unidad: z.string().default(''),
  minimo: z.number().default(0),
});
export type StockIngresado = z.infer<typeof StockIngresadoSchema>;

/** Los eventos del componente: `declare static events` en la clase. */
export type ReceivingSheetEventos = {
  /** El ingreso quedo registrado: el reparto entre bodegas y el stock despues del ingreso. */
  'iswc-receiving-sheet-receive': {
    proveedor: string;
    numero: string;
    fecha: string;
    total: number;
    lineas: LineaFactura[];
    reparto: Reparto[];
    stock: StockIngresado[];
  };
  /** El ingreso no se pudo registrar (y por que). */
  'iswc-receiving-sheet-error': { motivo: string };
};
