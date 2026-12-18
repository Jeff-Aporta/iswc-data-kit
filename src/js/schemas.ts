import type { APP_TAGS, VIEW_TAGS } from "./kit-tags.ts";

export type State = { theme?: unknown; palette?: unknown };

export type AppTag = (typeof APP_TAGS)[number] | (typeof VIEW_TAGS)[keyof typeof VIEW_TAGS][number];

export type View = keyof typeof VIEW_TAGS;

/**
 * @deprecated Renombrado a `State` (migración de idioma, 11-dic-2026).
 * Se retira tras la Ola 5. No usar en código nuevo.
 */
export type Estado = State;

/**
 * @deprecated Renombrado a `View` (migración de idioma, 11-dic-2026).
 * Se retira tras la Ola 5. No usar en código nuevo.
 */
export type Vista = View;

/** El loader del kit expuesto en `globalThis`. */
export type IswcLoaderGlobal = { load(...tags: string[]): Promise<unknown>; }

declare global {
  // eslint-disable-next-line no-var
  var iswcLoader: IswcLoaderGlobal | undefined;
}
