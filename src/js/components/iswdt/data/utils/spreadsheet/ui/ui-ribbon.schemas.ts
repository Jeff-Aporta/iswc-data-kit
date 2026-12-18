// @contexto INDICE.md · src/components/data/README.md
// ribbon.schemas.ts: contratos de tipos de ribbon.ts.

/** Elemento de la cinta. */
export type RibbonItem = { cmd: string; label: string; icon?: string; kind?: 'button' | 'toggle' | 'menu' | 'select' | 'color'; big?: boolean; options?: { value: string; label: string }[]; menu?: MenuItem[]; key?: string; }

/** Entrada de menú. Sin cmd es un separador. */
export type MenuItem = { cmd?: string; label?: string; icon?: string; arg?: string; key?: string; disabled?: boolean }

/** Grupo de la cinta. */
type RibbonGroup = { label: string; items: RibbonItem[] }

/** Pestaña de la cinta. */
export type RibbonTab = { id: string; label: string; groups: RibbonGroup[] }
