// @contexto INDICE.md · src/js/diagrams/README.md
/**
 * schemas.ts — los tipos y los schemas de `src/js/consts`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */

import { z } from '../base/zod.js';
import { type CostGrid as CoreCostGrid, type ForbiddenRegion as CoreForbiddenRegion } from '@jeff-aporta/iswc-base/core/schemas/diagram-grid.schemas.js';
import { type TreeNodeOf } from '@jeff-aporta/iswc-base/core/schemas/tree-layout.schemas.js';
import { StatGroupItemSchema, MetaGroupSchema, ColumnDefSchema, RowSchema } from '../components/iswdt/data/schemas.ts';

/**
 * diagram-base.schemas.ts — la base que comparten todos los diagramas.
 *
 * Tema, grupos, lados de caja, variantes de arista y sobrescrituras de estilo: los
 * primitivos con los que el resto de familias arma su modelo.
 */

const DiagramThemeSchema = z.object({
  text: z.string(),
  muted: z.string(),
  grid: z.string(),
  panel: z.string(),
  border: z.string(),
  accent: z.string(),
  altFill: z.string(),
  altBorder: z.string(),
  chipFill: z.string(),
  chipFillSoft: z.string(),
  dotText: z.string(),
});
export type DiagramTheme = z.infer<typeof DiagramThemeSchema>;

export const DiagramGroupSchema = z.object({
  id: z.string(),
  name: z.string(),
  hue: z.number().optional(),
  parent: z.string().optional(),
});
export type DiagramGroup = z.infer<typeof DiagramGroupSchema>;

export const BoxSideSchema = z.union([z.literal('left'), z.literal('right'), z.literal('top'), z.literal('bottom'), z.literal('auto')]);
export type BoxSide = z.infer<typeof BoxSideSchema>;

export const EdgeVariantSchema = z.union([z.literal('default'), z.literal('emphasis'), z.literal('security'), z.literal('dashed')]);
export type EdgeVariant = z.infer<typeof EdgeVariantSchema>;

export const NodeStyleOverrideSchema = z.object({
  fill: z.string().optional(),
  stroke: z.string().optional(),
  strokeWidth: z.number().optional(),
  paddingX: z.number().optional(),
  paddingY: z.number().optional(),
  marginX: z.number().optional(),
  marginY: z.number().optional(),
  radius: z.number().optional(),
  opacity: z.number().optional(),
});
export type NodeStyleOverride = z.infer<typeof NodeStyleOverrideSchema>;

/**
 * Override de estilo de una arista: las mismas claves de pintado que el nodo
 * (`fill`, `stroke`, …) mas el ancho propio de la arista.
 */
export const EdgeStyleOverrideSchema = NodeStyleOverrideSchema.extend({
  width: z.number().optional(),
});
export type EdgeStyleOverride = z.infer<typeof EdgeStyleOverrideSchema>;
/** Detalle del evento `iswc-render`: el SVG pintado y, si la hay, la disposicion. */
export type DiagramRenderDetail = { layout?: unknown; svg: SVGElement };

/** Detalle del evento `iswc-open-viewer`: el payload del diagrama que se abre. */
export type DiagramViewerDetail = { payload: unknown };

/** Detalle del evento `iswc-turtle-state`: el estado de la animacion paso a paso. */
export type DiagramTurtleDetail = { playing: boolean; idx: number; total: number; replay: number };

/** Detalle del evento `iswc-toggle-group`: el grupo que se pliega o despliega. */
export type DiagramToggleDetail = { id: string | undefined };

/**
 * block-spec.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const BlockSpecGroupSchema = z.object({
  id: z.string(),
  name: z.string(),
  hue: z.number(),
});
export type BlockSpecGroup = z.infer<typeof BlockSpecGroupSchema>;

const BlockSpecBlockSchema = z.object({
  id: z.string(),
  label: z.string(),
  shape: z.union([z.literal('rect'), z.literal('round')]),
  icon: z.string().optional(),
  hue: z.number().optional(),
  group: z.string().optional(),
  span: z.number(),
});
export type BlockSpecBlock = z.infer<typeof BlockSpecBlockSchema>;

const BlockSpecEdgeSchema = z.object({
  id: z.string(),
  from: z.string(),
  to: z.string(),
  label: z.string().optional(),
});
export type BlockSpecEdge = z.infer<typeof BlockSpecEdgeSchema>;

const BlockSpecSchema = z.object({
  title: z.string().optional(),
  subtitle: z.string().optional(),
  columns: z.number(),
  groups: z.array(BlockSpecGroupSchema).optional(),
  blocks: z.array(BlockSpecBlockSchema),
  edges: z.array(BlockSpecEdgeSchema),
});
export type BlockSpec = z.infer<typeof BlockSpecSchema>;

const LeadingIconSchema = z.object({
  iconId: z.string().optional(),
  hue: z.number().optional(),
  rest: z.string().optional(),
});
export type LeadingIcon = z.infer<typeof LeadingIconSchema>;

const BlockPlacementSchema = z.object({
  id: z.string(),
  row: z.number(),
  col: z.number(),
  span: z.number(),
});
export type BlockPlacement = z.infer<typeof BlockPlacementSchema>;

const BlockLayoutBlockSchema = z.object({
  id: z.string(),
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
  row: z.number(),
  col: z.number(),
  label: z.string(),
  shape: z.union([z.literal('rect'), z.literal('round')]),
  icon: z.string().optional(),
  hue: z.number().optional(),
  group: z.string().optional(),
});
export type BlockLayoutBlock = z.infer<typeof BlockLayoutBlockSchema>;

const BlockLayoutEdgeSchema = z.object({
  id: z.string(),
  from: z.string(),
  to: z.string(),
  label: z.string().optional(),
  path: z.string(),
  arrowTipX: z.number(),
  arrowTipY: z.number(),
  arrowAngle: z.number(),
  labelX: z.number(),
  labelY: z.number(),
  hue: z.number().optional(),
});
export type BlockLayoutEdge = z.infer<typeof BlockLayoutEdgeSchema>;

const BlockLayoutSchema = z.object({
  width: z.number(),
  height: z.number(),
  blocks: z.array(BlockLayoutBlockSchema),
  edges: z.array(BlockLayoutEdgeSchema),
  groups: z.array(BlockSpecGroupSchema).optional(),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  titleY: z.number(),
  subtitleY: z.number(),
  legendX: z.number(),
});
export type BlockLayout = z.infer<typeof BlockLayoutSchema>;

const SideSchema = z.union([z.literal('left'), z.literal('right'), z.literal('top'), z.literal('bottom')]);
export type Side = z.infer<typeof SideSchema>;

/**
 * block-diagram.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const TurtleStateSchema = z.object({
  playing: z.boolean(),
  idx: z.number(),
  total: z.number(),
  replay: z.number(),
});
export type TurtleState = z.infer<typeof TurtleStateSchema>;

const BlockNodeEntrySchema = z.object({
  b: BlockLayoutBlockSchema,
  g: z.custom<SVGGElement>(() => true),
  box: z.custom<SVGPathElement>(() => true),
});
export type BlockNodeEntry = z.infer<typeof BlockNodeEntrySchema>;

const BlockDiagramEdgeNodeEntrySchema = z.object({
  e: BlockLayoutEdgeSchema,
  g: z.custom<SVGGElement>(() => true),
  path: z.custom<SVGPathElement>(() => true),
});
export type BlockDiagramEdgeNodeEntry = z.infer<typeof BlockDiagramEdgeNodeEntrySchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type BlockDiagramEventos = { 'iswc-turtle-state': DiagramTurtleDetail; 'iswc-render': DiagramRenderDetail; 'iswc-toggle-group': DiagramToggleDetail; 'iswc-open-viewer': DiagramViewerDetail };

/**
 * class-diagram.schemas.ts — tipos de `<iswd-class-diagram>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type ClassDiagramEventos = { 'iswc-turtle-state': DiagramTurtleDetail; 'iswc-render': DiagramRenderDetail; 'iswc-toggle-group': DiagramToggleDetail; 'iswc-open-viewer': DiagramViewerDetail };

/**
 * class-spec.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const Point2DSchema = z.object({
  x: z.number(),
  y: z.number(),
});
export type Point2D = z.infer<typeof Point2DSchema>;

/**
 * diagram-uml.schemas.ts — el modelo UML en castellano (viene de diagram-tipos.ts).
 *
 * Caja, componente, paquete, arista, lado, punto, interfaz y opciones de empaque: los
 * tipos que comparten las familias de componentes, clases y DER.
 */

export const CajaSchema = z.object({
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
});
export type Caja = z.infer<typeof CajaSchema>;

export const ComponenteSchema = z.intersection(CajaSchema, z.object({
  id: z.string(),
  package: z.union([z.string(), z.undefined()]).optional(),
  name: z.string().optional(),
  stereotype: z.union([z.string(), z.undefined()]).optional(),
  hue: z.union([z.number(), z.undefined()]).optional(),
  /** Color hex de caja/aristas (#080, #800…). */
  color: z.union([z.string(), z.undefined()]).optional(),
  /** Icono Iconify (`mdi:server`) del avatar en `boxStyle: 'card'`; sin él, iniciales. */
  icon: z.union([z.string(), z.undefined()]).optional(),
  /** Relleno de la caja en `boxStyle: 'vp'` (#hex). */
  fill: z.union([z.string(), z.undefined()]).optional(),
  /** Sin `x`/`y` en el payload: la coloca el algoritmo (equilibrio simétrico). */
  autoPos: z.boolean().optional(),
  /** Sin `w` en el payload: ancho ajustado al contenido (nombre e ítems). */
  autoSize: z.boolean().optional(),
  provides: z.array(z.unknown()).optional(),
  requires: z.array(z.unknown()).optional(),
  connects: z.array(z.unknown()).optional(),
  items: z.array(z.unknown()).optional(),
}));
export type Componente = z.infer<typeof ComponenteSchema>;

export const PuntoSchema = z.object({
  x: z.number(),
  y: z.number(),
});
export type Punto = z.infer<typeof PuntoSchema>;

export const PaqueteSchema = z.intersection(CajaSchema, z.object({
  id: z.string(),
  name: z.string().optional(),
  /** Icono Iconify del rótulo (con fondo circular): ilustra el propósito del agrupador. */
  icon: z.string().optional(),
  stereotype: z.union([z.string(), z.undefined()]).optional(),
  hue: z.union([z.number(), z.undefined()]).optional(),
  parent: z.union([z.string(), z.undefined()]).optional(),
  /**
   * W54: si `true`, el agrupador es un muro duro (Infinity) para el ruteo de
   * aristas — equivalente a un texto de título. Útil para agrupadores
   * "decorativos" (p.ej. el paquete "«PostgreSQL» clientesis" del lab
   * Kit) por los que las aristas no deben colarse. La única
   * manera de alcanzar un componente dentro es a través del perímetro del
   * paquete, no del interior.
   */
  prohibido: z.boolean().optional(),
  /**
   * Modo `layers`: componentes por fila dentro de este paquete y, si tiene
   * subpaquetes, columnas de su rejilla. Gana sobre `layerCols`/`nestedCols`.
   */
  cols: z.number().optional(),
  /**
   * Lo fija el empaque `layers`: el rótulo va en la esquina del rect (donde
   * lo pinta el theme sin pestaña), no sobre los hijos directos. El
   * obstáculo de ruteo tiene que estar donde está la tinta.
   */
  titleAtCorner: z.boolean().optional(),
  /** `boxStyle: 'vp'`: rótulo centrado en la franja superior (Visual Paradigm). */
  titleCenter: z.boolean().optional(),
  /**
   * Caja del rótulo del agrupador: la calcula el layout (la banda de texto
   * que el theme pinta arriba). No viene del payload.
   */
  titleBox: CajaSchema.optional(),
  /** Contorno ortogonal del agrupador: lo calcula el layout. */
  outline: z.array(PuntoSchema).optional(),
}));
export type Paquete = z.infer<typeof PaqueteSchema>;

const AristaSchema = z.object({
  from: z.string(),
  to: z.string(),
  /* TODO: member [extra: string]: unknown */
});
export type Arista = z.infer<typeof AristaSchema>;

export const LadoSchema = z.union([z.literal('top'), z.literal('right'), z.literal('bottom'), z.literal('left')]);
export type Lado = z.infer<typeof LadoSchema>;

export const OpcionesEmpaqueSchema = z.object({
  mode: z.union([z.literal('manual'), z.literal('triptych'), z.string()]).optional(),
  ungroup: z.array(z.unknown()).optional(),
  colGutter: z.number().optional(),
  pkgCorridor: z.number().optional(),
  rowGap: z.number().optional(),
  /** Hueco entre componentes en paquetes no-Apps (OpenAI, API anidada…). */
  nestedRowGap: z.number().optional(),
  /** Hueco entre paquetes raíz apilados en columna (OpenAI/DS/R2…). */
  pkgRowGap: z.number().optional(),
  minGap: z.number().optional(),
  /** Distancia mínima entre rieles H/V de aristas (px). Default 20. */
  lanePitch: z.number().optional(),
  /** ×N si el tramo está a < lanePitch de otro riel. Default 3. */
  laneNearFactor: z.number().optional(),
  /** Margen arista ↔ borde de agrupador (px). Default 56. */
  pkgBorderClearance: z.number().optional(),
  /** ×N si el tramo está a < pkgBorderClearance de un borde. Default 9. */
  pkgBorderNearFactor: z.number().optional(),
  /** Multiplicador de costo al atravesar interior de agrupador; W61: ^depth. Default 3. */
  pkgCrossFactor: z.number().optional(),
  /** Hueco horizontal entre paquetes hermanos anidados (API↔PG). Default 88. */
  nestedPkgGap: z.number().optional(),
  pad: z.number().optional(),
  tabH: z.number().optional(),
  clearance: z.number().optional(),
  sourceGap: z.number().optional(),
  fromBox: CajaSchema.optional(),
  toBox: CajaSchema.optional(),
  fromSide: LadoSchema.optional(),
  toSide: LadoSchema.optional(),
  sources: z.array(z.unknown()).optional(),
  sourceSides: z.record(z.string(), z.unknown()).optional(),
  wrapBoxes: z.array(z.unknown() /* TODO: cannot convert */).optional(),
  frame: CajaSchema.optional(),
  usedSegs: z.array(z.unknown()).optional(),
  /** Permite tramos en diagonal (línea recta) entre conectores. */
  allowDiagonal: z.boolean().optional(),
  /** Sobreescritura del campo de costos del router (ver `routing-costs.ts`). */
  routing: z.record(z.string(), z.record(z.string(), z.number())).optional(),
  /** `orthogonal` (default) | `curved` (mismo recorrido, giros Bézier) | `straight`. Solo pintura. */
  edgeStyle: z.union([z.literal('orthogonal'), z.literal('curved'), z.literal('straight')]).optional(),
  /** Modo `layers`: componentes por fila dentro de cada franja. Default 6. */
  layerCols: z.number().optional(),
  /**
   * Modo `layers`: cada agrupador ajusta su tamaño a su contenido (padding
   * 2U) en vez de estirarse a la franja más ancha o al hermano más alto.
   * Default true; `false` restaura las franjas de ancho/alto igualados.
   */
  fitPackages: z.boolean().optional(),
  /** Modo `layers`: columnas de la rejilla de subpaquetes de una franja. Default 2. */
  nestedCols: z.number().optional(),
  /**
   * Pintura de los componentes: `uml` (default, cabecera «estereotipo») o
   * `card` (tarjeta de organigrama: blanca, avatar con iniciales y sombra),
   * que contrasta con cualquier fondo de agrupador.
   */
  boxStyle: z.union([z.literal('uml'), z.literal('card'), z.literal('vp')]).optional(),
  /**
   * Remate de las aristas sintetizadas: `assembly` (default, conector UML
   * `-(O-`) o `arrow` (punta de flecha que llega perpendicular a la cara del
   * destino, sin lollipops). El ruteo es el mismo: solo cambia el remate.
   */
  connector: z.union([z.literal('assembly'), z.literal('arrow')]).optional(),
  /**
   * Consolidación de rieles (efecto estándar, encendido por defecto):
   * `ends` — las aristas que llegan al mismo punto convergen en abanico;
   * `starts` — las que salen del mismo origen salen juntas. `false` apaga
   * los incentivos de consolidación. Acepta un booleano para ambos.
   */
  consolidate: z.union([z.boolean(), z.object({ starts: z.boolean().optional(), ends: z.boolean().optional() })]).optional(),
});
export type OpcionesEmpaque = z.infer<typeof OpcionesEmpaqueSchema>;

export const InterfazUmlSchema = z.object({
  id: z.string(),
  component: z.string(),
  name: z.union([z.string(), z.undefined()]).optional(),
  side: LadoSchema,
  offset: z.number(),
  kind: z.union([z.literal('provided'), z.literal('required')]),
  cx: z.number().optional(),
  cy: z.number().optional(),
  docked: z.boolean().optional(),
});
export type InterfazUml = z.infer<typeof InterfazUmlSchema>;

/**
 * component-diagram.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const InterfaceStemPointSchema = z.object({
  x: z.number(),
  y: z.number(),
});
export type InterfaceStemPoint = z.infer<typeof InterfaceStemPointSchema>;

const LayoutPackageSchema = z.intersection(PaqueteSchema, z.object({
  titleBox: CajaSchema.optional(),
}));
export type LayoutPackage = z.infer<typeof LayoutPackageSchema>;

const AnchorPointSchema = PuntoSchema;
export type AnchorPoint = z.infer<typeof AnchorPointSchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type ComponentDiagramEventos = { 'iswc-render': DiagramRenderDetail; 'iswc-open-viewer': DiagramViewerDetail };

/**
 * component-pack.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const ClusterColumnSchema = z.object({
  items: z.array(z.custom<Componente>(() => true)),
});
export type ClusterColumn = z.infer<typeof ClusterColumnSchema>;

const GroupConvSchema = z.object({
  xs: z.array(z.number()),
  ys: z.array(z.number()),
  occ: z.array(z.array(z.boolean())),
});
export type GroupConv = z.infer<typeof GroupConvSchema>;

/**
 * component-router.ts — Zod schemas para los tipos del router ortogonal.
 *
 * Los tipos viven aquí y no en el módulo (regla W54): el router, el
 * diagrama de componentes, el de clases y el DER los comparten.
 */

const SetDeTextoSchema = z.custom<ReadonlySet<string>>((v) => v instanceof Set);

const RouterBoxSchema = CajaSchema.extend({
  id: z.string(),
});
export type RouterBox = z.infer<typeof RouterBoxSchema>;

const RouterPackageSchema = RouterBoxSchema.extend({
  prohibido: z.boolean().optional(),
});

const RouterWorldSchema = z.object({
  /** Entidades (cajas). Nunca se dibuja encima. */
  components: z.array(RouterBoxSchema),
  /** Agrupadores: costo por anidación y por cercanía al borde; muro si prohibido. */
  packages: z.array(RouterPackageSchema),
  /** Títulos de agrupador (ya inflados). Muro. */
  titles: z.array(CajaSchema),
  /** Hitbox de cada conector -(O- (glifo + aire). Muro salvo para su propia llegada. */
  rings: z.array(RouterBoxSchema),
  /**
   * Rieles ya trazados por fuera del router (p. ej. el flujo principal del flowchart): cuentan como
   * rieles ajenos permanentes (encima, pegado o cruzando cuesta lo de siempre) y no se re-rutean.
   */
  fixedRails: z.array(z.array(PuntoSchema)).optional(),
});
export type RouterWorld = z.infer<typeof RouterWorldSchema>;

/** Puerto candidato: punto sobre una cara y la cara. */
const RouterPortSchema = z.object({ x: z.number(), y: z.number(), side: LadoSchema });
export type RouterPort = z.infer<typeof RouterPortSchema>;

const RouterEdgeSchema = z.object({
  id: z.string(),
  /** Punto en la cara del origen y cara por la que sale. */
  from: PuntoSchema,
  fromSide: LadoSchema,
  /** Punto de llegada (dorso de la C acoplada al O) y cara del O. */
  to: PuntoSchema,
  toSide: LadoSchema,
  fromBox: RouterBoxSchema,
  toBox: RouterBoxSchema,
  /** Hitbox del conector destino (la punta B queda fuera de él). */
  toRing: RouterBoxSchema.optional(),
  /** Conectores propios (ids de `rings`) cuyo brillo esta arista no paga: sale o llega a ellos. */
  ownRings: z.array(z.string()).optional(),
  /** Agrupadores que contienen al origen: un prohibido aquí no es muro. */
  fromPkgs: SetDeTextoSchema,
  /** Agrupadores que contienen al destino: solo el stub final puede rozarlos. */
  toPkgs: SetDeTextoSchema,
  /**
   * Destino = conector -(O-: se llega por cualquiera de sus 3 lados libres.
   * Sin él (p.ej. DER), la llegada es perpendicular a la cara `toSide`.
   */
  toConnector: z.boolean().optional(),
  /**
   * Remate `->` compartible. Aristas con la misma clave (mismo destino y
   * mismo remate) pueden terminar en la punta de otra: es un INCENTIVO, no
   * una restricción. Cerca de los rieles de la misma clave el paso es más
   * barato (radio de 3 celdas, más cerca = más ahorro) y cualquier nodo de
   * esos rieles es una meta alternativa; si llegar ahí cuesta más que el
   * puerto propio (mucho giro o rodeo), la arista hace su propia `->`.
   * Sin clave (p. ej. `-(O-`) la conexión es única.
   */
  shareKey: z.string().optional(),
  /**
   * Puertos candidatos de salida / llegada (perímetro de la entidad, ver
   * `perimeterPorts`). Con candidatos, `from`/`to` son solo el fallback: el
   * router prueba todas las parejas y elige la más barata (búsqueda
   * multi-origen y multi-destino), y un puerto ya usado por una arista ajena
   * no se reutiliza.
   */
  get fromCandidates(): z.ZodOptional<z.ZodArray<typeof RouterPortSchema>> { return z.array(RouterPortSchema).optional(); },
  get toCandidates(): z.ZodOptional<z.ZodArray<typeof RouterPortSchema>> { return z.array(RouterPortSchema).optional(); },
  /**
   * Clave de SALIDA compartible (p. ej. `origen::arrow`): alrededor del puerto
   * por donde ya salió otra arista de la misma clave el paso se abarata
   * (factor ~0 en el puerto, 1 a `share.radius`) y ese puerto se puede
   * reutilizar. Fuera del radio, correr pegadas vuelve a costar: se separan.
   */
  startKey: z.string().optional(),
});
export type RouterEdge = z.infer<typeof RouterEdgeSchema>;

/**
 * Campo de costos compartido por todos los diagramas. Cada nodo de la grilla
 * parte de 1; brillo > 1 desincentiva, < 1 incentiva; `radius` en px con
 * caída lineal. Ver `routing-costs.ts` (defaults) y `layout.routing` del
 * payload (sobreescritura por diagrama).
 */
export const RoutingCostsSchema = z.object({
  grid: z.object({
    /** Paso de la cuadrícula (1U) y de los puertos del perímetro. */
    step: z.number().positive(),
    /** Aire mínimo arista↔entidad / conector / prohibido. */
    clearance: z.number().min(0),
    /** Separación deseada entre rieles paralelos (radio del brillo de riel vecino). */
    lanePitch: z.number().positive(),
    /** Tramo recto mínimo en cada extremo. */
    stub: z.number().min(0),
    /** Vueltas de negociación. */
    iterations: z.number().int().min(1),
    /** Giro: +B aditivo por cada vértice (px equivalentes); no depende del terreno. */
    turnPenalty: z.number().min(0),
    /** Piso del factor total (nunca gratis; mantiene admisible la heurística). */
    minFactor: z.number().positive().max(1),
  }),
  entity: z.object({
    /** Brillo máximo junto al hitbox de una entidad. */
    glow: z.number().min(0),
    /** Hasta dónde llega ese brillo más allá del hitbox (px). */
    radius: z.number().min(0),
  }),
  connector: z.object({
    /** Brillo máximo junto al hitbox de un conector -(O- ajeno (degradado radial). */
    glow: z.number().min(0),
    /** Radio del brillo medido desde el centro del conector (px). */
    radius: z.number().min(0),
  }),
  /**
   * Brillo de los textos (`titles`): pasar cerca de un texto cuesta más cuanto más cerca, hasta
   * `radius` px de su caja. Apagado por defecto (radio 0); el flowchart lo enciende a 3U.
   */
  text: z.object({
    glow: z.number().min(0),
    radius: z.number().min(0),
  }),
  package: z.object({
    /** Brillo máximo corriendo paralelo a un borde de agrupador. */
    borderGlow: z.number().min(0),
    /** Radio del brillo de borde (px). */
    borderRadius: z.number().min(0),
    /** Factor por nivel de anidación (dentro de un agrupador ajeno). */
    nestingFactor: z.number().min(1),
    /** +A aditivo cada vez que el riel ENTRA en un agrupador (px equivalentes). */
    enter: z.number().min(0),
    /** +A aditivo cada vez que el riel SALE de un agrupador (px equivalentes). */
    exit: z.number().min(0),
  }),
  rail: z.object({
    /** Riel ajeno encima. */
    overlap: z.number().min(0),
    /** Riel ajeno a < lanePitch (máximo, decrece hasta 1 en el pitch). */
    near: z.number().min(0),
    /** Choque de frente con otra arista. */
    headOn: z.number().min(0),
    /** Cruzar perpendicular un riel ajeno. */
    cross: z.number().min(1),
    /** Riel del mismo conector dentro de su embudo (factor total). */
    sameFunnel: z.number().min(1),
    /** Ir por detrás del origen. */
    retreat: z.number().min(0),
    /** Historial de conflicto por vuelta. */
    history: z.number().min(0),
    /** Embudo del mismo conector, en múltiplos de lanePitch. */
    mergePitches: z.number().min(0),
  }),
  share: z.object({
    /** Radio del incentivo alrededor de una punta `->` de la misma clave (px). */
    radius: z.number().min(0),
    /** Costo por px del tramo ajeno reutilizado al unirse. */
    joinTail: z.number().min(0),
    /** +A aditivo por abrir una punta `->` nueva cuando ya hay una de la misma clave dentro del radio. */
    newTip: z.number().min(0),
  }),
});
export type RoutingCosts = z.infer<typeof RoutingCostsSchema>;
/** Sobreescritura parcial (cualquier sección, cualquier clave). */
export type RoutingCostsInput = { [K in keyof RoutingCosts]?: Partial<RoutingCosts[K]> };

const RouterOptsSchema = z.object({
  /**
   * Fecha límite (ms epoch): pasada, no se empiezan más iteraciones ni pasadas de unión, y las
   * aristas aún sin rutear vuelven sin camino (el llamador conserva la ruta que tenía). Acota el
   * tiempo en el navegador. Depende del reloj: con el equipo cargado corta antes y la salida cambia;
   * para un corte reproducible, `maxExpansions`.
   */
  deadline: z.number().optional(),
  /**
   * Tope de trabajo: estados expandidos por el A* sumados en todas las aristas y pasadas. Al
   * alcanzarlo, igual que `deadline` pero determinista (misma entrada, misma salida en cualquier
   * equipo y con cualquier carga).
   */
  maxExpansions: z.number().optional(),
  step: z.number().optional(),
  /** Distancia mínima arista↔entidad / conector / prohibido. */
  clearance: z.number().optional(),
  /** Separación deseada entre rieles paralelos. */
  lanePitch: z.number().optional(),
  laneNearFactor: z.number().optional(),
  pkgBorderClearance: z.number().optional(),
  pkgBorderNearFactor: z.number().optional(),
  pkgCrossFactor: z.number().optional(),
  turnPenalty: z.number().optional(),
  iterations: z.number().optional(),
  /** Largo mínimo del tramo recto en cada extremo (marcas de cardinalidad). */
  stub: z.number().optional(),
  /** Radio (px) del incentivo alrededor de cada punta `->` de la misma clave. Default 200 (con U = 15). */
  shareRadius: z.number().optional(),
  /** Radio (px) del brillo de desincentivo que emite cada entidad más allá de su hitbox. Default 2·clearance. */
  entityGlow: z.number().optional(),
  /**
   * Consolidación de rieles (efecto estándar, encendido por defecto):
   * `ends` — las aristas que llegan al mismo punto (`->` o el O del `-(O-`)
   * convergen en abanico (rieles paralelos pegados, una sola punta);
   * `starts` — las que salen del mismo origen salen juntas. `false` apaga los
   * incentivos de consolidación. Acepta un booleano para ambos.
   */
  consolidate: z.union([z.boolean(), z.object({ starts: z.boolean().optional(), ends: z.boolean().optional() })]).optional(),
  /** Sobreescritura del campo de costos (`layout.routing` del payload). Las opciones sueltas ganan. */
  costs: z.custom<RoutingCostsInput>((v) => v == null || typeof v === 'object').optional(),
});
export type RouterOpts = z.infer<typeof RouterOptsSchema>;

const RouteResultSchema = z.object({
  paths: z.array(z.union([z.array(PuntoSchema), z.null()])),
  /** Por arista: reglas duras violadas (vacío = legal). */
  violations: z.array(z.array(z.string())),
  /**
   * Tramos (px) de riel con otro riel ajeno paralelo a < lanePitch fuera
   * del embudo final. > 0 = corredor sin ancho suficiente → re-empacar.
   */
  crowding: z.number(),
  /**
   * Por arista: índice de la arista cuya punta `->` comparte (la raíz de la
   * cadena), o null si llega con su propia punta.
   */
  joinedTo: z.array(z.union([z.number(), z.null()])),
  /** Por arista: costo total del riel (A→B en el campo de factores). Infinity sin ruta. */
  costs: z.array(z.number()),
  /** Por arista: puerto de salida y de llegada elegidos (el de llegada es el de la raíz si se unió). */
  fromPorts: z.array(z.union([RouterPortSchema, z.null()])),
  toPorts: z.array(z.union([RouterPortSchema, z.null()])),
  /** Estados expandidos por el A* en esta llamada (el trabajo que mide `maxExpansions`). */
  expansions: z.number(),
});
export type RouteResult = z.infer<typeof RouteResultSchema>;

const PortLinkSchema = z.object({
  from: z.string(),
  to: z.string(),
  /** Cara fija opcional (autor). */
  fromSide: LadoSchema.optional(),
  toSide: LadoSchema.optional(),
});
export type PortLink = z.infer<typeof PortLinkSchema>;

const PortPlanSchema = z.object({
  fromSide: LadoSchema,
  toSide: LadoSchema,
  from: PuntoSchema,
  to: PuntoSchema,
});
export type PortPlan = z.infer<typeof PortPlanSchema>;

/**
 * component-spec.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const HttpEndpointSchema = z.object({
  methods: z.array(z.string()),
  path: z.string(),
});
export type HttpEndpoint = z.infer<typeof HttpEndpointSchema>;

const EdgeKindSchema = z.union([z.literal('dependency'), z.literal('association'), z.literal('realization'), z.literal('assembly')]);
export type EdgeKind = z.infer<typeof EdgeKindSchema>;

const SpecEdgeSchema = z.object({
  /** Invierte el sentido de la animación de flujo de esta arista (ver _shared/diagram-flow). */
  reverse: z.boolean().optional(),
  id: z.string(),
  from: z.string(),
  to: z.string(),
  fromInterface: z.string().optional(),
  toInterface: z.string().optional(),
  label: z.string().optional(),
  hue: z.number().optional(),
  /** Stroke hex (#080 / #800). Gana sobre hue. */
  color: z.string().optional(),
  kind: EdgeKindSchema,
});
export type SpecEdge = z.infer<typeof SpecEdgeSchema>;

const LayoutModeSchema = z.union([z.literal('manual'), z.literal('triptych'), z.string()]);
export type LayoutMode = z.infer<typeof LayoutModeSchema>;

const ComponentSpecResultSchema = z.object({
  title: z.string().optional(),
  subtitle: z.string().optional(),
  layout: OpcionesEmpaqueSchema,
  packages: z.array(PaqueteSchema),
  components: z.array(ComponenteSchema),
  interfaces: z.array(InterfazUmlSchema),
  edges: z.array(SpecEdgeSchema),
});
export type ComponentSpecResult = z.infer<typeof ComponentSpecResultSchema>;

const WireResultSchema = z.object({
  components: z.array(ComponenteSchema),
  interfaces: z.array(InterfazUmlSchema),
  edges: z.array(SpecEdgeSchema),
});
export type WireResult = z.infer<typeof WireResultSchema>;

const LayoutComponentSchema = z.intersection(ComponenteSchema, z.object({
  stereoY: z.number().optional(),
  labelY: z.number().optional(),
  itemsY: z.number().optional(),
  itemBubbles: z.array(z.object({
  methods: z.array(z.string()),
  path: z.string(),
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
  badgeW: z.number(),
})).optional(),
  itemLineHeight: z.number(),
  lineHeight: z.number(),
  lines: z.array(z.string()),
  itemLines: z.array(z.string()),
}));
export type LayoutComponent = z.infer<typeof LayoutComponentSchema>;

const LayoutInterfaceSchema = z.intersection(InterfazUmlSchema, z.object({
  hue: z.number().optional(),
  cx: z.number(),
  cy: z.number(),
}));
export type LayoutInterface = z.infer<typeof LayoutInterfaceSchema>;

const LayoutEdgeSchema = z.intersection(SpecEdgeSchema, z.object({
  /** Invierte el sentido de la animación de flujo de esta arista (ver _shared/diagram-flow). */
  reverse: z.boolean().optional(),
  fromX: z.number(),
  fromY: z.number(),
  toX: z.number(),
  toY: z.number(),
  path: z.string(),
  color: z.string().optional(),
  hue: z.number().optional(),
  _fromPt: PuntoSchema.nullish(),
  _toPt: PuntoSchema.nullish(),
  _fromSide: LadoSchema.optional(),
  _toSide: LadoSchema.optional(),
}));
export type LayoutEdge = z.infer<typeof LayoutEdgeSchema>;

const ComponentLayoutSchema = z.object({
  width: z.number(),
  height: z.number(),
  packages: z.array(PaqueteSchema),
  components: z.array(LayoutComponentSchema),
  interfaces: z.array(LayoutInterfaceSchema),
  edges: z.array(LayoutEdgeSchema),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  titleY: z.number(),
  subtitleY: z.number(),
  /** Pintura de componentes (`layout.boxStyle` del payload). */
  boxStyle: z.union([z.literal('uml'), z.literal('card'), z.literal('vp')]).optional(),
  /** Remate de aristas (`layout.connector` del payload). */
  connector: z.union([z.literal('assembly'), z.literal('arrow')]).optional(),
  /**
   * Consolidación de rieles (efecto estándar, encendido por defecto):
   * `ends` — las aristas que llegan al mismo punto (`->` o el O del `-(O-`)
   * convergen en abanico (rieles paralelos pegados, una sola punta);
   * `starts` — las que salen del mismo origen salen juntas. `false` apaga los
   * incentivos de consolidación. Acepta un booleano para ambos.
   */
  consolidate: z.union([z.boolean(), z.object({ starts: z.boolean().optional(), ends: z.boolean().optional() })]).optional(),

});
export type ComponentLayout = z.infer<typeof ComponentLayoutSchema>;

/**
 * componentes.schemas.ts — forma de las `props` de cada componente y tipos auxiliares de la base.
 *
 * Regla: los tipos salen de `z.infer<>`; no hay `type`/`interface` sueltos fuera de este `schemas.ts`.
 * Datos que vienen de fuera (API, URL, almacenamiento) se PARSEAN con su schema (`safeParse`),
 * nunca se castean con `as`.
 */

/** `<iswdt-app>`: el shell. Recibe la vista activa. */
export const IswdtAppPropsSchema = z.object({
  vista: z.string().default('hola'),
});
export type IswdtAppProps = z.infer<typeof IswdtAppPropsSchema>;

/** `<iswdt-hola>`: pantalla de bienvenida. `modal` abre/cierra el modal. */
export const IswdtHolaPropsSchema = z.object({
  modal: z.boolean().default(false),
});
export type IswdtHolaProps = z.infer<typeof IswdtHolaPropsSchema>;

/** Tarjeta de la portada (dominio de la vista `hola`). */
export const CaracteristicaSchema = z.object({ icono: z.string(), titulo: z.string().min(1), texto: z.string().min(1) });
export type Caracteristica = z.infer<typeof CaracteristicaSchema>;

/** Comando para empezar, con su propósito. */
export const PasoInicioSchema = z.object({ comando: z.string().min(1), para: z.string().min(1) });
export type PasoInicio = z.infer<typeof PasoInicioSchema>;

/** Base (`componente.ts`): atributos e hijos del helper `el()`. */
export type Atributos = Record<string, unknown>;
export type Hijos = Array<Node | string | null | undefined> | Node | string | null | undefined;

/**
 * demo.schemas.ts — playground `iswc-preview/v1` de cada componente (`<tag>.json`) y el índice de la
 * galería (`demo/manifest.json`). La forma canónica completa vive en el kit
 * (`@iswc/component-schemas`, pineado en deno.json; los guardianes validan contra ella); aquí va lo
 * que la galería usa en runtime, con `.passthrough()` para no romper campos extra.
 */

/** `attr:x` escribe el atributo · `prop:x` la propiedad JS · `props:x` mezcla `{ x }` en `.props`. */
export const ControlDemoSchema = z.object({
  control: z.enum(['select', 'text', 'boolean', 'number']),
  prop: z.string().regex(/^(?:(?:attr|prop|props):)?[\w-]+$/),
  label: z.string(),
  default: z.unknown().optional(),
  options: z.array(z.unknown()).optional(),
}).passthrough();
export type ControlDemo = z.infer<typeof ControlDemoSchema>;

export const BloqueDemoSchema = z.object({
  kind: z.enum(['demo', 'html', 'callout', 'code', 'table', 'lede']).optional(),
  html: z.union([z.string(), z.array(z.string())]).optional(),
  target: z.string().optional(),
  props: z.record(z.string(), z.unknown()).optional(),
  controls: z.array(ControlDemoSchema).optional(),
}).passthrough();
export type BloqueDemo = z.infer<typeof BloqueDemoSchema>;

/**
 * Marcador de candidato a iswc-base: componente general de la app (sin dominio) que se evalúa
 * periódicamente para subirlo al kit. Misma forma que `ReusoCandidatoSchema` del kit. Solo el nombre canónico
 * `iswc-base` (el histórico no se acepta: el codemod de nomenclatura del kit lo corrige con `--raiz=<app>`).
 */
export const ReusoDemoSchema = z.object({
  candidato: z.literal('iswc-base'),
  motivo: z.string().trim().min(10),
  propuesta: z.string().regex(/^iswc-[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
  cubre: z.string().regex(/^iswc-[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
}).strict();
export type ReusoDemo = z.infer<typeof ReusoDemoSchema>;

export const DefinicionDemoSchema = z.object({
  $schema: z.literal('iswc-preview/v1'),
  tag: z.string().regex(/^[a-z][a-z0-9]*-[a-z0-9-]+$/),
  category: z.string(),
  navTitle: z.string(),
  title: z.string(),
  storageKey: z.string(),
  sections: z.array(z.object({ id: z.string(), title: z.string().optional(), blocks: z.array(BloqueDemoSchema) }).passthrough()).min(1),
  reuso: ReusoDemoSchema.optional(),
}).passthrough();
export type DefinicionDemo = z.infer<typeof DefinicionDemoSchema>;

/**
 * El índice de la galería: una línea por componente (`{ tag, file }`), con `file` relativo a
 * `demo/`. Admite el sufijo de cache-busting (`?v=<hash>`) que usa el build.
 */
export const ManifestDemoSchema = z.array(z.object({ tag: z.string(), file: z.string().regex(/\.json(?:\?.*)?$/) }));
export type ManifestDemo = z.infer<typeof ManifestDemoSchema>;

/** Lo que la galería usa del loader del kit. */
export type LoaderGaleria = { load: (...t: string[]) => Promise<unknown>; selfBase: string };
export type ConProps = HTMLElement & { props?: Record<string, unknown> };

/**
 * diagram-class.schemas.ts — familia de clases: especificación, relación, paquete y disposición.
 *
 * Tipos del diagrama de clases: clases, relaciones, paquetes UML y el layout que los dibuja.
 */

const ClassSpecClassSchema = z.object({
  id: z.string(),
  name: z.string(),
  stereotype: z.string().optional(),
  group: z.string().optional(),
  hue: z.number().optional(),
  /** Paquete (agrupador dibujado) que contiene la clase. */
  package: z.string().optional(),
  /** Color de acento hex (cabecera, borde, aristas que emite). */
  color: z.string().optional(),
  /** Relleno de la caja en estilo `vp` (#hex). */
  fill: z.string().optional(),
  attributes: z.array(z.string()),
  methods: z.array(z.string()),
});
export type ClassSpecClass = z.infer<typeof ClassSpecClassSchema>;

const ClassRelationKindSchema = z.union([z.literal('association'), z.literal('inheritance'), z.literal('composition'), z.literal('aggregation'), z.literal('dependency'), z.literal('realization')]);
export type ClassRelationKind = z.infer<typeof ClassRelationKindSchema>;

const ClassSpecRelationSchema = z.object({
  /** Invierte el sentido de la animación de flujo de esta arista (ver _shared/diagram-flow). */
  reverse: z.boolean().optional(),
  id: z.string(),
  from: z.string(),
  to: z.string(),
  kind: ClassRelationKindSchema,
  label: z.string().optional(),
  fromLabel: z.string().optional(),
  toLabel: z.string().optional(),
  group: z.number().optional(),
});
export type ClassSpecRelation = z.infer<typeof ClassSpecRelationSchema>;

/** Agrupador dibujado de un diagrama de clases (paquete UML). */
const ClassPackageSchema = z.object({
  id: z.string(),
  name: z.string(),
  stereotype: z.string().optional(),
  /** Icono Iconify del rótulo (con fondo circular). */
  icon: z.string().optional(),
  parent: z.string().optional(),
  /** Relleno del agrupador (#hex). */
  palette: z.string().optional(),
  /** Acento de las clases que contiene (#hex); si falta, se deriva de `palette`. */
  accent: z.string().optional(),
  /** Clases por fila dentro del paquete, o columnas de su rejilla de subpaquetes. */
  cols: z.number().optional(),
  /** Relleno de las clases que contiene en estilo `vp` (#hex). */
  classFill: z.string().optional(),
});
export type ClassPackage = z.infer<typeof ClassPackageSchema>;

/** Opciones de empaque cuando hay paquetes (modo capas, como componentes). */
const ClassLayoutOptsSchema = z.object({
  /** Máximo de miembros por sección; los demás se resumen en un renglón «N más». 5 por defecto; `0` sin tope. */
  maxMembers: z.number().optional(),
  layerCols: z.number().optional(),
  nestedCols: z.number().optional(),
  colGutter: z.number().optional(),
  nestedRowGap: z.number().optional(),
  nestedPkgGap: z.number().optional(),
  pkgRowGap: z.number().optional(),
  lanePitch: z.number().optional(),
  /** Mismas perillas de rieles que el diagrama de componentes (`resolvePackingGaps`). */
  laneNearFactor: z.number().optional(),
  pkgBorderClearance: z.number().optional(),
  pkgBorderNearFactor: z.number().optional(),
  pkgCrossFactor: z.number().optional(),
  /**
   * `uml` (default), `card` (cabecera con acento, cuerpo blanco y sombra) o
   * `vp` (Visual Paradigm / iswc: cajas rectas pastel, borde negro,
   * paquetes con pestaña y título centrado).
   */
  boxStyle: z.union([z.literal('uml'), z.literal('card'), z.literal('vp')]).optional(),
  /** Sobreescritura del campo de costos del router (ver `routing-costs.ts`). */
  routing: z.record(z.string(), z.record(z.string(), z.number())).optional(),
  /**
   * Consolidación de rieles (efecto estándar, encendido por defecto):
   * `ends` — las aristas que llegan al mismo punto (`->` o el O del `-(O-`)
   * convergen en abanico (rieles paralelos pegados, una sola punta);
   * `starts` — las que salen del mismo origen salen juntas. `false` apaga los
   * incentivos de consolidación. Acepta un booleano para ambos.
   */
  consolidate: z.union([z.boolean(), z.object({ starts: z.boolean().optional(), ends: z.boolean().optional() })]).optional(),

  /**
   * Conjunto de generalización explícito (barra + tronco) para padres con
   * 3+ hijos en otra franja. Apagado por defecto: la barra es un riel
   * compartido; sin ella los hijos convergen por el incentivo del router.
   */
  inheritanceBus: z.boolean().optional(),
});
export type ClassLayoutOpts = z.infer<typeof ClassLayoutOptsSchema>;

const ClassSpecSchema = z.object({
  title: z.string().optional(),
  subtitle: z.string().optional(),
  direction: z.union([z.literal('TB'), z.literal('BT'), z.literal('LR'), z.literal('RL')]),
  classes: z.array(ClassSpecClassSchema),
  relations: z.array(ClassSpecRelationSchema),
  groups: z.array(DiagramGroupSchema).optional(),
  packages: z.array(ClassPackageSchema).optional(),
  layout: ClassLayoutOptsSchema.optional(),
});
export type ClassSpec = z.infer<typeof ClassSpecSchema>;

/**
 * Un miembro de clase como ítem de lista: la visibilidad es la viñeta (`+ - # ~`, sin texto debajo:
 * sangría colgante), la firma va en su(s) renglón(es) y el tipo en renglón(es) aparte como texto
 * secundario. `y` es el desplazamiento dentro de la sección. Nada se corta: lo largo salta de línea.
 */
const ClassMemberLayoutSchema = z.object({
  vis: z.string(),
  firma: z.array(z.string()),
  tipo: z.array(z.string()),
  y: z.number(),
  /** Renglón resumen: cuántos miembros quedaron sin mostrar (tope `layout.maxMembers`). */
  mas: z.number().optional(),
});
export type ClassMemberLayout = z.infer<typeof ClassMemberLayoutSchema>;

const ClassLayoutSectionSchema = z.object({
  type: z.union([z.literal('header'), z.literal('attributes'), z.literal('methods')]),
  y: z.number(),
  h: z.number(),
  rows: z.array(z.string()),
  members: z.array(ClassMemberLayoutSchema).optional(),
});
export type ClassLayoutSection = z.infer<typeof ClassLayoutSectionSchema>;

const ClassLayoutNodeSchema = z.object({
  id: z.string(),
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
  layer: z.number(),
  name: z.string(),
  stereotype: z.string().optional(),
  description: z.string().optional(),
  sections: z.array(ClassLayoutSectionSchema),
  dividerYs: z.array(z.number()),
  hue: z.number().optional(),
  group: z.string().optional(),
  package: z.string().optional(),
  /** Acento resuelto (#hex): clase > paquete > hue. */
  color: z.string().optional(),
  /** Relleno resuelto en estilo `vp`: clase > paquete (`classFill`). */
  fill: z.string().optional(),
  overflow: z.union([z.literal('grow'), z.literal('shrink')]).optional(),
});
export type ClassLayoutNode = z.infer<typeof ClassLayoutNodeSchema>;

const ClassLayoutEdgeSchema = z.object({
  /** Invierte el sentido de la animación de flujo de esta arista (ver _shared/diagram-flow). */
  reverse: z.boolean().optional(),
  id: z.string(),
  from: z.string(),
  to: z.string(),
  kind: ClassRelationKindSchema,
  /** Color hex del emisor (modo paquetes). */
  color: z.string().optional(),
  /** Tramo de un bus de herencia: sin decoración propia (el triángulo va en el tronco). */
  noTip: z.boolean().optional(),
  label: z.string().optional(),
  fromLabel: z.string().optional(),
  toLabel: z.string().optional(),
  path: z.string(),
  targetTipX: z.number(),
  targetTipY: z.number(),
  targetAngle: z.number(),
  sourceTipX: z.number(),
  sourceTipY: z.number(),
  sourceAngle: z.number(),
  labelX: z.number(),
  labelY: z.number(),
  labelW: z.number().optional(),
  hue: z.number().optional(),
});
export type ClassLayoutEdge = z.infer<typeof ClassLayoutEdgeSchema>;

const ClassLayoutSchema = z.object({
  width: z.number(),
  height: z.number(),
  nodes: z.array(ClassLayoutNodeSchema),
  edges: z.array(ClassLayoutEdgeSchema),
  groups: z.array(DiagramGroupSchema).optional(),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  titleY: z.number(),
  subtitleY: z.number(),
  legendX: z.number(),
  /** Agrupadores empacados (modo paquetes), en orden de pintura (padres antes). */
  packages: z.array(ClassPackageSchema.extend({
    x: z.number(), y: z.number(), w: z.number(), h: z.number(), depth: z.number(),
    /** Estilo `vp`: rótulo centrado salvo que tape la vertical de una clase directa. */
    titleAlign: z.union([z.literal('center'), z.literal('left')]).optional(),
  })).optional(),
  boxStyle: z.union([z.literal('uml'), z.literal('card'), z.literal('vp')]).optional(),
});
export type ClassLayout = z.infer<typeof ClassLayoutSchema>;

/**
 * diagram-edge-actors.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const XYPointSchema = z.object({
  x: z.number(),
  y: z.number(),
});
export type XYPoint = z.infer<typeof XYPointSchema>;

const RectLikeSchema = z.object({
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
});
export type RectLike = z.infer<typeof RectLikeSchema>;

export const LabeledEdgeSchema = z.object({
  label: z.string().optional(),
  path: z.string(),
  fromX: z.number().optional(),
  fromY: z.number().optional(),
  toX: z.number().optional(),
  toY: z.number().optional(),
  labelX: z.number().optional(),
  labelY: z.number().optional(),
  labelW: z.number().optional(),
  labelH: z.number().optional(),
  _actor: RectLikeSchema.optional(),
});
export type LabeledEdge = z.infer<typeof LabeledEdgeSchema>;

const PlaceEdgeActorsOptsSchema = z.object({
  edges: z.array(LabeledEdgeSchema).optional(),
  obstacles: z.custom<readonly RectLike[]>().optional(),
  canvas: z.object({
  width: z.number(),
  height: z.number(),
}).optional(),
  glue: z.boolean().optional(),
});
export type PlaceEdgeActorsOpts = z.infer<typeof PlaceEdgeActorsOptsSchema>;

const PlaceEdgeActorsResultSchema = z.object({
  width: z.number(),
  height: z.number(),
  actors: z.array(RectLikeSchema),
});
export type PlaceEdgeActorsResult = z.infer<typeof PlaceEdgeActorsResultSchema>;

const EdgeActorLayoutSchema = z.object({
  edges: z.array(LabeledEdgeSchema).optional(),
  relations: z.array(LabeledEdgeSchema).optional(),
  links: z.array(LabeledEdgeSchema).optional(),
  width: z.number(),
  height: z.number(),
});
export type EdgeActorLayout = z.infer<typeof EdgeActorLayoutSchema>;

/**
 * diagram-arrow.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const ArrowPointSchema = z.object({
  x: z.number(),
  y: z.number(),
});
export type ArrowPoint = z.infer<typeof ArrowPointSchema>;

const SvgArrowHeadOptsSchema = z.object({
  d: z.string(),
  tip: ArrowPointSchema,
  color: z.string(),
  len: z.number().optional(),
  halfWidth: z.number().optional(),
  className: z.union([z.string(), z.null()]).optional(),
  fallbackDir: ArrowPointSchema.optional(),
});
export type SvgArrowHeadOpts = z.infer<typeof SvgArrowHeadOptsSchema>;

// ── diagram-edge-spread.schemas ──
/**
 * diagram-edge-spread.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */
const SpreadPointSchema = z.object({
  x: z.number(),
  y: z.number(),
});
export type SpreadPoint = z.infer<typeof SpreadPointSchema>;

/**
 * Tramo de una arista que se pega a otro (el "spread" reparte los rieles
 * paralelos para que no se pisen).
 */
export type Run = {
  /** Indice del item al que pertenece el tramo. */
  ii: number;
  /** Indice del primer punto del tramo. */
  i: number;
  /** Indice del ultimo punto del tramo. */
  j: number;
  /** Coordenada del eje perpendicular (columna o fila). */
  pos: number;
  /** Comienzo del tramo en el eje del recorrido. */
  a: number;
  /** Fin del tramo en el eje del recorrido. */
  b: number;
};

const SpreadItemSchema = z.object({
  e: z.object({
  path: z.string(),
}),
  pts: z.array(SpreadPointSchema),
});
export type SpreadItem = z.infer<typeof SpreadItemSchema>;

// ── diagram-edge-style.schemas ──
/**
 * diagram-edge-style.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */
const EdgeWithHueSchema = z.object({
  hue: z.number().optional(),
  /* TODO: member [key: string]: unknown */
});
export type EdgeWithHue = z.infer<typeof EdgeWithHueSchema>;

/** Caja con color propio (emisor / receptor de la paleta W60). */
const ColoredSchema = z.object({
  id: z.string(),
  color: z.string().optional(),
});
export type Colored = z.infer<typeof ColoredSchema>;

/** Arista con color propio. */
const EdgedSchema = z.object({
  from: z.string(),
  to: z.string(),
  color: z.string().optional(),
});
export type Edged = z.infer<typeof EdgedSchema>;

/**
 * diagram-edit.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const NodeOverrideSchema = z.object({
  x: z.number().optional(),
  y: z.number().optional(),
  label: z.string().optional(),
  hue: z.number().optional(),
});

const EdgeOverrideSchema = z.object({
  label: z.string().optional(),
  hue: z.number().optional(),
});

const NodeOverrideMapSchema = z.record(z.string(), NodeOverrideSchema);

const EdgeOverrideMapSchema = z.record(z.string(), EdgeOverrideSchema);

const DiagramOverridesSchema = z.object({
  nodes: NodeOverrideMapSchema.optional(),
  edges: EdgeOverrideMapSchema.optional(),
});
export type DiagramOverrides = z.infer<typeof DiagramOverridesSchema>;

const EditorAnchorSchema = z.object({
  x: z.number(),
  y: z.number(),
});

const LayoutChangeDetailSchema = z.object({
  nodes: NodeOverrideMapSchema.optional(),
  edges: EdgeOverrideMapSchema.optional(),
});
/** Detalle del cambio de layout: los overrides y el nodo que se movio. */
export type LayoutChangeDetail = z.infer<typeof LayoutChangeDetailSchema> & { [key: string]: unknown };

const NodeDragMoveSchema = z.function({ input: [z.number(), z.number(), z.number(), z.number()], output: z.void() });
export type NodeDragMove = z.infer<typeof NodeDragMoveSchema>;

const NodeDragEndSchema = z.function({ input: [], output: z.void() });
export type NodeDragEnd = z.infer<typeof NodeDragEndSchema>;

const NodeDragDestroySchema = z.function({ input: [], output: z.void() });
export type NodeDragDestroy = z.infer<typeof NodeDragDestroySchema>;

const InlineEditorInitialSchema = z.object({
  label: z.string().optional(),
  hue: z.number().optional(),
});

const InlineEditorSaveSchema = z.function({ input: [z.object({
  label: z.string(),
  hue: z.union([z.number(), z.null()]),
})], output: z.void() });

const InlineEditorCancelSchema = z.function({ input: [], output: z.void() });

const OpenInlineEditorOptsSchema = z.object({
  anchor: EditorAnchorSchema,
  initial: InlineEditorInitialSchema.optional(),
  onSave: InlineEditorSaveSchema.optional(),
  onCancel: InlineEditorCancelSchema.optional(),
});
export type OpenInlineEditorOpts = z.infer<typeof OpenInlineEditorOptsSchema>;

/**
 * diagram-er.schemas.ts — familia DER (entidad-relación): entidades, relaciones y layout.
 *
 * Tipos del diagrama entidad-relación y el estado del editor de DER.
 */

const ErCardinalitySchema = z.union([z.literal('one'), z.literal('many'), z.literal('zeroOrOne'), z.literal('zeroOrMany')]);
export type ErCardinality = z.infer<typeof ErCardinalitySchema>;

const ErSpecAttributeSchema = z.object({
  name: z.string(),
  type: z.string().optional(),
  key: z.union([z.literal('PK'), z.literal('FK')]).optional(),
  comment: z.string().optional(),
});
export type ErSpecAttribute = z.infer<typeof ErSpecAttributeSchema>;

const ErSpecEntitySchema = z.object({
  id: z.string(),
  name: z.string(),
  group: z.string().optional(),
  attributes: z.array(ErSpecAttributeSchema),
  hue: z.number().optional(),
  pos: z.tuple([z.number(), z.number()]).optional(),
  size: z.tuple([z.number(), z.number()]).optional(),
  style: NodeStyleOverrideSchema.optional(),
  label: z.string().optional(),
});
export type ErSpecEntity = z.infer<typeof ErSpecEntitySchema>;

const ErRouteKindSchema = z.union([z.literal('auto'), z.literal('straight'), z.literal('orthogonal'), z.literal('orthogonal-h'), z.literal('orthogonal-v')]);
export type ErRouteKind = z.infer<typeof ErRouteKindSchema>;

const ErDashStyleSchema = z.union([z.literal('solid'), z.literal('dashed'), z.literal('dotted')]);
export type ErDashStyle = z.infer<typeof ErDashStyleSchema>;

const ErSpecRelationSchema = z.object({
  /** Invierte el sentido de la animación de flujo de esta arista (ver _shared/diagram-flow). */
  reverse: z.boolean().optional(),
  id: z.string(),
  from: z.string(),
  to: z.string(),
  label: z.string().optional(),
  fromCard: ErCardinalitySchema,
  toCard: ErCardinalitySchema,
  identifying: z.boolean(),
  route: ErRouteKindSchema.optional(),
  fromSide: BoxSideSchema.optional(),
  toSide: BoxSideSchema.optional(),
  via: z.array(z.tuple([z.number(), z.number()])).optional(),
  labelAt: z.tuple([z.number(), z.number()]).optional(),
  labelDx: z.number().optional(),
  labelDy: z.number().optional(),
  labelSegment: z.number().optional(),
  dashStyle: ErDashStyleSchema.optional(),
  width: z.number().optional(),
  variant: EdgeVariantSchema.optional(),
  style: EdgeStyleOverrideSchema.optional(),
});
export type ErSpecRelation = z.infer<typeof ErSpecRelationSchema>;

const ErSpecSchema = z.object({
  title: z.string().optional(),
  subtitle: z.string().optional(),
  direction: z.union([z.literal('TB'), z.literal('BT'), z.literal('LR'), z.literal('RL')]),
  ratio: z.number(),
  groups: z.array(DiagramGroupSchema).optional(),
  entities: z.array(ErSpecEntitySchema),
  relations: z.array(ErSpecRelationSchema),
  /** `layout.routing`: sobreescritura del campo de costos compartido (igual que componentes y clases). */
  routing: z.record(z.string(), z.record(z.string(), z.number())).optional(),
  /**
   * Consolidación de rieles (efecto estándar, encendido por defecto):
   * `ends` — las aristas que llegan al mismo punto (`->` o el O del `-(O-`)
   * convergen en abanico (rieles paralelos pegados, una sola punta);
   * `starts` — las que salen del mismo origen salen juntas. `false` apaga los
   * incentivos de consolidación. Acepta un booleano para ambos.
   */
  consolidate: z.union([z.boolean(), z.object({ starts: z.boolean().optional(), ends: z.boolean().optional() })]).optional(),

  meta: z.object({
  title: z.string().optional(),
  subtitle: z.string().optional(),
  animation: z.union([z.literal('trace'), z.literal('none')]).optional(),
  locale: z.union([z.literal('en'), z.literal('zh-CN')]).optional(),
}).optional(),
});
export type ErSpec = z.infer<typeof ErSpecSchema>;

const ErLayoutEntitySchema = z.object({
  id: z.string(),
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
  layer: z.number(),
  name: z.string(),
  attributes: z.array(ErSpecAttributeSchema),
  group: z.string().optional(),
  hue: z.number().optional(),
  style: NodeStyleOverrideSchema.optional(),
  locked: z.boolean().optional(),
});
export type ErLayoutEntity = z.infer<typeof ErLayoutEntitySchema>;

const ErLayoutEdgeMarkSchema = z.object({
  x: z.number(),
  y: z.number(),
  angle: z.number(),
  path: z.string(),
  circle: z.object({
  cx: z.number(),
  cy: z.number(),
  r: z.number(),
}).optional(),
});
export type ErLayoutEdgeMark = z.infer<typeof ErLayoutEdgeMarkSchema>;

const ErLayoutEdgeSchema = z.object({
  /** Invierte el sentido de la animación de flujo de esta arista (ver _shared/diagram-flow). */
  reverse: z.boolean().optional(),
  id: z.string(),
  from: z.string(),
  to: z.string(),
  label: z.string().optional(),
  hue: z.number().optional(),
  identifying: z.boolean(),
  path: z.string(),
  fromMark: ErLayoutEdgeMarkSchema,
  toMark: ErLayoutEdgeMarkSchema,
  labelX: z.number(),
  labelY: z.number(),
  labelW: z.number().optional(),
  route: ErRouteKindSchema.optional(),
  fromSide: BoxSideSchema.optional(),
  toSide: BoxSideSchema.optional(),
  dashStyle: ErDashStyleSchema.optional(),
  variant: EdgeVariantSchema.optional(),
  width: z.number().optional(),
  style: EdgeStyleOverrideSchema.optional(),
});
export type ErLayoutEdge = z.infer<typeof ErLayoutEdgeSchema>;

const ErLayoutSchema = z.object({
  width: z.number(),
  height: z.number(),
  entities: z.array(ErLayoutEntitySchema),
  relations: z.array(ErLayoutEdgeSchema),
  clusters: z.array(z.object({
  id: z.union([z.string(), z.null()]),
  name: z.string(),
  hue: z.number().optional(),
  parentId: z.string().optional(),
  depth: z.number().optional(),
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
})).optional(),
  groups: z.array(DiagramGroupSchema).optional(),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  titleY: z.number(),
  subtitleY: z.number(),
  titleLines: z.array(z.string()).optional(),
  subtitleLines: z.array(z.string()).optional(),
  legendX: z.number(),
  legendY: z.number().optional(),
  ratio: z.number().optional(),
});
export type ErLayout = z.infer<typeof ErLayoutSchema>;

const ErEditorStateSchema = z.object({
  entities: z.array(ErSpecEntitySchema),
  relations: z.array(ErSpecRelationSchema),
  meta: z.unknown() /* TODO: cannot convert */.optional(),
  groups: z.array(DiagramGroupSchema).optional(),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  direction: z.unknown() /* TODO: cannot convert */.optional(),
  ratio: z.number().optional(),
  theme: z.string().optional(),
}).extend({ direction: ErSpecSchema.shape.direction.optional(), meta: ErSpecSchema.shape.meta });
export type ErEditorState = z.infer<typeof ErEditorStateSchema>;

/**
 * diagram-text-wrap.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const WrapOptsSchema = z.object({
  text: z.string(),
  maxWidth: z.number(),
  maxHeight: z.number(),
  fontSize: z.number(),
  fontFamily: z.string(),
  lineHeight: z.number().optional(),
  paddingX: z.number().optional(),
  paddingY: z.number().optional(),
  overflow: z.union([z.literal('grow'), z.literal('ellipsis')]),
  /** Medidor propio (p. ej. dentro del shadow del diagrama, donde vive la webfont). */
  measure: z.custom<(texto: string) => number>((v) => typeof v === 'function').optional(),
});
export type WrapOpts = z.infer<typeof WrapOptsSchema>;

const WrappedLineSchema = z.object({
  text: z.string(),
  truncated: z.boolean(),
});
export type WrappedLine = z.infer<typeof WrappedLineSchema>;

const WrapResultSchema = z.object({
  lines: z.array(WrappedLineSchema),
  requiredHeight: z.number(),
  requiredHeightUsed: z.number(),
  grewHeight: z.boolean(),
});
export type WrapResult = z.infer<typeof WrapResultSchema>;

const TSpanSpecSchema = z.object({
  text: z.string(),
  x: z.number(),
  y: z.number(),
  dy: z.number().optional(),
  textAnchor: z.union([z.literal('start'), z.literal('middle'), z.literal('end')]).optional(),
  dominantBaseline: z.union([z.literal('auto'), z.literal('middle'), z.literal('central'), z.literal('hanging'), z.literal('alphabetic'), z.literal('ideographic')]).optional(),
});
export type TSpanSpec = z.infer<typeof TSpanSpecSchema>;

/**
 * diagram-graph.schemas.ts — tipos del grafo dirigido común de los diagramas (ver diagram-graph.ts).
 */

/** Arista dirigida mínima: basta con `from` y `to` (cualquier arista de cualquier diagrama la cumple). */
const AristaDirigidaSchema = z.object({ from: z.string(), to: z.string() });
export type AristaDirigida = z.infer<typeof AristaDirigidaSchema>;

/** Grafo listo para recorrer (lo devuelve `grafoDirigido`). */
export type GrafoDirigido = {
  /** Aristas de retorno (claves `from>to`). */
  atras: Set<string>;
  /** Nodos con alguna salida y ninguna entrada (en el orden dado). */
  fuentes: string[];
  /** ¿Tiene alguna entrada (contando retornos)? */
  conEntrada: (id: string) => boolean;
  /** ¿Tiene alguna salida (contando retornos)? */
  conSalida: (id: string) => boolean;
  /** Hijos hacia adelante (sin retornos ni repetidos), en el orden de lectura del llamador. */
  siguientes: (id: string) => string[];
  /** Todo lo alcanzable desde `id` hacia adelante (sin `id`), memorizado. */
  alcanzables: (id: string) => Set<string>;
  /** Donde se reúnen varias ramas: el primer nodo (por cercanía a la primera) alcanzable desde todas. */
  reunion: (ramas: readonly string[]) => string | null;
};

/** Opciones de `grafoDirigido`: orden de los hijos y nodos que no se atraviesan. */
export type OpcionesGrafo = { orden?: (a: string, b: string) => number; termina?: (id: string) => boolean };

// ── diagram-flow.schemas ──
/**
 * diagram-flow.schemas.ts — tipos de la animación de flujo de los rieles (ver diagram-flow.ts).
 */
/**
 * Puntos de un riel continuo personalizados (`dots` de la arista). Por defecto: el color de la arista
 * y un diámetro de su ancho + `FLUJO.puntos.grosorExtra`.
 */
export const ZPuntosRiel = z.object({
  color: z.string().optional(),
  size: z.number().positive().optional(),
});
export type TPuntosRiel = z.infer<typeof ZPuntosRiel>;

const ZOpcionesFlujo = z.object({
  /** El riel es punteado (anima su patrón) o continuo (lleva la línea de puntos encima). */
  punteado: z.boolean(),
  /** De la punta al origen (p. ej. herencia en clases). */
  reverse: z.boolean().optional(),
  /** Color y ancho del riel (si no, los del `path`): los puntos toman ese color por defecto. */
  color: z.string().optional(),
  ancho: z.number().optional(),
  /** Puntos personalizados por el consumidor: color y tamaño (diámetro, px). */
  puntos: ZPuntosRiel.optional(),
  /** Patrón del riel punteado si no es el estándar (`stroke-dasharray` del path). */
  dasharray: z.string().optional(),
});
export type TOpcionesFlujo = z.infer<typeof ZOpcionesFlujo>;

// ── node-link-layout.schemas ──
/**
 * node-link-layout.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */
const GraphNodeSchema = z.object({
  id: z.string(),
  w: z.number().optional(),
  h: z.number().optional(),
});
export type GraphNode = z.infer<typeof GraphNodeSchema>;

const GraphEdgeSchema = z.object({
  from: z.string(),
  to: z.string(),
});
export type GraphEdge = z.infer<typeof GraphEdgeSchema>;

const NodeRectSchema = z.object({
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
});
export type NodeRect = z.infer<typeof NodeRectSchema>;

const EdgeAnchorXYSchema = z.object({
  x: z.number(),
  y: z.number(),
});
export type EdgeAnchorXY = z.infer<typeof EdgeAnchorXYSchema>;

const PositionedNodeSchema = z.object({
  id: z.string(),
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
  layer: z.number(),
  order: z.number(),
});

const LayoutOptsSchema = z.object({
  direction: z.union([z.literal('TB'), z.literal('BT'), z.literal('LR'), z.literal('RL')]).optional(),
  layerGap: z.number().optional(),
  nodeGap: z.number().optional(),
  align: z.union([z.literal('center'), z.literal('start')]).optional(),
});
export type LayoutOpts = z.infer<typeof LayoutOptsSchema>;

const LayoutResultSchema = z.object({
  nodes: z.array(PositionedNodeSchema),
  width: z.number(),
  height: z.number(),
  layers: z.map(z.string(), z.number()),
});
export type LayoutResult = z.infer<typeof LayoutResultSchema>;

/**
 * diagram-lightbox.preview.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const LightboxLikeSchema = z.intersection(z.custom<HTMLElement>(() => true), z.object({
  payload: z.unknown(),
  open: z.boolean(),
}));
export type LightboxLike = z.infer<typeof LightboxLikeSchema>;

const PresetLikeSchema = z.custom<HTMLSelectElement>(() => true);
export type PresetLike = z.infer<typeof PresetLikeSchema>;

/**
 * diagram-lightbox.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const TurtleStateDetailSchema = z.object({
  playing: z.boolean(),
  replay: z.number(),
  idx: z.number(),
  total: z.number(),
});
export type TurtleStateDetail = z.infer<typeof TurtleStateDetailSchema>;

const ToggleGroupDetailSchema = z.object({
  id: z.string(),
});
export type ToggleGroupDetail = z.infer<typeof ToggleGroupDetailSchema>;

const TurtleApiSchema = z.object({
  play: z.function({ input: [], output: z.void() }),
  pause: z.function({ input: [], output: z.void() }),
  stop: z.function({ input: [], output: z.void() }),
  next: z.function({ input: [], output: z.void() }),
  prev: z.function({ input: [], output: z.void() }),
});
export type TurtleApi = z.infer<typeof TurtleApiSchema>;

const DiagramHostSchema = z.intersection(z.custom<HTMLElement>(() => true), z.object({
  payload: z.unknown(),
  hiddenGroups: z.set(z.string()).optional(),
  turtle: z.union([TurtleApiSchema, z.null()]).optional(),
}));
export type DiagramHost = z.infer<typeof DiagramHostSchema>;

/**
 * diagram-vocab.ts — Zod schemas del vocabulario común de diagramas.
 *
 * Todo lo que un diagrama puede dibujar se nombra aquí: estructuras de nodo,
 * tipos de arista, familias, estilos de trazo y la política con la que un
 * diagrama restringe qué acepta. Los motores consumen estos tipos; el JSON
 * del consumidor se valida contra ellos.
 */

/** Diagramas del kit que participan del vocabulario. */
const DiagramKindIdSchema = z.enum([
  'component', 'er', 'class', 'sequence', 'flowchart', 'state', 'block',
  'swimlane', 'usecase', 'mindmap', 'org-chart', 'timeline', 'gantt',
  'sankey', 'quadrant', 'venn', 'journey',
]);
export type DiagramKindId = z.infer<typeof DiagramKindIdSchema>;

/** Familias de arista: cada una tiene semántica y remates propios. */
const EdgeFamilySchema = z.enum(['connector', 'relational', 'signal', 'flow', 'structural']);
export type EdgeFamily = z.infer<typeof EdgeFamilySchema>;

/** Glifo en un extremo de arista. */
const EndGlyphSchema = z.enum([
  'none', 'arrow', 'open-arrow', 'triangle', 'diamond', 'filled-diamond',
  'ball', 'socket', 'crow-one', 'crow-many', 'crow-zero-one', 'crow-zero-many', 'dot',
]);

/** Trazo de la línea. */
const LineDashSchema = z.enum(['solid', 'dashed', 'dotted']);

/**
 * Estilo geométrico de las aristas. `orthogonal` es el router de siempre;
 * `curved` conserva ese recorrido y redondea cada giro con Bézier (capa de
 * diseño encima, no otro algoritmo); `straight` une extremos en recta.
 */
export const EdgeStyleSchema = z.enum(['orthogonal', 'curved', 'bezier', 'straight']);
export type EdgeStyle = z.infer<typeof EdgeStyleSchema>;

/** Definición de un tipo de arista en el vocabulario. */
export const EdgeKindDefSchema = z.object({
  id: z.string().min(1),
  family: EdgeFamilySchema,
  label: z.string(),
  /** Para qué sirve y dónde conviene (recomendación, nunca imposición). */
  usage: z.string(),
  recommendedFor: z.array(DiagramKindIdSchema),
  start: EndGlyphSchema.default('none'),
  end: EndGlyphSchema.default('none'),
  dash: LineDashSchema.default('solid'),
  /** Semántica de dirección: `expose`/`consume` (conectores), `query`/`deliver` (relacionales)… */
  direction: z.enum(['none', 'forward', 'both', 'expose', 'consume', 'query', 'deliver']).default('forward'),
  /** Acepta cardinalidades en los extremos. */
  cardinal: z.boolean().default(false),
});
export type EdgeKindDef = z.infer<typeof EdgeKindDefSchema>;
/** Entrada del registro (los campos con default son opcionales). */
export type EdgeKindDefInput = z.input<typeof EdgeKindDefSchema>;

/** Definición de una estructura de nodo en el vocabulario. */
export const NodeStructureDefSchema = z.object({
  id: z.string().min(1),
  label: z.string(),
  usage: z.string(),
  recommendedFor: z.array(DiagramKindIdSchema),
  /** Campos que la estructura sabe pintar (documentación viva para editores). */
  fields: z.array(z.string()).default([]),
  /** Puede contener otros nodos (paquete, franja, región). */
  container: z.boolean().default(false),
  /** Soporta icono Iconify (`icon: "mdi:server"`). */
  icon: z.boolean().default(true),
});
export type NodeStructureDef = z.infer<typeof NodeStructureDefSchema>;
export type NodeStructureDefInput = z.input<typeof NodeStructureDefSchema>;

/** Almacén compartido en `globalThis` (un registro por página). */
const VocabStoreSchema = z.object({
  edges: z.custom<Map<string, EdgeKindDef>>((v) => v instanceof Map),
  nodes: z.custom<Map<string, NodeStructureDef>>((v) => v instanceof Map),
});
export type VocabStore = z.infer<typeof VocabStoreSchema>;

/**
 * Política de un diagrama: qué estructuras y aristas acepta. Sin política
 * todo es compatible (dibujo libre). `allow*` cierra la lista; `deny*`
 * recorta. Lo rechazado no se pinta y se reporta.
 */
export const DiagramPolicySchema = z.object({
  allowNodes: z.array(z.string()).optional(),
  denyNodes: z.array(z.string()).optional(),
  allowEdges: z.array(z.string()).optional(),
  denyEdges: z.array(z.string()).optional(),
  /** Familias enteras (p. ej. solo `signal` en un diagrama de señalamiento). */
  allowFamilies: z.array(EdgeFamilySchema).optional(),
  denyFamilies: z.array(EdgeFamilySchema).optional(),
  /** Estilo de arista por defecto del diagrama. */
  edgeStyle: EdgeStyleSchema.optional(),
});
export type DiagramPolicy = z.infer<typeof DiagramPolicySchema>;

/** Resultado de aplicar una política a una lista de ítems. */
const PolicyReportSchema = z.object({
  acceptedIds: z.array(z.string()),
  rejected: z.array(z.object({ id: z.string(), kind: z.string(), reason: z.string() })),
});
export type PolicyReport = z.infer<typeof PolicyReportSchema>;

/**
 * diagram-astar.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const GridPointSchema = z.object({
  col: z.number(),
  row: z.number(),
});
export type GridPoint = z.infer<typeof GridPointSchema>;

const PixelPointSchema = z.object({
  x: z.number(),
  y: z.number(),
});
export type PixelPoint = z.infer<typeof PixelPointSchema>;

/** Region que el router no puede atravesar (rect o poligono). */
const ForbiddenRegionSchema = z.object({
  id: z.string(),
  kind: z.union([z.literal('rect'), z.literal('poly')]),
  x: z.number().optional(),
  y: z.number().optional(),
  w: z.number().optional(),
  h: z.number().optional(),
  points: z.array(z.tuple([z.number(), z.number()])).optional(),
  color: z.string().optional(),
  label: z.string().optional(),
});

/**
 * Rejilla de costos del motor: la misma que produce `makeCostGrid` en
 * `core/diagram-grid.ts` (esa es la fuente de verdad; aqui se reexporta).
 */
export type CostGrid = CoreCostGrid;
/** Region que el router no puede atravesar (la del motor). */
type ForbiddenRegion = CoreForbiddenRegion;

const RouteOptsSchema = z.object({
  turnCost: z.number().optional(),
  waypoints: z.array(GridPointSchema).optional(),
  forbiddenRegions: z.array(ForbiddenRegionSchema).optional(),
});
export type RouteOpts = z.infer<typeof RouteOptsSchema>;

const SequenceRouteSchema = z.object({
  path: z.string(),
  arrowTipX: z.number(),
  arrowTipY: z.number(),
  arrowDir: z.number(),
  /** `routeSequenceHorizontal` devuelve puntos de REJILLA; `routeSequenceSelf`, de PIXEL. */
  points: z.array(z.union([GridPointSchema, PixelPointSchema])),
});
export type SequenceRoute = z.infer<typeof SequenceRouteSchema>;

/**
 * diagram-socket.schemas.ts — tipos del pintor del conector `-(O-` / `-(O=` (ver diagram-socket.ts).
 */

/** Medidas del conector: largo del palo, radio del socket `(` y radio de la bola O (px). */
const MedidasSocketSchema = z.object({ palo: z.number(), socket: z.number(), bola: z.number() });

const SocketPuntoSchema = z.object({ x: z.number(), y: z.number() });

/** Opciones de `pintarSocket`. */
const OpcionesSocketSchema = z.object({
  /** Borde del expositor donde nace el palo. */
  tip: SocketPuntoSchema,
  /** Unitario de la bola hacia el expositor. */
  dir: SocketPuntoSchema,
  medidas: MedidasSocketSchema,
  /** Color del trazo y ancho de línea. */
  color: z.string(),
  ancho: z.number(),
  /** Relleno de la bola (por defecto `SOCKET_FILL`). */
  relleno: z.string().optional(),
  /** Pulso de radar en la O (si la animación está activa). */
  pulso: z.boolean(),
  /** Prefijo de clases CSS (`flow-edge` → `flow-edge__lollipop`, `flow-edge__socket`). */
  clase: z.string(),
});
export type OpcionesSocket = z.infer<typeof OpcionesSocketSchema>;

/**
 * diagram-studio.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const DiagramKindSchema = z.object({
  kind: z.string(),
  title: z.string(),
  tag: z.string(),
  file: z.string(),
  preview: z.string(),
  editor: z.object({
  tag: z.string(),
  file: z.string(),
}).optional(),
});
export type DiagramKind = z.infer<typeof DiagramKindSchema>;

const HostSchema = z.intersection(z.custom<HTMLElement>(() => true), z.object({
  payload: z.unknown().optional(),
  exportJson: z.function({ input: [], output: z.string() }).optional(),
}));
export type Host = z.infer<typeof HostSchema>;

const CodeElSchema = z.intersection(z.custom<HTMLElement>(() => true), z.object({
  value: z.string(),
}));
export type CodeEl = z.infer<typeof CodeElSchema>;

const ShareElSchema = z.intersection(z.custom<HTMLElement>(() => true), z.object({
  url: z.string(),
  shareTitle: z.string(),
  text: z.string(),
}));
export type ShareEl = z.infer<typeof ShareElSchema>;

/**
 * theme.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

/**
 * Secciones de un tema: las mismas para el tema base y para sus overlays
 * (`light` / `dark`). Van en un objeto aparte para poder derivar el tipo
 * del overlay sin duplicar las formas.
 */
const ErThemeSectionsShape = {
  font: z.object({
  family: z.string().optional(),
  import: z.string().optional(),
}).optional(),
  canvas: z.object({
  background: z.string().optional(),
  text: z.string().optional(),
  muted: z.string().optional(),
}).optional(),
  entity: z.object({
  fill: z.string().optional(),
  headerFill: z.string().optional(),
  border: z.string().optional(),
  borderWidth: z.number().optional(),
  radius: z.number().optional(),
  separator: z.string().optional(),
  separatorWidth: z.number().optional(),
}).optional(),
  orphan: z.object({
  fill: z.string().optional(),
  headerFill: z.string().optional(),
  border: z.string().optional(),
}).optional(),
  edge: z.object({
  stroke: z.string().optional(),
  strokeWidth: z.number().optional(),
  dasharray: z.string().optional(),
  labelBg: z.string().optional(),
  hideLabels: z.boolean().optional(),
}).optional(),
  cluster: z.object({
  border: z.string().optional(),
  borderWidth: z.number().optional(),
  radius: z.number().optional(),
  dasharray: z.union([z.string(), z.null()]).optional(),
  titleFill: z.string().optional(),
  palettes: z.record(z.string(), z.string()).optional(),
  fallback: z.string().optional(),
}).optional(),
  component: z.object({
  fill: z.string().optional(),
  headerFill: z.string().optional(),
  border: z.string().optional(),
  borderWidth: z.number().optional(),
  radius: z.number().optional(),
  lollipop: z.string().optional(),
  noPackageTab: z.boolean().optional(),
  titleBackground: z.boolean().optional(),
  /** true = iswc: -( expone, -O consume (invierte glifos UML). */
  invertAssembly: z.boolean().optional(),
  /** Fill de filas EP (entidad hoja). */
  epFill: z.string().optional(),
  epBorder: z.string().optional(),
  /** Filas badge sin bg ni stroke negro. */
  epRowTransparent: z.boolean().optional(),
}).optional(),
  /**
   * Rellenos semánticos de cajas fuera del DER (el naranja de entidad es
   * exclusivo del DER): `service`, `app`, `store`, `leaf`, `external`…
   * El payload usa la clave; el tema decide el color.
   */
  fills: z.record(z.string(), z.string()).optional(),
  /**
   * Colores de LÍNEA por nombre (`auth`, `data`, `llm`…): saturados, para
   * aristas y grupos de mensajes; los `fills` pastel son para áreas.
   */
  lines: z.record(z.string(), z.string()).optional(),
  /**
   * Diagrama de secuencia: pintura de participantes, mensajes, grupos y
   * regiones. Los colores de grupo/región se piden por nombre de paleta
   * (`cluster.palettes` / `fills`) y el tema decide el hex.
   */
  sequence: z.object({
  actorFill: z.string().optional(),
  actorBorder: z.string().optional(),
  actorRadius: z.number().optional(),
  lifeline: z.string().optional(),
  messageStroke: z.string().optional(),
  messageWidth: z.number().optional(),
  /** Familia tipográfica de las etiquetas de mensaje (por defecto, la del tema). */
  labelFont: z.string().optional(),
  labelFill: z.string().optional(),
  labelText: z.string().optional(),
  fragmentFill: z.string().optional(),
  fragmentBorder: z.string().optional(),
  fragmentOpacity: z.number().optional(),
  boxOpacity: z.number().optional(),
  stepText: z.string().optional(),
  /** Repite las cabeceras de participantes al pie (UML clásico). */
  footerActors: z.boolean().optional(),
}).optional(),
  /**
   * Diagrama de flujo / actividad (`iswd-flowchart`). Los colores se piden
   * por NOMBRE de token del propio tema (`cluster.palettes`, `fills`,
   * `lines`) o como color literal; así el celeste de las acciones es el
   * mismo `primary` que usan los demás diagramas del estilo.
   */
  flow: z.object({
  actionFill: z.string().optional(),
  actionBorder: z.string().optional(),
  actionText: z.string().optional(),
  borderWidth: z.number().optional(),
  /** Radio de las acciones (rectángulos muy redondeados). */
  radius: z.number().optional(),
  decisionFill: z.string().optional(),
  startFill: z.string().optional(),
  endFill: z.string().optional(),
  edgeStroke: z.string().optional(),
  edgeWidth: z.number().optional(),
  labelText: z.string().optional(),
  /** Fondo por defecto de los nodos `kind: "nested"`. */
  nestedBg: z.string().optional(),
  fontSize: z.number().optional(),
  fontWeight: z.number().optional(),
  /**
   * Cada símbolo (acción, decisión…) con su propio tono: el relleno base rota en OKLCH por el
   * ángulo áureo, con la misma luminosidad y croma (el texto conserva el contraste).
   */
  hueRotate: z.boolean().optional(),
  /** Fondo de la insignia (número + ícono): `entity` = el tono de su entidad oscurecido (L 0,42 en OKLCH), o un color. */
  pillTone: z.string().optional(),
  /** Rieles punteados con movimiento suave hacia su destino (animación SVG nativa). */
  dashFlow: z.boolean().optional(),
  /** Separadores de los carriles de contexto (por defecto celeste: distinto de flujos y usos). */
  laneLine: z.string().optional(),
}).optional(),
  /** Theme del motor (override parcial del tema). */
  diagramTheme: z.custom<Partial<DiagramTheme>>().optional(),
};

const ErThemeSectionsSchema = z.object(ErThemeSectionsShape);

/**
 * Overlay de tema (`light` / `dark`): solo las secciones que cambian.
 * El valor pasa sin validar (como antes), pero ya está tipado.
 */
type ErThemeOverlay = Partial<z.infer<typeof ErThemeSectionsSchema>>;

export const ErThemeJsonSchema = z.object({
  /* TODO: parse fail $schema?: string */
  id: z.string(),
  /**
   * Diagrama al que aplica dentro de un estilo (`registerStyleDiagram`):
   * `er`, `component` o `class`. Un estilo trae un tema por tipo.
   */
  kind: z.union([z.literal('er'), z.literal('component'), z.literal('class'), z.literal('sequence'), z.literal('flowchart')]).optional(),
  label: z.string().optional(),
...ErThemeSectionsShape,
  /** Overlay claro: solo las secciones que difieren del tema base. */
  light: z.custom<ErThemeOverlay>().optional(),
  /** Overlay oscuro: solo las secciones que difieren del tema base. */
  dark: z.custom<ErThemeOverlay>().optional(),
});
export type ErThemeJson = z.infer<typeof ErThemeJsonSchema>;

/**
 * diagram-styles.ts — Zod schemas del registro de estilos de diagrama.
 */

/** Tipo de diagrama al que aplica un tema dentro de un estilo. */
const DiagramStyleKindSchema = z.union([z.literal('er'), z.literal('component'), z.literal('class'), z.literal('sequence'), z.literal('flowchart')]);
export type DiagramStyleKind = z.infer<typeof DiagramStyleKindSchema>;

/**
 * Registro de estilos: nombre del estilo → archivos JSON de tema que lo
 * componen (uno por tipo de diagrama). Las rutas relativas se resuelven
 * contra el módulo que registra; las absolutas se usan tal cual.
 */
const DiagramStyleRegistrySchema = z.record(z.string(), z.array(z.string()).min(1));
export type DiagramStyleRegistry = z.infer<typeof DiagramStyleRegistrySchema>;

/**
 * Almacén compartido en `globalThis`: cada diagrama es un bundle aparte y
 * trae su copia de este módulo; el registro y la caché de cargas tienen que
 * ser uno solo para todos.
 */
const DiagramStyleStoreSchema = z.object({
  archivos: z.custom<Map<string, string[]>>((v) => v instanceof Map),
  cargas: z.custom<Map<string, Promise<void>>>((v) => v instanceof Map),
  temas: z.custom<Map<string, Map<DiagramStyleKind, ErThemeJson>>>((v) => v instanceof Map),
});
export type DiagramStyleStore = z.infer<typeof DiagramStyleStoreSchema>;

/**
 * diagram-view.schemas.ts — contratos de los diagramas embebidos (nodos `nested`, `tableder`, `component`, `class`).
 * El viewport pan/zoom vive en el kit (`core/pan-zoom`, con sus schemas).
 */

// ── diagram-embed.schemas ──
/**
 * diagram-embed.schemas.ts — contrato de los NODOS ESPECIALES reutilizables
 * entre diagramas (`kind` de nodo).
 *
 *   { "kind": "nested",   "diagram": { "tag": "iswd-sequence-diagram", "payload": {…} } }
 *   { "kind": "nested",   "src": "diagramas/conversacion-turno.json" }
 *   { "kind": "tableder", "table": { "name": "patyia_conversaciones", "attributes": [ … ] } }
 *   { "kind": "component","component": { "name": "PatyIA API", "stereotype": "Azure", "items": [ … ] } }
 *   { "kind": "class",    "class": { "name": "TConversationTicketController", "attributes": [ … ], "methods": [ … ] } }
 *
 * - `nested`: otro diagrama del kit, dibujado DENTRO del nodo escalado tipo
 *   `object-fit: contain` (máximo `maxW` × `maxH`, por defecto 200 px por lado).
 * - `tableder`: una tabla del DER (`iswd-er-diagram`), a tamaño natural.
 * - `component`: una caja del diagrama de componentes
 *   (`iswd-component-diagram`), a tamaño natural.
 * - `class`: una clase del diagrama de clases (`iswd-class-diagram`), a
 *   tamaño natural (controladores, POJOs…).
 *
 * Los tres se pintan reutilizando el web component dueño de la forma: el
 * diagrama se monta fuera de pantalla, su SVG se copia (vectorial, con ids
 * prefijados) dentro del nodo y el export estático lo conserva.
 */
/** Clase de nodo especial. Ausente = nodo normal del diagrama. */
export const DiagramNodeKindSchema = z.union([z.literal('nested'), z.literal('tableder'), z.literal('component'), z.literal('class')]);

/** Diagrama referenciado: mismo formato que el editable del ISS (tag/script/attrs/payload). */
export const EmbeddedDiagramSchema = z.object({
  /** Web component que lo pinta (`iswd-flowchart`, `iswd-sequence-diagram`, …). */
  tag: z.string().regex(/^iswd-[a-z0-9-]+$/),
  payload: z.unknown(),
  /** Bundle relativo a la raíz del CDN (`diagrams/sequence-diagram.min.mjs`); por defecto se deduce del tag. */
  script: z.string().optional(),
  /** Atributos del host; `diagram-style` se hereda del diagrama padre si falta. */
  attrs: z.record(z.string(), z.string()).optional(),
});
export type EmbeddedDiagram = z.infer<typeof EmbeddedDiagramSchema>;

/** Archivo editable apuntado por `src`: el formato del ISS, o un payload suelto. */
export const EmbeddedDiagramFileSchema = z.object({
  tag: z.string().regex(/^iswd-[a-z0-9-]+$/).optional(),
  script: z.string().optional(),
  attrs: z.record(z.string(), z.string()).optional(),
  payload: z.unknown().optional(),
}).passthrough();

/** Campos de un nodo especial, tal como llegan en el JSON del nodo. */
export const NodeEmbedSpecSchema = z.object({
  kind: DiagramNodeKindSchema,
  /** `nested`: diagrama inline (también sirve de respaldo si `src` no carga). */
  diagram: EmbeddedDiagramSchema.optional(),
  /** `nested`: ruta a un JSON editable (relativa al documento). Gana sobre `diagram`. */
  src: z.string().optional(),
  /** Fondo del recuadro (`nested`). Estilo iswc: blanco por defecto. */
  bg: z.string().optional(),
  /** Tamaño máximo del diagrama anidado dentro del recuadro (contain). */
  maxW: z.number().positive().optional(),
  maxH: z.number().positive().optional(),
  /** `tableder`: entidad en el formato de `iswd-er-diagram` (`name`, `attributes`). */
  table: z.record(z.string(), z.unknown()).optional(),
  /** `component`: componente en el formato de `iswd-component-diagram` (`name`, `stereotype`, `items`). */
  component: z.record(z.string(), z.unknown()).optional(),
  /** `class`: clase en el formato de `iswd-class-diagram` (`name`, `stereotype?`, `attributes`, `methods`, `fill?`: token del tema o hex). */
  class: z.record(z.string(), z.unknown()).optional(),
  /** `class`: miembros por sección antes del renglón «N más» (lo fija la config del diagrama anfitrión). */
  classMaxMembers: z.number().int().positive().optional(),
});
export type NodeEmbedSpec = z.infer<typeof NodeEmbedSpecSchema>;

/** Caja en píxeles. */
export const EmbedBoxSchema = z.object({
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
});
export type EmbedBox = z.infer<typeof EmbedBoxSchema>;

/** Tamaño natural de un diagrama capturado (lo que mide su contenido). */
export const EmbedSizeSchema = z.object({
  w: z.number().positive(),
  h: z.number().positive(),
});
export type EmbedSize = z.infer<typeof EmbedSizeSchema>;

/** SVG capturado de un diagrama montado fuera de pantalla. */
const EmbedCaptureSchema = z.object({
  /** Hijos del `<svg>` capturado, con ids prefijados y estilos acotados. */
  markup: z.string(),
  /** Caja del contenido en coordenadas del svg capturado (viewBox recortado). */
  box: EmbedBoxSchema,
  /** Clase que acota los `<style>` copiados al svg anidado. */
  scope: z.string(),
});
export type EmbedCapture = z.infer<typeof EmbedCaptureSchema>;

/** Host de diagrama del kit (DiagramElementBase): lo mínimo que usa la captura. */
export const DiagramHostLikeSchema = z.custom<HTMLElement & { updateComplete: () => Promise<void> }>(
  (v) => typeof HTMLElement !== 'undefined' && v instanceof HTMLElement && typeof Reflect.get(v, 'updateComplete') === 'function',
);

/** Opciones de captura. */
const EmbedCaptureOptsSchema = z.object({
  /** `import.meta.url` del bundle que captura: base para resolver el bundle del tag. */
  moduleUrl: z.string(),
  /** Estilo heredado del diagrama padre (`iswc`), si el anidado no trae el suyo. */
  styleName: z.string().nullable().optional(),
  /** Prefijo único para los ids del svg copiado. */
  idPrefix: z.string(),
});
export type EmbedCaptureOpts = z.infer<typeof EmbedCaptureOptsSchema>;

/**
 * Instancia del `iswc-lightbox` del kit: solo el contrato que usa este visor.
 *
 * El kit se importa desde su build minificado (`helpers/lightbox.min.mjs`), donde
 * la clase se construye por código: su tipo no declara los estáticos (`css`,
 * `deps`, `observed`, `tag`) ni los miembros de la instancia (`open`, `show`,
 * `setShareUrl`). Aquí se declara el mínimo imprescindible; en runtime sigue
 * siendo el mismo `iswc-lightbox` del kit.
 */
export type LightboxKitInstancia = HTMLElement & {
  /** El visor está abierto. */
  open: boolean;
  /** Abre el visor. */
  show(): void;
  /** Fija la URL que comparte el share kit del lightbox. */
  setShareUrl(url: string, title?: string, text?: string): void;
  /** Vista actual (zoom y desplazamiento): la del genérico. */
  view: { scale: number; x: number; y: number };
  /** Zoom + del genérico. */
  zoomIn(factor?: number): void;
  /** Zoom − del genérico. */
  zoomOut(factor?: number): void;
  /** Vuelve al zoom de partida. */
  resetView(): void;
  /** Ciclo de vida: lo llama la clase base del kit (aquí se reescribe). */
  connectedCallback(): void;
  /** Cambio de atributo: lo llama la clase base del kit (aquí se reescribe). */
  attributeChangedCallback(name: string, oldVal: string | null, newVal: string | null): void;
};

/**
 * Estáticos del `iswc-lightbox` del kit que necesita este visor: su hoja de
 * estilos (esta se suma encima), los atributos que ya observa la clase base y
 * los tags de los que depende (el visor no puede perder los del genérico).
 */
export type LightboxKitEstaticos = {
  /** Hoja de estilos del lightbox base. */
  css: string;
  /** Atributos observados por el lightbox base. */
  observed: readonly string[];
  /** Tags de los que depende el lightbox base (icono y share). */
  deps: readonly string[];
};

/** Nodo declarado por el autor del organigrama. */
export type OrgNode = {
  id: string;
  title?: string;
  name?: string;
  parent?: string | null;
  photo?: string;
  detail?: string;
  tooltip?: string;
  /** Campos libres del usuario (no tipamos más para no romper payloads
   *  legacy: el consumidor los lee con `getAttribute`/`dataset`). */
  [extra: string]: unknown;
};

/** Payload completo: array de nodos u objeto `{ nodes: [...] }`. */
export type OrgPayload = OrgNode[] | { nodes?: OrgNode[] } | null | undefined;

/** Punto del layout interno (carriles / profundidad). */
export type LayoutPoint = { x: number; y: number; };

/** Punto del layout externo (coordenadas del SVG ya en píxeles). */
export type PlacedPoint = LayoutPoint & {
  lane: number;
  depth: number;
};

/** Entrada DOM cacheada para reconciliar un nodo. */
export type DiagramVistasNodeEntry = {
  g: SVGGElement;
  card: SVGForeignObjectElement;
  wrap: HTMLDivElement;
};

/**
 * er-diagram.schemas.ts — tipos de `<iswd-er-diagram>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type ErDiagramEventos = { 'iswc-turtle-state': DiagramTurtleDetail; 'iswc-render': DiagramRenderDetail; 'iswc-toggle-group': DiagramToggleDetail; 'iswc-open-viewer': DiagramViewerDetail };

/**
 * er-editor.schemas.ts — tipos de `<iswd-er-editor>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type ErEditorEventos = { 'iswc-state-change': { entities: unknown; relations: unknown } };

/**
 * er-spec.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const ClusterBoxSchema = z.object({
  key: z.number(),
  nodes: z.array(z.object({
  id: z.string(),
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
  layer: z.number(),
  order: z.number(),
})),
  padTop: z.number(),
  padLado: z.number(),
  w: z.number(),
  h: z.number(),
});
export type ClusterBox = z.infer<typeof ClusterBoxSchema>;

const ClusterRawSchema = z.object({
  id: z.union([z.string(), z.null()]),
  name: z.string(),
  hue: z.union([z.number(), z.undefined()]),
  ids: z.array(z.string()),
  boxed: z.boolean(),
  parentId: z.string().optional(),
  depth: z.number(),
});
export type ClusterRaw = z.infer<typeof ClusterRawSchema>;

/**
 * flowchart-spec.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const AnchorSideSchema = z.union([z.literal('left'), z.literal('right'), z.literal('top'), z.literal('bottom')]);
export type AnchorSide = z.infer<typeof AnchorSideSchema>;

const FlowDirectionSchema = z.union([z.literal('TB'), z.literal('BT'), z.literal('LR'), z.literal('RL')]);
export type FlowDirection = z.infer<typeof FlowDirectionSchema>;

const FlowShapeSchema = z.union([z.literal('rect'), z.literal('round'), z.literal('stadium'), z.literal('circle'), z.literal('diamond'), z.literal('hexagon'), z.literal('parallelogram'), z.literal('cylinder'), z.literal('subroutine'), z.literal('start'), z.literal('end'), z.literal('bar'), z.literal('comment'), z.literal('vars'), z.literal('bridge')]);
export type FlowShape = z.infer<typeof FlowShapeSchema>;

const FlowEdgeKindSchema = z.union([z.literal('solid'), z.literal('dashed'), z.literal('thick')]);
export type FlowEdgeKind = z.infer<typeof FlowEdgeKindSchema>;

const FlowOverflowSchema = z.union([z.literal('grow'), z.literal('ellipsis')]);
export type FlowOverflow = z.infer<typeof FlowOverflowSchema>;

const LeadingIconTokenSchema = z.object({
  iconId: z.string(),
  hue: z.number().optional(),
  rest: z.string(),
});
export type LeadingIconToken = z.infer<typeof LeadingIconTokenSchema>;

const FlowExclusionZoneSchema = z.object({
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
  label: z.string().optional(),
});
export type FlowExclusionZone = z.infer<typeof FlowExclusionZoneSchema>;

/**
 * Carril de contexto (swimlane): la entidad o el contexto donde ocurre cada paso (Cliente, Turno,
 * PostgreSQL…). Los nodos lo nombran con `lane`. Sin carriles el diagrama es un flujo simple.
 */
const FlowLaneSpecSchema = z.object({
  id: z.string(),
  label: z.string(),
  /** `center`: los nodos del carril van centrados a lo largo del diagrama (p. ej. el controller de cliente solo en su columna). */
  align: z.literal('center').optional(),
  /**
   * Apilar: las entidades que comparten fila en este carril van una debajo de otra (no lado a lado),
   * cada controller con sus puentes en fila debajo. Aprovecha el alto (columnas de entidades).
   */
  stack: z.boolean().optional(),
});
export type FlowLaneSpec = z.infer<typeof FlowLaneSpecSchema>;

/** Carriles como columnas (`vertical`, por defecto; el flujo baja) o como filas (`horizontal`; el flujo avanza a la derecha). */
const FlowLaneDirectionSchema = z.union([z.literal('vertical'), z.literal('horizontal')]);
export type FlowLaneDirection = z.infer<typeof FlowLaneDirectionSchema>;

/**
 * Una variable de un nodo de declaración (`shape: "vars"`): nombre y valor obligatorios; `desc` solo
 * cuando el nombre no basta. Un nombre puede ir calificado (`pojo.valor`, `instancia.valor`) si choca
 * con otro.
 */
/** Tipos de entidad con color identificador, en orden fijo (un tipo conserva su color en todo diagrama). */
export const TipoEntidadSchema = z.enum(['cliente', 'componente', 'controller', 'pojo', 'tabla']);
export type TipoEntidad = z.infer<typeof TipoEntidadSchema>;

/**
 * Puente `-(O=` de un controller: el consumo de una acción entra por el O y sale redirigido (p. ej. a
 * la tabla). `of`: id del controller; `op`: letra CRUD del O (C insert, R select, U update, D delete).
 */
export const FlowBridgeSchema = z.object({
  of: z.string().min(1),
  op: z.enum(['C', 'R', 'U', 'D']),
});
export type FlowBridge = z.infer<typeof FlowBridgeSchema>;

export const FlowVarSchema = z.object({
  name: z.string().min(1),
  /** Alias corto (pocas letras) para nombres o expresiones largas; el texto lo usa como `{{alias}}`. */
  alias: z.string().optional(),
  value: z.string().min(1),
  desc: z.string().optional(),
});
export type FlowVar = z.infer<typeof FlowVarSchema>;

const FlowNodeSpecSchema = z.object({
  /** `shape: "bridge"`: el controller al que pertenece y la letra CRUD. */
  bridge: FlowBridgeSchema.optional(),
  /** `shape: "vars"`: las variables que declara (tabla nombre · valor · desc). */
  vars: z.array(FlowVarSchema).optional(),
  id: z.string(),
  label: z.string(),
  shape: FlowShapeSchema,
  icon: z.string().optional(),
  hue: z.number().optional(),
  group: z.string().optional(),
  description: z.string().optional(),
  overflow: FlowOverflowSchema.optional(),
  /** Nodo especial (`nested` / `tableder` / `component`); ver diagram-embed.schemas.ts. */
  kind: DiagramNodeKindSchema.optional(),
  embed: NodeEmbedSpecSchema.optional(),
  /** Carril de contexto (id de `lanes`). Sin él, hereda el de su primer antecesor (o el primer carril). */
  lane: z.string().optional(),
  /** Número de paso (orden de la secuencia): va en la pastilla junto al ícono. */
  step: z.number().int().nonnegative().optional(),
  /** Grupo de contexto dentro del carril (título del recuadro). Ver FlowLayoutContextSchema. */
  context: z.string().optional(),
  /** `shape: "comment"`: id del nodo que comenta (el globo lo señala). */
  about: z.string().optional(),
});
export type FlowNodeSpec = z.infer<typeof FlowNodeSpecSchema>;

const FlowEdgeSpecSchema = z.object({
  id: z.string(),
  from: z.string(),
  to: z.string(),
  label: z.string().optional(),
  kind: FlowEdgeKindSchema,
  group: z.string().optional(),
  waypoints: z.array(z.object({
  x: z.number(),
  y: z.number(),
})).optional(),
  /** Pide la etiqueta en vertical (por defecto horizontal: preferencia ISWC). */
  labelVertical: z.boolean().optional(),
  /** Ícono de la etiqueta (`set:nombre`), a su izquierda. Los verbos SQL llevan uno de BD por defecto. */
  icon: z.string().optional(),
  /** Flujo animado al revés: de la punta al origen (ver _shared/diagram-flow.ts). */
  reverse: z.boolean().optional(),
  /** Color de la arista (riel, punta y, por defecto, sus puntos animados). */
  color: z.string().optional(),
  /** Puntos animados del riel continuo: color y tamaño (por defecto, el color y el ancho de la arista). */
  dots: ZPuntosRiel.optional(),
});
export type FlowEdgeSpec = z.infer<typeof FlowEdgeSpecSchema>;

const FlowGroupSpecSchema = z.object({
  id: z.string(),
  name: z.string(),
  hue: z.number(),
});
export type FlowGroupSpec = z.infer<typeof FlowGroupSpecSchema>;

const FlowResolvedSpecSchema = z.object({
  title: z.string().optional(),
  subtitle: z.string().optional(),
  direction: FlowDirectionSchema,
  defaultOverflow: FlowOverflowSchema,
  groups: z.array(FlowGroupSpecSchema).optional(),
  exclusionZones: z.array(FlowExclusionZoneSchema).optional(),
  nodes: z.array(FlowNodeSpecSchema),
  edges: z.array(FlowEdgeSpecSchema),
  lanes: z.array(FlowLaneSpecSchema).optional(),
  laneDirection: FlowLaneDirectionSchema.optional(),
  /**
   * `"auto"`: numera TODOS los elementos del flujo (acciones, decisiones, componentes, clases,
   * tablas…) en orden de lectura, 1..N sin saltos; inicio, fin y barras no cuentan. Gana sobre `step`.
   */
  steps: z.literal('auto').optional(),
});
export type FlowResolvedSpec = z.infer<typeof FlowResolvedSpecSchema>;

const FlowLayoutNodeSchema = z.object({
  id: z.string(),
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
  layer: z.number(),
  label: z.string(),
  shape: FlowShapeSchema,
  icon: z.string().optional(),
  description: z.string().optional(),
  hue: z.number().optional(),
  group: z.string().optional(),
  kind: DiagramNodeKindSchema.optional(),
  embed: NodeEmbedSpecSchema.optional(),
  /** Estilo iswc: líneas ya partidas y caja (rect inscrito en el rombo) donde van. */
  lines: z.array(z.string()).optional(),
  textBox: EmbedBoxSchema.optional(),
  /** Caja del diagrama incrustado (`nested` encajado, `tableder`/`component` natural). */
  embedBox: EmbedBoxSchema.optional(),
  /** Número de paso y pastilla (paso + ícono) a la izquierda del texto, en coords del lienzo. */
  step: z.number().optional(),
  /**
   * Índice jerárquico del paso (`steps: "auto"`): `1`, `2`… sin ramas; en una bifurcación del paso `p`
   * las ramas son `p.1`, `p.2`… y lo que sigue en cada rama `p.k.1`, `p.k.2`…; al reunirse, vuelve al
   * nivel de quien bifurcó. Lo calcula el diagrama a partir del grafo.
   */
  stepLabel: z.string().optional(),
  pill: EmbedBoxSchema.optional(),
  /** Insignia suelta (decisiones y nodos incrustados): número sobre fondo oscuro en la esquina. */
  pillFloat: z.boolean().optional(),
  /** Puente `-(O=`: su controller y su letra CRUD. */
  bridge: FlowBridgeSchema.optional(),
  /** Barra que reúne ramas paralelas (2+ entradas, una salida): se dibuja como ⦿ con pulso de radar. */
  union: z.boolean().optional(),
  /** Puente `-(O=`: lado del controller del que cuelga (abajo por defecto). */
  lado: z.enum(['bottom', 'right', 'left', 'top']).optional(),
  /** Nodo de declaración: sus variables, el ancho de cada columna y la caja de la tabla (lienzo). */
  vars: z.array(FlowVarSchema).optional(),
  varsCols: z.array(z.number()).optional(),
  varsBox: EmbedBoxSchema.optional(),
  varsValor: z.array(z.array(z.string())).optional(),
  varsFilas: z.array(z.number()).optional(),
  /** Alineación horizontal del texto en su caja (rombo con pastilla: a la izquierda). */
  textAlign: z.literal('start').optional(),
  /** Comentario: nodo que señala y costado del globo donde va el triángulo indicador. */
  about: z.string().optional(),
  pointer: z.union([z.literal('left'), z.literal('right')]).optional(),
});
export type FlowLayoutNode = z.infer<typeof FlowLayoutNodeSchema>;

const FlowLayoutEdgeSchema = z.object({
  /** Arista de un puente `-(O=`: `entrada` (consumo que llega al O) o `salida` (lo que el O redirige). */
  puente: z.enum(['entrada', 'salida']).optional(),
  /**
   * Llega a un componente que expone interfaz (`provides`): conector UML `-(O-`. El riel termina en
   * el socket `(`; la punta (`arrowTip*`) es el borde del componente, donde nace su lollipop `O-`.
   */
  socket: z.boolean().optional(),
  id: z.string(),
  from: z.string(),
  to: z.string(),
  label: z.string().optional(),
  kind: FlowEdgeKindSchema,
  path: z.string(),
  arrowTipX: z.number(),
  arrowTipY: z.number(),
  arrowAngle: z.number(),
  labelX: z.number(),
  labelY: z.number(),
  /** Alineación de la etiqueta (estilo iswc: junto a la arista, no encima). */
  labelAnchor: z.union([z.literal('start'), z.literal('middle'), z.literal('end')]).optional(),
  /** Etiqueta escrita en vertical (resultado del layout: a lo largo de un tramo vertical). */
  labelVertical: z.boolean().optional(),
  /** Orientación pedida por el spec de la arista (`labelVertical: true`); ISWC prefiere horizontal. */
  labelPide: z.literal('vertical').optional(),
  /** Estilo iswc: caja que ocupa la etiqueta (entidad del layout) y sus líneas (partida o resumida). */
  labelBox: EmbedBoxSchema.optional(),
  labelLines: z.array(z.string()).optional(),
  /** Ícono de la etiqueta (del spec o, en verbos SQL, el de BD por defecto). */
  labelIcon: z.string().optional(),
  /** Flujo animado al revés (de la punta al origen). */
  reverse: z.boolean().optional(),
  /** Color de la arista y puntos animados personalizados (del spec). */
  color: z.string().optional(),
  dots: ZPuntosRiel.optional(),
  hue: z.number().optional(),
});
export type FlowLayoutEdge = z.infer<typeof FlowLayoutEdgeSchema>;

const FlowLayoutExclusionZoneSchema = z.object({
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
  label: z.string().optional(),
});

/** Carril ya colocado (coords del lienzo): banda del carril y dónde va su rótulo. */
const FlowLayoutLaneSchema = z.object({
  id: z.string(),
  label: z.string(),
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
});
export type FlowLayoutLane = z.infer<typeof FlowLayoutLaneSchema>;

/**
 * Grupo de contexto ya colocado: recuadro con título y fondo suave que separa, dentro de un mismo
 * carril, entidades de distinta naturaleza (clases, tablas, componentes) del flujo.
 */
const FlowLayoutContextSchema = z.object({
  label: z.string(),
  lane: z.string(),
  /** Ids de los nodos que abraza (la caja es su unión, más aire y título). */
  members: z.array(z.string()).optional(),
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
});
export type FlowLayoutContext = z.infer<typeof FlowLayoutContextSchema>;

const FlowLayoutSchema = z.object({
  width: z.number(),
  height: z.number(),
  nodes: z.array(FlowLayoutNodeSchema),
  edges: z.array(FlowLayoutEdgeSchema),
  groups: z.array(FlowGroupSpecSchema).optional(),
  exclusionZones: z.array(FlowLayoutExclusionZoneSchema).optional(),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  titleY: z.number(),
  subtitleY: z.number(),
  legendX: z.number(),
  lanes: z.array(FlowLayoutLaneSchema).optional(),
  laneDirection: FlowLaneDirectionSchema.optional(),
  contexts: z.array(FlowLayoutContextSchema).optional(),
});
export type FlowLayout = z.infer<typeof FlowLayoutSchema>;

const FlowLayoutOverridesSchema = z.object({
  nodes: z.record(z.string(), z.object({
  x: z.number().optional(),
  y: z.number().optional(),
  label: z.string().optional(),
  hue: z.number().optional(),
})).optional(),
  edges: z.record(z.string(), z.object({
  label: z.string().optional(),
  hue: z.number().optional(),
})).optional(),
});
export type FlowLayoutOverrides = z.infer<typeof FlowLayoutOverridesSchema>;

/** Estilo de LAYOUT (no es el nombre del tema): `classic` (el de siempre) o `iswc` (la pintura de actividad, la del estilo paradigm). */
const FlowLayoutStyleSchema = z.union([z.literal('classic'), z.literal('iswc')]);

/** Opciones de `computeFlowchartLayout` (todas opcionales; sin ellas = classic). */
const FlowLayoutOptionsSchema = z.object({
  style: FlowLayoutStyleSchema.optional(),
  /** Ancho en px de un texto con la tipografía real (navegador); por defecto, estimación. */
  measure: z.custom<(text: string) => number>((v) => typeof v === 'function').optional(),
  fontSize: z.number().optional(),
  /** Tamaño natural medido de los diagramas incrustados, por id de nodo. */
  embeds: z.record(z.string(), EmbedSizeSchema).optional(),
});
export type FlowLayoutOptions = z.infer<typeof FlowLayoutOptionsSchema>;

/** Tamaño de un nodo antes de colocarlo, con su texto ya partido (iswc). */
const FlowSizedNodeSchema = z.object({
  id: z.string(),
  w: z.number(),
  h: z.number(),
  lines: z.array(z.string()).optional(),
  /** Caja del texto relativa a la esquina del nodo. */
  textBox: EmbedBoxSchema.optional(),
  embedBox: EmbedBoxSchema.optional(),
  /** Pastilla (paso + ícono) relativa a la esquina del nodo. */
  pill: EmbedBoxSchema.optional(),
  /** Alineación horizontal del texto en su caja (rombo con pastilla: a la izquierda). */
  textAlign: z.literal('start').optional(),
  /** Nodo de declaración: ancho de cada columna, caja de la tabla (relativa al nodo), líneas del valor y alto de cada fila. */
  varsCols: z.array(z.number()).optional(),
  varsBox: EmbedBoxSchema.optional(),
  varsValor: z.array(z.array(z.string())).optional(),
  varsFilas: z.array(z.number()).optional(),
  /** Puente `-(O=`: lado del controller del que cuelga (abajo por defecto). */
  lado: z.enum(['bottom', 'right', 'left', 'top']).optional(),
});
export type FlowSizedNode = z.infer<typeof FlowSizedNodeSchema>;

/** Nodo colocado por el layout (antes del margen del lienzo). */
const FlowPlacedNodeSchema = z.object({
  id: z.string(),
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
  layer: z.number(),
});
export type FlowPlacedNode = z.infer<typeof FlowPlacedNodeSchema>;

const FlowPlacementSchema = z.object({
  nodes: z.array(FlowPlacedNodeSchema),
  width: z.number(),
  height: z.number(),
  /** iswc: hijo principal (sigue la columna) de cada nodo con varias salidas. */
  primaryChild: z.custom<Map<string, string>>((v) => v instanceof Map).optional(),
  /** Carriles colocados (antes del margen del lienzo). */
  lanes: z.array(FlowLayoutLaneSchema).optional(),
  contexts: z.array(FlowLayoutContextSchema).optional(),
});
export type FlowPlacement = z.infer<typeof FlowPlacementSchema>;

/** Pintura del estilo iswc ya resuelta (tokens del tema → colores). */
const FlowPaintSchema = z.object({
  font: z.string(),
  fontSize: z.number(),
  fontWeight: z.number(),
  background: z.string(),
  text: z.string(),
  muted: z.string(),
  actionFill: z.string(),
  actionBorder: z.string(),
  actionText: z.string(),
  borderWidth: z.number(),
  radius: z.number(),
  decisionFill: z.string(),
  startFill: z.string(),
  endFill: z.string(),
  edgeStroke: z.string(),
  edgeWidth: z.number(),
  labelText: z.string(),
  nestedBg: z.string(),
  /** Un tono distinto por símbolo (rotación OKLCH del relleno base). */
  hueRotate: z.boolean(),
  /** Fondo de la insignia: `entity` (tono de su entidad, oscuro) o un color fijo. */
  pillTone: z.string(),
  /** Rieles punteados animados hacia su destino (SMIL `stroke-dashoffset`). */
  dashFlow: z.boolean(),
  /** Separadores de los carriles de contexto: un color propio (no se confunden con flujos ni usos). */
  laneLine: z.string(),
});
export type FlowPaint = z.infer<typeof FlowPaintSchema>;

/** Punto en píxeles del lienzo. */
const FlowPointSchema = z.object({ x: z.number(), y: z.number() });
export type FlowPoint = z.infer<typeof FlowPointSchema>;

/** Tramo ortogonal ya ruteado (iswc), con el destino de su arista. */
const FlowSegmentSchema = z.object({
  x1: z.number(),
  y1: z.number(),
  x2: z.number(),
  y2: z.number(),
  to: z.string(),
});
export type FlowSegment = z.infer<typeof FlowSegmentSchema>;

/** Lado del controller del que cuelga un puente `-(O=`. */
const LadoPuenteSchema = z.enum(['bottom', 'right', 'left', 'top']);
export type LadoPuente = z.infer<typeof LadoPuenteSchema>;
/** Caja de un puente colocado (con su lado). */
export type CajaPuente = { x: number; y: number; w: number; h: number; lado?: LadoPuente };
/** Puerto de un puente: tipo, lado, punto sobre la bola y su proyección al borde de la caja. */
export type PuertoPuente = { tipo: 'entrada' | 'salida'; lado: LadoPuente; x: number; y: number; bx: number; by: number };

/**
 * flowchart.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const FlowchartNodeNodeEntrySchema = z.object({
  n: z.custom<FlowLayoutNode>(() => true),
  g: z.custom<SVGGElement>(() => true),
  box: z.custom<SVGPathElement>(() => true),
});
export type FlowchartNodeNodeEntry = z.infer<typeof FlowchartNodeNodeEntrySchema>;

const FlowchartEdgeNodeEntrySchema = z.object({
  e: z.custom<FlowLayoutEdge>(() => true),
  g: z.custom<SVGGElement>(() => true),
  path: z.custom<SVGPathElement>(() => true),
});
export type FlowchartEdgeNodeEntry = z.infer<typeof FlowchartEdgeNodeEntrySchema>;

/** Tinta del texto de un nodo (iswc o clásico). */
const FlowInkSchema = z.object({
  text: z.string(),
  muted: z.string(),
  font: z.string(),
  fontSize: z.number(),
  fontWeight: z.number(),
});
export type FlowInk = z.infer<typeof FlowInkSchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type FlowchartEventos = { 'iswc-turtle-state': DiagramTurtleDetail; 'iswc-render': DiagramRenderDetail; 'iswc-toggle-group': DiagramToggleDetail; 'iswc-open-viewer': DiagramViewerDetail };

/**
 * gantt-spec.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const GanttGroupSchema = z.object({
  id: z.string(),
  name: z.string(),
  hue: z.number(),
});
export type GanttGroup = z.infer<typeof GanttGroupSchema>;

const GanttTaskSchema = z.object({
  id: z.string(),
  label: z.string(),
  start: z.union([z.string(), z.number(), z.undefined()]),
  end: z.union([z.string(), z.number(), z.undefined()]),
  duration: z.string().optional(),
  group: z.string().optional(),
  progress: z.unknown(),
  milestone: z.boolean(),
  after: z.array(z.string()),
  hue: z.number().optional(),
  description: z.string().optional(),
});
export type GanttTask = z.infer<typeof GanttTaskSchema>;

const GanttSpecSchema = z.object({
  title: z.string().optional(),
  dateFormat: z.string(),
  groups: z.array(GanttGroupSchema).optional(),
  tasks: z.array(GanttTaskSchema),
});
export type GanttSpec = z.infer<typeof GanttSpecSchema>;

const GanttRowSchema = z.object({
  id: z.string(),
  label: z.string(),
  y: z.number(),
  h: z.number(),
  milestone: z.boolean(),
  cx: z.number().optional(),
  cy: z.number().optional(),
  size: z.number().optional(),
  x: z.number(),
  w: z.number().optional(),
  progress: z.number().optional(),
  hue: z.number().optional(),
  group: z.string().optional(),
  description: z.string().optional(),
});
export type GanttRow = z.infer<typeof GanttRowSchema>;

const GanttArrowSchema = z.object({
  id: z.string(),
  from: z.string(),
  to: z.string(),
  path: z.string(),
  arrowTipX: z.number(),
  arrowTipY: z.number(),
  arrowAngle: z.number(),
  hue: z.number().optional(),
});
export type GanttArrow = z.infer<typeof GanttArrowSchema>;

const GanttSpecTickSchema = z.object({
  ms: z.number(),
  label: z.string(),
  x: z.number(),
});
export type GanttSpecTick = z.infer<typeof GanttSpecTickSchema>;

const GanttLayoutSchema = z.object({
  width: z.number(),
  height: z.number(),
  title: z.string().optional(),
  titleY: z.number(),
  gutterX: z.number(),
  gutterW: z.number(),
  rowsTop: z.number(),
  rowsBottom: z.number(),
  rows: z.array(GanttRowSchema),
  ticks: z.array(GanttSpecTickSchema),
  todayX: z.number().optional(),
  arrows: z.array(GanttArrowSchema),
  groups: z.array(GanttGroupSchema).optional(),
  legendX: z.number(),
});
export type GanttLayout = z.infer<typeof GanttLayoutSchema>;

const GanttOptsSchema = z.object({
  width: z.number().optional(),
  now: z.number().optional(),
});
export type GanttOpts = z.infer<typeof GanttOptsSchema>;

/**
 * gantt.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const GanttTickSchema = z.object({
  ms: z.number(),
  label: z.string(),
  x: z.number(),
  major: z.boolean(),
});
export type GanttTick = z.infer<typeof GanttTickSchema>;

const RowNodeEntrySchema = z.object({
  r: GanttRowSchema,
  g: z.custom<SVGGElement>(() => true),
});
export type RowNodeEntry = z.infer<typeof RowNodeEntrySchema>;

const ArrowNodeEntrySchema = z.object({
  a: GanttArrowSchema,
  g: z.custom<SVGGElement>(() => true),
});
export type ArrowNodeEntry = z.infer<typeof ArrowNodeEntrySchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type GanttEventos = { 'iswc-turtle-state': DiagramTurtleDetail; 'iswc-render': DiagramRenderDetail; 'iswc-toggle-group': DiagramToggleDetail; 'iswc-open-viewer': DiagramViewerDetail };

/**
 * journey-spec.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const JourneyPhaseSchema = z.object({
  id: z.string(),
  name: z.string(),
  hue: z.number(),
});
export type JourneyPhase = z.infer<typeof JourneyPhaseSchema>;

const JourneyStepSchema = z.object({
  id: z.string(),
  phase: z.string(),
  label: z.string(),
  score: z.number().optional(),
  actor: z.string().optional(),
  description: z.string().optional(),
});
export type JourneyStep = z.infer<typeof JourneyStepSchema>;

const JourneyScaleSchema = z.object({
  min: z.number(),
  max: z.number(),
});

const JourneySpecSchema = z.object({
  title: z.string().optional(),
  subtitle: z.string().optional(),
  scale: JourneyScaleSchema,
  phases: z.array(JourneyPhaseSchema),
  steps: z.array(JourneyStepSchema),
});
export type JourneySpec = z.infer<typeof JourneySpecSchema>;

const JourneyPlotRectSchema = z.object({
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
});
export type JourneyPlotRect = z.infer<typeof JourneyPlotRectSchema>;

export const JourneyLayoutStepSchema = z.object({
  id: z.string(),
  label: z.string(),
  phase: z.string(),
  actor: z.string().optional(),
  description: z.string().optional(),
  score: z.number().optional(),
  hue: z.number().optional(),
  cx: z.number(),
  cy: z.number(),
  labelY: z.number(),
  actorY: z.number(),
  hasScore: z.boolean(),
});
export type JourneyLayoutStep = z.infer<typeof JourneyLayoutStepSchema>;

const JourneyLayoutPhaseSchema = z.object({
  id: z.string(),
  name: z.string(),
  hue: z.number().optional(),
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
});
export type JourneyLayoutPhase = z.infer<typeof JourneyLayoutPhaseSchema>;

const JourneyLayoutGridLineSchema = z.object({
  value: z.number(),
  y: z.number(),
  x1: z.number(),
  x2: z.number(),
  labelX: z.number(),
});
export type JourneyLayoutGridLine = z.infer<typeof JourneyLayoutGridLineSchema>;

const JourneyLayoutSchema = z.object({
  width: z.number(),
  height: z.number(),
  plot: JourneyPlotRectSchema,
  phases: z.array(JourneyLayoutPhaseSchema),
  steps: z.array(JourneyLayoutStepSchema),
  line: z.string(),
  gridLines: z.array(JourneyLayoutGridLineSchema),
  scale: JourneyScaleSchema,
  title: z.string().optional(),
  subtitle: z.string().optional(),
  titleY: z.number(),
  subtitleY: z.number(),
});
export type JourneyLayout = z.infer<typeof JourneyLayoutSchema>;

/**
 * journey-map.ts — Zod schemas propios del componente.
 *
 * El layout (JourneyLayout, JourneyLayoutStep, JourneyLayoutPhase,
 * JourneyLayoutGridLine) vive en `../journey-spec/schemas.ts`; aquí solo lo que
 * el componente añade por encima.
 */

const JourneyMapStepEntrySchema = z.object({
  s: JourneyLayoutStepSchema,
  g: z.custom<SVGGElement>(() => true),
});
export type JourneyMapStepEntry = z.infer<typeof JourneyMapStepEntrySchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type JourneyMapEventos = { 'iswc-render': DiagramRenderDetail; 'iswc-toggle-phase': { id: string | undefined }; 'iswc-open-viewer': DiagramViewerDetail };

/**
 * loader.schemas.ts — lo que la app usa del loader del kit (`globalThis.iswcLoader`).
 * La forma canónica completa vive en el kit (`@iswc/loader-schemas`, pineado en deno.json);
 * aquí solo el subconjunto que la app llama, validado en runtime.
 */

const fn = <T>() => z.custom<T>((v) => typeof v === 'function');

export const LoaderAppSchema = z.object({
  registerApp: fn<(mapa: Record<string, string | { href: string; type?: 'module' | 'classic' }>, opts?: { installSheets?: boolean }) => unknown>(),
  load: fn<(...tags: string[]) => Promise<unknown>>(),
}).passthrough();
export type LoaderApp = z.infer<typeof LoaderAppSchema>;

/**
 * mindmap-spec.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const MindmapNodeSchema = z.object({
  id: z.string(),
  parent: z.string().optional(),
  label: z.string(),
  icon: z.string().optional(),
  hue: z.number().optional(),
  description: z.string().optional(),
});
export type MindmapNode = z.infer<typeof MindmapNodeSchema>;

const MindmapSpecSchema = z.object({
  title: z.string().optional(),
  subtitle: z.string().optional(),
  layout: z.union([z.literal('tree'), z.literal('radial')]),
  nodes: z.array(MindmapNodeSchema),
});
export type MindmapSpec = z.infer<typeof MindmapSpecSchema>;

/** Árbol de `buildTree` sobre los nodos del mapa, anotado con `depth` y `resolvedHue` por el layout. */
export type TreeNode = TreeNodeOf<MindmapNode & { depth?: number; resolvedHue?: number }>;

export const MindmapLayoutNodeSchema = z.object({
  id: z.string(),
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
  depth: z.number(),
  kind: z.union([z.literal('root'), z.literal('branch'), z.literal('leaf')]),
  label: z.string(),
  icon: z.string().optional(),
  description: z.string().optional(),
  hue: z.number().optional(),
});
export type MindmapLayoutNode = z.infer<typeof MindmapLayoutNodeSchema>;

export const MindmapLayoutEdgeSchema = z.object({
  id: z.string(),
  from: z.string(),
  to: z.string(),
  path: z.string(),
  hue: z.number().optional(),
  width: z.number(),
});
export type MindmapLayoutEdge = z.infer<typeof MindmapLayoutEdgeSchema>;

const MindmapLayoutSchema = z.object({
  width: z.number(),
  height: z.number(),
  nodes: z.array(MindmapLayoutNodeSchema),
  edges: z.array(MindmapLayoutEdgeSchema),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  titleY: z.number(),
  subtitleY: z.number(),
});
export type MindmapLayout = z.infer<typeof MindmapLayoutSchema>;

/**
 * mindmap.ts — Zod schemas propios del componente.
 *
 * El layout (MindmapLayout, MindmapLayoutNode, MindmapLayoutEdge) vive en
 * `../mindmap-spec/schemas.ts`; aquí solo lo que el componente añade por encima.
 */

const MindmapNodeEntrySchema = z.object({
  n: MindmapLayoutNodeSchema,
  g: z.custom<SVGGElement>(() => true),
});
export type MindmapNodeEntry = z.infer<typeof MindmapNodeEntrySchema>;

const EdgeEntrySchema = z.object({
  e: MindmapLayoutEdgeSchema,
  path: z.custom<SVGPathElement>(() => true),
});
export type EdgeEntry = z.infer<typeof EdgeEntrySchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type MindmapEventos = { 'iswc-render': DiagramRenderDetail; 'iswc-open-viewer': DiagramViewerDetail };

/**
 * org-chart.preview.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const OrgSelectDetailSchema = z.object({
  node: z.object({
  title: z.string().optional(),
  name: z.string().optional(),
}),
});
export type OrgSelectDetail = z.infer<typeof OrgSelectDetailSchema>;

const OrgToggleDetailSchema = z.object({
  id: z.string(),
  collapsed: z.boolean(),
});
export type OrgToggleDetail = z.infer<typeof OrgToggleDetailSchema>;

/**
 * org-chart.schemas.ts — tipos de `<iswd-org-chart>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type OrgChartEventos = { 'iswc-toggle': { id: string; collapsed: boolean }; 'iswc-select': { id: string; node: unknown }; 'iswc-open-viewer': DiagramViewerDetail };

/**
 * panel.schemas.ts — los datos de la vista `panel`: el QUÉ que pinta el shell `<iswdt-panel>`.
 *
 * Los schemas de las piezas que compone (los indicadores, las columnas, las filas y los grupos de
 * metadatos) son los de la LIB: se IMPORTAN, no se re-declaran aqui. Lo que se parsea con Zod es
 * lo que llega de fuera (la prop `datos` o el `<script type="application/json">` hijo): nunca se
 * castea con `as`.
 */

/** Los datos del panel: el titulo, los indicadores, la tabla y los metadatos. */
export const PanelDatosSchema = z.object({
  titulo: z.string().default(''),
  kpis: z.array(StatGroupItemSchema).default([]),
  columnas: z.array(ColumnDefSchema).default([]),
  filas: z.array(RowSchema).default([]),
  meta: z.array(MetaGroupSchema).default([]),
});
export type PanelDatos = z.infer<typeof PanelDatosSchema>;

/** Los datos TAL COMO LOS DA EL CONSUMIDOR (sin los valores por defecto): lo que se escribe a mano. */
export type PanelDatosCrudos = z.input<typeof PanelDatosSchema>;

/** Las props del shell `<iswdt-panel>`: el titulo y los datos (o `null`, si todavia no llegan). */
export const PanelPropsSchema = z.object({
  titulo: z.string(),
  datos: PanelDatosSchema.nullable(),
});
export type PanelProps = z.infer<typeof PanelPropsSchema>;

/**
 * quadrant-spec.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const QuadrantPointSchema = z.object({
  id: z.string(),
  label: z.string(),
  x: z.number(),
  y: z.number(),
  hue: z.number().optional(),
  group: z.string().optional(),
  description: z.string().optional(),
});
export type QuadrantPoint = z.infer<typeof QuadrantPointSchema>;

const QuadrantGroupSchema = z.object({
  id: z.string(),
  name: z.string(),
  hue: z.number(),
});
export type QuadrantGroup = z.infer<typeof QuadrantGroupSchema>;

const QuadrantAxesSchema = z.object({
  left: z.string().optional(),
  right: z.string().optional(),
  bottom: z.string().optional(),
  top: z.string().optional(),
});

const QuadrantQuadrantsSchema = z.object({
  topRight: z.string(),
  bottomRight: z.string(),
  bottomLeft: z.string(),
  topLeft: z.string(),
});
export type QuadrantQuadrants = z.infer<typeof QuadrantQuadrantsSchema>;

const QuadrantSpecSchema = z.object({
  title: z.string().optional(),
  subtitle: z.string().optional(),
  xAxis: QuadrantAxesSchema,
  yAxis: QuadrantAxesSchema,
  quadrants: QuadrantQuadrantsSchema,
  groups: z.array(QuadrantGroupSchema).optional(),
  points: z.array(QuadrantPointSchema),
});
export type QuadrantSpec = z.infer<typeof QuadrantSpecSchema>;

const PlotRectSchema = z.object({
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
});
export type PlotRect = z.infer<typeof PlotRectSchema>;

/** `computeQuadrantLayout` devuelve `{ ...pt, cx, cy, r, labelDy }`: el punto original más su geometría. */
export const QuadrantLayoutPointSchema = QuadrantPointSchema.extend({
  cx: z.number(),
  cy: z.number(),
  r: z.number(),
  labelDy: z.number(),
});
export type QuadrantLayoutPoint = z.infer<typeof QuadrantLayoutPointSchema>;

const QuadrantLayoutQuadrantSchema = z.object({
  id: z.string(),
  name: z.string(),
  cx: z.number(),
  cy: z.number(),
});
export type QuadrantLayoutQuadrant = z.infer<typeof QuadrantLayoutQuadrantSchema>;

const QuadrantLayoutAxisLabelSchema = z.object({
  text: z.string(),
  x: z.number(),
  y: z.number(),
});
export type QuadrantLayoutAxisLabel = z.infer<typeof QuadrantLayoutAxisLabelSchema>;

const QuadrantLayoutAxesSchema = z.object({
  midX: z.number(),
  midY: z.number(),
  xLeft: QuadrantLayoutAxisLabelSchema.optional(),
  xRight: QuadrantLayoutAxisLabelSchema.optional(),
  yBottom: QuadrantLayoutAxisLabelSchema.optional(),
  yTop: QuadrantLayoutAxisLabelSchema.optional(),
});
export type QuadrantLayoutAxes = z.infer<typeof QuadrantLayoutAxesSchema>;

const QuadrantLayoutSchema = z.object({
  width: z.number(),
  height: z.number(),
  plot: PlotRectSchema,
  points: z.array(QuadrantLayoutPointSchema),
  quadrants: z.array(QuadrantLayoutQuadrantSchema),
  axes: QuadrantLayoutAxesSchema,
  groups: z.array(QuadrantGroupSchema).optional(),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  titleY: z.number(),
  subtitleY: z.number(),
  legendX: z.number(),
});
export type QuadrantLayout = z.infer<typeof QuadrantLayoutSchema>;

/**
 * quadrant-chart.ts — Zod schemas propios del componente.
 *
 * El layout (QuadrantLayout, QuadrantLayoutPoint, QuadrantLayoutQuadrant,
 * QuadrantLayoutAxes, QuadrantLayoutAxisLabel) vive en
 * `../quadrant-spec/schemas.ts`; aquí solo lo que el componente añade por encima.
 */

const PointEntrySchema = z.object({
  pt: QuadrantLayoutPointSchema,
  g: z.custom<SVGGElement>(() => true),
});
export type PointEntry = z.infer<typeof PointEntrySchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type QuadrantChartEventos = { 'iswc-render': DiagramRenderDetail; 'iswc-toggle-group': DiagramToggleDetail; 'iswc-open-viewer': DiagramViewerDetail };

/**
 * sankey-spec.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const SankeyNodeSpecSchema = z.object({
  id: z.string(),
  label: z.string(),
  hue: z.number().optional(),
  group: z.string().optional(),
  description: z.string().optional(),
});
export type SankeyNodeSpec = z.infer<typeof SankeyNodeSpecSchema>;

const SankeyLinkSpecSchema = z.object({
  id: z.string(),
  from: z.string(),
  to: z.string(),
  value: z.number(),
  label: z.string().optional(),
  group: z.string().optional(),
});
export type SankeyLinkSpec = z.infer<typeof SankeyLinkSpecSchema>;

const SankeyGroupSpecSchema = z.object({
  id: z.string(),
  name: z.string(),
  hue: z.number(),
});
export type SankeyGroupSpec = z.infer<typeof SankeyGroupSpecSchema>;

const SankeyResolvedSpecSchema = z.object({
  title: z.string().optional(),
  subtitle: z.string().optional(),
  unit: z.string().optional(),
  groups: z.array(SankeyGroupSpecSchema).optional(),
  nodes: z.array(SankeyNodeSpecSchema),
  links: z.array(SankeyLinkSpecSchema),
});
export type SankeyResolvedSpec = z.infer<typeof SankeyResolvedSpecSchema>;

export const SankeyLayoutNodeSchema = z.object({
  id: z.string(),
  label: z.string(),
  description: z.string().optional(),
  group: z.string().optional(),
  hue: z.number().optional(),
  layer: z.number(),
  value: z.number(),
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
  labelSide: z.literal('right'),
});
export type SankeyLayoutNode = z.infer<typeof SankeyLayoutNodeSchema>;

export const SankeyLayoutLinkSchema = z.object({
  id: z.string(),
  from: z.string(),
  to: z.string(),
  value: z.number(),
  label: z.string().optional(),
  group: z.string().optional(),
  thickness: z.number(),
  path: z.string(),
  labelX: z.number(),
  labelY: z.number(),
  hue: z.number().optional(),
});
export type SankeyLayoutLink = z.infer<typeof SankeyLayoutLinkSchema>;

const SankeyLayoutSchema = z.object({
  width: z.number(),
  height: z.number(),
  nodes: z.array(SankeyLayoutNodeSchema),
  links: z.array(SankeyLayoutLinkSchema),
  groups: z.array(SankeyGroupSpecSchema).optional(),
  unit: z.string().optional(),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  titleY: z.number(),
  subtitleY: z.number(),
  legendX: z.number(),
});
export type SankeyLayout = z.infer<typeof SankeyLayoutSchema>;

const SankeyLayoutOptionsSchema = z.object({
  width: z.number().optional(),
  height: z.number().optional(),
});
export type SankeyLayoutOptions = z.infer<typeof SankeyLayoutOptionsSchema>;

/**
 * sankey-diagram.ts — Zod schemas propios del componente.
 *
 * El layout (SankeyLayout, SankeyLayoutNode, SankeyLayoutLink) vive en
 * `../sankey-spec/schemas.ts`; aquí solo lo que el componente añade por encima.
 */

const SankeyDiagramNodeEntrySchema = z.object({
  n: SankeyLayoutNodeSchema,
  g: z.custom<SVGGElement>(() => true),
});
export type SankeyDiagramNodeEntry = z.infer<typeof SankeyDiagramNodeEntrySchema>;

const SankeyDiagramLinkEntrySchema = z.object({
  l: SankeyLayoutLinkSchema,
  g: z.custom<SVGGElement>(() => true),
});
export type SankeyDiagramLinkEntry = z.infer<typeof SankeyDiagramLinkEntrySchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type SankeyDiagramEventos = { 'iswc-render': DiagramRenderDetail; 'iswc-toggle-group': DiagramToggleDetail; 'iswc-open-viewer': DiagramViewerDetail };

/**
 * sequence-spec.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const SequenceActorSpecSchema = z.object({
  id: z.string(),
  label: z.string(),
  kind: z.union([z.literal('participant'), z.literal('actor')]).optional(),
  icon: z.string().optional(),
  hue: z.number().optional(),
});
export type SequenceActorSpec = z.infer<typeof SequenceActorSpecSchema>;

/**
 * Subproceso que inicia un mensaje al llegar: el MISMO nodo `kind: "nested"`
 * de `diagram-embed.schemas.ts` (src / diagram, maxW / maxH, bg) más un
 * `title` opcional para la franja superior del recuadro.
 */
const SequenceNestedSpecSchema = NodeEmbedSpecSchema.extend({
  kind: z.literal('nested'),
  title: z.string().optional(),
});
export type SequenceNestedSpec = z.infer<typeof SequenceNestedSpecSchema>;

const SequenceMessageSpecSchema = z.object({
  /** Invierte el sentido de la animación de flujo de esta arista (ver _shared/diagram-flow). */
  reverse: z.boolean().optional(),
  id: z.string(),
  from: z.string(),
  to: z.string(),
  label: z.string(),
  log: z.string().optional(),
  description: z.string().optional(),
  group: z.string().optional(),
  kind: z.union([z.literal('self'), z.literal('sync'), z.literal('async'), z.literal('reply'), z.string()]).optional(),
  step: z.number(),
  /** Índice jerárquico a mostrar (`4.2.1`), p. ej. el mismo de la Seq in Vec; si falta, `step`; `''` = sin índice. */
  stepLabel: z.string().optional(),
  /** Recuadro con el proceso que este mensaje inicia, junto a la punta de la flecha. */
  nested: SequenceNestedSpecSchema.optional(),
});
export type SequenceMessageSpec = z.infer<typeof SequenceMessageSpecSchema>;

const SequenceAltSpecSchema = z.object({
  /** Título de la bifurcación en la pestaña (default «alternativas»). */
  name: z.string().optional(),
  branches: z.array(z.object({
  condition: z.string(),
  messages: z.array(SequenceMessageSpecSchema),
})),
});
export type SequenceAltSpec = z.infer<typeof SequenceAltSpecSchema>;

/**
 * Grupo (subproceso): colorea las aristas de sus mensajes. `color` es un
 * nombre de paleta del tema (`auth`, `data`, `llm`…) o un hex; sin `color`
 * manda `hue`.
 */
const SequenceGroupSpecSchema = z.object({
  id: z.string(),
  name: z.string(),
  hue: z.number(),
  color: z.string().optional(),
  /** Icono Iconify que acompaña al título del grupo sobre el diagrama. */
  icon: z.string().optional(),
});
export type SequenceGroupSpec = z.infer<typeof SequenceGroupSpecSchema>;

/**
 * Región horizontal (fragmento UML) que agrupa filas de mensajes: `par`
 * (ocurren a la vez), `async` (no bloquea), `loop`, `opt`, `region`. Se
 * declara por ids de mensaje; el layout la acota a esas filas y a las
 * lifelines que participan (o a todas con `span: 'all'`).
 */
export const SequenceFragmentSpecSchema = z.object({
  id: z.string(),
  name: z.string(),
  kind: z.enum(['par', 'async', 'loop', 'opt', 'alt', 'region']).default('region'),
  messages: z.array(z.string()).min(1),
  color: z.string().optional(),
  span: z.enum(['actors', 'all']).default('actors'),
  /** Condición para entrar (procesos opcionales): se muestra junto a la pestaña. */
  condition: z.string().optional(),
});
export type SequenceFragmentSpec = z.infer<typeof SequenceFragmentSpecSchema>;

const SequenceResolvedSpecSchema = z.object({
  title: z.string().optional(),
  subtitle: z.string().optional(),
  actors: z.array(SequenceActorSpecSchema),
  groups: z.array(SequenceGroupSpecSchema).optional(),
  fragments: z.array(SequenceFragmentSpecSchema).optional(),
  /**
   * Leyenda aparte (arriba a la derecha). Con estilo cargado el default es
   * `false`: cada grupo anuncia su título e icono sobre la primera arista
   * donde aparece, sin ensanchar ni descentrar el lienzo.
   */
  legend: z.boolean().optional(),
  /** Repite las cabeceras al pie. Sin valor, lo decide el tema (`sequence.footerActors`). */
  footer: z.boolean().optional(),
  messages: z.array(SequenceMessageSpecSchema).optional(),
  preamble: z.array(SequenceMessageSpecSchema).optional(),
  alt: SequenceAltSpecSchema.optional(),
  epilogue: z.array(SequenceMessageSpecSchema).optional(),
});
export type SequenceResolvedSpec = z.infer<typeof SequenceResolvedSpecSchema>;

const FlatMessageSchema = z.object({
  /** Invierte el sentido de la animación de flujo de esta arista (ver _shared/diagram-flow). */
  reverse: z.boolean().optional(),
  m: SequenceMessageSpecSchema,
  kind: z.union([z.literal('self'), z.literal('sync'), z.literal('async'), z.literal('reply'), z.string()]),
  fromIdx: z.number(),
  toIdx: z.number(),
  labelW: z.number(),
  branch: z.string().optional(),
  branchFirst: z.boolean().optional(),
  /** Tamaño del recuadro `nested` (marco completo), si el mensaje lo trae. */
  nestedW: z.number().optional(),
  nestedH: z.number().optional(),
});
export type FlatMessage = z.infer<typeof FlatMessageSchema>;

const SequenceLayoutActorSchema = z.object({
  id: z.string(),
  x: z.number(),
  y: z.number(),
  w: z.number(),
  label: z.string(),
  icon: z.string(),
  hue: z.number(),
  kind: z.string(),
});
export type SequenceLayoutActor = z.infer<typeof SequenceLayoutActorSchema>;

const SequenceLayoutLifelineSchema = z.object({
  id: z.string(),
  x: z.number(),
  y1: z.number(),
  y2: z.number(),
});
export type SequenceLayoutLifeline = z.infer<typeof SequenceLayoutLifelineSchema>;

const SequenceLayoutMessageSchema = z.object({
  /** Invierte el sentido de la animación de flujo de esta arista (ver _shared/diagram-flow). */
  reverse: z.boolean().optional(),
  id: z.string(),
  step: z.number(),
  /** Índice jerárquico a mostrar (`4.2.1`), p. ej. el mismo de la Seq in Vec; si falta, `step`. */
  stepLabel: z.string().optional(),
  label: z.string(),
  log: z.string().optional(),
  description: z.string().optional(),
  kind: z.string(),
  y: z.number(),
  fromX: z.number(),
  toX: z.number(),
  path: z.string(),
  lineX1: z.number(),
  lineX2: z.number(),
  arrowTipX: z.number(),
  arrowTipY: z.number(),
  arrowDir: z.number(),
  labelX: z.number(),
  labelW: z.number(),
  labelY: z.number(),
  labelH: z.number(),
  branch: z.string().optional(),
  branchFirst: z.boolean().optional(),
  groupHue: z.number().optional(),
  /** Nombre de paleta o hex del grupo; el renderer lo resuelve con el tema. */
  groupColor: z.string().optional(),
  /** Título del grupo: solo en la primera arista de cada tramo del grupo. */
  groupTitle: z.string().optional(),
  /** Icono del grupo: en todas sus aristas, junto al índice. */
  groupIcon: z.string().optional(),
  /** Subproceso del mensaje: spec, marco del recuadro, caja del diagrama (contain) y franja del título. */
  nested: SequenceNestedSpecSchema.optional(),
  nestedBox: EmbedBoxSchema.optional(),
  nestedEmbedBox: EmbedBoxSchema.optional(),
  nestedTitleBox: EmbedBoxSchema.optional(),
});
export type SequenceLayoutMessage = z.infer<typeof SequenceLayoutMessageSchema>;

const SequenceLayoutAltBoxSchema = z.object({
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
  label: z.string(),
});
export type SequenceLayoutAltBox = z.infer<typeof SequenceLayoutAltBoxSchema>;

/** Región horizontal ya acotada en píxeles. */
const SequenceLayoutFragmentSchema = z.object({
  id: z.string(),
  name: z.string(),
  kind: z.string(),
  color: z.string().optional(),
  condition: z.string().optional(),
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
  /** Nivel de anidación (0 = exterior) para el orden de pintado. */
  depth: z.number(),
});
export type SequenceLayoutFragment = z.infer<typeof SequenceLayoutFragmentSchema>;

const SequenceLayoutSchema = z.object({
  width: z.number(),
  height: z.number(),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  titleY: z.number(),
  subtitleY: z.number(),
  actors: z.array(SequenceLayoutActorSchema),
  lifelines: z.array(SequenceLayoutLifelineSchema),
  messages: z.array(SequenceLayoutMessageSchema),
  altBox: SequenceLayoutAltBoxSchema.optional(),
  fragments: z.array(SequenceLayoutFragmentSchema).optional(),
  /** Cajas de participante (regiones que agrupan actores en la cabecera). */
  boxes: z.array(z.object({
  id: z.string(),
  name: z.string(),
  color: z.string().optional(),
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
})).optional(),
  /** Grupos de la leyenda; vacío cuando la leyenda está apagada. */
  groups: z.array(SequenceGroupSpecSchema).optional(),
  legendX: z.number(),
  legendColX: z.array(z.number()),
  legendMaxRows: z.number(),
  /** Centro vertical de las cabeceras repetidas al pie (si las hay). */
  footerY: z.number().optional(),
});
export type SequenceLayout = z.infer<typeof SequenceLayoutSchema>;

/**
 * sequence-diagram.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const MsgNodeSchema = z.object({
  m: z.custom<SequenceLayoutMessage>(() => true),
  g: z.custom<SVGGElement>(() => true),
  path: z.custom<SVGPathElement>(() => true),
  arrow: z.custom<SVGElement>(() => true),
  dot: z.custom<SVGCircleElement>(() => true),
  labelNode: z.union([z.custom<SVGElement>(() => true), z.null()]),
});
export type MsgNode = z.infer<typeof MsgNodeSchema>;

const LifelineNodeSchema = z.object({
  x: z.number(),
  line: z.custom<SVGLineElement>(() => true),
});
export type LifelineNode = z.infer<typeof LifelineNodeSchema>;

const ActorNodeSchema = z.object({
  x: z.number(),
  g: z.custom<SVGGElement>(() => true),
  rect: z.custom<SVGRectElement>(() => true),
});
export type ActorNode = z.infer<typeof ActorNodeSchema>;

/** Caja de participante (región que agrupa actores en la cabecera). */
const PartBoxSchema = z.object({
  id: z.string(),
  name: z.string(),
  color: z.string().optional(),
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
});
export type PartBox = z.infer<typeof PartBoxSchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type SequenceDiagramEventos = { 'iswc-turtle-state': DiagramTurtleDetail; 'iswc-render': DiagramRenderDetail; 'iswc-toggle-group': DiagramToggleDetail; 'iswc-open-viewer': DiagramViewerDetail };

/**
 * state-spec.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const StateKindSchema = z.union([z.literal('start'), z.literal('end'), z.literal('normal'), z.literal('choice')]);
export type StateKind = z.infer<typeof StateKindSchema>;

const StateDirectionSchema = z.union([z.literal('TB'), z.literal('BT'), z.literal('LR'), z.literal('RL')]);
export type StateDirection = z.infer<typeof StateDirectionSchema>;

const StateSpecSchema = z.object({
  id: z.string(),
  label: z.string(),
  kind: StateKindSchema,
  group: z.string().optional(),
  hue: z.number().optional(),
  description: z.string().optional(),
});
export type StateSpec = z.infer<typeof StateSpecSchema>;

const StateTransitionSpecSchema = z.object({
  id: z.string(),
  from: z.string(),
  to: z.string(),
  label: z.string().optional(),
  group: z.string().optional(),
});
export type StateTransitionSpec = z.infer<typeof StateTransitionSpecSchema>;

const StateGroupSpecSchema = z.object({
  id: z.string(),
  name: z.string(),
  hue: z.number(),
});
export type StateGroupSpec = z.infer<typeof StateGroupSpecSchema>;

const StateResolvedSpecSchema = z.object({
  title: z.string().optional(),
  subtitle: z.string().optional(),
  direction: StateDirectionSchema,
  groups: z.array(StateGroupSpecSchema).optional(),
  states: z.array(StateSpecSchema),
  transitions: z.array(StateTransitionSpecSchema),
});
export type StateResolvedSpec = z.infer<typeof StateResolvedSpecSchema>;

const StateLayoutNodeSchema = z.object({
  id: z.string(),
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
  layer: z.number(),
  label: z.string(),
  kind: StateKindSchema,
  description: z.string().optional(),
  hue: z.number().optional(),
  group: z.string().optional(),
});
export type StateLayoutNode = z.infer<typeof StateLayoutNodeSchema>;

const StateLayoutTransitionSchema = z.object({
  id: z.string(),
  from: z.string(),
  to: z.string(),
  label: z.string().optional(),
  path: z.string(),
  arrowTipX: z.number(),
  arrowTipY: z.number(),
  arrowAngle: z.number(),
  labelX: z.number(),
  labelY: z.number(),
  hue: z.number().optional(),
});
export type StateLayoutTransition = z.infer<typeof StateLayoutTransitionSchema>;

const StateLayoutSchema = z.object({
  width: z.number(),
  height: z.number(),
  nodes: z.array(StateLayoutNodeSchema),
  edges: z.array(StateLayoutTransitionSchema),
  groups: z.array(StateGroupSpecSchema).optional(),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  titleY: z.number(),
  subtitleY: z.number(),
  legendX: z.number(),
});
export type StateLayout = z.infer<typeof StateLayoutSchema>;

/**
 * state-diagram.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const StateDiagramNodeNodeEntrySchema = z.object({
  n: z.custom<StateLayoutNode>(() => true),
  g: z.custom<SVGGElement>(() => true),
});
export type StateDiagramNodeNodeEntry = z.infer<typeof StateDiagramNodeNodeEntrySchema>;

const StateDiagramEdgeNodeEntrySchema = z.object({
  e: z.custom<StateLayoutTransition>(() => true),
  g: z.custom<SVGGElement>(() => true),
});
export type StateDiagramEdgeNodeEntry = z.infer<typeof StateDiagramEdgeNodeEntrySchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type StateDiagramEventos = { 'iswc-turtle-state': DiagramTurtleDetail; 'iswc-render': DiagramRenderDetail; 'iswc-toggle-group': DiagramToggleDetail; 'iswc-open-viewer': DiagramViewerDetail };

/**
 * swimlane-spec.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

// ── lane-layout.schemas ──
/**
 * lane-layout.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */
/** Escala lineal tiempo → píxel, invertible (`invert(px)` devuelve ms). */
export type TimeScale = ((ms: number) => number) & { invert: (px: number) => number };
const TimeScaleSchema = z.custom<TimeScale>((v) => typeof v === 'function' && typeof Reflect.get(v, 'invert') === 'function');

const TickUnitSchema = z.union([z.literal('hour'), z.literal('day'), z.literal('month'), z.literal('year')]);
export type TickUnit = z.infer<typeof TickUnitSchema>;

const TimeTickSchema = z.object({
  ms: z.number(),
  label: z.string(),
  major: z.boolean(),
});
export type TimeTick = z.infer<typeof TimeTickSchema>;

const LaneItemSchema = z.object({
  id: z.string(),
  start: z.number(),
  end: z.number().optional(),
  /* TODO: member [key: string]: unknown */
});
export type LaneItem = z.infer<typeof LaneItemSchema>;

const PackedLaneItemSchema = z.intersection(LaneItemSchema, z.object({
  lane: z.number(),
}));
export type PackedLaneItem = z.infer<typeof PackedLaneItemSchema>;

const PackLanesOptsSchema = z.object({
  laneKey: z.string().optional(),
});
export type PackLanesOpts = z.infer<typeof PackLanesOptsSchema>;

const LayoutLanesOptsSchema = z.object({
  width: z.number().optional(),
  rowH: z.number().optional(),
  rowGap: z.number().optional(),
  laneKey: z.string().optional(),
  domain: z.tuple([z.number(), z.number()]).optional(),
});
export type LayoutLanesOpts = z.infer<typeof LayoutLanesOptsSchema>;

const PositionedLaneItemSchema = z.object({
  id: z.string(),
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
  lane: z.number(),
});
export type PositionedLaneItem = z.infer<typeof PositionedLaneItemSchema>;

const LayoutLaneSchema = z.object({
  key: z.number(),
  label: z.string(),
  y: z.number(),
  h: z.number(),
});
export type LayoutLane = z.infer<typeof LayoutLaneSchema>;

const LayoutLanesResultSchema = z.object({
  items: z.array(PositionedLaneItemSchema),
  lanes: z.array(LayoutLaneSchema),
  width: z.number(),
  height: z.number(),
  scale: TimeScaleSchema,
  ticks: z.array(TimeTickSchema),
});
export type LayoutLanesResult = z.infer<typeof LayoutLanesResultSchema>;

// ── swimlane-spec.schemas ──
const SwimlaneStepKindSchema = z.union([z.literal('start'), z.literal('end'), z.literal('process'), z.literal('decision')]);
export type SwimlaneStepKind = z.infer<typeof SwimlaneStepKindSchema>;

const SwimlaneLaneSpecSchema = z.object({
  id: z.string(),
  name: z.string(),
  hue: z.number(),
  description: z.string().optional(),
});
export type SwimlaneLaneSpec = z.infer<typeof SwimlaneLaneSpecSchema>;

const SwimlaneStepSpecSchema = z.object({
  id: z.string(),
  lane: z.string(),
  label: z.string(),
  kind: SwimlaneStepKindSchema,
  column: z.number().optional(),
  description: z.string().optional(),
});
export type SwimlaneStepSpec = z.infer<typeof SwimlaneStepSpecSchema>;

const SwimlaneLinkSpecSchema = z.object({
  id: z.string(),
  from: z.string(),
  to: z.string(),
  label: z.string().optional(),
});
export type SwimlaneLinkSpec = z.infer<typeof SwimlaneLinkSpecSchema>;

const SwimlaneResolvedSpecSchema = z.object({
  title: z.string().optional(),
  subtitle: z.string().optional(),
  lanes: z.array(SwimlaneLaneSpecSchema),
  steps: z.array(SwimlaneStepSpecSchema),
  links: z.array(SwimlaneLinkSpecSchema),
});
export type SwimlaneResolvedSpec = z.infer<typeof SwimlaneResolvedSpecSchema>;

const SwimlaneLayoutLaneSchema = z.object({
  id: z.string(),
  name: z.string(),
  hue: z.number(),
  description: z.string().optional(),
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
  labelW: z.number(),
});
export type SwimlaneLayoutLane = z.infer<typeof SwimlaneLayoutLaneSchema>;

export const SwimlaneLayoutStepSchema = z.object({
  id: z.string(),
  label: z.string(),
  kind: SwimlaneStepKindSchema,
  lane: z.string(),
  description: z.string().optional(),
  hue: z.number().optional(),
  column: z.number(),
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
});
export type SwimlaneLayoutStep = z.infer<typeof SwimlaneLayoutStepSchema>;

export const SwimlaneLayoutLinkSchema = z.object({
  id: z.string(),
  from: z.string(),
  to: z.string(),
  label: z.string().optional(),
  forward: z.boolean(),
  path: z.string(),
  arrowTipX: z.number(),
  arrowTipY: z.number(),
  labelX: z.number(),
  labelY: z.number(),
  hue: z.number().optional(),
  /** Ancho medido del chip de la etiqueta; lo añade `applyEdgeActorLayout` (edge-actors). */
  labelW: LabeledEdgeSchema.shape.labelW,
});
export type SwimlaneLayoutLink = z.infer<typeof SwimlaneLayoutLinkSchema>;

const SwimlaneLayoutSchema = z.object({
  width: z.number(),
  height: z.number(),
  lanes: z.array(SwimlaneLayoutLaneSchema),
  steps: z.array(SwimlaneLayoutStepSchema),
  links: z.array(SwimlaneLayoutLinkSchema),
  columns: z.number(),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  titleY: z.number(),
  subtitleY: z.number(),
});
export type SwimlaneLayout = z.infer<typeof SwimlaneLayoutSchema>;

/**
 * swimlane-diagram.ts — Zod schemas propios del componente.
 *
 * El layout (SwimlaneLayout, SwimlaneLayoutLane, SwimlaneLayoutStep,
 * SwimlaneLayoutLink, SwimlaneStepKind) vive en `../swimlane-spec/schemas.ts`;
 * aquí solo lo que el componente añade por encima.
 */

const SwimlaneDiagramStepEntrySchema = z.object({
  s: SwimlaneLayoutStepSchema,
  g: z.custom<SVGGElement>(() => true),
});
export type SwimlaneDiagramStepEntry = z.infer<typeof SwimlaneDiagramStepEntrySchema>;

const SwimlaneDiagramLinkEntrySchema = z.object({
  l: SwimlaneLayoutLinkSchema,
  g: z.custom<SVGGElement>(() => true),
});
export type SwimlaneDiagramLinkEntry = z.infer<typeof SwimlaneDiagramLinkEntrySchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type SwimlaneDiagramEventos = { 'iswc-render': DiagramRenderDetail; 'iswc-toggle-lane': { id: string | undefined }; 'iswc-open-viewer': DiagramViewerDetail };

/**
 * timeline-spec.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const TimelineOrientationSchema = z.union([z.literal('horizontal'), z.literal('vertical')]);
export type TimelineOrientation = z.infer<typeof TimelineOrientationSchema>;

const TimelineEventSpecSchema = z.object({
  id: z.string(),
  label: z.string(),
  date: z.unknown(),
  group: z.string().optional(),
  hue: z.number().optional(),
  description: z.string().optional(),
});
export type TimelineEventSpec = z.infer<typeof TimelineEventSpecSchema>;

const TimelineGroupSpecSchema = z.object({
  id: z.string(),
  name: z.string(),
  hue: z.number(),
});
export type TimelineGroupSpec = z.infer<typeof TimelineGroupSpecSchema>;

const TimelineResolvedSpecSchema = z.object({
  title: z.string().optional(),
  orientation: TimelineOrientationSchema,
  groups: z.array(TimelineGroupSpecSchema).optional(),
  events: z.array(TimelineEventSpecSchema),
});
export type TimelineResolvedSpec = z.infer<typeof TimelineResolvedSpecSchema>;

export const TimelineLayoutEventSchema = z.object({
  id: z.string(),
  label: z.string(),
  desc: z.string().optional(),
  hue: z.number().optional(),
  group: z.string().optional(),
  ms: z.number(),
  dateText: z.string().optional(),
  dotX: z.number(),
  dotY: z.number(),
  side: z.number(),
  cardX: z.number(),
  cardY: z.number(),
  cardW: z.number(),
  cardH: z.number(),
});
export type TimelineLayoutEvent = z.infer<typeof TimelineLayoutEventSchema>;

const TimelineTickSchema = z.object({
  ms: z.number(),
  label: z.string(),
  pos: z.number(),
});
export type TimelineTick = z.infer<typeof TimelineTickSchema>;

const TimelineLayoutSchema = z.object({
  width: z.number(),
  height: z.number(),
  orientation: TimelineOrientationSchema,
  title: z.string().optional(),
  titleY: z.number(),
  axisX0: z.number(),
  axisY0: z.number(),
  axisLen: z.number(),
  events: z.array(TimelineLayoutEventSchema),
  ticks: z.array(TimelineTickSchema),
  todayPos: z.number().optional(),
  groups: z.array(TimelineGroupSpecSchema).optional(),
  legendX: z.number(),
});
export type TimelineLayout = z.infer<typeof TimelineLayoutSchema>;

const TimelineLayoutOptionsSchema = z.object({
  width: z.number().optional(),
  now: z.number().optional(),
});
export type TimelineLayoutOptions = z.infer<typeof TimelineLayoutOptionsSchema>;

/** Escala de eventos con huecos comprimidos: una `TimeScale` más el largo en px que ocupa (`span`). */
export type CompressedScale = TimeScale & { span: number };

/**
 * timeline.ts — Zod schemas propios del componente.
 *
 * El layout (TimelineLayout, TimelineLayoutEvent, TimelineTick) vive en
 * `../timeline-spec/schemas.ts`; aquí solo lo que el componente añade por encima.
 */

const EventEntrySchema = z.object({
  e: TimelineLayoutEventSchema,
  g: z.custom<SVGGElement>(() => true),
});
export type EventEntry = z.infer<typeof EventEntrySchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type TimelineEventos = { 'iswc-render': DiagramRenderDetail; 'iswc-toggle-group': DiagramToggleDetail; 'iswc-open-viewer': DiagramViewerDetail };

/**
 * use-case-spec.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const UseCaseActorSideSchema = z.union([z.literal('left'), z.literal('right')]);
export type UseCaseActorSide = z.infer<typeof UseCaseActorSideSchema>;

const UseCaseLinkKindSchema = z.union([z.literal('association'), z.literal('include'), z.literal('extend'), z.literal('generalization')]);
export type UseCaseLinkKind = z.infer<typeof UseCaseLinkKindSchema>;

const UseCaseActorSpecSchema = z.object({
  id: z.string(),
  label: z.string(),
  side: UseCaseActorSideSchema,
  external: z.boolean(),
  hue: z.number().optional(),
  description: z.string().optional(),
});
export type UseCaseActorSpec = z.infer<typeof UseCaseActorSpecSchema>;

const UseCaseCaseSpecSchema = z.object({
  id: z.string(),
  label: z.string(),
  group: z.string().optional(),
  hue: z.number().optional(),
  description: z.string().optional(),
});
export type UseCaseCaseSpec = z.infer<typeof UseCaseCaseSpecSchema>;

const UseCaseLinkSpecSchema = z.object({
  id: z.string(),
  from: z.string(),
  to: z.string(),
  kind: UseCaseLinkKindSchema,
  label: z.string().optional(),
});
export type UseCaseLinkSpec = z.infer<typeof UseCaseLinkSpecSchema>;

const UseCaseGroupSpecSchema = z.object({
  id: z.string(),
  name: z.string(),
  hue: z.number(),
});
export type UseCaseGroupSpec = z.infer<typeof UseCaseGroupSpecSchema>;

const UseCaseResolvedSpecSchema = z.object({
  title: z.string().optional(),
  subtitle: z.string().optional(),
  system: z.string().optional(),
  groups: z.array(UseCaseGroupSpecSchema).optional(),
  actors: z.array(UseCaseActorSpecSchema),
  cases: z.array(UseCaseCaseSpecSchema),
  links: z.array(UseCaseLinkSpecSchema),
});
export type UseCaseResolvedSpec = z.infer<typeof UseCaseResolvedSpecSchema>;

const UseCaseLayoutActorSchema = z.object({
  id: z.string(),
  label: z.string(),
  description: z.string().optional(),
  external: z.boolean(),
  hue: z.number().optional(),
  side: UseCaseActorSideSchema,
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
});
export type UseCaseLayoutActor = z.infer<typeof UseCaseLayoutActorSchema>;

const UseCaseLayoutCaseSchema = z.object({
  id: z.string(),
  label: z.string(),
  description: z.string().optional(),
  group: z.string().optional(),
  hue: z.number().optional(),
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
});
export type UseCaseLayoutCase = z.infer<typeof UseCaseLayoutCaseSchema>;

const UseCaseLayoutLinkSchema = z.object({
  id: z.string(),
  from: z.string(),
  to: z.string(),
  kind: UseCaseLinkKindSchema,
  label: z.string().optional(),
  stereotype: z.string().optional(),
  path: z.string(),
  x1: z.number(),
  y1: z.number(),
  x2: z.number(),
  y2: z.number(),
  labelX: z.number(),
  labelY: z.number(),
  hue: z.number().optional(),
});
export type UseCaseLayoutLink = z.infer<typeof UseCaseLayoutLinkSchema>;

const UseCaseLayoutSystemSchema = z.object({
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
  name: z.string().optional(),
  labelX: z.number(),
  labelY: z.number(),
});
export type UseCaseLayoutSystem = z.infer<typeof UseCaseLayoutSystemSchema>;

const UseCaseLayoutSchema = z.object({
  width: z.number(),
  height: z.number(),
  actors: z.array(UseCaseLayoutActorSchema),
  cases: z.array(UseCaseLayoutCaseSchema),
  links: z.array(UseCaseLayoutLinkSchema),
  system: UseCaseLayoutSystemSchema,
  groups: z.array(UseCaseGroupSpecSchema).optional(),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  titleY: z.number(),
  subtitleY: z.number(),
  legendX: z.number(),
});
export type UseCaseLayout = z.infer<typeof UseCaseLayoutSchema>;

/**
 * use-case-diagram.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const UseCaseDiagramNodeNodeEntrySchema = z.object({
  n: z.union([z.custom<UseCaseLayoutActor>(() => true), z.custom<UseCaseLayoutCase>(() => true)]),
  g: z.custom<SVGGElement>(() => true),
});
export type UseCaseDiagramNodeNodeEntry = z.infer<typeof UseCaseDiagramNodeNodeEntrySchema>;

const LinkNodeEntrySchema = z.object({
  l: z.custom<UseCaseLayoutLink>(() => true),
  g: z.custom<SVGGElement>(() => true),
});
export type LinkNodeEntry = z.infer<typeof LinkNodeEntrySchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type UseCaseDiagramEventos = { 'iswc-render': DiagramRenderDetail; 'iswc-toggle-group': DiagramToggleDetail; 'iswc-open-viewer': DiagramViewerDetail };

/**
 * vector-flow-spec.schemas.ts — contrato del «diagrama de flujo en vector».
 *
 * Un vector de columnas: cada columna es un sub-diagrama restringido a los tipos de entidad que
 * acepta (su contexto); las aristas son los puentes entre columnas. Se compila al motor del
 * flowchart (una columna = un carril), así ruteo, animación, índices y colores son los mismos.
 */

/** Tipos de entidad que una columna puede aceptar. */
const ZTipoVector = z.enum([
  // entidades incrustadas
  'cliente', 'componente', 'controller', 'pojo', 'tabla',
  // piezas del flujo
  'paso', 'decision', 'variables', 'barra', 'inicio', 'fin', 'nota', 'anidado',
  // puente `-(O=` de un controller
  'puente',
]);
export type TTipoVector = z.infer<typeof ZTipoVector>;

/** Tipos de columna con reglas por defecto (`custom`: solo lo que diga `accepts`). */
const ZTipoColumna = z.enum(['clientes', 'componentes', 'flujo', 'controllers', 'modelos', 'tablas', 'custom']);
export type TTipoColumna = z.infer<typeof ZTipoColumna>;

/** Un grupo dentro de una columna (región con título). */
const ZGrupoVector = z.object({ id: z.string().min(1), label: z.string().min(1) });

/**
 * Un nodo del vector: los mismos campos que un nodo del flowchart (forma, kind y su entidad, vars,
 * ícono…), sin `lane` (lo pone su columna). `group` es el id de un grupo de su columna. `klass`
 * (en un controller): id del nodo de su POJO; si ambos están, la arista `klass` se agrega sola.
 */
const ZNodoVector = z.object({
  id: z.string().min(1),
  group: z.string().optional(),
  klass: z.string().optional(),
}).passthrough();
export type TNodoVector = z.infer<typeof ZNodoVector>;

const ZColumnaVector = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  tipo: ZTipoColumna.default('custom'),
  /** Tipos aceptados; si falta, los del `tipo` de la columna. */
  accepts: z.array(ZTipoVector).optional(),
  groups: z.array(ZGrupoVector).optional(),
  align: z.literal('center').optional(),
  nodes: z.array(ZNodoVector).default([]),
});
export type TColumnaVector = z.infer<typeof ZColumnaVector>;

const ZAristaVector = z.object({ from: z.string().min(1), to: z.string().min(1) }).passthrough();

/** El payload `vectorFlow`: columnas en orden (izquierda → derecha) y las aristas que las unen. */
export const ZVectorFlow = z.object({
  title: z.string().optional(),
  steps: z.union([z.literal('auto'), z.boolean()]).optional(),
  /**
   * Agrupadores automáticos de los pasos del flujo (A10), por defecto `'crud'`: cada paso sin
   * `group` cae en Validación, Lectura, Escritura o Respuesta según lo que usa (ver `grupoCrud`).
   * `false` los apaga.
   */
  agrupar: z.union([z.literal('crud'), z.literal(false)]).optional(),
  config: z.record(z.string(), z.unknown()).optional(),
  columns: z.array(ZColumnaVector).min(1),
  edges: z.array(ZAristaVector).default([]),
}).passthrough();
export type TVectorFlow = z.infer<typeof ZVectorFlow>;

/**
 * venn-diagram.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const VennLayoutCircleSchema = z.object({
  id: z.string(),
  label: z.string(),
  description: z.string().optional(),
  hue: z.number(),
  cx: z.number(),
  cy: z.number(),
  r: z.number(),
  labelX: z.number(),
  labelY: z.number(),
});
export type VennLayoutCircle = z.infer<typeof VennLayoutCircleSchema>;

const VennDiagramLayoutRegionSchema = z.object({
  id: z.string(),
  sets: z.array(z.string()),
  label: z.string().optional(),
  value: z.number().optional(),
  description: z.string().optional(),
  x: z.number(),
  y: z.number(),
  hues: z.array(z.number()),
});

const CircleNodeEntrySchema = z.object({
  c: VennLayoutCircleSchema,
  g: z.custom<SVGGElement>(() => true),
});
export type CircleNodeEntry = z.infer<typeof CircleNodeEntrySchema>;

const RegionNodeEntrySchema = z.object({
  r: VennDiagramLayoutRegionSchema,
  g: z.custom<SVGGElement>(() => true),
});
export type RegionNodeEntry = z.infer<typeof RegionNodeEntrySchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type VennDiagramEventos = { 'iswc-render': DiagramRenderDetail; 'iswc-open-viewer': DiagramViewerDetail };

/**
 * venn-spec.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const VennSetSchema = z.object({
  id: z.string(),
  label: z.string(),
  hue: z.number(),
  description: z.string().optional(),
});
export type VennSet = z.infer<typeof VennSetSchema>;

const VennRegionSchema = z.object({
  id: z.string(),
  sets: z.array(z.string()),
  label: z.string().optional(),
  value: z.number().optional(),
  description: z.string().optional(),
});
export type VennRegion = z.infer<typeof VennRegionSchema>;

const VennSpecSchema = z.object({
  title: z.string().optional(),
  subtitle: z.string().optional(),
  sets: z.array(VennSetSchema),
  regions: z.array(VennRegionSchema),
});
export type VennSpec = z.infer<typeof VennSpecSchema>;

const VennLayoutRegionSchema = z.intersection(VennRegionSchema, z.object({
  x: z.number(),
  y: z.number(),
  hues: z.array(z.number()),
}));
export type VennLayoutRegion = z.infer<typeof VennLayoutRegionSchema>;

const VennLayoutSchema = z.object({
  width: z.number(),
  height: z.number(),
  circles: z.array(VennLayoutCircleSchema),
  regions: z.array(VennLayoutRegionSchema),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  titleY: z.number(),
  subtitleY: z.number(),
});
export type VennLayout = z.infer<typeof VennLayoutSchema>;
