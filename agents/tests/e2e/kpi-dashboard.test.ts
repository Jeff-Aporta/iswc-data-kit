// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
/**
 * kpi-dashboard.test.ts — e2e de `iswc-kpi-dashboard` (la fila de indicadores con la variación contra el periodo
 * anterior y el gráfico de cada uno).
 *
 *   W-E2E-KD-01  la pagina siembra por DER los indicadores con su serie y el tablero pinta una celda por
 *                indicador, cada una con su cifra y su gráfico;
 *   W-E2E-KD-02  cada celda trae la variación contra el periodo anterior (la variación, la dirección y la cifra
 *                previa) y el gráfico lleva la serie del indicador;
 *   W-E2E-KD-03  con el filtro activo solo se pintan los indicadores de ese filtro, y sin items hay esqueletos.
 *
 * La página es la del propio componente (`view/kpi-dashboard/index.html`): sus datos salen del motor de
 * navegador de DER (IndexedDB, con `localStorage` como respaldo).
 *
 * El kit, el plugin de UI y el motor de DER llegan por CDN. Sin red, la prueba los sirve desde el clon local
 * del repo (`is-webcomponents`, `iswc-ui-kit` y `der`): si no hay clon local ni red, la prueba se salta con
 * aviso (no es un fallo del codigo).
 */
import { fileURLToPath } from 'node:url';
import { serveDir } from '@std/http/file-server';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { closeChromium, hasTestBrowser, lanzarChromium } from '../_shared/navegador.ts';
import { CLON_DER, CLON_UI, enrutarCdn, hayClones, shaDelPluginUi, pageShas } from '../_shared/clones.ts';

const raizRepo = fileURLToPath(new URL('../../../', import.meta.url));
/** Sirve la carpeta indicada en un puerto libre y devuelve su URL base. */
async function servir(carpeta: string): Promise<{ base: string; apagar: () => Promise<void> }> {
  const ac = new AbortController();
  const srv = Deno.serve({ port: 0, hostname: '127.0.0.1', signal: ac.signal, onListen: () => {} }, (req) =>
    serveDir(req, { fsRoot: carpeta, quiet: true })
  );
  const puerto = (srv.addr as Deno.NetAddr).port;
  return { base: `http://127.0.0.1:${puerto}/`, apagar: async () => { ac.abort(); await srv.finished; } };
}

const hayEdge = await hasTestBrowser();

/** El SHA pineado del kit y el del motor de DER: los saca del import map de la propia vista. */
const pagina = await Deno.readTextFile(raizRepo + 'view/kpi-dashboard/index.html').catch(() => '');
const { kit: SHA_KIT, der: SHA_DER } = pageShas(pagina);
/** El SHA del plugin de UI (los controles del kit): lo declara el registro de plugins del propio kit. */
const SHA_UI = await shaDelPluginUi(SHA_KIT);
const hayClonesUtiles = hayClones && !!CLON_DER && !!CLON_UI && SHA_KIT !== '' && SHA_DER !== '' && SHA_UI !== '';

/** Abre la vista del tablero (el plugin local y el kit por CDN o por el clon local). */
async function openView(browser: Awaited<ReturnType<typeof lanzarChromium>>) {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const errores: string[] = [];
  page.on('pageerror', (e) => errores.push(String(e).slice(0, 200)));
  page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text().slice(0, 200)); });
  // El kit, el plugin de UI y el motor de DER llegan por CDN: con el clon local se sirven en su SHA pineado (sin red).
  if (hayClonesUtiles) {
    // El CDN se sirve desde los clones locales (el helper compartido enruta las peticiones al clon).
    await enrutarCdn(page);
  }
  const servidor = await servir(raizRepo);
  await page.goto(servidor.base + 'view/kpi-dashboard/index.html', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.documentElement.hasAttribute('data-app-ready'), null, { timeout: 60_000 }).catch(() => {});
  const definido = await page
    .waitForFunction(() => !!customElements.get('iswc-kpi-dashboard'), null, { timeout: 60_000 })
    .then(() => true)
    .catch(() => false);
  return { ctx, page, servidor, errores, definido };
}

/** El estado de un tablero (desde la pagina): sus celdas, su variación y su gráfico. */
const ESTADO = (id: string) => {
  const el = document.getElementById(id) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
  const sombra = el?.shadowRoot ?? null;
  const celdas = [...(sombra?.querySelectorAll('.celda') ?? [])];
  return {
    definido: Boolean(customElements.get('iswc-kpi-dashboard')),
    titulo: sombra?.querySelector('.titulo')?.textContent?.trim() ?? '',
    periodo: sombra?.querySelector('.periodo')?.textContent?.trim() ?? '',
    filtro: sombra?.querySelector('.filtro')?.textContent?.trim() ?? '',
    esqueletos: sombra?.querySelectorAll('.esqueleto').length ?? 0,
    celdas: celdas.map((cell) => {
      const stat = cell.querySelector('iswc-stat');
      const grafico = cell.querySelector('iswc-sparkline');
      return {
        id: cell.getAttribute('data-id') ?? '',
        trend: stat?.getAttribute('trend') ?? '',
        direccion: stat?.getAttribute('trend-direction') ?? '',
        previo: stat?.getAttribute('previous-value') ?? '',
        serie: grafico?.getAttribute('data') ?? '',
        color: grafico?.getAttribute('trend') ?? '',
      };
    }),
  };
};

export default definirPruebas([
  {
    nombre: 'W-E2E-KD-01 la pagina siembra por DER los indicadores y el tablero pinta una celda por indicador',
    categoria: 'what',
    timeoutMs: 240_000,
    async correr({ expect, saltar, diag }) {
      if (!hayEdge) { saltar('sin navegador de pruebas en esta maquina'); return; }
      const browser = await lanzarChromium();
      try {
        const { ctx, page, servidor, errores, definido } = await openView(browser);
        try {
          if (!definido) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
          const sembrado = await page.evaluate(async () => {
            const prueba = (globalThis as { pruebaKpiDashboard?: { motor?: { listar(t: string): Promise<unknown[]> } } }).pruebaKpiDashboard;
            return (await prueba?.motor?.listar('kpis'))?.length ?? 0;
          });
          expect('los indicadores estan en la base de datos del navegador', sembrado === 5, String(sembrado));
          const estado = await page.evaluate(ESTADO, 'kd-completo');
          expect('una celda por indicador', estado.celdas.length === 5, `${estado.celdas.length} celdas`);
          expect('el titulo en el encabezado', estado.titulo.includes('diciembre'), estado.titulo);
          expect('el periodo en el encabezado', estado.periodo.includes('diciembre 2026'), estado.periodo);
          for (const cell of estado.celdas) {
            expect(`${cell.id} tiene grafico`, cell.serie.length > 0, cell.serie);
          }
        } finally {
          await servidor.apagar();
          await ctx.close();
        }
      } finally {
        await closeChromium(browser);
      }
    },
  },
  {
    nombre: 'W-E2E-KD-02 cada celda trae la variacion contra el periodo anterior y el grafico de su serie',
    categoria: 'what',
    timeoutMs: 240_000,
    async correr({ expect, saltar, diag }) {
      if (!hayEdge) { saltar('sin navegador de pruebas en esta maquina'); return; }
      const browser = await lanzarChromium();
      try {
        const { ctx, page, servidor, errores, definido } = await openView(browser);
        try {
          if (!definido) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
          const estado = await page.evaluate(ESTADO, 'kd-completo');
          for (const cell of estado.celdas) {
            expect(`${cell.id} tiene variacion`, cell.trend.length > 0, cell.trend);
            expect(`${cell.id} tiene direccion`, ['up', 'down', 'flat'].includes(cell.direccion), cell.direccion);
            expect(`${cell.id} tiene la cifra del periodo anterior`, cell.previo.length > 0, cell.previo);
            expect(`${cell.id} el grafico lleva la serie`, cell.serie.split(' ').length === 5, cell.serie);
            expect(`${cell.id} el grafico con el color de la variacion`, ['positive', 'negative', 'neutral'].includes(cell.color), cell.color);
          }
        } finally {
          await servidor.apagar();
          await ctx.close();
        }
      } finally {
        await closeChromium(browser);
      }
    },
  },
  {
    nombre: 'W-E2E-KD-03 con el filtro activo solo se pintan sus indicadores, y sin items hay esqueletos',
    categoria: 'what',
    timeoutMs: 240_000,
    async correr({ expect, saltar, diag }) {
      if (!hayEdge) { saltar('sin navegador de pruebas en esta maquina'); return; }
      const browser = await lanzarChromium();
      try {
        const { ctx, page, servidor, errores, definido } = await openView(browser);
        try {
          if (!definido) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
          const estado = await page.evaluate(ESTADO, 'kd-filtro');
          expect('el filtro activo en el encabezado', estado.filtro.includes('Centro'), estado.filtro);
          expect('solo los indicadores del filtro', estado.celdas.length === 4, `${estado.celdas.length} celdas`);
          expect('ninguno es de otro filtro', estado.celdas.every((c) => !c.id.endsWith('-norte')), estado.celdas.map((c) => c.id).join(', '));
          const esqueletos = await page.evaluate(ESTADO, 'kd-esqueletos');
          expect('los esqueletos mientras cargan', esqueletos.esqueletos === 4, String(esqueletos.esqueletos));
          expect('ninguna celda pintada todavia', esqueletos.celdas.length === 0, String(esqueletos.celdas.length));
        } finally {
          await servidor.apagar();
          await ctx.close();
        }
      } finally {
        await closeChromium(browser);
      }
    },
  },
]);
