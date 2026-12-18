// @contexto INDICE.md · src/components/data/README.md
/** Tipos de index.ts. */
import type { ThemeParams } from './cells.schemas.js';

export type ColorMode = 'light' | 'dark';

export type Theme = { nombre: string; params: ThemeParams; light: ThemeParams; dark: ThemeParams; withParams: (params: ThemeParams, modo?: ColorMode) => Theme };
