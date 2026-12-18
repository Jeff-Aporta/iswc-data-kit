// @contexto INDICE.md · src/components/data/README.md
// find.schemas.ts: contratos de tipos de find.ts.
import type { Sheet } from '../core/engine.js';
import type { SpreadsheetDoc } from '../core/document.js';
import type { Rect } from '../core/address.schemas.js';

/** Opciones de búsqueda. */
export type FindOptions = { matchCase?: boolean; wholeCell?: boolean; inFormulas?: boolean; allSheets?: boolean; regex?: boolean }

/** Coincidencia. */
export type FindHit = { sheet: Sheet; r: number; c: number; text: string }

// ── dialogs.schemas ──
// dialogs.schemas.ts: contratos de tipos de dialogs.ts.
/** Lectura de campos de un diálogo. */
export type Fields = { get(name: string): string; on(name: string): boolean; root: HTMLElement };

/** Opciones de apertura de un diálogo. */
export type DialogSpec = { title: string; body: string; okLabel?: string; wide?: boolean; hideOk?: boolean; onOk?: (f: Fields) => boolean | void; onOpen?: (f: Fields) => void }

/** Lo que los diálogos usan del componente. */
export type DialogHost = { doc: SpreadsheetDoc; sheet(): Sheet; rects(): Rect[]; rect(): Rect; active(): { r: number; c: number }; open(spec: DialogSpec): void; close(): void; toast(msg: string): void; refresh(): void; select(sheet: Sheet, r: number, c: number): void; selectRect(x: Rect): void; insertAtEditor(text: string): void; record(fn: string, ...args: (string | number | boolean | null | Record<string, string | number | boolean>)[]): void; }
