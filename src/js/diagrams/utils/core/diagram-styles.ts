// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * diagram-styles.ts — Estilos de diagrama con carga diferida.
 *
 * El consumidor no define temas a mano: elige un estilo por atributo.
 *
 *   <iswd-component-diagram diagram-style="paradigm"></iswd-component-diagram>
 *
 * Un estilo es un paquete de temas JSON, uno por tipo de diagrama (`er`,
 * `component`, `class`, `sequence`, `flowchart`), y se descarga una sola vez, la
 * primera vez que un diagrama lo pide. Así los estilos no viajan dentro de cada
 * bundle: el de paradigm se carga junto (sus cinco temas) y un estilo nuevo es
 * otra carga.
 *
 * El nombre canónico del estilo visual de los diagramas es `paradigm` (el de Visual
 * Paradigm, S-D7 del kit). El nombre viejo `insoft` sigue valiendo por alias
 * deprecado: resuelve al mismo estilo y avisa por consola. `iswc` (el nombre
 * interno de antes) también resuelve al mismo estilo, sin aviso.
 *
 * API pública:
 *   registerStyleDiagram({ miEstilo: ['https://…/mi-er.json', '…/mi-clases.json'] })
 *     — para librerías de estilos: registra archivos bajo un nombre.
 *   canonicoEstilo(nombre) — el nombre canónico de un estilo (alias resueltos).
 *
 * Interno (no es API del consumidor):
 *   loadStylesDiagram(nombre) — lo llama DiagramElementBase antes de
 *     renderizar cuando el host trae `diagram-style`.
 *   styleThemeFor(nombre, tipo) — el tema ya cargado para un tipo.
 */
import { registerErTheme } from './theme.js';
import type { ErThemeJson } from '../../../consts/schemas/theme.schemas.js';
import { ErThemeJsonSchema } from '../../../consts/schemas/theme.schemas.js';
import type { DiagramStyleKind, DiagramStyleRegistry, DiagramStyleStore } from '../../../consts/schemas/diagram-styles.schemas.js';

const GLOBAL_KEY = '__iswcDiagramStyles';
const raiz = globalThis as typeof globalThis & { [GLOBAL_KEY]?: DiagramStyleStore };
const STORE: DiagramStyleStore = raiz[GLOBAL_KEY] ??= { archivos: new Map(), cargas: new Map(), temas: new Map() };
const ARCHIVOS = STORE.archivos;
const CARGAS = STORE.cargas;
const TEMAS = STORE.temas;

/** Normaliza el nombre del estilo (a minúsculas, sin espacios). */
function clave(nombre: string): string {
  return String(nombre ?? '').trim().toLowerCase();
}

/**
 * Alias de estilo → nombre canónico (S-D7 del kit). `insoft` es el nombre viejo
 * que piden los consumidores: sigue valiendo, pero AVISA (se retira en la
 * próxima mayor). `iswc` fue el nombre interno del mismo estilo: resuelve en
 * silencio.
 */
const ALIAS_ESTILO: Record<string, string> = {
  insoft: 'paradigm',
  iswc: 'paradigm',
};

/** Los alias que avisan por consola (los que pidió un consumidor de fuera). */
const ALIAS_QUE_AVISAN = new Set(['insoft']);

/**
 * Nombre canónico de un estilo: `insoft`/`iswc` → `paradigm`. Un nombre que no
 * es alias se devuelve tal cual (minúsculas, sin espacios).
 */
export function canonicalStyle(nombre: string): string {
  const k = clave(nombre);
  const destino = ALIAS_ESTILO[k];
  if (!destino) return k;
  if (ALIAS_QUE_AVISAN.has(k)) {
    console.warn(
      `[iswc-diagrams] el estilo "${k}" está deprecado: usa "${destino}" (el estilo de Visual Paradigm). ` +
        `El alias "${k}" → "${destino}" se quita en la próxima mayor.`,
    );
  }
  return destino;
}

/**
 * Registra estilos: `{ nombre: [archivos] }`. Las rutas relativas se
 * resuelven contra `base` (por defecto, la ubicación de este módulo). Volver
 * a registrar un nombre reemplaza sus archivos y descarta la carga previa.
 */
export function registerStyleDiagram(registro: DiagramStyleRegistry, base: string | URL = import.meta.url): void {
  for (const [nombre, archivos] of Object.entries(registro)) {
    const k = clave(nombre);
    if (!k || !Array.isArray(archivos) || !archivos.length) continue;
    ARCHIVOS.set(k, archivos.map((a) => new URL(a, base).href));
    CARGAS.delete(k);
    TEMAS.delete(k);
  }
}

/** Estilos registrados (cargados o no). */
export function listStylesDiagram(): string[] {
  return [...ARCHIVOS.keys()];
}

/** true si el estilo ya terminó de cargar. */
export function isStyleDiagramLoaded(nombre: string): boolean {
  return TEMAS.has(canonicalStyle(nombre));
}

/**
 * Interno: descarga (una sola vez) los temas de un estilo y los registra.
 * Un estilo desconocido resuelve sin error: el diagrama se pinta con su
 * tema por defecto en vez de quedarse vacío.
 */
export function loadStylesDiagram(nombre: string): Promise<void> {
  const k = canonicalStyle(nombre);
  const enCurso = CARGAS.get(k);
  if (enCurso) return enCurso;
  const archivos = ARCHIVOS.get(k);
  if (!archivos) return Promise.resolve();
  const carga = (async () => {
    const temas = await Promise.all(archivos.map(async (url) => {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`diagram-style "${k}": ${url} → HTTP ${res.status}`);
      // Validado: un JSON de tema mal formado falla aquí con su ruta, no al pintar.
      return ErThemeJsonSchema.passthrough().parse(await res.json());
    }));
    const porTipo = new Map<DiagramStyleKind, ErThemeJson>();
    for (const t of temas) {
      registerErTheme(t);
      if (t.kind) porTipo.set(t.kind, t);
    }
    TEMAS.set(k, porTipo);
  })();
  // Una carga fallida no queda cacheada: el siguiente render reintenta.
  carga.catch(() => CARGAS.delete(k));
  CARGAS.set(k, carga);
  return carga;
}

/** Interno: tema cargado de `estilo` para el tipo de diagrama, o null. */
export function styleThemeFor(estilo: string | null | undefined, tipo: DiagramStyleKind): ErThemeJson | null {
  if (!estilo) return null;
  const t = TEMAS.get(canonicalStyle(estilo))?.get(tipo);
  if (t) registerErTheme(t); // registro local del bundle que lo pide
  return t ?? null;
}

/**
 * Nombre del estilo que pide un host: `diagram-style`, o el atributo
 * heredado `theme` (`paradigm` / `paradigm-cd` → estilo `paradigm`; los
 * alias viejos `insoft` / `iswc` resuelven al mismo estilo).
 */
export function hostStyleName(host: Element): string | null {
  const explicito = host.getAttribute('diagram-style');
  if (explicito) return canonicalStyle(explicito);
  const legado = host.getAttribute('theme');
  if (!legado) return null;
  const k = canonicalStyle(clave(legado).replace(/-(cd|class|er)$/, ''));
  return ARCHIVOS.has(k) ? k : null;
}

// Estilo paradigm: los temas en una sola carga. Viven junto a este módulo (`utils/themes/`): el build del plugin los copia a
// `dist/cdn/js/diagrams/utils/themes/` y `import.meta.url` (publicado o fuente) apunta siempre a ese lugar. Solo se
// registra si nadie lo hizo antes (otro bundle, o una librería que lo reemplazó).
const BASE_TEMAS = import.meta.url;
if (!ARCHIVOS.has('paradigm')) registerStyleDiagram({
  paradigm: ['../themes/paradigm.json', '../themes/paradigm-cd.json', '../themes/paradigm-class.json', '../themes/paradigm-seq.json', '../themes/paradigm-flow.json'],
}, BASE_TEMAS);

// ── oklch ── (vive en el kit: `core/oklch`; los diagramas y las pruebas de paleta lo comparten)
export { hexToOklch, oklchToHex, rotarTono, ANGULO_AUREO } from '@jeff-aporta/iswc-base/core/oklch.min.mjs';
