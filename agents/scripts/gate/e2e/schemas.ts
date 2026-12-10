import { z } from "zod";
import type { DevTokenSchema } from "./minimax.ts";

export type Pagina = {
  goto(url: string, o?: { waitUntil?: string }): Promise<unknown>;
  evaluate<T, A>(fn: (a: A) => T, arg: A): Promise<T>;
  on(evento: string, fn: (m: { type(): string; text(): string }) => void): void;
};

export type CredencialesMiniMax = z.infer<typeof DevTokenSchema>['minimax'];

export type Bloque = { type?: string; text?: string; mimeType?: string; data?: string; content?: unknown[]; input?: unknown };

export type Servidor = { base: string; apagar: () => Promise<void> };
