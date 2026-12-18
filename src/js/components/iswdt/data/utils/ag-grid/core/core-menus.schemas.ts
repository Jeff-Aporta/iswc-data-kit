// @contexto INDICE.md · src/components/data/README.md
/** Tipos de menus.ts. */
import type { createMenus } from './core-menus.js';

export type KitMenu = HTMLElement & { openAt: (x: number, y: number) => void; openAtElement: (el: HTMLElement) => void; close: () => void; };

export type Menus = ReturnType<typeof createMenus>;
