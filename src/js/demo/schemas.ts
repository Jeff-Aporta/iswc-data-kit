
/** Estado de la galería: lo que viaja en `?s=`. */
export type EstadoGaleria = {
  /** Tag del componente abierto (lo pone el kit). */
  component?: string;
  /** Paneles laterales compactados (lo pone el kit). */
  panelsCompact?: boolean;
  /** Estilo de los diagramas: `paradigm` (el de Visual Paradigm). Sin valor = el por defecto. */
  estilo?: string;
};
