// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
/**
 * visor-src-local.test.ts — e2e del enlace «Interactivo» de una hoja de plugin de los docs servidos en local.
 *
 * El caso real (auditoría del 24-dic-2026): los docs de DER servidos en `http://localhost:4419` enlazan el visor
 * con `?kind=er&src=http://localhost:4419/...json` y el visor contestaba «El origen … no está permitido para src.»
 * porque la página del visor vive en otro origen. Aquí se reproduce igual: la hoja y el JSON del diagrama se sirven
 * en `localhost:<puerto>` y el visor en `127.0.0.1:<otro puerto>` (origen distinto).
 *
 *   W-E2E-SRC-LOCAL-01  el enlace «Interactivo» de la hoja abre el visor y el diagrama se dibuja, sin errores.
 *   W-E2E-SRC-LOCAL-02  un `src` de un origen ajeno (que no es local) sigue rechazado con su mensaje.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { serveDir } from '@std/http/file-server';
import type { Page } from 'playwright';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { cerrarChromium, hayNavegadorDePruebas, lanzarChromium } from '../_shared/navegador.ts';
import { enrutarCdn, hayClones } from '../_shared/clones.ts';

const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));
const hasBrowser = await hayNavegadorDePruebas();
const TIMEOUT_E2E = 240_000;
const VIEWER_PAGE = 'view/demo/estudio/view.html';

/** Muestra de ER: el `<script type="application/json">` de la ficha publicada del diagrama. */
function erSample(): string {
  const card = JSON.parse(readFileSync(`${repoRoot}dist/cdn/js/components/iswd/vistas/iswd-er-diagram.json`, 'utf8'));
  let found = '';
  const walk = (node: unknown): void => {
    if (found || !node || typeof node !== 'object') return;
    const rec = node as Record<string, unknown>;
    const html = Array.isArray(rec.html) ? rec.html.filter((x) => typeof x === 'string').join('\n') : rec.html;
    if (typeof html === 'string') {
      const m = html.match(/<script type="application\/json">([\s\S]*?)<\/script>/i);
      if (m) { found = m[1] ?? ''; return; }
    }
    for (const value of Object.values(rec)) walk(value);
  };
  walk(card);
  return found;
}

/** Servidor del visor: el repo entero (la página del visor y sus módulos ya construidos). */
async function serveViewer(): Promise<{ base: string; stop: () => Promise<void> }> {
  const ac = new AbortController();
  const srv = Deno.serve({ port: 0, hostname: '127.0.0.1', signal: ac.signal, onListen: () => {} }, (req) => {
    if (new URL(req.url).pathname === '/favicon.ico') return new Response(null, { status: 204 });
    return serveDir(req, { fsRoot: repoRoot, quiet: true });
  });
  const port = (srv.addr as Deno.NetAddr).port;
  return { base: `http://127.0.0.1:${port}/`, stop: async () => { ac.abort(); await srv.finished; } };
}

/** Servidor de los docs: la hoja del plugin (con el enlace «Interactivo») y el JSON del diagrama. */
async function serveDocs(viewerBase: string): Promise<{ base: string; stop: () => Promise<void> }> {
  const ac = new AbortController();
  let base = '';
  const srv = Deno.serve({ port: 0, hostname: 'localhost', signal: ac.signal, onListen: () => {} }, (req) => {
    const path = new URL(req.url).pathname;
    if (path === '/diagramas/plugin.json') {
      return new Response(erSample(), { headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' } });
    }
    if (path === '/hoja.html') {
      const href = `${viewerBase}${VIEWER_PAGE}?kind=er&src=${encodeURIComponent(`${base}diagramas/plugin.json`)}`;
      const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>Plugin · identidad</title>
</head>
<body>
<article>
<h1>Plugin de identidad</h1>
<p>El plugin <code>id-identity</code> define usuarios, roles y permisos.</p>
<p><a id="interactivo" href="${href}" target="_blank" rel="noopener">Interactivo</a></p>
</article>
</body>
</html>`;
      return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8' } });
    }
    return new Response('no', { status: 404 });
  });
  const port = (srv.addr as Deno.NetAddr).port;
  base = `http://localhost:${port}/`;
  return { base, stop: async () => { ac.abort(); await srv.finished; } };
}

/** Abre el visor y espera a que monte el diagrama o muestre el error. */
async function openViewer(page: Page, url: string): Promise<{ error: string; mounted: string; content: number }> {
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
    const root = el?.shadowRoot ?? el;
    return {
      error: err?.textContent ?? '',
      mounted: el?.tagName.toLowerCase() ?? '',
      content: root ? root.querySelectorAll('svg *, canvas, g, rect, path, text, .node').length : 0,
    };
  });
}

export default definirPruebas([
  {
    nombre: 'W-E2E-SRC-LOCAL-01 el enlace Interactivo de la hoja abre el visor y dibuja el diagrama',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect, saltar }) {
      if (!hasBrowser) { saltar('sin Edge en esta maquina'); return; }
      const browser = await lanzarChromium();
      const viewer = await serveViewer();
      const docs = await serveDocs(viewer.base);
      try {
        const ctx = await browser.newContext();
        const sheet = await ctx.newPage();
        await sheet.goto(`${docs.base}hoja.html`, { waitUntil: 'domcontentloaded' });
        const href = await sheet.getAttribute('#interactivo', 'href');
        const srcUrl = `${docs.base}diagramas/plugin.json`;
        expect('la hoja enlaza al visor con el src de los docs', !!href && href.includes('kind=er') && href.includes(encodeURIComponent(srcUrl)), `href: ${String(href)}`);
        const viewerPage = await ctx.newPage();
        const failures: string[] = [];
        const badResponses: string[] = [];
        viewerPage.on('pageerror', (e) => failures.push(String(e).slice(0, 200)));
        viewerPage.on('console', (m) => { if (m.type() === 'error') failures.push(m.text().slice(0, 200)); });
        viewerPage.on('response', (r) => { if (r.status() >= 400) badResponses.push(`${r.status()} ${r.url()}`); });
        const r = await openViewer(viewerPage, String(href));
        expect('el visor no muestra error', r.error === '', r.error);
        expect('monta el diagrama ER', r.mounted === 'iswd-er-diagram', `montado: «${r.mounted}»`);
        expect('el diagrama pinta contenido', r.content > 0, 'el componente no pintó nada');
        expect('la pagina no da errores', failures.length === 0, `${failures.join(' | ')} · respuestas 4xx/5xx: ${badResponses.join(' | ')}`);
        await ctx.close();
      } finally {
        await docs.stop();
        await viewer.stop();
        await cerrarChromium(browser);
      }
    },
  },
  {
    nombre: 'W-E2E-SRC-LOCAL-02 un src de un origen ajeno sigue rechazado',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect, saltar }) {
      if (!hasBrowser) { saltar('sin Edge en esta maquina'); return; }
      const browser = await lanzarChromium();
      const viewer = await serveViewer();
      try {
        const ctx = await browser.newContext();
        const page = await ctx.newPage();
        const src = encodeURIComponent('https://example.com/x.json');
        const r = await openViewer(page, `${viewer.base}${VIEWER_PAGE}?kind=er&src=${src}`);
        expect('muestra el error del origen', r.error.includes('no está permitido para src'), `error: «${r.error}»`);
        expect('no monta nada', r.mounted === '', `montado: «${r.mounted}»`);
        await ctx.close();
      } finally {
        await viewer.stop();
        await cerrarChromium(browser);
      }
    },
  },
]);
