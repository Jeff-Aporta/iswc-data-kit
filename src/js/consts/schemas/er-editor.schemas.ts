// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * er-editor.schemas.ts — tipos de `<iswd-er-editor>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type ErEditorEventos = { 'iswc-state-change': { entities: unknown; relations: unknown } };

/** Una entrada del historial de undo/redo del editor. */
export type EntradaHistorial = { op: string; sig?: string; payload: unknown; inverse: () => void; redo?: () => void };
