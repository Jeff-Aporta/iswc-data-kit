// @contexto INDICE.md · src/components/data/README.md
/**
 * recipe-editor.schemas.ts — los tipos del escandallo (Zod) y el tipo de sus eventos.
 *
 * Una linea del escandallo es un insumo de la receta: cuanto se usa, en que unidad y a que costo
 * unitario. El `costo_unitario` es el costo de UNA unidad del insumo (la misma unidad de la linea),
 * de modo que el subtotal de la linea es `cantidad x costo_unitario`.
 */
import { z } from 'zod';

/** Una linea del escandallo (un insumo de la receta). */
export const RecipeLineSchema = z.object({
  id: z.string().default(''),
  insumo_id: z.string().default(''),
  nombre: z.string().default(''),
  unidad: z.string().default(''),
  cantidad: z.number().default(0),
  costo_unitario: z.number().default(0),
});

/** El catalogo de insumos (lo que se puede agregar al escandallo). */
export const InsumoCatalogoSchema = z.object({
  id: z.string().min(1),
  nombre: z.string().default(''),
  unidad: z.string().default(''),
  costo_unitario: z.number().default(0),
});

/** Las lineas del escandallo (la lista que edita el componente). */
export const RecipeLinesSchema = z.array(RecipeLineSchema);

/** El catalogo de insumos (la lista para elegir). */
export const CatalogoInsumosSchema = z.array(InsumoCatalogoSchema);

export type Line = z.infer<typeof RecipeLineSchema>;
export type InsumoCatalogo = z.infer<typeof InsumoCatalogoSchema>;

/** El escandallo completo: las lineas y los totales que calcula el componente. */
export type Escandallo = { lineas: Line[]; rendimiento: number; precioVenta: number; costoTotal: number; costoPorcion: number; margen: number; margenPorcentaje: number; };

/** Los eventos del editor de recetas: el cambio y el guardado. */
export type RecipeEditorEvents = { 'iswc-recipe-change': Escandallo; 'iswc-recipe-save': Escandallo; };
