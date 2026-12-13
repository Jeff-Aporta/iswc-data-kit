// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * harness.ts — Stagehand estándar de las apps iswc (UI como caja negra, DETERMINISTA).
 *
 * El gate no usa `act()`/`extract()` (LLM): opera la página con utilidades que atraviesan shadow
 * roots, porque el locator de Stagehand no los atraviesa. Lo que no es UI (API, datos) se verifica
 * con los controladores de cliente de la app, nunca con `fetch` a mano.
 *
 * Uso en `tests/e2e/<NN>.<tema>.test.ts`:
 *
 *   import { definirPruebas } from '../../../../src/vendor/iswc-base/tools/pruebas.ts';
 *   import { abrir, enSombra } from '../../../scripts/gate/e2e/harness.ts';
 *   let s: Awaited<ReturnType<typeof abrir>>;
 *   export default definirPruebas([
 *     { nombre: 'bienvenida W-CAT-02 título', categoria: 'what', async correr({ expect }) {
 *       expect('título', (await enSombra(s.page, ['iswdt-app', 'iswdt-hola', '#titulo', 'h1'], 'text')) === 'Hola mundo');
 *       expect('sin errores de consola', s.errores().length === 0, s.errores().join(' | '));
 *     } },
 *   ], { antes: async () => { s = await abrir('index.html'); }, despues: async () => { await s?.cerrar(); } });
 *
 * Reglas: cada prueba afirma algo o se salta con motivo (nunca un verde vacío); se limpia lo que se
 * crea; credenciales fuera del repo (falta = salto con motivo).
 */
import { localBrowser, Stagehand } from '@browserbasehq/stagehand';
import { chromium } from 'playwright';
import { type CredencialesMiniMax, crearGeneradorMiniMax } from './minimax.ts';

/** Edge del sistema: Stagehand buscaría el Chrome del usuario si no se le da ruta (regla: siempre Edge). */
const RUTAS_EDGE = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/microsoft-edge',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
];
const rutaEdge = (): string | undefined => RUTAS_EDGE.find((r) => { try { return Deno.statSync(r).isFile; } catch { return false; } });

type Pagina = {
  goto(url: string, o?: { waitUntil?: string }): Promise<unknown>;
  evaluate<T, A>(fn: (a: A) => T, arg: A): Promise<T>;
  on(evento: string, fn: (m: { type(): string; text(): string }) => void): void;
};

/**
 * ¿El CDN del kit lo sirve un ESPEJO LOCAL (resuelve a 127.0.0.1)? Entonces el navegador necesita la
 * excepción de su certificado: Chromium no usa el almacén del sistema y, sin la excepción, la página
 * de prueba se queda en blanco (`ERR_CERT_AUTHORITY_INVALID`). Con el CDN de verdad, nada cambia.
 */
const esEspejoLocal = async (): Promise<boolean> => {
  const url = Deno.env.get('E2E_ESPEJO_CDN') ?? 'https://cdn.jsdelivr.net/';
  const host = url.replace(/^https?:\/\//, '').split('/')[0] ?? '';
  if (!host) return false;
  try {
    const direcciones = await Deno.resolveDns(host, 'A');
    return direcciones.some((a) => a === '127.0.0.1' || a === '::1');
  } catch {
    return false;
  }
};

/**
 * Abre la ruta (relativa a la raíz de la app) y espera a que el arranque marque `data-app-ready`.
 * `llm`: credenciales de `credencialesMiniMax()` para usar `stagehand.act()`/`extract()` (fuera del gate).
 */
export async function abrir(ruta = 'index.html', opciones: { llm?: CredencialesMiniMax } = {}) {
  const base = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
  const args = (await esEspejoLocal()) ? ['--ignore-certificate-errors'] : [];
  const headless = Deno.env.get('E2E_HEADLESS') !== 'false';
  // El gate NO usa act()/extract(): opera la pagina con sus utilidades (que atraviesan shadow roots).
  // Por eso el navegador es el de Playwright (como el resto de las cajas negras) y Stagehand solo se
  // adjunta cuando hay LLM. Stagehand 4.1 inicializa un cliente de modelo al arrancar: en una maquina
  // sin salida a Internet se queda 60 s esperando y la caja negra queda ROJA por el entorno, no por el
  // codigo. Con `llm`, el modelo es MiniMax con la clave de dev-token.json.
  const navegador = opciones.llm
    ? await localBrowser.launch({ headless, executablePath: rutaEdge(), args })
    : await chromium.launch({ headless, executablePath: rutaEdge(), args });
  const stagehand = opciones.llm
    ? await Stagehand.create({
      browser: navegador,
      model: { generate: crearGeneradorMiniMax(opciones.llm) },
      domSettleTimeoutMs: 600,
    } as Parameters<typeof Stagehand.create>[0])
    : undefined;
  // Playwright abre el navegador SIN contexto ni pagina: se crean si no hay.
  const contexto = 'contexts' in navegador
    ? (navegador.contexts()[0] ?? await navegador.newContext())
    : navegador.context;
  const paginas = contexto.pages();
  if (!paginas.length) paginas.push(await contexto.newPage());
  const [page] = paginas as unknown as Pagina[];
  if (!page) throw new Error('harness: el navegador no abrió página');
  const errores: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
  await page.goto(new URL(ruta, base).href, { waitUntil: 'load' });
  // La app marca `data-app-ready` al terminar el arranque (o a los 6 s por su watchdog).
  await esperar(page, () => document.documentElement.hasAttribute('data-app-ready'), 15_000);
  return {
    page,
    stagehand,
    errores: () => [...errores],
    cerrar: async () => {
      await stagehand?.close?.().catch(() => {});
      await navegador.close().catch(() => {});
    },
  };
}

/** Sondea `cond` en la página hasta que sea verdadera (timeout en ms). */
export async function esperar(page: Pagina, cond: () => boolean, timeoutMs = 10_000): Promise<void> {
  const fin = Date.now() + timeoutMs;
  while (Date.now() < fin) {
    if (await page.evaluate((c: string) => Boolean(new Function(`return (${c})()`)()), cond.toString())) return;
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`harness: no se cumplió en ${timeoutMs} ms: ${cond.toString().slice(0, 120)}`);
}

/**
 * Atraviesa shadow roots: `ruta` = selectores encadenados (cada uno dentro del shadow del anterior).
 * `que`: 'text' (textContent recortado) | 'existe' | 'click' (dispara click en el elemento).
 */
export function enSombra(page: Pagina, ruta: string[], que: 'text' | 'existe' | 'click' = 'existe'): Promise<string | boolean | null> {
  return page.evaluate(({ ruta, que }) => {
    let nodo: Element | null = null;
    let raiz: ParentNode = document;
    for (const sel of ruta) {
      nodo = raiz.querySelector(sel);
      if (!nodo) return que === 'existe' ? false : null;
      raiz = (nodo as Element & { shadowRoot: ShadowRoot | null }).shadowRoot ?? nodo;
    }
    if (que === 'click') {
      (nodo as HTMLElement).click();
      return true;
    }
    return que === 'text' ? (nodo?.textContent ?? '').trim() : true;
  }, { ruta, que });
}
