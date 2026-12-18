// @contexto INDICE.md · src/components/data/README.md
/** Tipos de contexto.ts. */
import type { CellRenderer, RendererMontable } from '../core/contract.schemas.js';

export type RenderersRegistry = (nombre: string) => CellRenderer | RendererMontable | undefined;

export type Selection = { component?: unknown; params?: Record<string, unknown> } | null | undefined;

export type Fn = (p: unknown) => unknown;
