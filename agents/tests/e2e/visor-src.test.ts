// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
/**
 * visor-src.test.ts — e2e del visor de diagramas por URL (`view.html?kind=<kind>&src=<url del json>`).
 *
 *   W-E2E-SRC-01  por cada tipo, una URL con un JSON de ejemplo monta el componente con contenido.
 *   W-E2E-SRC-02  tipo inválido, src de origen no permitido o JSON roto: error legible y nada montado.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { serveDir } from '@std/http/file-server';
import type { Page } from 'playwright';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { DIAGRAM_KINDS } from '../../../src/js/diagrams/utils/diagram-studio.ts';
import { cerrarChromium, hayNavegadorDePruebas, lanzarChromium } from '../_shared/navegador.ts';
import { enrutarCdn, hayClones } from '../_shared/clones.ts';

const raizRepo = fileURLToPath(new URL('../../../', import.meta.url));
const hayEdge = await hayNavegadorDePruebas();
const TIMEOUT_E2E = 240_000;

/** Documento de ejemplo de un tipo: el `<script type="application/json">` de su ficha iswc-preview/v1 publicada. */
function muestraDe(preview: string): string {
  const ficha = JSON.parse(readFileSync(`${raizRepo}dist/cdn/js/components/iswd/vistas/iswd-${preview}`, 'utf8'));
  let hallado = '';
  const buscar = (n: unknown): void => {
    if (hallado || !n || typeof n !== 'object') return;
    const rec = n as Record<string, unknown>;
    const html = Array.isArray(rec.html) ? rec.html.filter((x) => typeof x === 'string').join('\n') : rec.html;
    if (typeof html === 'string') {
      const m = html.match(/<script type="application\/json">([\s\S]*?)<\/script>/i);
      if (m) { hallado = m[1] ?? ''; return; }
    }
    for (const v of Object.values(rec)) buscar(v);
  };
  buscar(ficha);
  return hallado;
}

async function servir(): Promise<{ base: string; apagar: () => Promise<void> }> {
  const ac = new AbortController();
  const srv = Deno.serve({ port: 0, hostname: '127.0.0.1', signal: ac.signal, onListen: () => {} }, (req) => {
    const m = new URL(req.url).pathname.match(/^\/__muestra\/([\w-]+)\.json$/);
    if (m) {
      const k = DIAGRAM_KINDS.find((x) => x.kind === m[1]);
      if (!k) return new Response('no', { status: 404 });
      return new Response(muestraDe(k.preview), { headers: { 'content-type': 'application/json' } });
    }
    if (new URL(req.url).pathname === '/__roto.json') return new Response('{no es json', { headers: { 'content-type': 'application/json' } });
    return serveDir(req, { fsRoot: raizRepo, quiet: true });
  });
  const puerto = (srv.addr as Deno.NetAddr).port;
  return { base: `http://127.0.0.1:${puerto}/`, apagar: async () => { ac.abort(); await srv.finished; } };
}

const VISOR = 'view/demo/estudio/view.html';

/** Abre el visor y espera a que monte el diagrama o muestre el error. */
async function abrir(page: Page, url: string): Promise<{ error: string; montado: string; contenido: number }> {
  if (hayClones) await enrutarCdn(page);
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(
    () => !!document.querySelector('.studio-error') || !!document.querySelector('.studio-stage > *'),
    null,
    { timeout: 90_000 },
  ).catch(() => {});
  return await page.evaluate(() => {
    const err = document.querySelector('.studio-error');
    const el = document.querySelector('.studio-stage > *') as HTMLElement | null;
    const raiz = el?.shadowRoot ?? el;
    return {
      error: err?.textContent ?? '',
      montado: el?.tagName.toLowerCase() ?? '',
      contenido: raiz ? raiz.querySelectorAll('svg *, canvas, g, rect, path, text, .node').length : 0,
    };
  });
}

export default definirPruebas([
  {
    nombre: 'W-E2E-SRC-01 cada tipo monta su componente desde ?kind&src',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E * 4,
    async correr({ expect, saltar }) {
      if (!hayEdge) { saltar('sin Edge en esta maquina'); return; }
      const browser = await lanzarChromium();
      const srv = await servir();
      try {
        const ctx = await browser.newContext();
        for (const k of DIAGRAM_KINDS) {
          const page = await ctx.newPage();
          const r = await abrir(page, `${srv.base}${VISOR}?kind=${k.kind}&src=${encodeURIComponent(`${srv.base}__muestra/${k.kind}.json`)}`);
          expect(`${k.kind}: sin error`, r.error === '', r.error);
          expect(`${k.kind}: monta ${k.tag}`, r.montado === k.tag, `montado: «${r.montado}»`);
          expect(`${k.kind}: con contenido`, r.contenido > 0, 'el componente no pintó nada');
          await page.close();
        }
        await ctx.close();
      } finally {
        await srv.apagar();
        await cerrarChromium(browser);
      }
    },
  },
  {
    nombre: 'W-E2E-SRC-02 tipo o src invalidos muestran error y no montan nada',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect, saltar }) {
      if (!hayEdge) { saltar('sin Edge en esta maquina'); return; }
      const browser = await lanzarChromium();
      const srv = await servir();
      try {
        const ctx = await browser.newContext();
        const buenos = encodeURIComponent(`${srv.base}__muestra/flowchart.json`);
        const casos: [string, string][] = [
          ['tipo desconocido', `?kind=nada&src=${buenos}`],
          ['sin tipo', `?src=${buenos}`],
          ['origen no permitido', `?kind=flowchart&src=${encodeURIComponent('https://example.com/x.json')}`],
          ['protocolo no permitido', `?kind=flowchart&src=${encodeURIComponent('javascript:alert(1)')}`],
          ['src inexistente', `?kind=flowchart&src=${encodeURIComponent(`${srv.base}__muestra/no-existe.json`)}`],
          ['json roto', `?kind=flowchart&src=${encodeURIComponent(`${srv.base}__roto.json`)}`],
        ];
        for (const [nombre, query] of casos) {
          const page = await ctx.newPage();
          const r = await abrir(page, `${srv.base}${VISOR}${query}`);
          expect(`${nombre}: muestra error`, r.error.length > 0, 'no hay mensaje de error');
          expect(`${nombre}: no monta nada`, r.montado === '', `montado: «${r.montado}»`);
          await page.close();
        }
        await ctx.close();
      } finally {
        await srv.apagar();
        await cerrarChromium(browser);
      }
    },
  },
]);
