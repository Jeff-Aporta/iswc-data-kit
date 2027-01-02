// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
// data-grid-altura.test.ts — la altura de la tabla, vista desde fuera.
//
//   W-E2E-DGA-01  con `auto-height` la tabla mide lo que miden sus filas: no queda desplazamiento por dentro;
//   W-E2E-DGA-02  sin `auto-height` conserva su altura fija y las filas se desplazan por dentro.
import { fileURLToPath } from 'node:url';
import { serveDir } from '@std/http/file-server';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { cerrarChromium, hayNavegadorDePruebas, lanzarChromium } from '../_shared/navegador.ts';
import { CLON_DER, enrutarCdn, hayClones, waitForKit, withoutKit } from '../_shared/clones.ts';

const raizRepo = fileURLToPath(new URL('../../../', import.meta.url));
const hayNavegador = await hayNavegadorDePruebas();
type Medida = { alto: number; contenido: number; visible: number };

/** Monta una tabla de 30 filas y dice cuánto mide y cuánto de su contenido queda a la vista. */
async function medir(auto: boolean): Promise<Medida | null> {
  const ac = new AbortController();
  const srv = Deno.serve({ port: 0, hostname: '127.0.0.1', signal: ac.signal, onListen: () => {} }, (req) => serveDir(req, { fsRoot: raizRepo, quiet: true }));
  const browser = await lanzarChromium();
  try {
    const page = await (await browser.newContext({ viewport: { width: 1000, height: 700 } })).newPage();
    if (hayClones && CLON_DER) await enrutarCdn(page);
    await page.goto(`http://127.0.0.1:${(srv.addr as Deno.NetAddr).port}/view/audit-trail/index.html`, { waitUntil: 'domcontentloaded' });
    await page.evaluate((a: boolean) => {
      const g = Object.assign(document.createElement('iswc-data-grid'), { id: 'dga' });
      if (a) g.setAttribute('auto-height', '');
      document.body.prepend(g);
    }, auto);
    await waitForKit(page, 'iswc-data-grid');
    if (!await page.evaluate(() => Boolean(customElements.get('iswc-data-grid')))) return null;
    await page.evaluate(() => Object.assign(document.getElementById('dga')!, {
      columns: [{ field: 'id', headerName: 'N.º' }, { field: 'nombre', headerName: 'Nombre' }],
      rows: Array.from({ length: 30 }, (_, i) => ({ id: i + 1, nombre: `Fila ${i + 1}` })),
    }));
    await page.waitForFunction(() => (document.getElementById('dga')?.shadowRoot?.textContent ?? '').includes('Fila 1'), null, { timeout: 60_000 });
    await page.waitForTimeout(500);
    return await page.evaluate(() => {
      const g = document.getElementById('dga')!, v = g.shadowRoot!.querySelector('.viewport')!;
      return { alto: g.getBoundingClientRect().height, contenido: v.scrollHeight, visible: v.clientHeight };
    });
  } finally {
    await cerrarChromium(browser);
    ac.abort();
    await srv.finished;
  }
}

export default definirPruebas([
  {
    nombre: 'W-E2E-DGA-01 con auto-height la tabla mide lo que miden sus filas',
    categoria: 'what',
    timeoutMs: 240_000,
    async correr({ expect, saltar }) {
      if (!hayNavegador) { saltar('sin navegador de pruebas en esta maquina'); return; }
      const m = await medir(true);
      if (!m) { withoutKit(saltar); return; }
      expect('las 30 filas quedan a la vista, sin desplazamiento por dentro', m.contenido - m.visible <= 2, JSON.stringify(m));
      expect('la tabla crece con ellas', m.alto >= 30 * 24, JSON.stringify(m));
    },
  },
  {
    nombre: 'W-E2E-DGA-02 sin auto-height conserva su altura y se desplaza por dentro',
    categoria: 'what',
    timeoutMs: 240_000,
    async correr({ expect, saltar }) {
      if (!hayNavegador) { saltar('sin navegador de pruebas en esta maquina'); return; }
      const m = await medir(false);
      if (!m) { withoutKit(saltar); return; }
      expect('hay mas filas de las que caben', m.contenido > m.visible + 50, JSON.stringify(m));
    },
  },
]);
