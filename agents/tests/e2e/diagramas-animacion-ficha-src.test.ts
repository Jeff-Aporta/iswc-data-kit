// @contexto INDICE.md · agents/tests/diagramas/README.md
/**
 * diagramas-animacion-ficha-src.test.ts — e2e en Edge headless de lo que TODOS los diagramas comparten:
 *
 *   W-DG-ANIM-01  la animación va encendida por defecto en ER, flowchart, vectorFlow, secuencia y
 *                 componentes: la tortuga de puntos (SMIL embebido) recorre las aristas SIN pedirlo.
 *   W-DG-ANIM-02  `animate="off"` y `prefers-reduced-motion` la apagan; el visor (`color="viewer"`) deja
 *                 la tortuga interactiva y no siembra la embebida.
 *   W-DG-ANIM-03  el SVG exportado lleva la animación DENTRO: abierto como `<img src=x.svg>` se mueve
 *                 (y el que sale de `render-lote` trae `animateMotion`).
 *   W-DG-HOVER-01 el ratón sobre un elemento muestra el tooltip compartido con su `description`, ancho
 *                 razonable y dentro del viewport.
 *   W-DG-TACTIL-01 en táctil el toque simple no abre nada; la pulsación larga abre el modal con la ficha
 *                 completa (Esc lo cierra); mover el dedo la cancela.
 *   W-DG-SRC-01   `src="./x.json"` carga el payload (directo o envoltorio `{slug,tag,attrs,payload}`) y un
 *                 404 deja un error visible.
 *
 * Necesita el kit por CDN y Edge: sin ellos se salta con el motivo visible.
 */
import { fileURLToPath } from 'node:url';
import { serveDir } from '@std/http/file-server';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { Buffer } from 'node:buffer';
import { definirPruebas } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';
import { cerrarChromium, hayNavegadorDePruebas, lanzarChromium } from '../_shared/navegador.ts';
import { IMPORT_MAP_HOST } from '../_shared/import-map.ts';
import { renderizarLote } from '@jeff-aporta/iswc-base/vendor-distributions/client/tools/render-lote.mjs';

const raizRepo = fileURLToPath(new URL('../../../', import.meta.url));
const hayEdge = await hayNavegadorDePruebas();
const TIMEOUT = 300_000;

type Navegador = Awaited<ReturnType<typeof lanzarChromium>>;
type Caso = { clave: string; tag: string; payload: unknown; objetivo: string; marca: string };

const PAYLOADS: Caso[] = [
  {
    clave: 'er', tag: 'iswd-er-diagram', objetivo: '[data-entity-id="p"]', marca: 'DESC-ENT',
    payload: {
      entities: [
        { id: 'p', name: 'padre', description: 'DESC-ENT **entidad** raíz', attributes: [{ name: 'id', type: 'int', key: 'PK', description: 'DESC-ATTR' }] },
        { id: 'h', name: 'hijo', attributes: [{ name: 'id', type: 'int', key: 'PK' }] },
      ],
      relations: [{ id: 'r1', from: 'p', to: 'h', fromCard: 'one', toCard: 'many', description: 'DESC-REL' }],
    },
  },
  {
    clave: 'flow', tag: 'iswd-flowchart', objetivo: '[data-node-id="a"]', marca: 'DESC-NODO',
    payload: {
      nodes: [{ id: 'a', label: 'Recibe', description: 'DESC-NODO <script>alert(1)</script><b onclick="x()">negrita</b>' }, { id: 'b', label: 'Valida' }, { id: 'c', label: 'Responde' }],
      edges: [{ from: 'a', to: 'b' }, { from: 'b', to: 'c', kind: 'dashed' }],
    },
  },
  {
    clave: 'vector', tag: 'iswd-flowchart', objetivo: '[data-node-id="api"]', marca: 'DESC-VEC',
    payload: {
      vectorFlow: {
        title: 'Vector', steps: 'auto',
        columns: [
          { id: 'cmp', label: 'Componentes', tipo: 'componentes', description: 'DESC-COL', nodes: [{ id: 'api', kind: 'component', component: { name: 'api', items: ['GET /x'] }, description: 'DESC-VEC' }, { id: 'fin', shape: 'end' }] },
          { id: 'flu', label: 'Flujo', tipo: 'flujo', nodes: [{ id: 'a', label: 'Valida' }, { id: 'b', label: 'Guarda' }] },
        ],
        edges: [{ from: 'api', to: 'a', label: 'fetch' }, { from: 'a', to: 'b' }, { from: 'b', to: 'fin' }],
      },
    },
  },
  {
    clave: 'seq', tag: 'iswd-sequence-diagram', objetivo: '[data-msg-id]', marca: 'DESC-MSG',
    payload: { sequence: { title: 'Login', actors: [{ id: 'u', label: 'Usuario', description: 'DESC-ACTOR' }, { id: 'a', label: 'AuthAPI' }, { id: 'd', label: 'DB' }], messages: [{ id: 'm1', from: 'u', to: 'a', label: 'login()', desc: 'DESC-MSG' }, { id: 'm2', from: 'a', to: 'd', label: 'select', kind: 'async' }, { id: 'm3', from: 'd', to: 'a', label: 'row', kind: 'reply' }] } },
  },
  {
    clave: 'comp', tag: 'iswd-component-diagram', objetivo: '[data-cmp-id="a"]', marca: 'DESC-CMP',
    payload: { components: [{ id: 'a', name: 'api', description: 'DESC-CMP', items: ['GET /x'] }, { id: 'b', name: 'db' }, { id: 'c', name: 'cache' }], links: [{ id: 'l', from: 'a', to: 'b', description: 'DESC-LINK' }, { id: 'l2', from: 'a', to: 'c', kind: 'dependency' }] },
  },
];

const FICHEROS: Record<string, { tipo: string; cuerpo: string }> = {
  '/fx/directo.json': { tipo: 'application/json', cuerpo: JSON.stringify({ nodes: [{ id: 'x', label: 'DesdeSrcDirecto' }, { id: 'y', label: 'Otro' }], edges: [{ from: 'x', to: 'y' }] }) },
  '/fx/envoltorio.json': { tipo: 'application/json', cuerpo: JSON.stringify({ slug: 'env', tag: 'iswd-flowchart', attrs: { 'diagram-style': 'paradigm' }, payload: { nodes: [{ id: 'x', label: 'DesdeSrcEnvoltorio' }, { id: 'y', label: 'Otro' }], edges: [{ from: 'x', to: 'y' }] } }) },
  '/fx/ajeno.json': { tipo: 'application/json', cuerpo: JSON.stringify({ slug: 'a', tag: 'iswd-er-diagram', payload: { entities: [] } }) },
};

async function servir(extra: Record<string, { tipo: string; cuerpo: string }> = {}): Promise<{ base: string; apagar: () => Promise<void>; paginas: Map<string, string> }> {
  const ac = new AbortController();
  const paginas = new Map<string, string>();
  const srv = Deno.serve({ port: 0, hostname: '127.0.0.1', signal: ac.signal, onListen: () => {} }, (req) => {
    const ruta = new URL(req.url).pathname;
    const pagina = paginas.get(ruta);
    if (pagina != null) return new Response(pagina, { headers: { 'content-type': 'text/html; charset=utf-8' } });
    const f = { ...FICHEROS, ...extra }[ruta];
    if (f) return new Response(f.cuerpo, { headers: { 'content-type': f.tipo } });
    return serveDir(req, { fsRoot: raizRepo, quiet: true });
  });
  const puerto = (srv.addr as Deno.NetAddr).port;
  return { base: `http://127.0.0.1:${puerto}/`, paginas, apagar: async () => { ac.abort(); await srv.finished; } };
}

function html(base: string, tag: string, attrs: string, payload: unknown | undefined): string {
  const mapa = JSON.stringify({ imports: IMPORT_MAP_HOST });
  const asignar = payload === undefined ? '' : `el.payload = ${JSON.stringify(payload).replace(/</g, '\\u003c')};`;
  return `<!doctype html><html data-theme="light"><head><meta charset="utf-8"><script type="importmap">${mapa}</script><style>html,body{margin:0;padding:8px;background:#fff}${tag}{display:block;width:900px;min-height:300px}</style></head><body><${tag} id="d" ${attrs}></${tag}><script type="module">
 try { await import('${base}dist/cdn/js/components/iswd/vistas/${tag}.min.mjs'); await customElements.whenDefined('${tag}');
 const el = document.getElementById('d'); ${asignar} await el.updateComplete(); window.__ok = true; } catch (e) { window.__err = String(e); window.__ok = true; }
</script></body></html>`;
}

/** Abre un diagrama en una página propia. `saltar` si el kit no carga (sin red). */
async function abrir(browser: Navegador, srv: Awaited<ReturnType<typeof servir>>, c: { tag: string; attrs?: string; payload?: unknown; nombre: string; ctx?: Record<string, unknown>; reducido?: boolean }) {
  const ctx = await browser.newContext({ viewport: { width: 1000, height: 800 }, ...(c.ctx ?? {}) });
  const page = await ctx.newPage();
  const logs: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') logs.push(m.text().slice(0, 200)); });
  page.on('pageerror', (e) => logs.push(String(e).slice(0, 200)));
  if (c.reducido) await page.emulateMedia({ reducedMotion: 'reduce' });
  const ruta = `/__${c.nombre}.html`;
  srv.paginas.set(ruta, html(srv.base, c.tag, c.attrs ?? '', c.payload));
  await page.goto(srv.base + ruta);
  const listo = await page.waitForFunction('window.__ok === true', null, { timeout: 90_000 }).then(() => true).catch(() => false);
  const err = listo ? await page.evaluate('window.__err || null') as string | null : 'sin cargar';
  if (!listo) console.log(`[abrir ${c.nombre}] consola: ${logs.join(' | ')}`);
  return { ctx, page, err };
}

const TORTUGAS = `(() => { const s = document.getElementById('d').shadowRoot.querySelector('svg'); return [...s.querySelectorAll('.iswc-turtle-smil circle')].map((c) => { const r = c.getBoundingClientRect(); return [Math.round(r.x * 10) / 10, Math.round(r.y * 10) / 10]; }); })()`;
const CONTEOS = `(() => { const s = document.getElementById('d').shadowRoot.querySelector('svg'); return { animate: s.querySelectorAll('animate').length, motion: s.querySelectorAll('animateMotion').length, tortuga: s.querySelectorAll('.iswc-turtle-smil').length }; })()`;

/** Centro de un `<text>` dentro del objetivo (un punto seguro sobre algo pintado). */
const PUNTO = (sel: string) => `(() => { const h = document.getElementById('d'); const g = h.shadowRoot.querySelector('${sel}'); if (!g) return null; const t = g.querySelector('text') ?? g; const r = t.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`;

export default definirPruebas([
  {
    nombre: 'W-DG-ANIM-01 la animacion va por defecto en ER, flowchart, vectorFlow, secuencia y componentes (tortuga de puntos recorriendo las aristas)',
    categoria: 'what', timeoutMs: TIMEOUT,
    async correr({ expect, saltar }) {
      if (!hayEdge) { saltar('sin Edge en esta maquina'); return; }
      const browser = await lanzarChromium();
      const srv = await servir();
      try {
        for (const c of PAYLOADS) {
          const { ctx, page, err } = await abrir(browser, srv, { tag: c.tag, payload: c.payload, nombre: `anim-${c.clave}` });
          try {
            if (err === 'sin cargar') { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
            expect(`${c.clave}: monta sin error`, !err, String(err));
            const n = await page.evaluate(CONTEOS) as { animate: number; motion: number; tortuga: number };
            expect(`${c.clave}: hay tortuga embebida`, n.tortuga === 1 && n.motion > 0, JSON.stringify(n));
            expect(`${c.clave}: los rieles tienen flujo`, n.animate > n.motion, JSON.stringify(n));
            await page.waitForTimeout(500);
            const a = await page.evaluate(TORTUGAS) as number[][];
            await page.waitForTimeout(1200);
            const b = await page.evaluate(TORTUGAS) as number[][];
            const movio = a.some((p, i) => Math.abs(p[0]! - b[i]![0]!) > 0.5 || Math.abs(p[1]! - b[i]![1]!) > 0.5);
            expect(`${c.clave}: la tortuga se mueve en el tiempo`, movio, `a=${JSON.stringify(a)} b=${JSON.stringify(b)}`);
          } finally {
            await ctx.close();
          }
        }
      } finally {
        await srv.apagar();
        await cerrarChromium(browser);
      }
    },
  },
  {
    nombre: 'W-DG-ANIM-02 animate=off, prefers-reduced-motion y el visor apagan la tortuga embebida y el flujo',
    categoria: 'what', timeoutMs: TIMEOUT,
    async correr({ expect, saltar }) {
      if (!hayEdge) { saltar('sin Edge en esta maquina'); return; }
      const browser = await lanzarChromium();
      const srv = await servir();
      try {
        const c = PAYLOADS.find((x) => x.clave === 'flow')!;
        const casos: Array<[string, { attrs?: string; reducido?: boolean; payload?: unknown }, boolean]> = [
          ['animate=off', { attrs: 'animate="off"' }, false],
          ['payload animate:false', { payload: { ...(c.payload as object), animate: false } }, false],
          ['reduced-motion', { reducido: true }, false],
          ['viewer', { attrs: 'color="viewer"' }, false],
          ['turtle=off', { attrs: 'turtle="off"' }, false],
        ];
        for (const [nombre, o, tortuga] of casos) {
          const { ctx, page, err } = await abrir(browser, srv, { tag: c.tag, payload: o.payload ?? c.payload, attrs: o.attrs, reducido: o.reducido, nombre: `off-${nombre.replace(/\W/g, '')}` });
          try {
            if (err === 'sin cargar') { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
            const n = await page.evaluate(CONTEOS) as { animate: number; motion: number; tortuga: number };
            expect(`${nombre}: tortuga embebida ausente`, (n.tortuga > 0) === tortuga, JSON.stringify(n));
            if (nombre !== 'viewer' && nombre !== 'turtle=off') expect(`${nombre}: sin <animate> en el lienzo`, n.animate === 0, JSON.stringify(n));
          } finally {
            await ctx.close();
          }
        }
      } finally {
        await srv.apagar();
        await cerrarChromium(browser);
      }
    },
  },
  {
    nombre: 'W-DG-ANIM-03 el SVG exportado lleva la animacion embebida: abierto como <img src> se mueve; render-lote la conserva',
    categoria: 'what', timeoutMs: TIMEOUT,
    async correr({ expect, saltar }) {
      if (!hayEdge) { saltar('sin Edge en esta maquina'); return; }
      const browser = await lanzarChromium();
      const srv = await servir();
      const dir = Deno.makeTempDirSync({ prefix: 'dg-anim-svg-' });
      try {
        // 1) El SVG vivo (lo que exporta el componente) abierto como <img>.
        const c = PAYLOADS.find((x) => x.clave === 'seq')!;
        const vivo = await abrir(browser, srv, { tag: c.tag, payload: c.payload, nombre: 'export-vivo' });
        let svgTexto = '';
        try {
          if (vivo.err === 'sin cargar') { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          svgTexto = await vivo.page.evaluate(`document.getElementById('d').shadowRoot.querySelector('svg').outerHTML`) as string;
        } finally {
          await vivo.ctx.close();
        }
        expect('el SVG exportado trae animateMotion', svgTexto.includes('<animateMotion'), 'sin animateMotion en el outerHTML');
        expect('el SVG exportado no depende de var() en la tortuga', !/iswc-turtle-smil[^>]*>\s*<circle[^>]*fill="var\(/.test(svgTexto), 'fill con var()');
        srv.paginas.set('/__img.html', `<!doctype html><body style="margin:0;background:#fff"><img id="i" src="/fx/export.svg"></body>`);
        const srv2 = await servir({ '/fx/export.svg': { tipo: 'image/svg+xml', cuerpo: svgTexto } });
        try {
          srv2.paginas.set('/__img.html', `<!doctype html><body style="margin:0;background:#fff"><img id="i" src="/fx/export.svg"></body>`);
          const ctx = await browser.newContext({ viewport: { width: 1000, height: 800 } });
          const page = await ctx.newPage();
          await page.goto(srv2.base + '__img.html');
          await page.waitForFunction(`document.getElementById('i').complete && document.getElementById('i').naturalWidth > 0`, null, { timeout: 30_000 });
          const hashes = new Set<string>();
          for (let i = 0; i < 8; i++) {
            await page.waitForTimeout(450);
            const b = await page.locator('#i').screenshot();
            hashes.add(Buffer.from(b).toString('base64'));
          }
          await ctx.close();
          expect('el <img src=x.svg> cambia de cuadro (se mueve)', hashes.size > 1, `cuadros distintos: ${hashes.size}`);
        } finally {
          await srv2.apagar();
        }

        // 2) La herramienta de lote (la de los .md): el SVG sale con la animación.
        const editables = join(dir, 'diagramas');
        mkdirSync(editables);
        writeFileSync(join(editables, 'flujo.json'), JSON.stringify({
          tag: 'iswd-flowchart', script: 'js/components/iswd/vistas/iswd-flowchart.min.mjs', importMap: IMPORT_MAP_HOST,
          payload: { nodes: [{ id: 'a', label: 'Recibe' }, { id: 'b', label: 'Valida' }, { id: 'c', label: 'Responde' }], edges: [{ from: 'a', to: 'b' }, { from: 'b', to: 'c', kind: 'dashed' }] },
        }));
        createRequire(import.meta.url)('playwright');
        const lineas: string[] = [];
        const r = await renderizarLote({
          carpeta: editables, salidaSvg: join(dir, 'svg'), salidaPng: join(dir, 'png'), kit: raizRepo, settleMs: 300, log: (l: string) => lineas.push(l),
          // deno-lint-ignore no-explicit-any
          chromium: { launch: (o: Record<string, unknown>) => lanzarChromium(o) } as any,
        });
        expect('render-lote sin fallos', r.fallidos.length === 0, lineas.join('\n'));
        const svg = join(dir, 'svg', 'flujo.svg');
        expect('render-lote escribe el SVG', existsSync(svg), lineas.join('\n'));
        if (existsSync(svg)) {
          const t = readFileSync(svg, 'utf8');
          expect('el SVG del lote lleva animateMotion (tortuga)', t.includes('animateMotion'), 'sin animateMotion');
          expect('el SVG del lote lleva <animate> de flujo en los rieles', /<animate\b/.test(t), 'sin <animate>');
        }
      } finally {
        rmSync(dir, { recursive: true, force: true });
        await srv.apagar();
        await cerrarChromium(browser);
      }
    },
  },
  {
    nombre: 'W-DG-HOVER-01 el raton sobre un elemento muestra el tooltip compartido con su description, ancho razonable y dentro del viewport',
    categoria: 'what', timeoutMs: TIMEOUT,
    async correr({ expect, saltar }) {
      if (!hayEdge) { saltar('sin Edge en esta maquina'); return; }
      const browser = await lanzarChromium();
      const srv = await servir();
      try {
        for (const c of PAYLOADS) {
          const { ctx, page, err } = await abrir(browser, srv, { tag: c.tag, payload: c.payload, nombre: `hover-${c.clave}`, attrs: 'animate="off"' });
          try {
            if (err === 'sin cargar') { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
            const p = await page.evaluate(PUNTO(c.objetivo)) as { x: number; y: number } | null;
            expect(`${c.clave}: hay un elemento para pasar el raton`, !!p, c.objetivo);
            if (!p) continue;
            await page.mouse.move(p.x - 40, p.y - 40);
            await page.mouse.move(p.x, p.y, { steps: 4 });
            await page.waitForTimeout(250);
            const t = await page.evaluate(`(() => { const t = document.getElementById('d').shadowRoot.querySelector('.dg-tooltip'); const r = t.getBoundingClientRect(); return { oculto: t.hidden, texto: t.textContent, w: r.width, left: r.left, right: r.right, top: r.top, bottom: r.bottom, vw: document.documentElement.clientWidth, vh: document.documentElement.clientHeight, script: !!t.querySelector('script'), onclick: !!t.querySelector('[onclick]') }; })()`) as { oculto: boolean; texto: string; w: number; left: number; right: number; top: number; bottom: number; vw: number; vh: number; script: boolean; onclick: boolean };
            expect(`${c.clave}: el tooltip aparece`, !t.oculto, 'tooltip oculto');
            expect(`${c.clave}: muestra la description`, t.texto.includes(c.marca), t.texto);
            expect(`${c.clave}: ancho razonable (>= 14em de ~13.6px)`, t.w >= 180, `ancho ${t.w}`);
            expect(`${c.clave}: dentro del viewport`, t.left >= 0 && t.right <= t.vw && t.top >= 0 && t.bottom <= t.vh, JSON.stringify(t));
            expect(`${c.clave}: la description va sanitizada`, !t.script && !t.onclick, 'quedo script/onclick');
            await page.mouse.move(2, 2);
            await page.waitForTimeout(150);
            const oculto = await page.evaluate(`document.getElementById('d').shadowRoot.querySelector('.dg-tooltip').hidden`);
            expect(`${c.clave}: el tooltip se oculta al salir`, oculto === true, 'sigue visible');
          } finally {
            await ctx.close();
          }
        }
        // `hover="off"` lo apaga.
        const c = PAYLOADS.find((x) => x.clave === 'er')!;
        const { ctx, page } = await abrir(browser, srv, { tag: c.tag, payload: c.payload, nombre: 'hover-off', attrs: 'hover="off" animate="off"' });
        try {
          const p = await page.evaluate(PUNTO(c.objetivo)) as { x: number; y: number };
          await page.mouse.move(p.x, p.y, { steps: 4 });
          await page.waitForTimeout(250);
          const oculto = await page.evaluate(`document.getElementById('d').shadowRoot.querySelector('.dg-tooltip').hidden`);
          expect('hover="off" no muestra tooltip', oculto === true, 'se mostro');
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
    nombre: 'W-DG-TACTIL-01 en tactil el toque simple no abre nada; la pulsacion larga abre el modal con la ficha; Esc lo cierra; mover el dedo la cancela',
    categoria: 'what', timeoutMs: TIMEOUT,
    async correr({ expect, saltar }) {
      if (!hayEdge) { saltar('sin Edge en esta maquina'); return; }
      const browser = await lanzarChromium();
      const srv = await servir();
      try {
        for (const c of PAYLOADS) {
          const { ctx, page, err } = await abrir(browser, srv, { tag: c.tag, payload: c.payload, nombre: `touch-${c.clave}`, attrs: 'animate="off"', ctx: { hasTouch: true } });
          try {
            if (err === 'sin cargar') { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
            const cdp = await ctx.newCDPSession(page);
            const p = await page.evaluate(PUNTO(c.objetivo)) as { x: number; y: number } | null;
            expect(`${c.clave}: hay un elemento para pulsar`, !!p, c.objetivo);
            if (!p) continue;
            const abierto = () => page.evaluate(`(() => { const d = document.getElementById('d').shadowRoot.querySelector('.dg-ficha-modal'); return d ? { abierto: d.open ?? true, texto: d.textContent, cerrar: !!d.querySelector('.dg-ficha__cerrar') } : null; })()`) as Promise<{ abierto: boolean; texto: string; cerrar: boolean } | null>;
            const tocar = async (ms: number, mover = 0) => {
              await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y }] });
              if (mover) { await page.waitForTimeout(80); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: p.x + mover, y: p.y }] }); }
              await page.waitForTimeout(ms);
              await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
            };
            await tocar(80);
            await page.waitForTimeout(700);
            expect(`${c.clave}: el toque simple no abre el modal`, (await abierto()) === null, 'abrio con un toque');
            await tocar(900, 30);
            await page.waitForTimeout(200);
            expect(`${c.clave}: mover el dedo cancela la pulsacion larga`, (await abierto()) === null, 'abrio aunque el dedo se movio');
            const tt = await page.evaluate(`document.getElementById('d').shadowRoot.querySelector('.dg-tooltip').hidden`);
            expect(`${c.clave}: en tactil no hay tooltip`, tt === true, 'hay tooltip');
            await tocar(850);
            await page.waitForTimeout(250);
            const m = await abierto();
            expect(`${c.clave}: la pulsacion larga abre el modal`, !!m && m.abierto, 'no abrio');
            expect(`${c.clave}: el modal trae la description y boton de cerrar`, !!m && m.texto.includes(c.marca) && m.cerrar, m?.texto ?? 'sin modal');
            await page.keyboard.press('Escape');
            await page.waitForTimeout(300);
            expect(`${c.clave}: Esc cierra el modal`, (await abierto()) === null, 'sigue abierto');
          } finally {
            await ctx.close();
          }
        }
      } finally {
        await srv.apagar();
        await cerrarChromium(browser);
      }
    },
  },
  {
    nombre: 'W-DG-SRC-01 src carga el payload desde un .json relativo (directo o envoltorio) y un fallo deja un error visible',
    categoria: 'what', timeoutMs: TIMEOUT,
    async correr({ expect, saltar }) {
      if (!hayEdge) { saltar('sin Edge en esta maquina'); return; }
      const browser = await lanzarChromium();
      const srv = await servir();
      const TEXTO = `document.getElementById('d').shadowRoot.querySelector('svg').textContent`;
      try {
        const casos: Array<[string, string, string, boolean]> = [
          ['directo', 'src="./fx/directo.json" animate="off"', 'DesdeSrcDirecto', true],
          ['envoltorio', 'src="./fx/envoltorio.json" animate="off"', 'DesdeSrcEnvoltorio', true],
          ['404', 'src="./fx/no-existe.json" animate="off"', 'src="./fx/no-existe.json"', false],
          ['de otro tipo', 'src="./fx/ajeno.json" animate="off"', 'iswd-er-diagram', false],
        ];
        for (const [nombre, attrs, espera, ok] of casos) {
          const { ctx, page, err } = await abrir(browser, srv, { tag: 'iswd-flowchart', attrs, nombre: `src-${nombre.replace(/\W/g, '')}` });
          try {
            if (err === 'sin cargar') { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
            const t = await page.evaluate(TEXTO) as string;
            expect(`src ${nombre}: el lienzo contiene «${espera}»`, t.includes(espera), t.slice(0, 200));
            if (ok) {
              const attr = await page.evaluate(`document.getElementById('d').getAttribute('diagram-style')`);
              if (nombre === 'envoltorio') expect('src envoltorio: aplica los attrs del archivo', attr === 'paradigm', String(attr));
            } else {
              const e = await page.evaluate(`document.getElementById('d').shadowRoot.querySelector('.wrap').hasAttribute('data-error')`);
              expect(`src ${nombre}: marca el error`, e === true, 'sin data-error');
            }
          } finally {
            await ctx.close();
          }
        }
      } finally {
        await srv.apagar();
        await cerrarChromium(browser);
      }
    },
  },
]);
