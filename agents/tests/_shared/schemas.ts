import type { CuerpoT, OpcionesT } from "@jeff-aporta/iswc-base/vendor-distributions/shared/schemas.ts";

export type Registry = (nombre: string, a?: OpcionesT | CuerpoT, b?: CuerpoT) => void;

/** `timeout` (ms) es propio del registrador común (no de Deno.test): el de la prueba, en vez del del archivo. */
export type DenoDef = { name: string; fn: CuerpoT; ignore?: boolean; skip?: string; timeout?: number; sanitizeOps?: boolean; sanitizeResources?: boolean; sanitizeExit?: boolean };

export type Image = { w: number; h: number; rgba: Uint8Array };
