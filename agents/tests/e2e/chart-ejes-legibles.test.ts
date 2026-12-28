// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
/**
 * chart-ejes-legibles.test.ts — e2e: las etiquetas del eje de categorías del gráfico nunca se enciman.
 *
 *   W-E2E-EJES-01  con 7, 28, 90 y 365 puntos a 375 y 1280 px, ninguna caja de rótulo pisa a otra (cajas medidas)
 *   W-E2E-EJES-02  con pocos puntos se ven todos los rótulos, y con muchos se ven el primero y los espaciados
 *   W-E2E-EJES-03  el dato al pasar el puntero sigue diciendo la etiqueta completa del punto
 */
import { fileURLToPath } from 'node:url';
import type { Page } from 'playwright';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { cerrarChromium, hayNavegadorDePruebas, lanzarChromium, servir } from '../_shared/navegador.ts';
import { enrutarCdn, hayClones } from '../_shared/clones.ts';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const hasBrowser = await hayNavegadorDePruebas();

const COUNTS = [7, 28, 90, 365];
const WIDTHS = [375, 1280];

interface Medida { total: number; shown: number; first: boolean; overlaps: string[]; texts: string[] }

/** Pinta un gráfico de `count` días en `width` px y mide las cajas de los rótulos del eje X. */
async function medir(page: Page, count: number, width: number): Promise<Medida> {
  await page.setViewportSize({ width, height: 900 });
  return await page.evaluate(async ({ count, width }) => {
    document.querySelector('#ejes')?.remove();
    const host = document.createElement('div');
    host.id = 'ejes';
    host.style.cssText = `width:${width - 16}px;height:320px;position:fixed;top:0;left:0;background:Canvas`;
    const labels = Array.from({ length: count }, (_, i) => `${String(1 + (i % 28)).padStart(2, '0')} dic ${2026 - Math.floor(i / 28)}`);
    const data = labels.map((_, i) => 5 + ((i * 7) % 11));
    host.innerHTML = `<iswc-chart type="line" without-animation style="width:100%;height:100%"><script type="application/json">${JSON.stringify({ data: { labels, datasets: [{ label: 'Mensajes', data }] } })}</script></iswc-chart>`;
    document.body.appendChild(host);
    await (globalThis as unknown as { iswcLoader: { load(...tags: string[]): Promise<unknown> } }).iswcLoader.load('iswc-chart', 'iswc-line-chart');
    const chart = host.querySelector('iswc-chart')!;
    await new Promise((r) => setTimeout(r, 1200));
    const texts = [...chart.shadowRoot!.querySelectorAll<SVGTextElement>('text.tick-label')].filter((t) => t.getAttribute('text-anchor') === 'middle');
    const boxes = texts.map((t) => ({ text: t.firstChild?.textContent ?? '', box: t.getBoundingClientRect() }));
    const overlaps: string[] = [];
    for (let i = 1; i < boxes.length; i++) {
      const a = boxes[i - 1]!;
      const b = boxes[i]!;
      if (b.box.left < a.box.right) overlaps.push(`${a.text}|${b.text}`);
    }
    return { total: count, shown: boxes.length, first: (boxes[0]?.text ?? '').slice(0, 5) === labels[0]!.slice(0, 5), overlaps, texts: boxes.map((b) => b.text) };
  }, { count, width });
}

async function conPagina(run: (page: Page) => Promise<void>): Promise<void> {
  const browser = await lanzarChromium();
  const server = await servir(ROOT);
  try {
    const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
    if (hayClones) await enrutarCdn(page);
    await page.goto(`${server.base}view/trace-log/`, { waitUntil: 'load' });
    await page.waitForSelector('html[data-app-ready]', { state: 'attached', timeout: 60_000 });
    await run(page);
  } finally {
    await cerrarChromium(browser);
    await server.apagar();
  }
}

export default definirPruebas([
  {
    nombre: 'W-E2E-EJES-01 con 7, 28, 90 y 365 puntos ningun rotulo del eje pisa a otro',
    categoria: 'what',
    timeoutMs: 300_000,
    async correr({ expect, saltar }) {
      if (!hasBrowser) return saltar('sin Edge en esta maquina');
      await conPagina(async (page) => {
        for (const width of WIDTHS) {
          for (const count of COUNTS) {
            const m = await medir(page, count, width);
            expect(`${count} puntos a ${width}px: hay rotulos`, m.shown > 0, 'ningun rotulo');
            expect(`${count} puntos a ${width}px: sin pisarse`, m.overlaps.length === 0, m.overlaps.slice(0, 4).join(' ; '));
          }
        }
      });
    },
  },
  {
    nombre: 'W-E2E-EJES-02 con pocos puntos se ven todos y con muchos el primero y los espaciados',
    categoria: 'what',
    timeoutMs: 300_000,
    async correr({ expect, saltar }) {
      if (!hasBrowser) return saltar('sin Edge en esta maquina');
      await conPagina(async (page) => {
        const pocos = await medir(page, 7, 1280);
        expect('7 puntos a 1280px: se ven los 7', pocos.shown === 7, `se ven ${pocos.shown}`);
        const muchos = await medir(page, 28, 375);
        expect('28 puntos a 375px: se ven menos que 28', muchos.shown < 28, `se ven ${muchos.shown}`);
        expect('28 puntos a 375px: se ve el primero', muchos.first, `primero: ${muchos.texts[0]}`);
        expect('28 puntos a 375px: se ven varios', muchos.shown >= 3, `se ven ${muchos.shown}`);
      });
    },
  },
  {
    nombre: 'W-E2E-EJES-03 el dato al pasar el puntero dice la etiqueta completa aunque el rotulo se omita',
    categoria: 'what',
    timeoutMs: 300_000,
    async correr({ expect, saltar }) {
      if (!hasBrowser) return saltar('sin Edge en esta maquina');
      await conPagina(async (page) => {
        await medir(page, 28, 375);
        const titulo = await page.evaluate(async () => {
          const chart = document.querySelector('#ejes iswc-chart')!;
          const svg = chart.shadowRoot!.querySelector<SVGSVGElement>('.chart-svg')!;
          const r = svg.getBoundingClientRect();
          // Se recorre el ancho del lienzo hasta que el tooltip se abre con un punto no rotulado.
          const visibles = new Set([...chart.shadowRoot!.querySelectorAll('text.tick-label')].map((t) => (t.firstChild?.textContent ?? '').slice(0, 5)));
          for (let x = r.left + 20; x < r.right; x += 3) {
            for (let k = 1; k < 10; k++) {
              svg.dispatchEvent(new PointerEvent('pointermove', { clientX: x, clientY: r.top + (r.height * k) / 10, bubbles: true }));
              const tip = chart.shadowRoot!.querySelector<HTMLElement>('.tooltip');
              const title = tip && !tip.hidden ? tip.querySelector('.dg-tooltip__title')?.textContent ?? '' : '';
              if (title && !visibles.has(title.slice(0, 5))) return title;
            }
          }
          return '';
        });
        expect('tooltip de un punto sin rotulo', /^\d{2} dic \d{4}$/.test(titulo), `titulo: «${titulo}»`);
      });
    },
  },
]);
