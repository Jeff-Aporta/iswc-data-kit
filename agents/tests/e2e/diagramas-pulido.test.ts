// @contexto INDICE.md · agents/tests/diagramas/README.md
/**
 * diagramas-pulido.test.ts — e2e en Edge headless del pulido de los diagramas en páginas con muchos de ellos.
 *
 *   W-DG-TIP-01    el tooltip cerca del borde derecho se voltea y queda COMPLETO dentro del viewport, aunque el
 *                  contenedor del diagrama recorte (`overflow: hidden`).
 *   W-DG-HOVER-02  el nodo bajo el cursor queda a opacidad 1 (también uno con un diagrama incrustado y sin
 *                  descripción, como «VentasClient» en la ruta ilustrada); los demás se atenúan.
 *   W-DG-VIS-01    la animación corre solo en los diagramas visibles: fuera de pantalla se pausan, y un panel
 *                  oculto (display:none) no se pinta hasta mostrarse.
 *   W-DG-SVG-01    Ctrl+clic abre una pestaña nueva con el SVG (image/svg+xml); `toSvg()`, `svgUrl()` y
 *                  `viewerUrl()` existen y el SVG es autocontenido.
 *   W-DG-VISOR-01  el visor por URL (`view/diagrama/?d=…`) monta el diagrama interactivo; un tag fuera de la
 *                  lista blanca o un `d` corrupto dan un error visible.
 *   W-DG-STATIC-01 `render="svg"` deja un `<a href=visor?d=…><img></a>` sin lienzo vivo; la segunda carga sale de
 *                  la caché (no renderiza).
 *
 * Necesita el kit por CDN y Edge: sin ellos se salta con el motivo visible.
 */
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { serveDir } from '@std/http/file-server';
import { definirPruebas } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';
import { cerrarChromium, hayNavegadorDePruebas, lanzarChromium } from '../_shared/navegador.ts';
import { IMPORT_MAP_HOST } from '../_shared/import-map.ts';

const raizRepo = fileURLToPath(new URL('../../../', import.meta.url));
const hayEdge = await hayNavegadorDePruebas();
const TIMEOUT = 300_000;
const RUTA = JSON.parse(readFileSync(new URL('../fixtures/ruta-ilustrada-ventas.json', import.meta.url), 'utf8')) as unknown;
const FLUJO = { nodes: [{ id: 'a', label: 'Recibe', description: 'DESC-A larga '.repeat(6) }, { id: 'b', label: 'Valida' }, { id: 'c', label: 'Responde' }], edges: [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }] };

type Navegador = Awaited<ReturnType<typeof lanzarChromium>>;

async function servir(): Promise<{ base: string; apagar: () => Promise<void>; paginas: Map<string, string> }> {
  const ac = new AbortController();
  const paginas = new Map<string, string>();
  const srv = Deno.serve({ port: 0, hostname: '127.0.0.1', signal: ac.signal, onListen: () => {} }, (req) => {
    const pagina = paginas.get(new URL(req.url).pathname);
    if (pagina != null) return new Response(pagina, { headers: { 'content-type': 'text/html; charset=utf-8' } });
    return serveDir(req, { fsRoot: raizRepo, quiet: true });
  });
  const puerto = (srv.addr as Deno.NetAddr).port;
  return { base: `http://127.0.0.1:${puerto}/`, paginas, apagar: async () => { ac.abort(); await srv.finished; } };
}

/** Página con varios diagramas: `cuerpo` es HTML con `<iswd-*>`; `payloads` se asignan por id. */
function pagina(base: string, cuerpo: string, payloads: Record<string, unknown>, estilo = ''): string {
  const mapa = JSON.stringify({ imports: IMPORT_MAP_HOST });
  const tags = [...new Set([...cuerpo.matchAll(/<(iswd-[a-z-]+)/g)].map((m) => m[1]!))];
  return `<!doctype html><html data-theme="light"><head><meta charset="utf-8"><script type="importmap">${mapa}</script><style>html,body{margin:0;padding:8px;background:#fff}${estilo}</style></head><body>${cuerpo}<script type="module">
 try { for (const t of ${JSON.stringify(tags)}) { await import('${base}dist/cdn/js/components/iswd/vistas/' + t + '.min.mjs'); await customElements.whenDefined(t); }
 const P = ${JSON.stringify(payloads).replace(/</g, '\\u003c')}; for (const [id, p] of Object.entries(P)) document.getElementById(id).payload = p;
 window.__ok = true; } catch (e) { window.__err = String(e); window.__ok = true; }
</script></body></html>`;
}

async function abrir(browser: Navegador, srv: Awaited<ReturnType<typeof servir>>, nombre: string, html: string, ctxOpts: Record<string, unknown> = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1000, height: 700 }, reducedMotion: 'no-preference', ...ctxOpts });
  const page = await ctx.newPage();
  srv.paginas.set(`/__${nombre}.html`, html);
  await page.goto(`${srv.base}__${nombre}.html`);
  const listo = await page.waitForFunction('window.__ok === true', null, { timeout: 90_000 }).then(() => true).catch(() => false);
  const err = listo ? await page.evaluate('window.__err || null') as string | null : 'sin cargar';
  return { ctx, page, err };
}

const PINTADO = (id: string) => `(() => { const s = document.getElementById('${id}')?.shadowRoot?.querySelector('svg'); return !!s && s.childElementCount > 2; })()`;

export default definirPruebas([
  {
    nombre: 'W-DG-TIP-01 el tooltip cerca del borde derecho queda completo dentro del viewport (aunque el contenedor recorte)',
    categoria: 'what', timeoutMs: TIMEOUT,
    async correr({ expect, saltar }) {
      if (!hayEdge) { saltar('sin Edge en esta maquina'); return; }
      const browser = await lanzarChromium();
      const srv = await servir();
      try {
        const html = pagina(srv.base, '<div class="caja"><iswd-flowchart id="d"></iswd-flowchart></div>', { d: FLUJO },
          '.caja{position:absolute;right:0;top:40px;width:420px;overflow:hidden;transform:translateZ(0)} iswd-flowchart{display:block;width:420px}');
        const { ctx, page, err } = await abrir(browser, srv, 'tip', html);
        try {
          if (err === 'sin cargar') { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          await page.waitForFunction(PINTADO('d'), null, { timeout: 60_000 });
          const pt = await page.evaluate(`(() => { const t = document.getElementById('d').shadowRoot.querySelector('[data-node-id="a"] text'); const r = t.getBoundingClientRect(); return { x: r.right - 2, y: r.y + r.height / 2 }; })()`) as { x: number; y: number };
          await page.mouse.move(pt.x - 4, pt.y);
          await page.mouse.move(pt.x, pt.y);
          await page.waitForTimeout(300);
          const tip = await page.evaluate(`(() => { const t = document.getElementById('d').tooltipEl; const r = t.getBoundingClientRect(); const enCima = document.elementsFromPoint(r.x + 4, r.y + 4).length > 0; return { oculto: t.hidden, l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, vw: document.documentElement.clientWidth, vh: document.documentElement.clientHeight, popover: t.matches(':popover-open'), texto: t.textContent.slice(0, 20), enCima }; })()`) as Record<string, number | boolean | string>;
          expect('el tooltip se muestra', tip.oculto === false && String(tip.texto).includes('Recibe'), JSON.stringify(tip));
          expect('queda dentro del viewport por la derecha', (tip.r as number) <= (tip.vw as number), JSON.stringify(tip));
          expect('queda dentro del viewport por la izquierda', (tip.l as number) >= 0, JSON.stringify(tip));
          expect('se voltea a la izquierda del cursor', (tip.r as number) <= pt.x, JSON.stringify({ tip, pt }));
          expect('vive en la capa superior (no lo recorta el contenedor)', tip.popover === true, JSON.stringify(tip));
        } finally {
          await ctx.close();
        }
      } finally {
        await srv.apagar();
        await cerrarChromium(browser);
      }
    },
  },
  {
    nombre: 'W-DG-HOVER-02 el nodo con hover queda a opacidad 1 (también uno con diagrama incrustado y sin descripcion)',
    categoria: 'what', timeoutMs: TIMEOUT,
    async correr({ expect, saltar }) {
      if (!hayEdge) { saltar('sin Edge en esta maquina'); return; }
      const browser = await lanzarChromium();
      const srv = await servir();
      try {
        const html = pagina(srv.base, '<iswd-flowchart id="d" diagram-style="paradigm" color="viewer"></iswd-flowchart>', { d: RUTA }, 'iswd-flowchart{display:block;width:1400px}');
        const { ctx, page, err } = await abrir(browser, srv, 'hover', html, { viewport: { width: 1500, height: 1000 } });
        try {
          if (err === 'sin cargar') { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          await page.waitForFunction(PINTADO('d'), null, { timeout: 90_000 });
          await page.waitForTimeout(500);
          const objetivos = await page.evaluate(`(() => { const r = document.getElementById('d').shadowRoot; const out = []; for (const t of r.querySelectorAll('.flow-node text')) { const b = t.getBoundingClientRect(); if (b.width > 0) out.push({ x: b.x + b.width / 2, y: b.y + b.height / 2, txt: t.textContent }); } return out; })()`) as Array<{ x: number; y: number; txt: string }>;
          const incrustado = objetivos.find((o) => o.txt === 'VentasClient');
          expect('la ruta trae la clase incrustada VentasClient', !!incrustado, objetivos.map((o) => o.txt).slice(0, 30).join(','));
          for (const o of [incrustado, objetivos[0]].filter(Boolean) as typeof objetivos) {
            await page.mouse.move(o.x, o.y);
            await page.waitForTimeout(350);
            const op = await page.evaluate(`(() => { const r = document.getElementById('d').shadowRoot; const el = r.elementFromPoint(${o.x}, ${o.y}); const nodo = el?.closest('.flow-node:not(.flow-node .flow-node)') ?? [...r.querySelectorAll('.flow-node')].find((n) => n.contains(el)); let n = el, min = 1; while (n && n !== r) { if (n.nodeType === 1) min = Math.min(min, Number(getComputedStyle(n).opacity)); n = n.parentNode; } return { min, nodo: nodo?.getAttribute('class'), atenuados: r.querySelectorAll('.flow-node.iswc-dim').length }; })()`) as { min: number; nodo: string; atenuados: number };
            expect(`${o.txt}: el nodo bajo el cursor a opacidad 1`, op.min === 1, JSON.stringify(op));
            expect(`${o.txt}: los demás se atenúan`, op.atenuados > 0, JSON.stringify(op));
          }
        } finally {
          await ctx.close();
        }
      } finally {
        await srv.apagar();
        await cerrarChromium(browser);
      }
    },
  },
  {
    nombre: 'W-DG-VIS-01 la animacion corre solo en diagramas visibles; un panel oculto no se pinta hasta mostrarse',
    categoria: 'what', timeoutMs: TIMEOUT,
    async correr({ expect, saltar }) {
      if (!hayEdge) { saltar('sin Edge en esta maquina'); return; }
      const browser = await lanzarChromium();
      const srv = await servir();
      try {
        const html = pagina(srv.base, '<iswd-flowchart id="v"></iswd-flowchart><div style="height:3000px"></div><iswd-flowchart id="f"></iswd-flowchart><div id="panel" hidden><iswd-flowchart id="h"></iswd-flowchart></div>',
          { v: FLUJO, f: FLUJO, h: FLUJO }, 'iswd-flowchart{display:block;width:700px}');
        const { ctx, page, err } = await abrir(browser, srv, 'vis', html);
        try {
          if (err === 'sin cargar') { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          await page.waitForFunction(`${PINTADO('v')} && ${PINTADO('f')}`, null, { timeout: 60_000 });
          await page.waitForTimeout(400);
          const pausa = (id: string) => page.evaluate(`(() => { const h = document.getElementById('${id}'); const s = h.shadowRoot.querySelector('svg'); return { clase: h.shadowRoot.querySelector('.wrap').classList.contains('iswc-paused'), smil: s.animationsPaused ? s.animationsPaused() : null }; })()`) as Promise<{ clase: boolean; smil: boolean | null }>;
          const v1 = await pausa('v');
          const f1 = await pausa('f');
          expect('el visible anima', !v1.clase && v1.smil !== true, JSON.stringify(v1));
          expect('el de fuera de pantalla está en pausa (CSS y SMIL)', f1.clase && f1.smil !== false, JSON.stringify(f1));
          await page.evaluate(`document.getElementById('f').scrollIntoView()`);
          await page.waitForTimeout(400);
          const v2 = await pausa('v');
          const f2 = await pausa('f');
          expect('al desplazarse se invierte: el visible anima', !f2.clase, JSON.stringify(f2));
          expect('al desplazarse se invierte: el que salió se pausa', v2.clase, JSON.stringify(v2));
          const oculto = await page.evaluate(PINTADO('h'));
          expect('el panel oculto no se pintó', oculto === false, String(oculto));
          await page.evaluate(`document.getElementById('panel').hidden = false; document.getElementById('h').scrollIntoView()`);
          const pinto = await page.waitForFunction(PINTADO('h'), null, { timeout: 30_000 }).then(() => true).catch(() => false);
          expect('al mostrarse el panel, se pinta', pinto, 'no se pintó al mostrarse');
        } finally {
          await ctx.close();
        }
      } finally {
        await srv.apagar();
        await cerrarChromium(browser);
      }
    },
  },
  {
    nombre: 'W-DG-SVG-01 Ctrl+clic abre el SVG en una pestaña nueva (image/svg+xml); toSvg, svgUrl y viewerUrl expuestos',
    categoria: 'what', timeoutMs: TIMEOUT,
    async correr({ expect, saltar }) {
      if (!hayEdge) { saltar('sin Edge en esta maquina'); return; }
      const browser = await lanzarChromium();
      const srv = await servir();
      try {
        const html = pagina(srv.base, '<iswd-flowchart id="d" open-on-click></iswd-flowchart>', { d: FLUJO }, 'iswd-flowchart{display:block;width:700px}');
        const { ctx, page, err } = await abrir(browser, srv, 'svg', html);
        try {
          if (err === 'sin cargar') { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          await page.waitForFunction(PINTADO('d'), null, { timeout: 60_000 });
          const api = await page.evaluate(`(async () => { const d = document.getElementById('d'); const s = d.toSvg(); const u = await d.svgUrl(); const v = await d.viewerUrl(); return { s: s.slice(0, 200), largo: s.length, estilo: /style="/.test(s), smil: /animateMotion/.test(s), u, v }; })()`) as Record<string, string | number | boolean>;
          expect('toSvg devuelve un <svg> con xmlns', /^<svg[^>]*xmlns="http:\/\/www.w3.org\/2000\/svg"/.test(String(api.s)), String(api.s));
          expect('el SVG lleva estilos en línea y la animación', api.estilo === true && api.smil === true, JSON.stringify(api));
          expect('svgUrl es una blob URL', String(api.u).startsWith('blob:'), String(api.u));
          expect('viewerUrl apunta al visor con d=', /\/view\/diagrama\/\?d=[A-Za-z0-9_-]+$/.test(String(api.v)), String(api.v));
          const box = await page.evaluate(`(() => { const r = document.getElementById('d').shadowRoot.querySelector('[data-node-id="b"] text').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`) as { x: number; y: number };
          // Ctrl real (keydown + clic): `modifiers` de Playwright no llega como ctrlKey en Edge headless.
          await page.keyboard.down('Control');
          const [nueva] = await Promise.all([ctx.waitForEvent('page', { timeout: 20_000 }), page.mouse.click(box.x, box.y)]);
          await page.keyboard.up('Control');
          await nueva.waitForFunction(() => location.href.startsWith('blob:'), null, { timeout: 20_000 });
          await nueva.waitForLoadState('load');
          const tipo = await nueva.evaluate(() => document.contentType);
          const raiz = await nueva.evaluate(() => document.documentElement.localName);
          expect('la pestaña nueva es image/svg+xml', tipo === 'image/svg+xml', tipo);
          expect('su raíz es <svg>', raiz === 'svg', raiz);
          const lightbox = await page.evaluate(`!!document.querySelector('iswd-diagram-lightbox[open]')`);
          expect('el Ctrl+clic no dispara el open-on-click', lightbox === false, String(lightbox));
        } finally {
          await ctx.close();
        }
      } finally {
        await srv.apagar();
        await cerrarChromium(browser);
      }
    },
  },
  {
    nombre: 'W-DG-VISOR-01 el visor por URL monta el diagrama con d=; tag fuera de lista blanca o d corrupto dan error',
    categoria: 'what', timeoutMs: TIMEOUT,
    async correr({ expect, saltar }) {
      if (!hayEdge) { saltar('sin Edge en esta maquina'); return; }
      const browser = await lanzarChromium();
      const srv = await servir();
      try {
        const ctx = await browser.newContext({ viewport: { width: 1000, height: 700 } });
        const page = await ctx.newPage();
        try {
          await page.goto(`${srv.base}view/diagrama/`);
          const cod = await page.waitForFunction(() => document.documentElement.hasAttribute('data-visor-error'), null, { timeout: 60_000 }).then(() => true).catch(() => false);
          if (!cod) { saltar('el visor no cargó (sin red hacia el CDN)'); return; }
          const codificar = (o: unknown) => page.evaluate(async (obj) => { const m = await import('/dist/cdn/js/diagrams/utils/diagram-url.min.mjs'); return m.codificarDiagrama(obj); }, o);
          const d = await codificar({ tag: 'iswd-flowchart', attrs: { 'diagram-style': 'paradigm' }, payload: { ...FLUJO, title: 'Flujo-del-visor' } });
          expect('d es base64url sin relleno', /^[A-Za-z0-9_-]+$/.test(d), d);
          await page.goto(`${srv.base}view/diagrama/?d=${d}`);
          await page.waitForFunction(() => document.documentElement.hasAttribute('data-visor-listo'), null, { timeout: 60_000 });
          const monto = await page.evaluate(() => { const el = document.querySelector('iswd-flowchart') as HTMLElement | null; return { hay: !!el, estilo: el?.getAttribute('diagram-style'), nodos: el?.shadowRoot?.querySelectorAll('[data-node-id]').length ?? 0, titulo: document.title }; });
          expect('monta el iswd-flowchart con sus atributos', monto.hay && monto.estilo === 'paradigm' && monto.nodos >= 3, JSON.stringify(monto));
          expect('el título sale del payload', monto.titulo.includes('Flujo-del-visor'), monto.titulo);
          const t = await page.evaluate(() => { const r = document.querySelector('iswd-flowchart')!.shadowRoot!.querySelector('[data-node-id="a"] text')!.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
          await page.mouse.move(t.x, t.y);
          await page.waitForTimeout(300);
          const tip = await page.evaluate(() => (document.querySelector('iswd-flowchart') as HTMLElement & { tooltipEl: HTMLElement }).tooltipEl.hidden);
          expect('conserva el comportamiento (tooltip al pasar el ratón)', tip === false, String(tip));
          const malo = await codificar({ tag: 'script', payload: {} });
          await page.goto(`${srv.base}view/diagrama/?d=${malo}`);
          await page.waitForFunction(() => document.documentElement.hasAttribute('data-visor-error'), null, { timeout: 30_000 });
          const e1 = await page.evaluate(() => ({ msg: document.documentElement.getAttribute('data-visor-error'), script: document.querySelectorAll('main script').length }));
          expect('tag fuera de la lista blanca da error', /no permitido/.test(e1.msg ?? '') && e1.script === 0, JSON.stringify(e1));
          await page.goto(`${srv.base}view/diagrama/?d=esto-no-es-deflate`);
          await page.waitForFunction(() => document.documentElement.hasAttribute('data-visor-error'), null, { timeout: 30_000 });
          const e2 = await page.evaluate(() => document.querySelector('.visor-diagrama__error')?.textContent ?? '');
          expect('un d corrupto da un error visible', /no decodifica/.test(e2), e2);
        } finally {
          await ctx.close();
        }
      } finally {
        await srv.apagar();
        await cerrarChromium(browser);
      }
    },
  },
  {
    nombre: 'W-DG-STATIC-01 render=svg deja una imagen enlazada al visor y la segunda carga sale de la cache',
    categoria: 'what', timeoutMs: TIMEOUT,
    async correr({ expect, saltar }) {
      if (!hayEdge) { saltar('sin Edge en esta maquina'); return; }
      const browser = await lanzarChromium();
      const srv = await servir();
      try {
        const html = pagina(srv.base, '<iswd-flowchart id="d" render="svg" diagram-style="paradigm"></iswd-flowchart><iswd-sequence-diagram id="s" render="svg"></iswd-sequence-diagram>',
          { d: FLUJO, s: { sequence: { actors: [{ id: 'u', label: 'U' }, { id: 'a', label: 'API' }], messages: [{ from: 'u', to: 'a', label: 'pide' }] } } }, 'iswd-flowchart,iswd-sequence-diagram{display:block;width:700px}');
        const { ctx, page, err } = await abrir(browser, srv, 'static', html);
        try {
          if (err === 'sin cargar') { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          const LISTOS = `['d','s'].every((id) => document.getElementById(id).shadowRoot.querySelector('.wrap[data-static-source]'))`;
          await page.waitForFunction(LISTOS, null, { timeout: 60_000 });
          const r1 = await page.evaluate(`['d','s'].map((id) => { const w = document.getElementById(id).shadowRoot.querySelector('.wrap'); const a = w.querySelector('a.dg-static'); return { fuente: w.dataset.staticSource, href: a?.getAttribute('href') ?? '', target: a?.target, img: a?.querySelector('img')?.src.slice(0, 5), vivos: w.querySelector('svg').childElementCount, tortugaJs: !!w.querySelector('.seq-turtle'), carga: a?.querySelector('img')?.naturalWidth > 0 }; })`) as Array<Record<string, unknown>>;
          for (const r of r1) {
            expect('primera carga: renderiza', r.fuente === 'render', JSON.stringify(r));
            expect('enlace al visor con d=, en pestaña nueva', /\/view\/diagrama\/\?d=/.test(String(r.href)) && r.target === '_blank', JSON.stringify(r));
            expect('imagen (blob) cargada y lienzo vivo vacío', r.img === 'blob:' && r.carga === true && r.vivos === 0 && r.tortugaJs === false, JSON.stringify(r));
          }
          await page.reload();
          await page.waitForFunction('window.__ok === true', null, { timeout: 60_000 });
          await page.waitForFunction(LISTOS, null, { timeout: 60_000 });
          const r2 = await page.evaluate(`['d','s'].map((id) => document.getElementById(id).shadowRoot.querySelector('.wrap').dataset.staticSource)`) as string[];
          expect('segunda carga: sale de la caché sin renderizar', r2.every((f) => f === 'cache'), JSON.stringify(r2));
          const [visor] = await Promise.all([ctx.waitForEvent('page', { timeout: 20_000 }), page.evaluate(`document.getElementById('d').shadowRoot.querySelector('a.dg-static').click()`)]);
          await visor.waitForFunction(() => document.documentElement.hasAttribute('data-visor-listo') || document.documentElement.hasAttribute('data-visor-error'), null, { timeout: 60_000 });
          const listo = await visor.evaluate(() => document.documentElement.getAttribute('data-visor-listo'));
          expect('el clic abre el visor interactivo', listo === 'iswd-flowchart', String(listo));
        } finally {
          await ctx.close();
        }
      } finally {
        await srv.apagar();
        await cerrarChromium(browser);
      }
    },
  },
]);
