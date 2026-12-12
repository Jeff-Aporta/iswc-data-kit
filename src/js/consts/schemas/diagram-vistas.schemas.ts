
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
export interface OrgNode {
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
}

/** Payload completo: array de nodos u objeto `{ nodes: [...] }`. */
export type OrgPayload = OrgNode[] | { nodes?: OrgNode[] } | null | undefined;

/** Punto del layout interno (carriles / profundidad). */
export interface LayoutPoint { x: number; y: number; }

/** Punto del layout externo (coordenadas del SVG ya en píxeles). */
export interface PlacedPoint extends LayoutPoint {
  lane: number;
  depth: number;
}

/** Entrada DOM cacheada para reconciliar un nodo. */
export interface NodeEntry {
  g: SVGGElement;
  card: SVGForeignObjectElement;
  wrap: HTMLDivElement;
}
