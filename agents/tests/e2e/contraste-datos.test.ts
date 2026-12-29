// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
/**
 * contraste-datos.test.ts — e2e: los componentes de datos y el visor de diagramas se leen en cualquier tema.
 *
 *   W-E2E-CTX-01  rejilla, tabla, hoja de cálculo, diagrama y piezas de seguimiento: ningún texto por debajo de WCAG AA en
 *                 claro, oscuro y sus dos versiones Panda, con el filtro de la rejilla y el menú de la hoja abiertos
 *   W-E2E-CTX-02  el visor arranca en claro aunque el sistema prefiera oscuro, recuerda lo elegido y trae UN pie
 *   W-E2E-CTX-03  el ER del visor dibuja una línea por cada relación del JSON
 *   W-E2E-CTX-04  las demos de los diagramas y gráficos: su letra se lee sobre la forma que tiene debajo en los cuatro casos,
 *                 y en el Gantt los nombres no caen encima de las barras
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Browser, Page } from 'playwright';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { codificarDiagrama } from '../../../src/js/diagrams/utils/diagram-url.ts';
import { cerrarChromium, hayNavegadorDePruebas, lanzarChromium, servir } from '../_shared/navegador.ts';
import { enrutarCdn, hayClones } from '../_shared/clones.ts';
import { audit } from '../_shared/contraste.ts';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const hasBrowser = await hayNavegadorDePruebas();

const ER = {
  erDiagram: {
    entities: ['cliente', 'pedido', 'linea'].map((id) => ({ id, name: id, fields: [{ name: 'id', type: 'string', pk: true }, { name: 'nombre', type: 'string' }] })),
    relations: [{ id: 'a', from: 'pedido', to: 'cliente', fromCard: 'N', toCard: '1' }, { id: 'b', from: 'linea', to: 'pedido', fromCard: 'N', toCard: '1' }],
  },
};
const COLUMNS = [{ field: 'sku', header: 'SKU', filter: true, sortable: true }, { field: 'name', header: 'Producto', filter: true }, { field: 'price', header: 'Precio', type: 'number' }];
const ROWS = Array.from({ length: 12 }, (_, i) => ({ id: `r${i}`, sku: `A-${i}`, name: `Producto ${i}`, price: i * 1000 }));
const SHEET = [['Producto', 'Cantidad', 'Total'], ['Pan', 4, '=B2*2'], ['Café', 7, '=B3*3']];

const ORG = [{ id: 'ceo', name: 'Carolina Méndez', title: 'Gerencia', parent: null }, { id: 'cto', name: 'Pedro Castaño', title: 'Tecnología', parent: 'ceo' }];
const CHART = { labels: ['Ene', 'Feb', 'Mar'], datasets: [{ label: 'Ingresos', data: [12, 15, 14] }, { label: 'Gastos', data: [9, 11, 10] }] };
const TAGS = ['iswc-ag-grid', 'iswc-data-grid', 'iswc-spreadsheet', 'iswd-er-diagram', 'iswc-stat', 'iswc-kanban', 'iswc-kanban-column', 'iswc-kanban-card', 'iswd-org-chart', 'iswc-chart', 'iswc-gauge'];
const MARKUP = `
  <iswc-ag-grid id="ag" page-size="6" selectable style="height: 22em"><script type="application/json">${JSON.stringify(COLUMNS)}</script></iswc-ag-grid>
  <iswc-data-grid id="dg" style="height: 16em"></iswc-data-grid>
  <iswc-spreadsheet rows="8" cols="6" value='${JSON.stringify(SHEET)}'></iswc-spreadsheet>
  <iswd-er-diagram style="height: 24em"><script type="application/json">${JSON.stringify(ER)}</script></iswd-er-diagram>
  <iswc-stat label="Ventas" value="$ 1.200" trend="up" trend-value="12 %"></iswc-stat>
  <iswc-kanban><iswc-kanban-column title="En cocina"><iswc-kanban-card heading="Mesa 4">Dos cafés</iswc-kanban-card></iswc-kanban-column></iswc-kanban>
  <iswd-org-chart style="height: 18em"><script type="application/json">${JSON.stringify(ORG)}</script></iswd-org-chart>
  <iswc-chart type="bar" label="Ingresos y gastos"><script type="application/json">${JSON.stringify({ data: CHART })}</script></iswc-chart>
  <iswc-gauge value="67" label="Conversión" unit="%"></iswc-gauge>`;

/** Tags con letra dibujada en SVG: se miden sus demos reales, las de `iswc-preview/v1`. */
const DRAWN = ['charts/doughnut-chart', 'charts/pie-chart', 'charts/treemap', 'data-viz/heatmap', ...['block', 'class', 'component', 'er', 'sequence', 'state', 'swimlane', 'use-case', 'venn'].map((name) => `vistas/iswd-${name}-diagram`), 'vistas/iswd-flowchart', 'vistas/iswd-gantt', 'vistas/iswd-mindmap'];
const drawnDemos = (): { tag: string; html: string }[] => DRAWN.map((file) => {
  const preview = JSON.parse(readFileSync(new URL(`../../../src/js/components/iswd/${file}.json`, import.meta.url), 'utf8')) as { tag: string; sections: { blocks?: { kind: string; html?: string | string[] }[] }[] };
  const demos = preview.sections.flatMap((section) => section.blocks ?? []).filter((block) => block.kind === 'demo');
  return { tag: preview.tag, html: demos.map((block) => [block.html ?? ''].flat().join('\n')).join('\n') };
});

async function withPage(options: { colorScheme?: 'dark' | 'light' }, run: (page: Page, base: string) => Promise<void>): Promise<void> {
  const browser: Browser = await lanzarChromium();
  const server = await servir(ROOT);
  try {
    const page = await (await browser.newContext({ viewport: { width: 1400, height: 1000 }, ...options })).newPage();
    if (hayClones) await enrutarCdn(page);
    await run(page, server.base);
  } finally {
    await cerrarChromium(browser);
    await server.apagar();
  }
}

export default definirPruebas([
  {
    nombre: 'W-E2E-CTX-01 los componentes de datos contrastan en los cuatro casos con menus abiertos',
    categoria: 'what',
    timeoutMs: 300_000,
    async correr({ expect, saltar }) {
      if (!hasBrowser) return saltar('sin Edge en esta maquina');
      await withPage({}, async (page, base) => {
        await page.goto(`${base}view/trace-log/`, { waitUntil: 'load' });
        await page.waitForSelector('html[data-app-ready]', { state: 'attached', timeout: 60_000 });
        await page.evaluate(async ({ tags, markup, columns, rows }) => {
          const extra = document.createElement('div');
          extra.style.cssText = 'display: grid; gap: 1em; margin-block: 1em';
          extra.innerHTML = markup;
          (document.querySelector('.pie-tema') ?? document.body.lastElementChild)!.before(extra);
          await (globalThis as unknown as { iswcLoader: { load(...tags: string[]): Promise<unknown> } }).iswcLoader.load(...tags);
          Object.assign(document.querySelector('#ag')!, { rows, data: rows });
          Object.assign(document.querySelector('#dg')!, { columns, rows, data: rows });
        }, { tags: TAGS, markup: MARKUP, columns: COLUMNS, rows: ROWS });
        await page.getByText('Producto 1', { exact: true }).first().waitFor({ timeout: 60_000 });
        await page.waitForTimeout(2500);
        const failures: string[] = [];
        for (const theme of ['light', 'dark']) {
          for (const panda of [false, true]) {
            await page.evaluate(({ theme, panda }) => {
              document.documentElement.dataset.theme = theme;
              document.documentElement.toggleAttribute('data-panda', panda);
            }, { theme, panda });
            // La celda se trae a la vista ANTES de la espera: el menú se cierra con cualquier scroll, y el que hace el clic para
            // llegar hasta ella puede avisar tarde, con el menú ya abierto.
            const cell = page.locator('#ag .mim-dg__cell, #ag [role="gridcell"]').first();
            await cell.scrollIntoViewIfNeeded();
            await page.waitForTimeout(900);
            const mode = `${theme}${panda ? ' panda' : ''}`;
            const rest = await audit(page);
            expect(`${mode}: hay textos que medir (${rest.measured})`, rest.measured > 60);
            await cell.click({ button: 'right' });
            await page.waitForTimeout(400);
            const menu = await audit(page);
            expect(`${mode}: el menú de la rejilla se abre (${rest.measured} → ${menu.measured})`, menu.measured > rest.measured);
            await page.keyboard.press('Escape');
            // La hoja re-dibuja al cambiar de tema: si el clic cae en medio, se repite.
            let sheetMenu = rest;
            for (let turn = 0; turn < 4 && sheetMenu.measured <= rest.measured; turn += 1) {
              await page.locator('iswc-spreadsheet [role="gridcell"], iswc-spreadsheet td').nth(2 + turn).click({ button: 'right' });
              await page.waitForTimeout(500);
              sheetMenu = await audit(page);
            }
            expect(`${mode}: el menú de la hoja se abre (${rest.measured} → ${sheetMenu.measured})`, sheetMenu.measured > rest.measured);
            await page.keyboard.press('Escape');
            failures.push(...[...rest.bad, ...menu.bad, ...sheetMenu.bad].map((line) => `${mode}: ${line}`));
          }
        }
        const unique = [...new Set(failures)];
        expect(`0 textos sin contraste (${unique.length})`, unique.length === 0, unique.slice(0, 40).join(' | '));
      });
    },
  },
  {
    nombre: 'W-E2E-CTX-02 el visor arranca en claro, recuerda lo elegido y trae un solo pie',
    categoria: 'what',
    timeoutMs: 180_000,
    async correr({ expect, saltar }) {
      if (!hasBrowser) return saltar('sin Edge en esta maquina');
      await withPage({ colorScheme: 'dark' }, async (page, base) => {
        const url = `${base}view/diagrama/?d=${await codificarDiagrama({ tag: 'iswd-er-diagram', payload: ER })}`;
        const theme = (): Promise<string | undefined> => page.evaluate(() => document.documentElement.dataset.theme);
        await page.goto(url, { waitUntil: 'load' });
        await page.waitForSelector('html[data-app-ready]', { state: 'attached', timeout: 60_000 });
        expect(`arranca en claro (${await theme()})`, await theme() === 'light');
        const footers = await page.locator('footer, iswdt-page-footer').count();
        const toggles = await page.locator('iswc-theme-toggle').count();
        expect(`un pie y un interruptor de tema (${footers}, ${toggles})`, footers === 1 && toggles === 1);
        await page.locator('iswc-theme-toggle').click();
        await page.waitForFunction(() => document.documentElement.dataset.theme === 'dark', null, { timeout: 10_000 });
        await page.reload({ waitUntil: 'load' });
        await page.waitForSelector('html[data-app-ready]', { state: 'attached', timeout: 60_000 });
        expect(`tras recargar sigue en oscuro (${await theme()})`, await theme() === 'dark');
      });
    },
  },
  {
    nombre: 'W-E2E-CTX-03 el ER del visor dibuja una linea por relacion',
    categoria: 'what',
    timeoutMs: 180_000,
    async correr({ expect, saltar }) {
      if (!hasBrowser) return saltar('sin Edge en esta maquina');
      await withPage({}, async (page, base) => {
        await page.goto(`${base}view/diagrama/?d=${await codificarDiagrama({ tag: 'iswd-er-diagram', payload: ER })}`, { waitUntil: 'load' });
        await page.locator('iswd-er-diagram svg').first().waitFor({ timeout: 60_000 });
        await page.waitForTimeout(1500);
        const drawn = await page.evaluate(() => {
          const svg = document.querySelector('iswd-er-diagram')!.shadowRoot!.querySelector('svg')!;
          return [...svg.querySelectorAll<SVGPathElement>('[data-rel-id] path, path[data-rel-id], .er-rel path, path.er-rel')]
            .filter((path) => path.getTotalLength() > 20 && getComputedStyle(path).stroke !== 'none' && Number(getComputedStyle(path).opacity) > 0).length;
        });
        expect(`se ven las 2 relaciones (${drawn} trazos)`, drawn >= 2);
      });
    },
  },
  {
    nombre: 'W-E2E-CTX-04 la letra de los diagramas se lee sobre la forma que tiene debajo',
    categoria: 'what',
    timeoutMs: 300_000,
    async correr({ expect, saltar }) {
      if (!hasBrowser) return saltar('sin Edge en esta maquina');
      await withPage({}, async (page, base) => {
        await page.goto(`${base}view/trace-log/`, { waitUntil: 'load' });
        await page.waitForSelector('html[data-app-ready]', { state: 'attached', timeout: 60_000 });
        const failures: string[] = [];
        for (const { tag, html } of drawnDemos()) {
          await page.evaluate(async ({ tag, html }) => {
            document.body.innerHTML = html;
            await (globalThis as unknown as { iswcLoader: { load(...tags: string[]): Promise<unknown> } }).iswcLoader.load(tag);
          }, { tag, html });
          for (const theme of ['light', 'dark']) {
            for (const panda of [false, true]) {
              await page.evaluate(({ theme, panda }) => {
                document.documentElement.dataset.theme = theme;
                document.documentElement.toggleAttribute('data-panda', panda);
              }, { theme, panda });
              await page.waitForTimeout(700);
              const mode = `${theme}${panda ? ' panda' : ''}`;
              const { measured, bad } = await audit(page);
              expect(`${tag} en ${mode}: hay letra que medir (${measured})`, measured > 0);
              failures.push(...bad.filter((line) => line.startsWith(tag)).map((line) => `${mode}: ${line}`));
            }
          }
        }
        expect(`0 letras sin contraste (${failures.length})`, failures.length === 0, failures.slice(0, 40).join(' | '));
      });
    },
  },
]);
