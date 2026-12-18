// @contexto INDICE.md · src/components/data/README.md
// host.schemas.ts: contratos de tipos de host.ts.
import type { Rect } from '../core/address.schemas.js';
import type { MacroValue } from './macro-interp.schemas.js';

/** Lo que la macro necesita de la vista. Todo opcional: sin vista corre sobre el documento. */
export type MacroView = { getSelection?(): Rect; select?(r: Rect): void; message?(text: string): void; log?(text: string): void; refresh?(): void }

/** Resultado de ejecutar una macro. */
export type MacroResult = { ok: boolean; value?: MacroValue; error?: string; line?: number }
