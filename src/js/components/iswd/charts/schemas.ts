// @contexto INDICE.md · src/js/components/iswd/charts/README.md
/**
 * schemas.ts — los tipos y los schemas de `src/js/components/iswd/charts`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */

import { z } from '../../../base/zod.js';

/**
 * chart-palette.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

/** Nombre de una de las paletas del kit (src/styles/palettes.json). */
const PaletteKeySchema = z.string();
export type PaletteKey = z.infer<typeof PaletteKeySchema>;

const PaletteModeSchema = z.union([z.literal('dark'), z.literal('light')]);
export type PaletteMode = z.infer<typeof PaletteModeSchema>;

const StatusSchema = z.union([z.literal('success'), z.literal('warning'), z.literal('danger')]);
export type Status = z.infer<typeof StatusSchema>;

/**
 * chart.preview.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */
/**
 * `<iswc-chart>` del preview: el elemento con su propiedad `config`.
 */
export type IswcChartElement = HTMLElement & {
  config?: {
    type?: string;
    data?: {
      labels?: string[];
      datasets?: Array<{ label?: string; data: number[]; tension?: number; fill?: boolean }>;
    };
    options?: Record<string, unknown>;
  };
};

/**
 * chart.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

/**
 * Factory que registra un chart con tipo fijo (`<iswc-bar-chart>`,
 * `<iswc-pie-chart>`, …). La exponen los wrappers via
 * `window.__isDefineTypedChart`.
 */
export type TypedChartFactory = (
  tag: string,
  fixedType: string,
  drawMarks: (ctx: ChartCtx) => void,
  styleModuleUrl?: string,
) => unknown;

const ChartDataPointSchema = z.union([z.number(), z.object({
  x: z.number().optional(),
  y: z.number(),
  r: z.number().optional(),
})]);
export type ChartDataPoint = z.infer<typeof ChartDataPointSchema>;

export const ChartDatasetSchema = z.object({
  label: z.string().optional(),
  data: z.array(ChartDataPointSchema),
});
/** Dataset de Chart.js: acepta claves extra (`curve`, `stepped`, …). */
export type ChartDataset = z.infer<typeof ChartDatasetSchema> & { [key: string]: unknown };

const ChartConfigSchema = z.object({
  type: z.string().optional(),
  data: z.object({
  labels: z.array(z.string()).optional(),
  datasets: z.array(ChartDatasetSchema).optional(),
}).optional(),
  options: z.record(z.string(), z.unknown()).optional(),
});
export type ChartConfig = z.infer<typeof ChartConfigSchema>;

const LegendEntrySchema = z.object({
  label: z.string(),
  index: z.number(),
  hidden: z.boolean(),
});
export type LegendEntry = z.infer<typeof LegendEntrySchema>;

const HitRecordSchema = z.object({
  el: z.custom<Element>().nullable().optional(),
  x: z.number(),
  y: z.number(),
  radius: z.number().optional(),
  title: z.string().optional(),
  label: z.string().optional(),
  value: z.union([z.number(), z.string()]).optional(),
  display: z.string().optional(),
  color: z.string().optional(),
  crosshair: z.object({
  x1: z.number(),
  y1: z.number(),
  x2: z.number(),
  y2: z.number(),
}).optional(),
});
export type HitRecord = z.infer<typeof HitRecordSchema>;

const ResolvedOptionsSchema = z.object({
  type: z.string(),
  horizontal: z.boolean(),
  stacked: z.boolean(),
  gridMode: z.union([z.string(), z.null()]),
  min: z.union([z.number(), z.null()]),
  max: z.union([z.number(), z.null()]),
  beginAtZero: z.boolean(),
  animate: z.boolean(),
  tooltip: z.boolean(),
  legendDisplay: z.union([z.boolean(), z.null()]),
  legendPosition: z.string(),
  title: z.union([z.string(), z.null()]),
  xLabel: z.union([z.string(), z.null()]),
  yLabel: z.union([z.string(), z.null()]),
  doughnutRatio: z.union([z.number(), z.null()]),
});
export type ResolvedOptions = z.infer<typeof ResolvedOptionsSchema>;

/**
 * Contexto de pintado que recibe `drawMarks`: el lienzo, los datos ya
 * proyectados y las utilidades de escala. Es una `interface` (y no un
 * `type`) porque `drawMarks` se referencia a si mismo.
 */
/**
 * Hook de pintado de un tipo de chart. Ademas de pintar, puede declarar
 * `domainValues` (el rango real del eje) y `plotPad` (el aire que pide).
 */
export type DrawMarks = {
  (ctx: ChartCtx): void;
  /** Rango real del eje cuando el tipo lo sabe mejor que el motor. */
  domainValues?: (datasets: readonly ChartDataset[], labels: readonly string[], opts: ResolvedOptions) => number[];
  /** Padding en px que el tipo pide (bubble y similares). */
  plotPad?: (ds: readonly ChartDataset[]) => number;
};

export type ChartCtx = {
  svg: HTMLElement;
  group: SVGGElement;
  plot: { x: number; y: number; width: number; height: number };
  width: number;
  height: number;
  data: { labels: string[]; datasets: ChartDataset[] };
  sliceMask: boolean[] | null;
  colors: string[];
  fills: string[];
  text: string;
  grid: string;
  surface: string;
  unit?: number;
  style: { barRadius: number; barGap: number; lineWidth: number; pointRadius: number; sliceGap: number };
  opts: ResolvedOptions;
  fmt: (n: number) => string;
  addHit: (hit: HitRecord) => void;
  scaleLinear: (domain: [number, number], range: [number, number]) => (v: number) => number;
  scaleBand: (count: number, range: [number, number], gapRatio?: number) => { step: number; bandwidth: number; start: (i: number) => number };
  niceTicks: (min: number, max: number, count?: number) => number[];
  drawMarks?: DrawMarks | null;
  radial?: { cx: number; cy: number; rMax: number; innerRatio: number };
  numeric?: boolean;
  xScale?: (v: number) => number;
  yScale?: (v: number) => number;
  band?: { step: number; bandwidth: number; start: (v: number) => number };
  vScale?: (v: number) => number;
  vDomain?: [number, number];
  horizontal?: boolean;
  pt?: (x: number, y: number) => { x: number; y: number };
};

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type ChartEventos = { 'iswc-render': { svg: SVGElement }; 'iswc-turtle-state': { playing: boolean; idx: number; total: number; replay: number }; 'iswc-open-viewer': { payload: unknown } };

declare global {
  interface Window {
    /**
     * Factory expuesto por <iswc-chart> para que los wrappers tipados
     * (bar, pie, line, …) se autoregistren. Opcional: si <iswc-chart>
     * aún no cargó, el wrapper sale sin hacer nada.
     */
    __isDefineTypedChart?: TypedChartFactory;
  }
}

/** El `<iswc-lightbox>` del kit: lo que este chart necesita de él. */
export type VisorLightbox = HTMLElement & {
  /** Abre el visor. */
  open: boolean;
};

/** El `<iswc-chart>` / `<iswc-treemap>` montado dentro del visor: recibe el payload del origen. */
export type VisorContenido = HTMLElement & {
  payload?: ChartConfig | unknown;
};

declare global {
  interface HTMLElementTagNameMap {
    'iswc-lightbox': VisorLightbox;
    'iswc-chart': VisorContenido;
    'iswc-treemap': VisorContenido;
  }
}

/**
 * marks-cartesian.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const MarksDatasetSchema = z.intersection(ChartDatasetSchema, z.object({
  curve: z.string().optional(),
  stepped: z.boolean().optional(),
  tension: z.number().optional(),
  borderColor: z.string().optional(),
  backgroundColor: z.string().optional(),
  borderWidth: z.number().optional(),
  borderRadius: z.number().optional(),
  pointRadius: z.number().optional(),
  fill: z.union([z.boolean(), z.string(), z.number()]).optional(),
  __i: z.number().optional(),
}));
export type MarksDataset = z.infer<typeof MarksDatasetSchema>;

const ProjectedPointSchema = z.object({
  x: z.number(),
  y: z.number(),
  value: z.number(),
  index: z.number(),
});
export type ProjectedPoint = z.infer<typeof ProjectedPointSchema>;

const XYPointSchema = z.object({
  x: z.number().optional(),
  y: z.number(),
  r: z.number().optional(),
});
export type XYPoint = z.infer<typeof XYPointSchema>;

const CurveKindSchema = z.union([z.literal('linear'), z.literal('natural'), z.literal('step')]);
export type CurveKind = z.infer<typeof CurveKindSchema>;

/**
 * marks-funnel.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const FunnelBandSchema = z.object({
  index: z.number(),
  ratio: z.number(),
  dropPct: z.number(),
});
export type FunnelBand = z.infer<typeof FunnelBandSchema>;

/**
 * marks-radial.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const RadialDatasetSchema = z.intersection(ChartDatasetSchema, z.object({
  backgroundColor: z.array(z.union([z.string(), z.string()])).optional(),
  borderColor: z.string().optional(),
  __i: z.number().optional(),
}));
export type RadialDataset = z.infer<typeof RadialDatasetSchema>;

const SliceSchema = z.object({
  value: z.number(),
  index: z.number(),
  label: z.string(),
});
export type Slice = z.infer<typeof SliceSchema>;

/**
 * marks-waterfall.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const WaterfallKindSchema = z.union([z.literal('up'), z.literal('down'), z.literal('total')]);

const WaterfallBarSchema = z.object({
  index: z.number(),
  start: z.number(),
  end: z.number(),
  kind: WaterfallKindSchema,
});
export type WaterfallBar = z.infer<typeof WaterfallBarSchema>;

const WaterfallDatasetSchema = z.intersection(ChartDatasetSchema, z.object({
  totals: z.array(z.number()).optional(),
}));
export type WaterfallDataset = z.infer<typeof WaterfallDatasetSchema>;

/**
 * radar-chart.preview.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const RadarChartLikeSchema = z.intersection(z.custom<HTMLElement>(), z.object({
  config: z.object({
  data: z.object({
  labels: z.array(z.string()),
  datasets: z.array(z.object({
  label: z.string(),
  data: z.array(z.number()),
  fill: z.boolean(),
})),
}),
}),
}));
export type RadarChartLike = z.infer<typeof RadarChartLikeSchema>;

/**
 * scatter-chart.preview.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const ScatterChartLikeSchema = z.intersection(z.custom<HTMLElement>(), z.object({
  config: z.object({
  data: z.object({
  datasets: z.array(z.object({
  label: z.string(),
  data: z.array(z.object({
  x: z.number(),
  y: z.number(),
})),
})),
}),
}),
}));
export type ScatterChartLike = z.infer<typeof ScatterChartLikeSchema>;

/**
 * sparkline.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const SparkPointSchema = z.object({
  x: z.number(),
  y: z.number(),
});
export type SparkPoint = z.infer<typeof SparkPointSchema>;

/**
 * treemap-spec.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const RectSchema = z.object({
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
});
export type Rect = z.infer<typeof RectSchema>;

const SpecNodeSchema = z.object({
  id: z.string(),
  parent: z.string().optional(),
  label: z.string(),
  value: z.number(),
  hue: z.number().optional(),
});
export type SpecNode = z.infer<typeof SpecNodeSchema>;

const TreemapSpecSchema = z.object({
  title: z.string().optional(),
  subtitle: z.string().optional(),
  nodes: z.array(SpecNodeSchema),
});
export type TreemapSpec = z.infer<typeof TreemapSpecSchema>;

const TreemapLayoutNodeSchema = z.object({
  id: z.string(),
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
  depth: z.number(),
  label: z.string(),
  value: z.number(),
  hue: z.number().optional(),
  lightness: z.number(),
  hasChildren: z.boolean(),
  showLabel: z.boolean(),
  percent: z.number(),
});
export type TreemapLayoutNode = z.infer<typeof TreemapLayoutNodeSchema>;

const TreemapLayoutSchema = z.object({
  width: z.number(),
  height: z.number(),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  titleY: z.number(),
  subtitleY: z.number(),
  total: z.number(),
  nodes: z.array(TreemapLayoutNodeSchema),
});
export type TreemapLayout = z.infer<typeof TreemapLayoutSchema>;

const TreemapLayoutOptsSchema = z.object({
  width: z.number().optional(),
  height: z.number().optional(),
});
export type TreemapLayoutOpts = z.infer<typeof TreemapLayoutOptsSchema>;

/**
 * treemap.schemas.ts — tipos de `<iswc-treemap>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type TreemapEventos = { 'iswc-render': { layout?: unknown; svg: SVGElement }; 'iswc-open-viewer': { payload: unknown } };
