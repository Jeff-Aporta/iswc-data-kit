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
  'iswc-icon',
  'iswc-progress-bar',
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
export const APP_TAGS: readonly string[] = ['iswc-ag-grid', 'iswc-audit-trail', 'iswc-bar-chart', 'iswc-bubble-chart', 'iswc-bulk-clone-progress', 'iswc-chart', 'iswc-data-grid', 'iswc-doughnut-chart', 'iswc-export-bar', 'iswc-funnel-chart', 'iswc-gauge', 'iswc-heatmap', 'iswc-kanban', 'iswc-kanban-card', 'iswc-kanban-column', 'iswc-kpi-dashboard', 'iswc-line-chart', 'iswc-map-marker', 'iswc-maps', 'iswc-meta-list', 'iswc-permission-matrix', 'iswc-pie-chart', 'iswc-pivot-table', 'iswc-polar-area-chart', 'iswc-purchase-order', 'iswc-radar-chart', 'iswc-receiving-sheet', 'iswc-recipe-editor', 'iswc-report-filters', 'iswc-scatter-chart', 'iswc-sparkline', 'iswc-spreadsheet', 'iswc-stat', 'iswc-stat-group', 'iswc-stock-count', 'iswc-stock-level', 'iswc-trace-log', 'iswc-transfer', 'iswc-transfer-item', 'iswc-treemap', 'iswc-unit-converter', 'iswc-warehouse-tree', 'iswc-waterfall-chart'];
/**
 * Componentes por vista del plugin.
 *
 * `panel` es la vista propia de la LIB (estandar `iswc-foundation`): el shell `<iswdt-panel>` compone
 * los componentes de datos (indicadores, tabla y metadatos) para poder auditarlos juntos.
 */
export const VIEW_TAGS: Record<string, readonly string[]> = {
  panel: ['iswdt-panel', 'iswc-stat-group', 'iswc-data-grid', 'iswc-meta-list'],
  transfer: ['iswc-transfer'],
  views: ['iswd-flowchart', 'iswd-sequence-diagram', 'iswd-diagram-lightbox', 'iswd-class-diagram', 'iswd-state-diagram', 'iswd-er-diagram', 'iswd-block-diagram', 'iswd-component-diagram', 'iswd-mindmap', 'iswd-gantt', 'iswd-timeline', 'iswd-org-chart', 'iswd-sankey-diagram', 'iswd-quadrant-chart', 'iswd-venn-diagram', 'iswd-use-case-diagram', 'iswd-swimlane-diagram', 'iswd-journey-map'],
  editors: ['iswd-er-editor'],
};

export type AppTag = string;
export type View = string;

/** Los tags de una vista del plugin (lista vacia si la vista no existe). */
const tagsDeVista = (vista: string): readonly string[] => VIEW_TAGS[vista] ?? [];

/**
 * VISTAS que publica el plugin: nombre → `{titulo, ruta, tags, layout}`.
 *
 * La `ruta` es RELATIVA AL REPO (`view/panel/index.html`): el manifiesto (`plugin.json`) la publica y el
 * gateway del kit la enruta (ruta publica → vista → tags). Los `tags` son los que la vista necesita.
 */
export const VIEWS: Record<string, { titulo: string; ruta: string; tags: readonly string[]; layout?: string }> = {
  panel: {
    titulo: 'Panel de datos (indicadores, tabla y metadatos)',
    ruta: 'view/panel/index.html',
    tags: [...tagsDeVista('panel')],
    layout: 'panel',
  },
  estudio: {
    titulo: 'Estudio de datos',
    ruta: 'view/studio/index.html',
    tags: ['iswc-stat', 'iswc-chart'],
  },
  editores: {
    titulo: 'Editores de diagramas',
    ruta: 'view/editors/index.html',
    tags: [...tagsDeVista('editors')],
  },
  vistas: {
    titulo: 'Vistas de diagramas',
    ruta: 'view/views/index.html',
    tags: [...tagsDeVista('views')],
  },
  transfer: {
    titulo: 'Prueba de iswc-transfer (filtros y traspaso entre locales)',
    ruta: 'view/transfer/index.html',
    tags: [...tagsDeVista('transfer')],
  },
};

/** LAYOUTS (armazones) que publica el plugin: nombre → `{titulo, tags}`. */
export const LAYOUTS: Record<string, { titulo: string; tags: readonly string[] }> = {
  panel: {
    titulo: 'Shell del panel de datos',
    tags: [...tagsDeVista('panel')],
  },
};

/** RUTAS públicas que abre el plugin: ruta → nombre de la vista que sirve. */
export const PUBLIC_ROUTES: Record<string, string> = {
  '/panel': 'panel',
  '/estudio': 'estudio',
  '/editores': 'editores',
  '/vistas': 'vistas',
  '/transfer': 'transfer',
};

/**
 * Rutas publicadas de los tags propios (relativas a `dist/cdn/`, sin extensión): TODOS viven bajo
 * `js/components/<prefijo>/<dominio>/…` (los transversales, los de las vistas y los de las páginas).
 * Lo escribe `migrar-a-plugin`.
 */
export const ROUTES: Record<string, string> = {
  'iswc-ag-grid': 'js/components/iswdt/data/ag-grid',
  'iswc-audit-trail': 'js/components/iswdt/data/audit-trail',
  'iswc-data-grid': 'js/components/iswdt/data/data-grid',
  'iswc-export-bar': 'js/components/iswdt/data/export-bar',
  'iswc-gauge': 'js/components/iswdt/data/gauge',
  'iswc-kanban-card': 'js/components/iswdt/data/kanban',
  'iswc-kanban-column': 'js/components/iswdt/data/kanban',
  'iswc-kanban': 'js/components/iswdt/data/kanban',
  'iswc-meta-list': 'js/components/iswdt/data/meta-list',
  'iswc-permission-matrix': 'js/components/iswdt/data/permission-matrix',
  'iswc-pivot-table': 'js/components/iswdt/data/pivot-table',
  'iswc-purchase-order': 'js/components/iswdt/data/purchase-order',
  'iswc-receiving-sheet': 'js/components/iswdt/data/receiving-sheet',
  'iswc-recipe-editor': 'js/components/iswdt/data/recipe-editor',
  'iswc-report-filters': 'js/components/iswdt/data/report-filters',
  'iswc-spreadsheet': 'js/components/iswdt/data/spreadsheet',
  'iswc-stock-count': 'js/components/iswdt/data/stock-count',
  'iswc-stock-level': 'js/components/iswdt/data/stock-level',
  'iswc-kpi-dashboard': 'js/components/iswdt/data/kpi-dashboard',
  'iswc-stat-group': 'js/components/iswdt/data/stat-group',
  'iswc-stat': 'js/components/iswdt/data/stat',
  'iswc-trace-log': 'js/components/iswdt/data/trace-log',
  'iswc-transfer-item': 'js/components/iswdt/data/transfer',
  'iswc-transfer': 'js/components/iswdt/data/transfer',
  'iswc-unit-converter': 'js/components/iswdt/data/unit-converter',
  'iswc-warehouse-tree': 'js/components/iswdt/data/warehouse-tree',
  'iswc-bulk-clone-progress': 'js/components/iswdt/data/bulk-clone-progress',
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
  'iswdt-panel': 'js/components/iswdt/panel/iswdt-panel',
  'iswd-er-editor': 'js/components/iswd/editores/iswd-er-editor',
  'iswd-flowchart': 'js/components/iswd/vistas/iswd-flowchart',
  'iswd-sequence-diagram': 'js/components/iswd/vistas/iswd-sequence-diagram',
  'iswd-diagram-lightbox': 'js/components/iswd/vistas/iswd-diagram-lightbox',
  'iswd-class-diagram': 'js/components/iswd/vistas/iswd-class-diagram',
  'iswd-state-diagram': 'js/components/iswd/vistas/iswd-state-diagram',
  'iswd-er-diagram': 'js/components/iswd/vistas/iswd-er-diagram',
  'iswd-block-diagram': 'js/components/iswd/vistas/iswd-block-diagram',
  'iswd-component-diagram': 'js/components/iswd/vistas/iswd-component-diagram',
  'iswd-mindmap': 'js/components/iswd/vistas/iswd-mindmap',
  'iswd-gantt': 'js/components/iswd/vistas/iswd-gantt',
  'iswd-timeline': 'js/components/iswd/vistas/iswd-timeline',
  'iswd-org-chart': 'js/components/iswd/vistas/iswd-org-chart',
  'iswd-sankey-diagram': 'js/components/iswd/vistas/iswd-sankey-diagram',
  'iswd-quadrant-chart': 'js/components/iswd/vistas/iswd-quadrant-chart',
  'iswd-venn-diagram': 'js/components/iswd/vistas/iswd-venn-diagram',
  'iswd-use-case-diagram': 'js/components/iswd/vistas/iswd-use-case-diagram',
  'iswd-swimlane-diagram': 'js/components/iswd/vistas/iswd-swimlane-diagram',
  'iswd-journey-map': 'js/components/iswd/vistas/iswd-journey-map',
};

/** Carpeta publicada (relativa a `dist/cdn/`) de un componente propio; `null` si no es del plugin. */
export function componentRoute(tag: string): string | null {
  return ROUTES[tag] ?? null;
}

/** tag → ruta del módulo relativa a `dist/cdn/` (sin extensión: el build la pone). */
export function routeMap(): Record<string, string> {
  return { ...ROUTES };
}

/** Tags que el plugin pide al arrancar (transversales + todas las vistas). */
export const tagsArranque = (): string[] => [...APP_TAGS, ...Object.values(VIEW_TAGS).flat()];

/** Tags de las VISTAS de diagramas (`iswd-*`): el interruptor de estilo del shell solo manda sobre ellos. */
export const diagramTags = (): string[] => Object.entries(VIEW_TAGS).filter(([vista]) => vista !== 'panel' && vista !== 'transfer').flatMap(([, tags]) => [...tags]);

/* ── Alias de compatibilidad (migración de idioma, 11-dic-2026) ──────────────────
 *
 * Estos nombres viejos se siguen exportando para que no se rompa ningun consumidor
 * (el kit se publica por CDN y el `plugin.json` se lee desde otras apps). Viven DOS
 * olas y se retiran en la ola de limpieza (Ola 6 del plan de idioma). No usar en codigo nuevo.
 */

/**
 * @deprecated Renombrado a `VIEWS` (migración de idioma, 11-dic-2026).
 * Se retira tras la Ola 5. No usar en código nuevo.
 */
export const VISTAS = VIEWS;

/**
 * @deprecated Renombrado a `PUBLIC_ROUTES` (migración de idioma, 11-dic-2026).
 * Se retira tras la Ola 5. No usar en código nuevo.
 */
export const RUTAS_PUBLICAS = PUBLIC_ROUTES;

/**
 * @deprecated Renombrado a `ROUTES` (migración de idioma, 11-dic-2026).
 * Se retira tras la Ola 5. No usar en código nuevo.
 */
export const RUTAS = ROUTES;

/**
 * @deprecated Renombrado a `componentRoute` (migración de idioma, 11-dic-2026).
 * Se retira tras la Ola 5. No usar en código nuevo.
 */
export const rutaComponente = componentRoute;

/**
 * @deprecated Renombrado a `routeMap` (migración de idioma, 11-dic-2026).
 * Se retira tras la Ola 5. No usar en código nuevo.
 */
export const mapaRutas = routeMap;

/**
 * @deprecated Renombrado a `View` (migración de idioma, 11-dic-2026).
 * Se retira tras la Ola 5. No usar en código nuevo.
 */
export type Vista = View;
