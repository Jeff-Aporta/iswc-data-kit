// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * Entrada por URL del visor de diagramas: `?kind=<kind>&src=<url del json>`.
 * Lógica pura y sin DOM para poder probarla: lista blanca de tipos, lista blanca de orígenes de `src`,
 * descarga del JSON y errores legibles.
 */

/** Orígenes remotos permitidos para `src` además del propio origen de la página. */
export const ORIGENES_SRC: readonly string[] = [
  'https://cdn.jsdelivr.net',
  'https://raw.githubusercontent.com',
  'https://jeff-aporta.github.io',
];

/** Anfitriones de desarrollo local admitidos para `src` (los docs y los visores de la máquina). */
export const ANFITRIONES_LOCALES: readonly string[] = ['localhost', '127.0.0.1'];

/** ¿El `src` apunta a un origen de desarrollo local (`localhost`, `127.0.0.1` o un `*.localhost`)? */
export function esOrigenLocal(url: URL): boolean {
  const host = url.hostname.toLowerCase();
  if (ANFITRIONES_LOCALES.includes(host)) return true;
  return host.endsWith('.localhost');
}

export type EntradaVisor = { ok: true; kind: string; src: string } | { ok: false; error: string };

/** Valida `kind` (lista blanca) y `src` (mismo origen, origen local de desarrollo o https de la lista blanca) de la dirección del visor. */
export function validarEntrada(
  params: URLSearchParams,
  pageHref: string,
  kindsPermitidos: readonly string[],
): EntradaVisor | null {
  const srcRaw = params.get('src');
  if (srcRaw === null) return null;
  const kind = String(params.get('kind') ?? '').toLowerCase();
  if (!kindsPermitidos.includes(kind)) {
    return { ok: false, error: `El tipo de diagrama «${kind || '(vacío)'}» no es válido. Tipos: ${kindsPermitidos.join(', ')}.` };
  }
  let url: URL;
  try {
    url = new URL(srcRaw, pageHref);
  } catch {
    return { ok: false, error: 'El parámetro src no es una dirección válida.' };
  }
  const pagina = new URL(pageHref);
  const mismoOrigen = url.origin === pagina.origin;
  const local = esOrigenLocal(url);
  const permitido = ORIGENES_SRC.includes(url.origin) || local;
  if (!mismoOrigen && !permitido) {
    return { ok: false, error: `El origen ${url.origin} no está permitido para src.` };
  }
  if (local && url.protocol !== 'http:' && url.protocol !== 'https:') {
    return { ok: false, error: 'El src local debe usar http o https.' };
  }
  if (!mismoOrigen && !local && url.protocol !== 'https:') {
    return { ok: false, error: 'El src remoto debe usar https.' };
  }
  return { ok: true, kind, src: url.href };
}

/** Descarga el JSON del diagrama. Lanza un `Error` con mensaje legible si no se puede o no es un objeto. */
export async function cargarDocumento(src: string, descargar: typeof fetch = fetch): Promise<Record<string, unknown> | unknown[]> {
  let res: Response;
  try {
    res = await descargar(src, { credentials: 'omit' });
  } catch {
    throw new Error('No se pudo descargar el JSON del diagrama (sin conexión o bloqueado).');
  }
  if (!res.ok) throw new Error(`No se pudo descargar el JSON del diagrama (HTTP ${res.status}).`);
  let doc: unknown;
  try {
    doc = await res.json();
  } catch {
    throw new Error('El archivo de src no es JSON válido.');
  }
  if (!doc || typeof doc !== 'object') {
    throw new Error('El JSON del diagrama debe ser un objeto o una lista.');
  }
  return doc as Record<string, unknown> | unknown[];
}
