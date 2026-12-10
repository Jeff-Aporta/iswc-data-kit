// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * kit-tags.ts — REGISTRO ÚNICO de tags de la LIB (plugin del kit iswc-base).
 *
 * Una LIB (plugin) no tiene shell propio: sus componentes se cargan desde otra app con
 * `iswcLoader.loadPlugin({ app, repo, sha, prefijo })` o importando su registrador
 * (`dist/cdn/<prefijo>Loader.min.mjs`). Todo lo demás se deriva de aquí:
 *
 *   KIT_TAGS   → tags `iswc-*` del kit que el plugin pide al loader (los padres de sus componentes).
 *   SHELL_CRITICO → los de KIT_TAGS del primer pintado: su cierre se precarga desde el HTML.
 *   APP_TAGS   → componentes transversales del plugin (los que no son de una vista concreta).
 *   VIEW_TAGS  → componentes de cada vista del plugin (vista → lista de tags).
 *   RUTAS      → tag → carpeta publicada (relativa a `dist/cdn/`, SIN extensión). El mapa es explícito
 *                porque un componente puede vivir en su propia carpeta de dominio
 *                (`js/components/<prefijo>/<dominio>/`): la ruta la decide quien mueve el dominio
 *                (`migrar-a-plugin`), no una fórmula.
 *
 * El registro se escribe UNA vez: un componente nuevo entra en `APP_TAGS` (o en su vista) y en `RUTAS`.
 */
export const KIT_TAGS = [
  'iswc-button',
  'iswc-callout',
  'iswc-card',
  'iswc-code',
  'iswc-dialog',
  'iswc-drawer',
  'iswc-icon',
  'iswc-split-panel',
  'iswc-tag',
  'iswc-theme-toggle',
  'iswc-toast',
] as const;

/**
 * Shell crítico: tags del kit que se ven en el primer pintado. El build lee su cierre de módulos en
 * `src/vendor/iswc-base/deps.json` (`tags[tag]`) y emite un `<link rel="modulepreload">` por ruta en cada HTML.
 */
// Vacio: theme-toggle y toast viven en la LIB iswc-ui (protocolo 17), ya no estan en el deps.json del kit; el loader los pide por tag.
export const SHELL_CRITICO = [] as const satisfies readonly (typeof KIT_TAGS)[number][];

export const PREFIJO = 'iswdt';

/**
 * Componentes transversales del plugin (los que no son de una vista concreta).
 *
 * Los subcomponentes (`iswc-kanban-card`, `iswc-kanban-column`, `iswc-transfer-item`) tambien entran: son
 * tags publicados por el plugin (tienen ficha y demo propias) aunque su modulo es el del padre. Es lo que
 * hace `iswc-diagrams` con `iswc-maps` e `iswc-map-marker` (los dos salen de `maps.ts`).
 */
export const APP_TAGS: readonly string[] = ['iswc-ag-grid', 'iswc-data-grid', 'iswc-gauge', 'iswc-kanban', 'iswc-meta-list', 'iswc-pivot-table', 'iswc-spreadsheet', 'iswc-stat-group', 'iswc-stat', 'iswc-trace-log', 'iswc-transfer', 'iswc-kanban-card', 'iswc-kanban-column', 'iswc-transfer-item', 'iswc-bar-chart', 'iswc-bubble-chart', 'iswc-chart', 'iswc-doughnut-chart', 'iswc-funnel-chart', 'iswc-heatmap', 'iswc-line-chart', 'iswc-map-marker', 'iswc-maps', 'iswc-pie-chart', 'iswc-polar-area-chart', 'iswc-radar-chart', 'iswc-scatter-chart', 'iswc-sparkline', 'iswc-treemap', 'iswc-waterfall-chart'];

/**
 * Componentes por vista del plugin.
 *
 * `panel` es la vista propia de la LIB (estandar `iswc-foundation`): el shell `<iswdt-panel>` compone
 * los componentes de datos (indicadores, tabla y metadatos) para poder auditarlos juntos.
 */
export const VIEW_TAGS: Record<string, readonly string[]> = {
  panel: ['iswdt-panel'],
  vistas: ['iswd-flowchart', 'iswd-sequence-diagram', 'iswd-diagram-lightbox', 'iswd-class-diagram', 'iswd-state-diagram', 'iswd-er-diagram', 'iswd-block-diagram', 'iswd-component-diagram', 'iswd-mindmap', 'iswd-gantt', 'iswd-timeline', 'iswd-org-chart', 'iswd-sankey-diagram', 'iswd-quadrant-chart', 'iswd-venn-diagram', 'iswd-use-case-diagram', 'iswd-swimlane-diagram', 'iswd-journey-map'],
  editores: ['iswd-er-editor'],
};

export type AppTag = string;
export type Vista = string;

/**
 * Rutas publicadas de los tags propios (relativas a `dist/cdn/`, sin extensión): `js/components/<prefijo>/…`
 * para los transversales y `view/<vista>/components/…` para los de vista. Lo escribe `migrar-a-plugin`.
 */
export const RUTAS: Record<string, string> = {
  'iswc-ag-grid': 'js/components/iswdt/data/ag-grid',
  'iswc-data-grid': 'js/components/iswdt/data/data-grid',
  'iswc-gauge': 'js/components/iswdt/data/gauge',
  'iswc-kanban-card': 'js/components/iswdt/data/kanban',
  'iswc-kanban-column': 'js/components/iswdt/data/kanban',
  'iswc-kanban': 'js/components/iswdt/data/kanban',
  'iswc-meta-list': 'js/components/iswdt/data/meta-list',
  'iswc-pivot-table': 'js/components/iswdt/data/pivot-table',
  'iswc-spreadsheet': 'js/components/iswdt/data/spreadsheet',
  'iswc-stat-group': 'js/components/iswdt/data/stat-group',
  'iswc-stat': 'js/components/iswdt/data/stat',
  'iswc-trace-log': 'js/components/iswdt/data/trace-log',
  'iswc-transfer-item': 'js/components/iswdt/data/transfer',
  'iswc-transfer': 'js/components/iswdt/data/transfer',
  'iswc-bar-chart': 'js/components/iswd/charts/bar-chart',
  'iswc-bubble-chart': 'js/components/iswd/charts/bubble-chart',
  'iswc-chart': 'js/components/iswd/charts/chart',
  'iswc-doughnut-chart': 'js/components/iswd/charts/doughnut-chart',
  'iswc-funnel-chart': 'js/components/iswd/charts/funnel-chart',
  'iswc-heatmap': 'js/components/iswd/data-viz/heatmap',
  'iswc-line-chart': 'js/components/iswd/charts/line-chart',
  'iswc-map-marker': 'js/components/iswd/data-viz/maps',
  'iswc-maps': 'js/components/iswd/data-viz/maps',
  'iswc-pie-chart': 'js/components/iswd/charts/pie-chart',
  'iswc-polar-area-chart': 'js/components/iswd/charts/polar-area-chart',
  'iswc-radar-chart': 'js/components/iswd/charts/radar-chart',
  'iswc-scatter-chart': 'js/components/iswd/charts/scatter-chart',
  'iswc-sparkline': 'js/components/iswd/charts/sparkline',
  'iswc-treemap': 'js/components/iswd/charts/treemap',
  'iswc-waterfall-chart': 'js/components/iswd/charts/waterfall-chart',
};

/** Carpeta publicada (relativa a `dist/cdn/`) de un componente propio; `null` si no es del plugin. */
export function rutaComponente(tag: string): string | null {
  if (RUTAS[tag]) return RUTAS[tag]!;
  for (const [vista, tags] of Object.entries(VIEW_TAGS)) {
    if ((tags as readonly string[]).includes(tag)) return `view/${vista}/components/`;
  }
  return null;
}

/** tag → ruta del módulo relativa a `dist/cdn/` (sin extensión: el build la pone). */
export function mapaRutas(): Record<string, string> {
  const mapa: Record<string, string> = {};
  for (const [tag, ruta] of Object.entries(RUTAS)) mapa[tag] = ruta;
  for (const [vista, tags] of Object.entries(VIEW_TAGS)) {
    for (const tag of tags) mapa[tag] = `view/${vista}/components/${tag}`;
  }
  return mapa;
}

/** Tags que el plugin pide al arrancar (transversales + todas las vistas). */
export const tagsArranque = (): string[] => [...APP_TAGS, ...Object.values(VIEW_TAGS).flat()];

/** Tags de las VISTAS de diagramas (`iswd-*`): el interruptor de estilo del shell solo manda sobre ellos. */
export const tagsDiagramas = (): string[] => Object.entries(VIEW_TAGS).filter(([vista]) => vista !== 'panel').flatMap(([, tags]) => [...tags]);
