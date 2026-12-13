// @contexto INDICE.md · src/components/data/README.md
/**
 * bulk-clone-progress.schemas.ts — los tipos de la clonación masiva (Zod) y el tipo de sus eventos.
 *
 * Una clonación masiva copia datos de un local a otro (productos, proveedores o ingredientes) y
 * se sigue por su progreso: cuanto se ha clonado, cuanto falta y en qué estado está.
 */
import { z } from 'zod';

/** El tipo de datos que se clona. */
export const TIPOS_CLONACION = ['productos', 'proveedores', 'ingredientes'] as const;
export type TipoClonacion = (typeof TIPOS_CLONACION)[number];

/** El estado de una clonación. */
export const ESTADOS_CLONACION = ['pendiente', 'en-proceso', 'completada', 'error', 'cancelada'] as const;
export type EstadoClonacion = (typeof ESTADOS_CLONACION)[number];

/** Una clonación: de qué local a cuál, qué se clona, cuánto va y en qué estado. */
export const ClonacionSchema = z.object({
  id: z.string().min(1),
  origen: z.string().default(''),
  destino: z.string().default(''),
  tipo: z.enum(TIPOS_CLONACION).default('productos'),
  estado: z.enum(ESTADOS_CLONACION).default('pendiente'),
  total: z.number().default(0),
  completados: z.number().default(0),
  errores: z.number().default(0),
  fecha: z.string().default(''),
  mensaje: z.string().default(''),
});
export type Clonacion = z.infer<typeof ClonacionSchema>;

/** Las clonaciones (la que va en curso y el historial). */
export const ClonacionesSchema = z.array(ClonacionSchema);

/** Los eventos de la clonación masiva. */
export type BulkCloneProgressEventos = {
  /** Se eligió una clonación del historial (quien escucha la abre). */
  'iswc-bulk-clone-progress-select': {
    id: string;
    origen: string;
    destino: string;
    tipo: TipoClonacion;
    estado: EstadoClonacion;
  };
  /** Se pidió cancelar una clonación en curso. */
  'iswc-bulk-clone-progress-cancel': {
    id: string;
    origen: string;
    destino: string;
    completados: number;
    total: number;
  };
  /** Se pidió reintentar una clonación que fallo. */
  'iswc-bulk-clone-progress-retry': {
    id: string;
    origen: string;
    destino: string;
    tipo: TipoClonacion;
  };
};
