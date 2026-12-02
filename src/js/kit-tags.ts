// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * kit-tags.ts — REGISTRO ÚNICO de tags de la app (estándar iswc-foundation).
 *
 * iswc-diagrams es un PLUGIN de iswc-base: sus tags (`iswd-*`) los carga `iswcLoader.loadPlugin({ app: 'diagrams',
 * repo: 'Jeff-Aporta/iswc-diagrams', sha, prefijo: 'iswd-' })` leyendo `dist/cdn/plugin.json` (lo escribe `construirApp`).
 * Todo lo demás se deriva de aquí: el registrador (`iswdLoader.min.mjs`), el manifiesto del plugin, la galería de demos y
 * los guardianes. Un componente nuevo se declara UNA vez, en la lista que le toca:
 *
 *   KIT_TAGS   → tags `iswc-*` del kit que la galería pide al loader (solo padres registrables).
 *   SHELL_CRITICO → los de KIT_TAGS del primer pintado: su cierre se precarga desde el HTML (modulepreload).
 *   APP_TAGS   → componentes transversales → `dist/cdn/js/components/iswd/…` (aquí, los GRÁFICOS que esta LIB
 *                publica desde que salieron de `iswc-base`: viven en su dominio, `charts/` y `data-viz/`).
 *   VIEW_TAGS  → componentes de cada vista → `dist/cdn/view/<vista>/components/<tag>.min.mjs`:
 *                `vistas` (solo dibujan: reciben `payload`) y `editores` (dibujan y dejan editar).
 *
 * APP_TAGS y la unión de VIEW_TAGS son disjuntos: una vista no importa componentes de otra; lo
 * compartido (`src/js/diagrams/`: specs, layout, routing, temas) vive fuera de los componentes.
 *
 * Los tags del ecosistema (`iswc-*`) NO se renombran (regla del autor): los publica esta LIB y los carga
 * el loader del kit por el REGISTRO de plugins (`scripts/plugins.json` del kit). Por eso no llevan el
 * prefijo de la app (`iswd-`): su ruta publicada la dice `RUTAS`.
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
export const SHELL_CRITICO = ['iswc-theme-toggle', 'iswc-toast'] as const satisfies readonly (typeof KIT_TAGS)[number][];

export const PREFIJO = 'iswd';

/**
 * Componentes transversales que publica esta LIB: los GRÁFICOS (`iswc-*`) que salieron de `iswc-base`.
 * Los tags NO se renombran (regla del autor): el kit no renombra tags y el loader los carga por el
 * REGISTRO de plugins (`scripts/plugins.json` del kit), no por el prefijo de la app.
 */
export const APP_TAGS = [
  'iswc-bar-chart',
  'iswc-bubble-chart',
  'iswc-chart',
  'iswc-doughnut-chart',
  'iswc-funnel-chart',
  'iswc-heatmap',
  'iswc-line-chart',
  'iswc-map-marker',
  'iswc-maps',
  'iswc-pie-chart',
  'iswc-polar-area-chart',
  'iswc-radar-chart',
  'iswc-scatter-chart',
  'iswc-sparkline',
  'iswc-treemap',
  'iswc-waterfall-chart',
] as const;

/**
 * Ruta publicada (relativa a `dist/cdn/`) del MÓDULO de cada tag de `APP_TAGS`: los gráficos viven en su
 * dominio (`charts/`, `data-viz/`), como en `iswc-base`. Los que no llevan prefijo de la app NO se nombran
 * como el tag (el motor es `chart.ts`, no `iswc-chart.ts`), así que su ruta se declara aquí.
 */
export const RUTAS: Record<string, string> = {
  'iswc-bar-chart': 'js/components/iswd/charts/bar-chart.js',
  'iswc-bubble-chart': 'js/components/iswd/charts/bubble-chart.js',
  'iswc-chart': 'js/components/iswd/charts/chart.js',
  'iswc-doughnut-chart': 'js/components/iswd/charts/doughnut-chart.js',
  'iswc-funnel-chart': 'js/components/iswd/charts/funnel-chart.js',
  'iswc-heatmap': 'js/components/iswd/data-viz/heatmap.js',
  'iswc-line-chart': 'js/components/iswd/charts/line-chart.js',
  'iswc-map-marker': 'js/components/iswd/data-viz/maps.js',
  'iswc-maps': 'js/components/iswd/data-viz/maps.js',
  'iswc-pie-chart': 'js/components/iswd/charts/pie-chart.js',
  'iswc-polar-area-chart': 'js/components/iswd/charts/polar-area-chart.js',
  'iswc-radar-chart': 'js/components/iswd/charts/radar-chart.js',
  'iswc-scatter-chart': 'js/components/iswd/charts/scatter-chart.js',
  'iswc-sparkline': 'js/components/iswd/charts/sparkline.js',
  'iswc-treemap': 'js/components/iswd/charts/treemap.js',
  'iswc-waterfall-chart': 'js/components/iswd/charts/waterfall-chart.js',
} satisfies Record<(typeof APP_TAGS)[number], string>;

export const VIEW_TAGS = {
  vistas: [
    'iswd-flowchart',
    'iswd-sequence-diagram',
    'iswd-diagram-lightbox',
    'iswd-class-diagram',
    'iswd-state-diagram',
    'iswd-er-diagram',
    'iswd-block-diagram',
    'iswd-component-diagram',
    'iswd-mindmap',
    'iswd-gantt',
    'iswd-timeline',
    'iswd-org-chart',
    'iswd-sankey-diagram',
    'iswd-quadrant-chart',
    'iswd-venn-diagram',
    'iswd-use-case-diagram',
    'iswd-swimlane-diagram',
    'iswd-journey-map',
  ],
  editores: [
    'iswd-er-editor',
  ],
} as const satisfies Record<string, readonly `iswd-${string}`[]>;

export type AppTag = (typeof APP_TAGS)[number] | (typeof VIEW_TAGS)[keyof typeof VIEW_TAGS][number];
export type Vista = keyof typeof VIEW_TAGS;

/** Carpeta publicada (relativa a `dist/cdn/`) de un componente propio; `null` si no es de la app. */
export function rutaComponente(tag: string): string | null {
  if (tag in RUTAS) return RUTAS[tag]!;
  for (const [vista, tags] of Object.entries(VIEW_TAGS)) {
    if ((tags as readonly string[]).includes(tag)) return `view/${vista}/components/`;
  }
  return null;
}

/** tag → ruta del módulo relativa a `dist/cdn/` (exige el prefijo de la app o una ruta declarada). */
export function mapaRutas(): Record<string, string> {
  const mapa: Record<string, string> = {};
  for (const [tag, ruta] of Object.entries(RUTAS)) {
    if (!ruta) throw new Error(`kit-tags: ${tag} no tiene ruta publicada`);
    mapa[tag] = ruta;
  }
  for (const [vista, tags] of Object.entries(VIEW_TAGS)) {
    for (const tag of tags) {
      if (!tag.startsWith(`${PREFIJO}-`)) throw new Error(`kit-tags: ${tag} no lleva el prefijo ${PREFIJO}-`);
      mapa[tag] = `view/${vista}/components/${tag}.js`;
    }
  }
  return mapa;
}

/** Tags que la galería pide al arrancar (transversales + todas las vistas). */
export const tagsArranque = (): string[] => [...APP_TAGS, ...Object.values(VIEW_TAGS).flat()];

/** Tags de las VISTAS (los diagramas): el interruptor de estilo del shell solo manda sobre ellos. */
export const tagsDiagramas = (): string[] => Object.values(VIEW_TAGS).flat();
