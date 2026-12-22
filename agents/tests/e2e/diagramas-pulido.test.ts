// @contexto INDICE.md · agents/tests/diagramas/README.md
/**
 * diagramas-pulido.test.ts — el pulido de los diagramas de la LIB: lo que se ve al pasar el raton y lo que
 * el usuario tiene delante cuando abre un diagrama cualquiera.
 *
 *   W-DG-DIM-01        en el visor, el nodo bajo el cursor NO se atenua; los demas nodos y las aristas que
 *                      no lo tocan, si; al salir del nodo, todo vuelve a su estado.
 *   W-DG-CONTRATO-REG-01  todo diagrama del catalogo de tags tiene su modulo y su hoja de estilos.
 *   W-DG-CONTRATO-<tag>   cada diagrama tiene sus cuatro archivos (`.ts`, `.scss`, `.md`, `.json`), su
 *                         ficha con las secciones obligatorias y su playground `iswc-preview/v1` en la galeria.
 *
 * El caso del visor necesita el kit por CDN y Edge: sin ellos se salta con el motivo visible.
 */
import { fileURLToPath } from 'node:url';
import { serveDir } from '@std/http/file-server';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { RUTAS } from '../../../src/js/kit-tags.ts';
import { cerrarChromium, hayNavegadorDePruebas, lanzarChromium } from '../_shared/navegador.ts';
import { IMPORT_MAP_HOST } from '../_shared/import-map.ts';

const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));
const hayEdge = await hayNavegadorDePruebas();
const TIMEOUT = 300_000;

/** Las secciones que toda ficha de componente lleva. */
const REQUIRED_SECTIONS: readonly string[] = ['## Anatomía', '## Atributos observados', '## Props', '## Slots', '## Eventos', '## Ejemplos'];

/** Los tags de la galeria (lo que el playground de la LIB publica). */
const GALLERY: readonly string[] = (await Deno.readTextFile(new URL('../../../view/demo/manifest.json', import.meta.url)).then((t) => JSON.parse(t) as Array<{ tag: string }>).catch(() => [] as Array<{ tag: string }>)).map((e) => e.tag);

/** El flujo de prueba: tres nodos en cadena y dos aristas. */
const FLOW = {
  nodes: [{ id: 'a', label: 'Recibe' }, { id: 'b', label: 'Valida' }, { id: 'c', label: 'Responde' }],
  edges: [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }],
};

async function serveRepo(): Promise<{ base: string; stop: () => Promise<void>; pages: Map<string, string> }> {
  const ac = new AbortController();
  const pages = new Map<string, string>();
  const srv = Deno.serve({ port: 0, hostname: '127.0.0.1', signal: ac.signal, onListen: () => {} }, (req) => {
    const page = pages.get(new URL(req.url).pathname);
    if (page != null) return new Response(page, { headers: { 'content-type': 'text/html; charset=utf-8' } });
    return serveDir(req, { fsRoot: repoRoot, quiet: true });
  });
  const port = (srv.addr as Deno.NetAddr).port;
  return { base: `http://127.0.0.1:${port}/`, pages, stop: async () => { ac.abort(); await srv.finished; } };
}

/** La pagina con el diagrama dentro (el visor, con su pin). */
function pageHtml(base: string): string {
  const map = JSON.stringify({ imports: IMPORT_MAP_HOST });
  return `<!doctype html><html data-theme="light"><head><meta charset="utf-8"><script type="importmap">${map}</script><style>html,body{margin:0;padding:8px;background:#fff}iswd-flowchart{display:block;width:600px}</style></head><body><iswd-flowchart id="d" color="viewer"></iswd-flowchart><script type="module">
 try { await import('${base}dist/cdn/js/components/iswd/vistas/iswd-flowchart.min.mjs'); await customElements.whenDefined('iswd-flowchart');
 const el = document.getElementById('d'); el.payload = ${JSON.stringify(FLOW).replace(/</g, '\\u003c')}; await el.updateComplete; window.__ok = true; } catch (e) { window.__err = String(e); window.__ok = true; }
</script></body></html>`;
}

/** El estado del atenuado: que nodos y que aristas estan atenuados. */
const DIM_STATE = `(() => { const root = document.getElementById('d').shadowRoot; const nodes = [...root.querySelectorAll('.flow-node')]; const edges = [...root.querySelectorAll('.flow-edge')]; return { nodes: nodes.map((n) => ({ id: n.dataset.nodeId, dim: n.classList.contains('iswc-dim') })), edges: edges.map((e) => e.classList.contains('iswc-dim')) }; })()`;

/** El punto sobre el nodo (para poner el raton encima). */
const NODE_POINT = (id: string) => `(() => { const n = document.getElementById('d').shadowRoot.querySelector('[data-node-id="${id}"] text'); if (!n) return null; const r = n.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`;

export default definirPruebas([
  {
    nombre: 'W-DG-DIM-01 en el visor, el nodo bajo el cursor no se atenua y los demas (y las aristas que no lo tocan) si; al salir, todo vuelve',
    categoria: 'what', timeoutMs: TIMEOUT,
    async correr({ expect, saltar }) {
      if (!hayEdge) { saltar('sin Edge en esta maquina'); return; }
      const browser = await lanzarChromium();
      const srv = await serveRepo();
      try {
        srv.pages.set('/__dim.html', pageHtml(srv.base));
        const ctx = await browser.newContext({ viewport: { width: 1000, height: 700 } });
        const page = await ctx.newPage();
        try {
          await page.goto(`${srv.base}__dim.html`);
          const ready = await page.waitForFunction('window.__ok === true', null, { timeout: 90_000 }).then(() => true).catch(() => false);
          if (!ready) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          const err = await page.evaluate('window.__err || null') as string | null;
          expect('el diagrama monta sin error', !err, String(err));
          await page.waitForFunction(`(() => { const s = document.getElementById('d')?.shadowRoot?.querySelector('svg'); return !!s && s.childElementCount > 2; })()`, null, { timeout: 60_000 });
          const pt = await page.evaluate(NODE_POINT('a')) as { x: number; y: number } | null;
          expect('el nodo se ve en pantalla', pt !== null, 'sin nodo pintado');
          if (!pt) return;
          await page.mouse.move(pt.x - 6, pt.y);
          await page.mouse.move(pt.x, pt.y);
          await page.waitForTimeout(400);
          const hover = await page.evaluate(DIM_STATE) as { nodes: Array<{ id: string; dim: boolean }>; edges: boolean[] };
          const nodeA = hover.nodes.find((n) => n.id === 'a');
          const others = hover.nodes.filter((n) => n.id !== 'a');
          expect('el nodo bajo el cursor no se atenua', nodeA?.dim === false, JSON.stringify(hover));
          expect('los demas nodos se atenuan', others.length > 0 && others.every((n) => n.dim), JSON.stringify(hover));
          expect('las aristas se atenuan segun toquen o no el nodo', hover.edges.some((d) => d) && hover.edges.some((d) => !d), JSON.stringify(hover));
          await page.mouse.move(950, 300);
          await page.waitForTimeout(400);
          const away = await page.evaluate(DIM_STATE) as { nodes: Array<{ id: string; dim: boolean }> };
          expect('al salir del nodo, ninguno queda atenuado', away.nodes.every((n) => !n.dim), JSON.stringify(away));
        } finally {
          await ctx.close();
        }
      } finally {
        await srv.stop();
        await cerrarChromium(browser);
      }
    },
  },
  {
    nombre: 'W-DG-CONTRATO-REG-01 todo diagrama del catalogo de tags tiene su modulo y su hoja de estilos',
    categoria: 'what',
    async correr({ expect }) {
      for (const tag of Object.keys(RUTAS).filter((t) => t.startsWith('iswd-'))) {
        const base = `src/${RUTAS[tag]!.replace(/\.js$/, '')}`;
        const ts = await Deno.readTextFile(new URL(`../../../${base}.ts`, import.meta.url)).catch(() => null);
        const scss = await Deno.readTextFile(new URL(`../../../${base}.scss`, import.meta.url)).catch(() => null);
        expect(`${tag}: tiene su modulo y su hoja`, ts !== null && scss !== null, `faltan archivos de ${base}`);
      }
    },
  },
  {
    nombre: 'W-DG-CONTRATO-iswd-er-editor: tiene sus cuatro archivos, su ficha con las secciones obligatorias y su playground en la galeria',
    categoria: 'what',
    async correr({ expect }) {
      const base = 'src/js/components/iswd/editores/iswd-er-editor';
      const ts = await Deno.readTextFile(new URL(`../../../${base}.ts`, import.meta.url)).catch(() => null);
      const scss = await Deno.readTextFile(new URL(`../../../${base}.scss`, import.meta.url)).catch(() => null);
      const md = await Deno.readTextFile(new URL(`../../../${base}.md`, import.meta.url)).catch(() => null);
      const json = await Deno.readTextFile(new URL(`../../../${base}.json`, import.meta.url)).then((t) => JSON.parse(t) as { $schema?: string }).catch(() => null);
      expect('iswd-er-editor: tiene su modulo, su hoja y su ficha', ts !== null && scss !== null && md !== null, `faltan archivos de ${base}`);
      expect('iswd-er-editor: la ficha tiene las secciones obligatorias', md !== null && REQUIRED_SECTIONS.every((s) => md.includes(s)), 'faltan secciones en la ficha');
      expect('iswd-er-editor: su playground es iswc-preview/v1 y esta en la galeria', json?.$schema === 'iswc-preview/v1' && GALLERY.includes('iswd-er-editor'), 'playground o galeria');
    },
  },
  {
    nombre: 'W-DG-CONTRATO-iswd-flowchart: tiene sus cuatro archivos, su ficha con las secciones obligatorias y su playground en la galeria',
    categoria: 'what',
    async correr({ expect }) {
      const base = 'src/js/components/iswd/vistas/iswd-flowchart';
      const ts = await Deno.readTextFile(new URL(`../../../${base}.ts`, import.meta.url)).catch(() => null);
      const scss = await Deno.readTextFile(new URL(`../../../${base}.scss`, import.meta.url)).catch(() => null);
      const md = await Deno.readTextFile(new URL(`../../../${base}.md`, import.meta.url)).catch(() => null);
      const json = await Deno.readTextFile(new URL(`../../../${base}.json`, import.meta.url)).then((t) => JSON.parse(t) as { $schema?: string }).catch(() => null);
      expect('iswd-flowchart: tiene su modulo, su hoja y su ficha', ts !== null && scss !== null && md !== null, `faltan archivos de ${base}`);
      expect('iswd-flowchart: la ficha tiene las secciones obligatorias', md !== null && REQUIRED_SECTIONS.every((s) => md.includes(s)), 'faltan secciones en la ficha');
      expect('iswd-flowchart: su playground es iswc-preview/v1 y esta en la galeria', json?.$schema === 'iswc-preview/v1' && GALLERY.includes('iswd-flowchart'), 'playground o galeria');
    },
  },
  {
    nombre: 'W-DG-CONTRATO-iswd-sequence-diagram: tiene sus cuatro archivos, su ficha con las secciones obligatorias y su playground en la galeria',
    categoria: 'what',
    async correr({ expect }) {
      const base = 'src/js/components/iswd/vistas/iswd-sequence-diagram';
      const ts = await Deno.readTextFile(new URL(`../../../${base}.ts`, import.meta.url)).catch(() => null);
      const scss = await Deno.readTextFile(new URL(`../../../${base}.scss`, import.meta.url)).catch(() => null);
      const md = await Deno.readTextFile(new URL(`../../../${base}.md`, import.meta.url)).catch(() => null);
      const json = await Deno.readTextFile(new URL(`../../../${base}.json`, import.meta.url)).then((t) => JSON.parse(t) as { $schema?: string }).catch(() => null);
      expect('iswd-sequence-diagram: tiene su modulo, su hoja y su ficha', ts !== null && scss !== null && md !== null, `faltan archivos de ${base}`);
      expect('iswd-sequence-diagram: la ficha tiene las secciones obligatorias', md !== null && REQUIRED_SECTIONS.every((s) => md.includes(s)), 'faltan secciones en la ficha');
      expect('iswd-sequence-diagram: su playground es iswc-preview/v1 y esta en la galeria', json?.$schema === 'iswc-preview/v1' && GALLERY.includes('iswd-sequence-diagram'), 'playground o galeria');
    },
  },
  {
    nombre: 'W-DG-CONTRATO-iswd-diagram-lightbox: tiene sus cuatro archivos, su ficha con las secciones obligatorias y su playground en la galeria',
    categoria: 'what',
    async correr({ expect }) {
      const base = 'src/js/components/iswd/vistas/iswd-diagram-lightbox';
      const ts = await Deno.readTextFile(new URL(`../../../${base}.ts`, import.meta.url)).catch(() => null);
      const scss = await Deno.readTextFile(new URL(`../../../${base}.scss`, import.meta.url)).catch(() => null);
      const md = await Deno.readTextFile(new URL(`../../../${base}.md`, import.meta.url)).catch(() => null);
      const json = await Deno.readTextFile(new URL(`../../../${base}.json`, import.meta.url)).then((t) => JSON.parse(t) as { $schema?: string }).catch(() => null);
      expect('iswd-diagram-lightbox: tiene su modulo, su hoja y su ficha', ts !== null && scss !== null && md !== null, `faltan archivos de ${base}`);
      expect('iswd-diagram-lightbox: la ficha tiene las secciones obligatorias', md !== null && REQUIRED_SECTIONS.every((s) => md.includes(s)), 'faltan secciones en la ficha');
      expect('iswd-diagram-lightbox: su playground es iswc-preview/v1 y esta en la galeria', json?.$schema === 'iswc-preview/v1' && GALLERY.includes('iswd-diagram-lightbox'), 'playground o galeria');
    },
  },
  {
    nombre: 'W-DG-CONTRATO-iswd-class-diagram: tiene sus cuatro archivos, su ficha con las secciones obligatorias y su playground en la galeria',
    categoria: 'what',
    async correr({ expect }) {
      const base = 'src/js/components/iswd/vistas/iswd-class-diagram';
      const ts = await Deno.readTextFile(new URL(`../../../${base}.ts`, import.meta.url)).catch(() => null);
      const scss = await Deno.readTextFile(new URL(`../../../${base}.scss`, import.meta.url)).catch(() => null);
      const md = await Deno.readTextFile(new URL(`../../../${base}.md`, import.meta.url)).catch(() => null);
      const json = await Deno.readTextFile(new URL(`../../../${base}.json`, import.meta.url)).then((t) => JSON.parse(t) as { $schema?: string }).catch(() => null);
      expect('iswd-class-diagram: tiene su modulo, su hoja y su ficha', ts !== null && scss !== null && md !== null, `faltan archivos de ${base}`);
      expect('iswd-class-diagram: la ficha tiene las secciones obligatorias', md !== null && REQUIRED_SECTIONS.every((s) => md.includes(s)), 'faltan secciones en la ficha');
      expect('iswd-class-diagram: su playground es iswc-preview/v1 y esta en la galeria', json?.$schema === 'iswc-preview/v1' && GALLERY.includes('iswd-class-diagram'), 'playground o galeria');
    },
  },
  {
    nombre: 'W-DG-CONTRATO-iswd-state-diagram: tiene sus cuatro archivos, su ficha con las secciones obligatorias y su playground en la galeria',
    categoria: 'what',
    async correr({ expect }) {
      const base = 'src/js/components/iswd/vistas/iswd-state-diagram';
      const ts = await Deno.readTextFile(new URL(`../../../${base}.ts`, import.meta.url)).catch(() => null);
      const scss = await Deno.readTextFile(new URL(`../../../${base}.scss`, import.meta.url)).catch(() => null);
      const md = await Deno.readTextFile(new URL(`../../../${base}.md`, import.meta.url)).catch(() => null);
      const json = await Deno.readTextFile(new URL(`../../../${base}.json`, import.meta.url)).then((t) => JSON.parse(t) as { $schema?: string }).catch(() => null);
      expect('iswd-state-diagram: tiene su modulo, su hoja y su ficha', ts !== null && scss !== null && md !== null, `faltan archivos de ${base}`);
      expect('iswd-state-diagram: la ficha tiene las secciones obligatorias', md !== null && REQUIRED_SECTIONS.every((s) => md.includes(s)), 'faltan secciones en la ficha');
      expect('iswd-state-diagram: su playground es iswc-preview/v1 y esta en la galeria', json?.$schema === 'iswc-preview/v1' && GALLERY.includes('iswd-state-diagram'), 'playground o galeria');
    },
  },
  {
    nombre: 'W-DG-CONTRATO-iswd-er-diagram: tiene sus cuatro archivos, su ficha con las secciones obligatorias y su playground en la galeria',
    categoria: 'what',
    async correr({ expect }) {
      const base = 'src/js/components/iswd/vistas/iswd-er-diagram';
      const ts = await Deno.readTextFile(new URL(`../../../${base}.ts`, import.meta.url)).catch(() => null);
      const scss = await Deno.readTextFile(new URL(`../../../${base}.scss`, import.meta.url)).catch(() => null);
      const md = await Deno.readTextFile(new URL(`../../../${base}.md`, import.meta.url)).catch(() => null);
      const json = await Deno.readTextFile(new URL(`../../../${base}.json`, import.meta.url)).then((t) => JSON.parse(t) as { $schema?: string }).catch(() => null);
      expect('iswd-er-diagram: tiene su modulo, su hoja y su ficha', ts !== null && scss !== null && md !== null, `faltan archivos de ${base}`);
      expect('iswd-er-diagram: la ficha tiene las secciones obligatorias', md !== null && REQUIRED_SECTIONS.every((s) => md.includes(s)), 'faltan secciones en la ficha');
      expect('iswd-er-diagram: su playground es iswc-preview/v1 y esta en la galeria', json?.$schema === 'iswc-preview/v1' && GALLERY.includes('iswd-er-diagram'), 'playground o galeria');
    },
  },
  {
    nombre: 'W-DG-CONTRATO-iswd-block-diagram: tiene sus cuatro archivos, su ficha con las secciones obligatorias y su playground en la galeria',
    categoria: 'what',
    async correr({ expect }) {
      const base = 'src/js/components/iswd/vistas/iswd-block-diagram';
      const ts = await Deno.readTextFile(new URL(`../../../${base}.ts`, import.meta.url)).catch(() => null);
      const scss = await Deno.readTextFile(new URL(`../../../${base}.scss`, import.meta.url)).catch(() => null);
      const md = await Deno.readTextFile(new URL(`../../../${base}.md`, import.meta.url)).catch(() => null);
      const json = await Deno.readTextFile(new URL(`../../../${base}.json`, import.meta.url)).then((t) => JSON.parse(t) as { $schema?: string }).catch(() => null);
      expect('iswd-block-diagram: tiene su modulo, su hoja y su ficha', ts !== null && scss !== null && md !== null, `faltan archivos de ${base}`);
      expect('iswd-block-diagram: la ficha tiene las secciones obligatorias', md !== null && REQUIRED_SECTIONS.every((s) => md.includes(s)), 'faltan secciones en la ficha');
      expect('iswd-block-diagram: su playground es iswc-preview/v1 y esta en la galeria', json?.$schema === 'iswc-preview/v1' && GALLERY.includes('iswd-block-diagram'), 'playground o galeria');
    },
  },
  {
    nombre: 'W-DG-CONTRATO-iswd-component-diagram: tiene sus cuatro archivos, su ficha con las secciones obligatorias y su playground en la galeria',
    categoria: 'what',
    async correr({ expect }) {
      const base = 'src/js/components/iswd/vistas/iswd-component-diagram';
      const ts = await Deno.readTextFile(new URL(`../../../${base}.ts`, import.meta.url)).catch(() => null);
      const scss = await Deno.readTextFile(new URL(`../../../${base}.scss`, import.meta.url)).catch(() => null);
      const md = await Deno.readTextFile(new URL(`../../../${base}.md`, import.meta.url)).catch(() => null);
      const json = await Deno.readTextFile(new URL(`../../../${base}.json`, import.meta.url)).then((t) => JSON.parse(t) as { $schema?: string }).catch(() => null);
      expect('iswd-component-diagram: tiene su modulo, su hoja y su ficha', ts !== null && scss !== null && md !== null, `faltan archivos de ${base}`);
      expect('iswd-component-diagram: la ficha tiene las secciones obligatorias', md !== null && REQUIRED_SECTIONS.every((s) => md.includes(s)), 'faltan secciones en la ficha');
      expect('iswd-component-diagram: su playground es iswc-preview/v1 y esta en la galeria', json?.$schema === 'iswc-preview/v1' && GALLERY.includes('iswd-component-diagram'), 'playground o galeria');
    },
  },
  {
    nombre: 'W-DG-CONTRATO-iswd-mindmap: tiene sus cuatro archivos, su ficha con las secciones obligatorias y su playground en la galeria',
    categoria: 'what',
    async correr({ expect }) {
      const base = 'src/js/components/iswd/vistas/iswd-mindmap';
      const ts = await Deno.readTextFile(new URL(`../../../${base}.ts`, import.meta.url)).catch(() => null);
      const scss = await Deno.readTextFile(new URL(`../../../${base}.scss`, import.meta.url)).catch(() => null);
      const md = await Deno.readTextFile(new URL(`../../../${base}.md`, import.meta.url)).catch(() => null);
      const json = await Deno.readTextFile(new URL(`../../../${base}.json`, import.meta.url)).then((t) => JSON.parse(t) as { $schema?: string }).catch(() => null);
      expect('iswd-mindmap: tiene su modulo, su hoja y su ficha', ts !== null && scss !== null && md !== null, `faltan archivos de ${base}`);
      expect('iswd-mindmap: la ficha tiene las secciones obligatorias', md !== null && REQUIRED_SECTIONS.every((s) => md.includes(s)), 'faltan secciones en la ficha');
      expect('iswd-mindmap: su playground es iswc-preview/v1 y esta en la galeria', json?.$schema === 'iswc-preview/v1' && GALLERY.includes('iswd-mindmap'), 'playground o galeria');
    },
  },
  {
    nombre: 'W-DG-CONTRATO-iswd-gantt: tiene sus cuatro archivos, su ficha con las secciones obligatorias y su playground en la galeria',
    categoria: 'what',
    async correr({ expect }) {
      const base = 'src/js/components/iswd/vistas/iswd-gantt';
      const ts = await Deno.readTextFile(new URL(`../../../${base}.ts`, import.meta.url)).catch(() => null);
      const scss = await Deno.readTextFile(new URL(`../../../${base}.scss`, import.meta.url)).catch(() => null);
      const md = await Deno.readTextFile(new URL(`../../../${base}.md`, import.meta.url)).catch(() => null);
      const json = await Deno.readTextFile(new URL(`../../../${base}.json`, import.meta.url)).then((t) => JSON.parse(t) as { $schema?: string }).catch(() => null);
      expect('iswd-gantt: tiene su modulo, su hoja y su ficha', ts !== null && scss !== null && md !== null, `faltan archivos de ${base}`);
      expect('iswd-gantt: la ficha tiene las secciones obligatorias', md !== null && REQUIRED_SECTIONS.every((s) => md.includes(s)), 'faltan secciones en la ficha');
      expect('iswd-gantt: su playground es iswc-preview/v1 y esta en la galeria', json?.$schema === 'iswc-preview/v1' && GALLERY.includes('iswd-gantt'), 'playground o galeria');
    },
  },
  {
    nombre: 'W-DG-CONTRATO-iswd-timeline: tiene sus cuatro archivos, su ficha con las secciones obligatorias y su playground en la galeria',
    categoria: 'what',
    async correr({ expect }) {
      const base = 'src/js/components/iswd/vistas/iswd-timeline';
      const ts = await Deno.readTextFile(new URL(`../../../${base}.ts`, import.meta.url)).catch(() => null);
      const scss = await Deno.readTextFile(new URL(`../../../${base}.scss`, import.meta.url)).catch(() => null);
      const md = await Deno.readTextFile(new URL(`../../../${base}.md`, import.meta.url)).catch(() => null);
      const json = await Deno.readTextFile(new URL(`../../../${base}.json`, import.meta.url)).then((t) => JSON.parse(t) as { $schema?: string }).catch(() => null);
      expect('iswd-timeline: tiene su modulo, su hoja y su ficha', ts !== null && scss !== null && md !== null, `faltan archivos de ${base}`);
      expect('iswd-timeline: la ficha tiene las secciones obligatorias', md !== null && REQUIRED_SECTIONS.every((s) => md.includes(s)), 'faltan secciones en la ficha');
      expect('iswd-timeline: su playground es iswc-preview/v1 y esta en la galeria', json?.$schema === 'iswc-preview/v1' && GALLERY.includes('iswd-timeline'), 'playground o galeria');
    },
  },
  {
    nombre: 'W-DG-CONTRATO-iswd-org-chart: tiene sus cuatro archivos, su ficha con las secciones obligatorias y su playground en la galeria',
    categoria: 'what',
    async correr({ expect }) {
      const base = 'src/js/components/iswd/vistas/iswd-org-chart';
      const ts = await Deno.readTextFile(new URL(`../../../${base}.ts`, import.meta.url)).catch(() => null);
      const scss = await Deno.readTextFile(new URL(`../../../${base}.scss`, import.meta.url)).catch(() => null);
      const md = await Deno.readTextFile(new URL(`../../../${base}.md`, import.meta.url)).catch(() => null);
      const json = await Deno.readTextFile(new URL(`../../../${base}.json`, import.meta.url)).then((t) => JSON.parse(t) as { $schema?: string }).catch(() => null);
      expect('iswd-org-chart: tiene su modulo, su hoja y su ficha', ts !== null && scss !== null && md !== null, `faltan archivos de ${base}`);
      expect('iswd-org-chart: la ficha tiene las secciones obligatorias', md !== null && REQUIRED_SECTIONS.every((s) => md.includes(s)), 'faltan secciones en la ficha');
      expect('iswd-org-chart: su playground es iswc-preview/v1 y esta en la galeria', json?.$schema === 'iswc-preview/v1' && GALLERY.includes('iswd-org-chart'), 'playground o galeria');
    },
  },
  {
    nombre: 'W-DG-CONTRATO-iswd-sankey-diagram: tiene sus cuatro archivos, su ficha con las secciones obligatorias y su playground en la galeria',
    categoria: 'what',
    async correr({ expect }) {
      const base = 'src/js/components/iswd/vistas/iswd-sankey-diagram';
      const ts = await Deno.readTextFile(new URL(`../../../${base}.ts`, import.meta.url)).catch(() => null);
      const scss = await Deno.readTextFile(new URL(`../../../${base}.scss`, import.meta.url)).catch(() => null);
      const md = await Deno.readTextFile(new URL(`../../../${base}.md`, import.meta.url)).catch(() => null);
      const json = await Deno.readTextFile(new URL(`../../../${base}.json`, import.meta.url)).then((t) => JSON.parse(t) as { $schema?: string }).catch(() => null);
      expect('iswd-sankey-diagram: tiene su modulo, su hoja y su ficha', ts !== null && scss !== null && md !== null, `faltan archivos de ${base}`);
      expect('iswd-sankey-diagram: la ficha tiene las secciones obligatorias', md !== null && REQUIRED_SECTIONS.every((s) => md.includes(s)), 'faltan secciones en la ficha');
      expect('iswd-sankey-diagram: su playground es iswc-preview/v1 y esta en la galeria', json?.$schema === 'iswc-preview/v1' && GALLERY.includes('iswd-sankey-diagram'), 'playground o galeria');
    },
  },
  {
    nombre: 'W-DG-CONTRATO-iswd-quadrant-chart: tiene sus cuatro archivos, su ficha con las secciones obligatorias y su playground en la galeria',
    categoria: 'what',
    async correr({ expect }) {
      const base = 'src/js/components/iswd/vistas/iswd-quadrant-chart';
      const ts = await Deno.readTextFile(new URL(`../../../${base}.ts`, import.meta.url)).catch(() => null);
      const scss = await Deno.readTextFile(new URL(`../../../${base}.scss`, import.meta.url)).catch(() => null);
      const md = await Deno.readTextFile(new URL(`../../../${base}.md`, import.meta.url)).catch(() => null);
      const json = await Deno.readTextFile(new URL(`../../../${base}.json`, import.meta.url)).then((t) => JSON.parse(t) as { $schema?: string }).catch(() => null);
      expect('iswd-quadrant-chart: tiene su modulo, su hoja y su ficha', ts !== null && scss !== null && md !== null, `faltan archivos de ${base}`);
      expect('iswd-quadrant-chart: la ficha tiene las secciones obligatorias', md !== null && REQUIRED_SECTIONS.every((s) => md.includes(s)), 'faltan secciones en la ficha');
      expect('iswd-quadrant-chart: su playground es iswc-preview/v1 y esta en la galeria', json?.$schema === 'iswc-preview/v1' && GALLERY.includes('iswd-quadrant-chart'), 'playground o galeria');
    },
  },
  {
    nombre: 'W-DG-CONTRATO-iswd-venn-diagram: tiene sus cuatro archivos, su ficha con las secciones obligatorias y su playground en la galeria',
    categoria: 'what',
    async correr({ expect }) {
      const base = 'src/js/components/iswd/vistas/iswd-venn-diagram';
      const ts = await Deno.readTextFile(new URL(`../../../${base}.ts`, import.meta.url)).catch(() => null);
      const scss = await Deno.readTextFile(new URL(`../../../${base}.scss`, import.meta.url)).catch(() => null);
      const md = await Deno.readTextFile(new URL(`../../../${base}.md`, import.meta.url)).catch(() => null);
      const json = await Deno.readTextFile(new URL(`../../../${base}.json`, import.meta.url)).then((t) => JSON.parse(t) as { $schema?: string }).catch(() => null);
      expect('iswd-venn-diagram: tiene su modulo, su hoja y su ficha', ts !== null && scss !== null && md !== null, `faltan archivos de ${base}`);
      expect('iswd-venn-diagram: la ficha tiene las secciones obligatorias', md !== null && REQUIRED_SECTIONS.every((s) => md.includes(s)), 'faltan secciones en la ficha');
      expect('iswd-venn-diagram: su playground es iswc-preview/v1 y esta en la galeria', json?.$schema === 'iswc-preview/v1' && GALLERY.includes('iswd-venn-diagram'), 'playground o galeria');
    },
  },
  {
    nombre: 'W-DG-CONTRATO-iswd-use-case-diagram: tiene sus cuatro archivos, su ficha con las secciones obligatorias y su playground en la galeria',
    categoria: 'what',
    async correr({ expect }) {
      const base = 'src/js/components/iswd/vistas/iswd-use-case-diagram';
      const ts = await Deno.readTextFile(new URL(`../../../${base}.ts`, import.meta.url)).catch(() => null);
      const scss = await Deno.readTextFile(new URL(`../../../${base}.scss`, import.meta.url)).catch(() => null);
      const md = await Deno.readTextFile(new URL(`../../../${base}.md`, import.meta.url)).catch(() => null);
      const json = await Deno.readTextFile(new URL(`../../../${base}.json`, import.meta.url)).then((t) => JSON.parse(t) as { $schema?: string }).catch(() => null);
      expect('iswd-use-case-diagram: tiene su modulo, su hoja y su ficha', ts !== null && scss !== null && md !== null, `faltan archivos de ${base}`);
      expect('iswd-use-case-diagram: la ficha tiene las secciones obligatorias', md !== null && REQUIRED_SECTIONS.every((s) => md.includes(s)), 'faltan secciones en la ficha');
      expect('iswd-use-case-diagram: su playground es iswc-preview/v1 y esta en la galeria', json?.$schema === 'iswc-preview/v1' && GALLERY.includes('iswd-use-case-diagram'), 'playground o galeria');
    },
  },
  {
    nombre: 'W-DG-CONTRATO-iswd-swimlane-diagram: tiene sus cuatro archivos, su ficha con las secciones obligatorias y su playground en la galeria',
    categoria: 'what',
    async correr({ expect }) {
      const base = 'src/js/components/iswd/vistas/iswd-swimlane-diagram';
      const ts = await Deno.readTextFile(new URL(`../../../${base}.ts`, import.meta.url)).catch(() => null);
      const scss = await Deno.readTextFile(new URL(`../../../${base}.scss`, import.meta.url)).catch(() => null);
      const md = await Deno.readTextFile(new URL(`../../../${base}.md`, import.meta.url)).catch(() => null);
      const json = await Deno.readTextFile(new URL(`../../../${base}.json`, import.meta.url)).then((t) => JSON.parse(t) as { $schema?: string }).catch(() => null);
      expect('iswd-swimlane-diagram: tiene su modulo, su hoja y su ficha', ts !== null && scss !== null && md !== null, `faltan archivos de ${base}`);
      expect('iswd-swimlane-diagram: la ficha tiene las secciones obligatorias', md !== null && REQUIRED_SECTIONS.every((s) => md.includes(s)), 'faltan secciones en la ficha');
      expect('iswd-swimlane-diagram: su playground es iswc-preview/v1 y esta en la galeria', json?.$schema === 'iswc-preview/v1' && GALLERY.includes('iswd-swimlane-diagram'), 'playground o galeria');
    },
  },
  {
    nombre: 'W-DG-CONTRATO-iswd-journey-map: tiene sus cuatro archivos, su ficha con las secciones obligatorias y su playground en la galeria',
    categoria: 'what',
    async correr({ expect }) {
      const base = 'src/js/components/iswd/vistas/iswd-journey-map';
      const ts = await Deno.readTextFile(new URL(`../../../${base}.ts`, import.meta.url)).catch(() => null);
      const scss = await Deno.readTextFile(new URL(`../../../${base}.scss`, import.meta.url)).catch(() => null);
      const md = await Deno.readTextFile(new URL(`../../../${base}.md`, import.meta.url)).catch(() => null);
      const json = await Deno.readTextFile(new URL(`../../../${base}.json`, import.meta.url)).then((t) => JSON.parse(t) as { $schema?: string }).catch(() => null);
      expect('iswd-journey-map: tiene su modulo, su hoja y su ficha', ts !== null && scss !== null && md !== null, `faltan archivos de ${base}`);
      expect('iswd-journey-map: la ficha tiene las secciones obligatorias', md !== null && REQUIRED_SECTIONS.every((s) => md.includes(s)), 'faltan secciones en la ficha');
      expect('iswd-journey-map: su playground es iswc-preview/v1 y esta en la galeria', json?.$schema === 'iswc-preview/v1' && GALLERY.includes('iswd-journey-map'), 'playground o galeria');
    },
  },
]);
