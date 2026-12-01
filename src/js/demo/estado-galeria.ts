// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * estado-galeria.ts — el estado de la galería que viaja en `?s=`.
 *
 * La galería es la SPA del kit (`iswc-doc-demo` + `montarGaleria`): su estado
 * vive en la URL, en `?s=` (JSON en base64url). El kit guarda ahí el componente
 * abierto (`component`) y si los paneles están compactados (`panelsCompact`).
 * La app añade su clave (`estilo`: el estilo de los diagramas) sin tocar el
 * resto: al leer y al escribir se MERGEA el estado completo, así el kit y la app
 * no se pisan.
 *
 * Formato (el del kit, `doc-demo-estado.ts`): `base64url(JSON.stringify(estado))`
 * sin relleno, con `+` → `-` y `/` → `_`.
 *
 * TODO(kit): el kit tiene este módulo en `src/components/layout/utils/doc-demo-estado.ts`
 * pero NO lo publica en `dist/cdn/` (solo lo usa su propia galería). Mientras no
 * lo publique, esta es la misma copia del codec: cuando exista el módulo
 * publicado, este archivo se borra y se importa de allí (`leerEstado`/`codificarEstado`).
 */

/** Estado de la galería: lo que viaja en `?s=`. */
export type EstadoGaleria = {
  /** Tag del componente abierto (lo pone el kit). */
  component?: string;
  /** Paneles laterales compactados (lo pone el kit). */
  panelsCompact?: boolean;
  /** Estilo de los diagramas: `paradigm` (el de Visual Paradigm). Sin valor = el por defecto. */
  estilo?: string;
};

/** Base64url sin relleno (el formato del `?s=` del kit). */
export function codificarEstado(estado: unknown): string {
  const bytes = new TextEncoder().encode(JSON.stringify(estado));
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** Base64url (el inverso de `codificarEstado`). `null` si el texto no es base64. */
export function decodificarEstado(texto: string): string | null {
  try {
    let pad = String(texto).replace(/-/g, '+').replace(/_/g, '/');
    while (pad.length % 4) pad += '=';
    const bin = atob(pad);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

/** Estado del `?s=` de la URL actual; `{}` si falta o está corrupto. */
export function leerEstado(): EstadoGaleria {
  const raw = new URLSearchParams(location.search).get('s');
  if (!raw) return {};
  const texto = decodificarEstado(raw);
  if (!texto) return {};
  try {
    const estado = JSON.parse(texto) as EstadoGaleria;
    return estado && typeof estado === 'object' ? estado : {};
  } catch {
    return {};
  }
}

/**
 * Guarda el estado en `?s=` (mergeando con lo que ya había) y lo deja en la URL
 * sin recargar. Igual que la galería del kit: se sustituye el `search` entero.
 */
export function guardarEstado(cambio: EstadoGaleria): void {
  const estado = { ...leerEstado(), ...cambio };
  const dest = new URL(location.href);
  dest.hash = '';
  dest.search = `?s=${codificarEstado(estado)}`;
  history.replaceState(null, '', dest);
}
