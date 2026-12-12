// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
/**
 * trace-log-webhook.test.ts — e2e de la bitácora de webhooks del componente (`iswc-trace-log`).
 *
 *   W-E2E-TRC-01  la bitácora muestra la carga útil del webhook.
 *   W-E2E-TRC-02  la bitácora muestra el resultado del webhook (el estado HTTP y su cuerpo).
 *
 * La página es la vista aislada del componente (`view/trace-log/index.html`): sus datos los siembra el motor
 * de navegador de DER (IndexedDB, con `localStorage` como respaldo), por CDN con el SHA pineado.
 *
 * El kit y el motor de DER llegan por CDN. Sin red, la prueba los sirve desde el clon local del repo
 * (`is-webcomponents` y `der`): si no hay clon local ni red, la prueba se salta con aviso (no es un fallo
 * del código).
 */
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import { serveDir } from '@std/http/file-server';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { cerrarChromium, hayNavegadorDePruebas, lanzarChromium } from '../_shared/navegador.ts';

const raizRepo = fileURLToPath(new URL('../../../', import.meta.url));
/** Los clones locales (kit y motor de DER): con ellos la prueba funciona sin red. */
const CANDIDATOS = [fileURLToPath(new URL('../../../../', import.meta.url)), '/root/work/transversales/iswc-full/base/', '/root/work/transversales/'];
const primerClone = (sufijo: string): string | null => {
  for (const raiz of CANDIDATOS) {
    const dir = raiz + sufijo;
    if (existsSync(dir)) return dir;
  }
  return null;
};
const CLON_KIT = primerClone('is-webcomponents/');
const CLON_DER = primerClone('der/');
const CLON_UI = primerClone('iswc-ui-kit/');

/** El contenido de un fichero en el SHA pineado, servido desde el clon local (sin red). */
async function gitShow(repo: string, sha: string, ruta: string): Promise<string | null> {
  try {
    const salida = await new Deno.Command('git', { args: ['-C', repo, 'show', `${sha}:${ruta}`], stdout: 'piped', stderr: 'null' }).output();
    if (!salida.success) return null;
    return new TextDecoder().decode(salida.stdout);
  } catch {
    return null;
  }
}

/** Timeout de estas pruebas: Edge real y la carga del kit. */
const TIMEOUT_E2E = 240_000;

/** Sirve la carpeta indicada en un puerto libre y devuelve su URL base. */
async function servir(carpeta: string): Promise<{ base: string; apagar: () => Promise<void> }> {
  const ac = new AbortController();
  const srv = Deno.serve({ port: 0, hostname: '127.0.0.1', signal: ac.signal, onListen: () => {} }, (req) =>
    serveDir(req, { fsRoot: carpeta, quiet: true })
  );
  const puerto = (srv.addr as Deno.NetAddr).port;
  return { base: `http://127.0.0.1:${puerto}/`, apagar: async () => { ac.abort(); await srv.finished; } };
}

const hayEdge = await hayNavegadorDePruebas();

/** El SHA pineado del kit y el del motor de DER: los saca del import map de la propia vista. */
const pagina = await Deno.readTextFile(raizRepo + 'view/trace-log/index.html').catch(() => '');
const SHA_KIT = pagina.match(/is-webcomponents@([0-9a-f]{40})\//)?.[1] ?? '';
const SHA_DER = pagina.match(/DER@([0-9a-f]{40})\//)?.[1] ?? '';
/** El SHA del plugin de UI (los controles del kit): lo declara el registro de plugins del propio kit. */
const registro = await gitShow(CLON_KIT ?? '', SHA_KIT, 'dist/cdn/plugins.json').then((t) => t ?? '').catch(() => '');
const SHA_UI = (() => {
  try {
    const lista = JSON.parse(registro) as { plugins: { app: string; sha: string }[] };
    return lista.plugins.find((p) => p.app === 'iswc-ui-kit')?.sha ?? '';
  } catch {
    return '';
  }
})();
const hayClones = !!CLON_KIT && !!CLON_DER && !!CLON_UI && SHA_KIT !== '' && SHA_DER !== '' && SHA_UI !== '';

/** Abre la vista de la bitácora (el plugin local y el kit por CDN o por el clon local). */
async function abrirVista(browser: Awaited<ReturnType<typeof lanzarChromium>>) {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const errores: string[] = [];
  page.on('pageerror', (e) => errores.push(String(e).slice(0, 200)));
  page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text().slice(0, 200)); });
  // El kit, el plugin de UI y el motor de DER llegan por CDN: con el clon local se sirven en su SHA pineado (sin red).
  if (hayClones) {
    await page.route('https://**/*', async (ruta) => {
      const url = ruta.request().url();
      if (!/cdn\.jsdelivr\.net|raw\.githack\.com/.test(url)) { await ruta.continue(); return; }
      const casa = (patron: RegExp, repo: string, sha: string, prefijo: string): { repo: string; sha: string; ruta: string } | null => {
        const hallada = url.match(patron);
        return hallada && hallada[1] ? { repo, sha, ruta: prefijo + hallada[1] } : null;
      };
      const hallada =
        casa(new RegExp(`/is-webcomponents@${SHA_KIT}/dist/cdn/(.*)$`), CLON_KIT ?? '', SHA_KIT, 'dist/cdn/') ??
        casa(new RegExp(`/iswc-ui-kit/${SHA_UI}/dist/cdn/(.*)$`), CLON_UI ?? '', SHA_UI, 'dist/cdn/') ??
        casa(new RegExp(`/DER@${SHA_DER}/(.*)$`), CLON_DER ?? '', SHA_DER, '');
      if (!hallada) { await ruta.abort(); return; }
      const cuerpo = await gitShow(hallada.repo, hallada.sha, hallada.ruta);
      if (cuerpo === null) { await ruta.abort(); return; }
      const tipo = hallada.ruta.endsWith('.css') ? 'text/css' : hallada.ruta.endsWith('.json') ? 'application/json' : 'text/javascript';
      await ruta.fulfill({ body: cuerpo, contentType: tipo });
    });
  }
  const servidor = await servir(raizRepo);
  await page.goto(servidor.base + 'view/trace-log/index.html', { waitUntil: 'domcontentloaded' });
  const definido = await page
    .waitForFunction(() => document.querySelectorAll('iswc-trace-log').length >= 1 && (document.querySelector('iswc-trace-log')?.shadowRoot?.querySelectorAll('.evento').length ?? 0) >= 3, null, { timeout: 60_000 })
    .then(() => true)
    .catch(() => false);
  return { ctx, page, servidor, errores, definido };
}

/** El estado de la bitácora que necesita la prueba (desde la página). */
const ESTADO = () => {
  const traza = document.querySelector('iswc-trace-log');
  const sombra = (traza?.shadowRoot ?? null) as ShadowRoot | null;
  const eventos = [...(sombra?.querySelectorAll<HTMLElement>('.evento') ?? [])];
  const webhooks = eventos.filter((e) => e.getAttribute('data-tipo') === 'webhook');
  const bloque = (e: HTMLElement) => e.querySelector<HTMLElement>('.webhook');
  const rotulos = (e: HTMLElement) => [...(bloque(e)?.querySelectorAll<HTMLElement>('.rotulo') ?? [])].map((r) => r.textContent?.trim() ?? '');
  const textos = (e: HTMLElement) => [...(bloque(e)?.querySelectorAll<HTMLElement>('pre') ?? [])].map((p) => p.textContent ?? '');
  const linea = (e: HTMLElement) => bloque(e)?.querySelector<HTMLElement>('.linea')?.textContent?.trim() ?? '';
  const insignia = (e: HTMLElement) => e.querySelector('iswc-badge')?.textContent?.trim() ?? '';
  return {
    total: eventos.length,
    webhooks: webhooks.length,
    pasos: eventos.filter((e) => e.getAttribute('data-tipo') === 'paso').length,
    rotulos: webhooks.map(rotulos),
    cargas: webhooks.map((e) => textos(e)[0] ?? ''),
    resultados: webhooks.map((e) => textos(e)[1] ?? ''),
    lineas: webhooks.map(linea),
    estados: webhooks.map(insignia),
    resumen: sombra?.querySelector<HTMLElement>('.resumen')?.textContent?.trim() ?? '',
  };
};

export default definirPruebas([
  {
    nombre: 'W-E2E-TRC-01 la bitacora muestra la carga util del webhook',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect, saltar, diag }) {
      if (!hayEdge) { saltar('sin Edge en esta maquina'); return; }
      if (!hayClones) { saltar('sin el clon local del kit y del motor de DER (y sin red hacia el CDN)'); return; }
      const browser = await lanzarChromium();
      try {
        const { ctx, page, servidor, errores, definido } = await abrirVista(browser);
        try {
          if (!definido) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
          const estado = await page.evaluate(ESTADO) as ReturnType<typeof ESTADO>;
          expect('la bitacora tiene los eventos sembrados', estado.total >= 4, `eventos: ${estado.total}`);
          expect('hay tres webhooks', estado.webhooks === 3, `webhooks: ${estado.webhooks}`);
          expect('cada webhook rotula su carga util', estado.rotulos.every((r) => r.includes('Carga útil')), `rotulos: ${estado.rotulos.join(' | ')}`);
          expect('la carga util del webhook aceptado trae el pedido', estado.cargas[0]?.includes('A-1042') === true, `carga: ${estado.cargas[0]}`);
          expect('la carga util del webhook rechazado trae la tarjeta', estado.cargas[1]?.includes('4242') === true, `carga: ${estado.cargas[1]}`);
          expect('el paso normal no lleva carga util', estado.pasos === 1, `pasos: ${estado.pasos}`);
        } finally {
          await ctx.close();
          await servidor.apagar();
        }
      } finally {
        await cerrarChromium(browser);
      }
    },
  },
  {
    nombre: 'W-E2E-TRC-02 la bitacora muestra el resultado del webhook',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect, saltar, diag }) {
      if (!hayEdge) { saltar('sin Edge en esta maquina'); return; }
      if (!hayClones) { saltar('sin el clon local del kit y del motor de DER (y sin red hacia el CDN)'); return; }
      const browser = await lanzarChromium();
      try {
        const { ctx, page, servidor, errores, definido } = await abrirVista(browser);
        try {
          if (!definido) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
          const estado = await page.evaluate(ESTADO) as ReturnType<typeof ESTADO>;
          expect('cada webhook rotula su resultado', estado.rotulos.every((r) => r.includes('Resultado')), `rotulos: ${estado.rotulos.join(' | ')}`);
          expect('el webhook aceptado muestra el estado 200', estado.estados[0] === '200', `estado: ${estado.estados[0]}`);
          expect('el webhook rechazado muestra el estado 422', estado.estados[1] === '422', `estado: ${estado.estados[1]}`);
          expect('el resultado dice el estado HTTP', estado.lineas[0]?.includes('HTTP 200') === true, `linea: ${estado.lineas[0]}`);
          expect('el cuerpo de la respuesta viene en el resultado', estado.resultados[0]?.includes('evt_91') === true, `resultado: ${estado.resultados[0]}`);
          expect('el webhook sin cuerpo no inventa un cuerpo', estado.resultados[2] === '', `resultado: ${estado.resultados[2]}`);
        } finally {
          await ctx.close();
          await servidor.apagar();
        }
      } finally {
        await cerrarChromium(browser);
      }
    },
  },
]);
