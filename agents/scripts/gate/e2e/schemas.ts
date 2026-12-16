// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * schemas.ts — los tipos del modulo `agents/scripts/gate/e2e`.
 *
 * Un solo fichero por carpeta: aqui viven los tipos de los modulos de al lado.
 */

export type Bloque = { type?: string; text?: string; mimeType?: string; data?: string; content?: unknown[]; input?: unknown };

export type Servidor = { base: string; apagar: () => Promise<void> };
