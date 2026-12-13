// @contexto INDICE.md · src/components/data/README.md
/**
 * unit-converter.schemas.ts — los tipos del convertidor de unidades (Zod) y el tipo de sus eventos.
 *
 * Una unidad de medida es la de un insumo: su `factor` dice cuántas unidades BASE representa una de
 * ella (1 kg son 1000 g: el factor del kg es 1000 y el de la unidad base, 1).
 */
import { z } from 'zod';

/** La unidad de medida de un insumo. */
export const UnidadSchema = z.object({
  id: z.string().min(1),
  nombre: z.string().default(''),
  abreviatura: z.string().default(''),
  factor: z.number().positive(),
});

/** Las unidades de un mismo insumo (la lista que convierte el componente). */
export const UnidadesSchema = z.array(UnidadSchema);

export type Unidad = z.infer<typeof UnidadSchema>;

/** La conversión que avisa el componente: la cantidad, sus unidades y el resultado. */
export type UnitConverterEventos = {
  'iswc-unit-convert': {
    value: number;
    from: string;
    to: string;
    result: number;
    factor: number;
    rendimiento: number;
    porRendimiento: number | null;
  };
};
