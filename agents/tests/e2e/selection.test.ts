// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
/**
 * selection.test.ts — elegir varios con el ratón y el teclado en el tablero (`iswc-kanban`) y en la rejilla (`iswc-data-grid`),
 * con los gestos comunes a toda lista (`core/seleccion` del kit).
 *
 *   W-E2E-SEL-01  tablero: clic, Ctrl, Mayús, Ctrl+A, Escape, mantener pulsado, clic fuera y menú.
 *   W-E2E-SEL-02  tablero: arrastrar una elegida se lleva el lote.
 *   W-E2E-SEL-03  rejilla: clic, tramo, sumar, mantener pulsado; un clic fuera no la vacía.
 */
import { fileURLToPath } from 'node:url';
import { serveDir } from '@std/http/file-server';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { cerrarChromium, hayNavegadorDePruebas, lanzarChromium } from '../_shared/navegador.ts';
import { enrutarCdn, hayClones, withoutKit } from '../_shared/clones.ts';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const TIMEOUT_E2E = 240_000;
const hasBrowser = await hayNavegadorDePruebas();

type Browser = Awaited<ReturnType<typeof lanzarChromium>>;
type Page = Awaited<ReturnType<Browser['newPage']>>;
type Check = (que: string, ok: boolean, detalle?: string) => void;
type Board = HTMLElement & { selected: HTMLElement[] };
type Grid = HTMLElement & { rowSelectionModel: Iterable<number>; columns: unknown[]; rows: unknown[] };

/** Abre la vista del tablero, pone en ella lo que mira la prueba y la cierra al acabar. */
async function onPage(html: string, saltar: (m: string) => void, run: (page: Page) => Promise<void>): Promise<void> {
  if (!hasBrowser) return saltar('sin Edge en esta maquina');
  const stop = new AbortController();
  const server = Deno.serve({ port: 0, hostname: '127.0.0.1', signal: stop.signal, onListen: () => {} }, (req) => serveDir(req, { fsRoot: ROOT, quiet: true }));
  const browser = await lanzarChromium();
  try {
    const page = await (await browser.newContext({ viewport: { width: 1320, height: 1000 } })).newPage();
    if (hayClones) await enrutarCdn(page);
    await page.goto(`http://127.0.0.1:${(server.addr as Deno.NetAddr).port}/view/kanban/index.html`, { waitUntil: 'domcontentloaded' });
    const ready = await page.waitForFunction(() => !!customElements.get('iswc-kanban'), null, { timeout: 60_000 }).then(() => true, () => false);
    if (!ready) return withoutKit(saltar);
    await page.evaluate(async (body) => {
      document.body.innerHTML = body + '<p id="outside">fuera</p>';
      await import(new URL('/dist/cdn/js/components/iswdt/data/data-grid.min.mjs', location.href).href);
    }, html);
    await run(page);
  } finally {
    await cerrarChromium(browser);
    stop.abort();
    await server.finished;
  }
}

/** Mantiene pulsado un elemento más de lo que dura un clic. */
async function hold(page: Page, selector: string): Promise<void> {
  const target = page.locator(selector).first();
  await target.scrollIntoViewIfNeeded();
  const box = (await target.boundingBox())!;
  await page.mouse.move(box.x + 12, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(700);
  await page.mouse.up();
}

const BOARD = '<iswc-kanban id="board"><iswc-kanban-column title="Uno" stage="a"><iswc-kanban-card heading="A"></iswc-kanban-card><iswc-kanban-card heading="B"></iswc-kanban-card></iswc-kanban-column>'
  + '<iswc-kanban-column title="Dos" stage="b"><iswc-kanban-card heading="C"></iswc-kanban-card><iswc-kanban-card heading="D"></iswc-kanban-card></iswc-kanban-column></iswc-kanban>';
const card = (heading: string): string => `iswc-kanban-card[heading="${heading}"]`;
const chosen = (page: Page): Promise<string> => page.evaluate(() => (document.getElementById('board') as Board).selected.map((c) => c.getAttribute('heading')).sort().join(''));

/** Comprueba lo elegido tras un gesto. */
const after = async (expect: Check, que: string, got: Promise<string>, want: string): Promise<void> => {
  const real = await got;
  expect(que, real === want, `elegido «${real}», se esperaba «${want}»`);
};

export default definirPruebas([
  {
    nombre: 'W-E2E-SEL-01 el tablero elige con los gestos comunes a toda lista',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    correr: ({ expect, saltar }) => onPage(BOARD, saltar, async (page) => {
      await page.click(card('A'));
      await page.click(card('C'));
      await after(expect, 'un clic deja solo esa', chosen(page), 'C');
      await page.click(card('B'), { modifiers: ['Control'] });
      await after(expect, 'Ctrl suma', chosen(page), 'BC');
      await page.click(card('D'), { modifiers: ['Shift'] });
      await after(expect, 'Mayús elige el tramo', chosen(page), 'BCD');
      await page.press(card('D'), 'Escape');
      await after(expect, 'Escape suelta', chosen(page), '');
      await page.press(card('A'), 'Control+a');
      await after(expect, 'Ctrl+A las elige todas', chosen(page), 'ABCD');
      await page.click('#outside');
      await after(expect, 'un clic fuera suelta', chosen(page), '');
      await hold(page, card('A'));
      await page.click(card('D'));
      await after(expect, 'tras mantener pulsado, cada clic suma', chosen(page), 'AD');
      await page.click('#outside');
      await page.click(card('B'), { button: 'right' });
      await page.locator('#board iswc-context-menu button').first().click();
      await after(expect, 'el menú del clic derecho elige', chosen(page), 'B');
    }),
  },
  {
    nombre: 'W-E2E-SEL-02 arrastrar una tarjeta elegida se lleva el lote y sigue elegido',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    correr: ({ expect, saltar }) => onPage(BOARD, saltar, async (page) => {
      await page.click(card('A'));
      await page.click(card('B'), { modifiers: ['Control'] });
      await page.locator(card('A')).dragTo(page.locator('iswc-kanban-column[stage="b"]'));
      await page.waitForFunction(() => document.querySelectorAll('iswc-kanban-column[stage="b"] > iswc-kanban-card').length === 4, null, { timeout: 5_000 }).catch(() => null);
      expect('las dos cambian de columna', await page.locator('iswc-kanban-column[stage="b"] > iswc-kanban-card').count() === 4);
      await after(expect, 'el lote sigue elegido', chosen(page), 'AB');
    }),
  },
  {
    nombre: 'W-E2E-SEL-03 la rejilla elige filas con los mismos gestos y no se vacía al pulsar fuera',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    correr: ({ expect, saltar }) => onPage('<iswc-data-grid id="grid" selection-mode="multiple" auto-height></iswc-data-grid>', saltar, async (page) => {
      await page.evaluate(() => {
        const grid = document.getElementById('grid') as Grid;
        grid.columns = [{ field: 'name', headerName: 'Nombre', flex: 1 }];
        grid.rows = [1, 2, 3, 4, 5].map((id) => ({ id, name: 'Fila ' + id }));
      });
      const row = (n: number): string => `#grid .row-wrap >> nth=${n - 1} >> .cell >> nth=0`;
      const rows = (): Promise<string> => page.evaluate(() => [...(document.getElementById('grid') as Grid).rowSelectionModel].sort().join(''));
      await page.click(row(1));
      await page.click(row(3));
      await after(expect, 'un clic deja solo esa fila', rows(), '3');
      await page.click(row(5), { modifiers: ['Shift'] });
      await after(expect, 'Mayús elige el tramo', rows(), '345');
      await page.click(row(4), { modifiers: ['Control'] });
      await after(expect, 'Ctrl quita una', rows(), '35');
      await page.click('#outside');
      await after(expect, 'un clic fuera no la vacía', rows(), '35');
      await page.evaluate(() => { (document.getElementById('grid') as Grid).rowSelectionModel = []; });
      await hold(page, row(2));
      await page.click(row(4));
      await after(expect, 'tras mantener pulsado, cada clic suma', rows(), '24');
      await page.evaluate(() => { (document.getElementById('grid') as Grid).rowSelectionModel = []; });
      await page.click(row(1));
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Shift+Space');
      await after(expect, 'Mayús+Espacio suma la fila enfocada', rows(), '12');
      await page.keyboard.press('Shift+Space');
      await after(expect, 'y otra vez la quita, sin soltar las demás', rows(), '1');
    }),
  },
]);
