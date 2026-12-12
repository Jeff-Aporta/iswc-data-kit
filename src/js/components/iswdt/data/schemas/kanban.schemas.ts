// @contexto INDICE.md · src/components/data/README.md
/**
 * kanban.schemas.ts — tipos de `<iswc-kanban>`, `<iswc-kanban-column>` y `<iswc-kanban-card>`.
 */
import { z } from 'zod';

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type KanbanColumnEventos = { 'iswc-kanban-move': { card: HTMLElement; from: number; to: HTMLElement } };

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type KanbanCardEventos = {
  'iswc-kanban-card-click': { card: HTMLElement; column: HTMLElement };
  'iswc-kanban-item-change': { card: HTMLElement; index: number; nombre: string; hecho: boolean };
};

/** Eventos del tablero: la cancelación se puede interceptar (el evento es cancelable). */
export type KanbanEventos = {
  'iswc-kanban-cancel': { card: HTMLElement; by: string; reason: string; at: number };
  'iswc-kanban-cancelled': { card: HTMLElement; host: HTMLElement; by: string; reason: string; at: number };
  'iswc-kanban-blocked': { cards: HTMLElement[]; to: string; missing: HTMLElement[]; reason: string };
};

/**
 * Un ítem de la comanda (un plato): su nombre, cuántas unidades, la nota de cocción y si ya
 * está terminado. Lo que no encaja se descarta (nunca se inventa).
 */
export const ItemComandaSchema = z.object({
  nombre: z.string().min(1),
  cantidad: z.number().int().positive().optional(),
  nota: z.string().optional(),
  hecho: z.boolean().optional(),
});

/** Los ítems de una tarjeta (los de la comanda). */
export const ItemsComandaSchema = z.array(ItemComandaSchema).max(50);

/** Un ítem de comanda ya validado. */
export type ItemComanda = z.infer<typeof ItemComandaSchema>;
