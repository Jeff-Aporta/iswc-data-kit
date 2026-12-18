// @contexto INDICE.md · src/components/data/purchase-order.md
/**
 * purchase-order.schemas.ts — los tipos de la orden de compra (Zod) y el tipo de sus eventos.
 *
 * Una orden de compra es un proveedor, una fecha, un estado y sus lineas (el insumo, la cantidad,
 * el precio unitario y la unidad). El total es la suma de las lineas (cantidad x precio unitario).
 */
import { z } from 'zod';

/** Un proveedor (a quien se le compra). */
export const SupplierSchema = z.object({
  id: z.string().min(1),
  nombre: z.string().default(''),
  contacto: z.string().default(''),
  nit: z.string().default(''),
});

/** Los proveedores (los que se pueden elegir en la orden). */
export const ProveedoresSchema = z.array(SupplierSchema);

/** Una linea de la orden (el insumo y cuanto se pide). */
export const OrderLineSchema = z.object({
  id: z.string().default(''),
  insumo: z.string().min(1),
  cantidad: z.number().default(0),
  precio: z.number().default(0),
  unidad: z.string().default(''),
});

/** Los estados de una orden de compra. */
export const ORDER_STATES = ['borrador', 'enviada', 'recibida'] as const;

/** Una orden de compra (con sus lineas y su total). */
export const PurchaseOrderSchema = z.object({
  id: z.string().default(''),
  proveedor_id: z.string().default(''),
  proveedor: z.string().default(''),
  fecha: z.string().default(''),
  estado: z.enum(ORDER_STATES).default('borrador'),
  lineas: z.array(OrderLineSchema).default([]),
  total: z.number().default(0),
});

/** Las ordenes de compra (la lista). */
export const PurchaseOrdersSchema = z.array(PurchaseOrderSchema);

export type Supplier = z.infer<typeof SupplierSchema>;
export type OrderLine = z.infer<typeof OrderLineSchema>;
export type PurchaseOrder = z.infer<typeof PurchaseOrderSchema>;

/** Los eventos de la orden de compra. */
export type PurchaseOrderEvents = { /** Se guardo una orden (quien escucha la guarda en la base de datos). */ 'iswc-purchase-order-save': { id: string; proveedor_id: string; proveedor: string; fecha: string; estado: string; lineas: OrderLine[]; total: number; }; /** No se pudo guardar la orden (y por que). */ 'iswc-purchase-order-error': { motivo: string }; /** Se abrio una orden de la lista. */ 'iswc-purchase-order-select': { id: string; orden: PurchaseOrder }; };
