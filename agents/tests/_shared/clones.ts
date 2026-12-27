// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
/**
 * clones.ts — el espejo local del CDN para las pruebas e2e (UNA sola implementación).
 *
 * Las páginas del kit se sirven con el pin del CDN (jsDelivr). Cuando la máquina NO tiene red (o el
 * CDN no responde), la prueba sirve el MISMO contenido desde el clon local del repo, en el SHA
 * pineado (el contenido de un SHA es inmutable) y, si ese SHA no está en el clon, desde el HEAD del
 * clon (lo que hay en la máquina). La prueba sigue siendo la misma: solo cambia de dónde sale el byte.
 *
 *   - Kit: `Jeff-Aporta/is-webcomponents` (el loader, el catálogo del gateway y el núcleo).
 *   - Plugins: `iswc-ui-kit` (los controles del kit) y `iswc-data-kit` (este repo).
 *   - DER: `Jeff-Aporta/DER` (el motor de navegador).
 */
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Dónde puede estar el clon local de cada repo del ecosistema. */
// El clon del monorepo (`base/`), la raíz de transversales en este PC (DER vive en `transversales/der`) y las rutas fijas del VPS y del PC: un worktree fuera del monorepo también los encuentra.
export const CANDIDATOS = [fileURLToPath(new URL('../../../../', import.meta.url)), fileURLToPath(new URL('../../../../../../', import.meta.url)), '/root/work/transversales/iswc-full/base/', '/root/work/transversales/', 'D:/VPS/transversales/iswc-full/base/', 'D:/VPS/transversales/'];

/** El primer clon local que existe (con la carpeta al final). */
export const primerClone = (sufijo: string): string | null => {
  for (const raiz of CANDIDATOS) {
    const dir = raiz + sufijo;
    if (existsSync(dir)) return dir;
  }
  return null;
};

export const CLON_KIT = primerClone('is-webcomponents/');
export const CLON_DER = primerClone('der/');
export const CLON_UI = primerClone('iswc-ui-kit/');
export const CLON_DATA = primerClone('iswc-data-kit/');

/** Hay clon local del kit: las pruebas pueden correr sin red. */
export const hayClones = !!CLON_KIT;

/** Lo ya leido de cada clon: el contenido de un SHA no cambia, y un proceso de git por peticion ahoga la maquina. */
const READ = new Map<string, Promise<string | null>>();

/** El contenido de un fichero en un SHA, del clon local (sin red). */
export function gitShow(repo: string, sha: string, ruta: string): Promise<string | null> {
  const key = `${repo}|${sha}|${ruta}`;
  let content = READ.get(key);
  if (!content) {
    content = readFromGit(repo, sha, ruta);
    READ.set(key, content);
  }
  return content;
}

/** La lectura de verdad: un proceso de git. */
async function readFromGit(repo: string, sha: string, ruta: string): Promise<string | null> {
  if (!repo) return null;
  try {
    const salida = await new Deno.Command('git', { args: ['-C', repo, 'show', `${sha}:${ruta}`], stdout: 'piped', stderr: 'null' }).output();
    if (!salida.success) return null;
    return new TextDecoder().decode(salida.stdout);
  } catch {
    return null;
  }
}

/**
 * El contenido de un fichero de un repo del ecosistema, servido desde su clon local: en el SHA que pide la
 * URL y, si ese SHA no está en el clon, el HEAD del clon (lo que hay en la máquina).
 */
export async function servirDe(repo: string | null, sha: string, ruta: string): Promise<string | null> {
  if (!repo) return null;
  const enElSha = await gitShow(repo, sha, ruta);
  if (enElSha !== null) return enElSha;
  return gitShow(repo, 'HEAD', ruta);
}

/** El tipo de contenido de un fichero (el CDN lo sirve así). */
export const tipoDe = (ruta: string): string => {
  if (ruta.endsWith('.css')) return 'text/css';
  if (ruta.endsWith('.json')) return 'application/json';
  return 'text/javascript';
};

/** Los SHA pineados de una página (el del kit y el del motor de DER). */
export const shasDeLaPagina = (texto: string): { kit: string; der: string } => ({
  kit: texto.match(/is-webcomponents@([0-9a-f]{40})\//)?.[1] ?? '',
  der: texto.match(/DER@([0-9a-f]{40})\//)?.[1] ?? '',
});

/** El SHA del plugin de UI (los controles del kit): lo declara el registro de plugins del propio kit. */
export const shaDelPluginUi = async (shaKit: string): Promise<string> => {
  const texto = await gitShow(CLON_KIT ?? '', shaKit, 'dist/cdn/plugins.json');
  try {
    const lista = JSON.parse(texto ?? '') as { plugins: { app: string; sha: string }[] };
    return lista.plugins.find((p) => p.app === 'iswc-ui-kit')?.sha ?? '';
  } catch {
    return '';
  }
};

/** Un clon por nombre de repo (para servir una URL del CDN). */
const clonDe = (repo: string): string | null => {
  if (repo === 'is-webcomponents') return CLON_KIT;
  if (repo === 'iswc-ui-kit') return CLON_UI;
  if (repo === 'iswc-data-kit') return CLON_DATA;
  if (repo === 'DER') return CLON_DER;
  return null;
};

/**
 * Enruta en el navegador las peticiones del CDN al clon local: el loader del kit construye las URLs de
 * los plugins en tiempo de ejecución, así que reescribir el HTML no basta.
 */
export async function enrutarCdn(pagina: { route: (patron: string, manejador: (ruta: any) => Promise<void>) => Promise<unknown> }): Promise<void> {
  await pagina.route('https://**/*', async (ruta: any) => {
    const url = ruta.request().url();
    const jsdelivr = url.match(/^https:\/\/cdn\.jsdelivr\.net\/gh\/([^/]+)\/([^@/]+)@([0-9a-f]{40})\/(.*)$/);
    const githack = url.match(/^https:\/\/raw\.githack\.com\/([^/]+)\/([^/]+)@([0-9a-f]{40})\/(.*)$/);
    const encaja = jsdelivr ?? githack;
    if (!encaja) {
      await ruta.continue();
      return;
    }
    const repo = encaja[2]!;
    const sha = encaja[3]!;
    // La query (`?v=...`) no es parte del fichero: sin quitarla, `git show` la toma como comodín y devuelve
    // un cuerpo VACÍO (el módulo se carga vacío y el componente no se registra).
    const resto = encaja[4]!.split('?')[0] ?? '';
    // En el CDN del kit, `dist/cdn/` es la raíz publicada: el clon la tiene en `dist/cdn/`.
    const rutaLocal = repo === 'DER' || /^(dist\/cdn|src)\//.test(resto) ? resto : `dist/cdn/${resto}`;
    const cuerpo = await servirDe(clonDe(repo), sha, rutaLocal);
    if (cuerpo === null) {
      await ruta.abort();
      return;
    }
    await ruta.fulfill({ body: cuerpo, contentType: tipoDe(rutaLocal) });
  });
}

/** Lo que tarda en llegar el kit con la máquina cargada: la página se destapa sola a los 6 s, llegue o no. */
const KIT_TIMEOUT = 150_000;

/** Espera a que la página esté lista Y la etiqueta definida. No falla si no llega: lo dice quien mira la etiqueta. */
export async function waitForKit(page: { waitForFunction(fn: (tag: string) => boolean, arg: string, options: { timeout: number }): Promise<unknown> }, tag: string): Promise<void> {
  await page.waitForFunction((name) => document.documentElement.hasAttribute('data-app-ready') && !!customElements.get(name), tag, { timeout: KIT_TIMEOUT }).catch(() => {});
}

/** El kit no llegó. Con los clones al lado no hay red a la que culpar: es un fallo. Sin ellos, la prueba se salta. */
export function withoutKit(saltar: (motivo: string) => void): void {
  if (hayClones) throw new Error('el kit está en el clon local y no terminó de cargar');
  saltar('el kit no se pudo cargar (sin red hacia el CDN)');
}
