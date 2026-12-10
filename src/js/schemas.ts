import type { APP_TAGS, VIEW_TAGS } from "./kit-tags.ts";

export type Estado = { theme?: unknown; palette?: unknown };

export type AppTag = (typeof APP_TAGS)[number] | (typeof VIEW_TAGS)[keyof typeof VIEW_TAGS][number];

export type Vista = keyof typeof VIEW_TAGS;

/** El loader del kit expuesto en `globalThis`. */
export interface IswcLoaderGlobal {
  load(...tags: string[]): Promise<unknown>;
}

declare global {
  // eslint-disable-next-line no-var
  var iswcLoader: IswcLoaderGlobal | undefined;
}
