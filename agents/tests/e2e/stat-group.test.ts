// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
// stat-group.test.ts — e2e de `iswc-stat-group` (la variante de dashboard: filtro activo y periodo anterior).
//
//   W-E2E-STAT-01  el grupo compara contra el periodo anterior (la variación y la cifra previa) y respeta el
//                   filtro activo (solo se pintan los indicadores de ese filtro y el encabezado lo dice).
//
// La página es la de prueba propia del componente (`view/stat-group/index.html`): sus datos los siembra el
// DER del navegador (IndexedDB). Si el kit no se puede cargar (esta maquina sin red hacia el CDN), la prueba
// se salta con aviso: no es un fallo del código.
import { fileURLToPath } from 'node:url';
import { serveDir } from '@std/http/file-server';
import { definirPruebas } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';
import { cerrarChromium, hayNavegadorDePruebas, lanzarChromium } from '../_shared/navegador.ts';

const raizRepo = fileURLToPath(new URL('../../../', import.meta.url));
const RUTA = 'view/stat-group/index.html';

const hayNavegador = await hayNavegadorDePruebas();

/** Sirve el repo en un puerto libre (la pagina pide el kit al CDN). */
async function servir(): Promise<{ base: string; apagar: () => Promise<void> }> {
  const ac = new AbortController();
  const srv = Deno.serve({ port: 0, hostname: '127.0.0.1', signal: ac.signal, onListen: () => {} }, (req) =>
    serveDir(req, { fsRoot: raizRepo, quiet: true })
  );
  const puerto = (srv.addr as Deno.NetAddr).port;
  return { base: `http://127.0.0.1:${puerto}/`, apagar: async () => { ac.abort(); await srv.finished; } };
}

/** Lo que se ve del grupo: el encabezado y los indicadores con su comparación. */
const ESTADO = () => {
  const grupo = document.querySelector('iswc-stat-group');
  const sombra = grupo?.shadowRoot ?? null;
  const stats = [...(sombra?.querySelectorAll('.kpi') ?? [])];
  return {
    definido: Boolean(customElements.get('iswc-stat-group')),
    titulo: sombra?.querySelector('.titulo')?.textContent?.trim() ?? '',
    periodo: sombra?.querySelector('.periodo')?.textContent?.trim() ?? '',
    filtro: sombra?.querySelector('.filtro')?.textContent?.trim() ?? '',
    indicadores: stats.map((s) => ({
      id: s.getAttribute('data-id') ?? '',
      trend: s.getAttribute('trend') ?? '',
      direccion: s.getAttribute('trend-direction') ?? '',
      previo: s.getAttribute('previous-value') ?? '',
      texto: (s.shadowRoot?.textContent ?? '').replace(/\s+/g, ' ').trim(),
    })),
  };
};

export default definirPruebas([
  {
    nombre: 'W-E2E-STAT-01 el grupo compara contra el periodo anterior y respeta el filtro activo',
    categoria: 'what',
    timeoutMs: 240_000,
    async correr({ expect, saltar, diag }) {
      if (!hayNavegador) { saltar('sin navegador de pruebas en esta maquina'); return; }
      const browser = await lanzarChromium();
      try {
        const ctx = await browser.newContext();
        const page = await ctx.newPage();
        const errores: string[] = [];
        page.on('pageerror', (e) => errores.push(String(e).slice(0, 200)));
        const servidor = await servir();
        try {
          await page.goto(servidor.base + RUTA, { waitUntil: 'domcontentloaded' });
          await page.waitForFunction(() => document.documentElement.hasAttribute('data-app-ready'), null, { timeout: 60_000 });
          const antes = await page.evaluate(ESTADO);
          if (!antes.definido) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
          // El encabezado dice el periodo y el filtro activo.
          expect('el periodo actual en el encabezado', antes.periodo.includes('diciembre'), antes.periodo);
          expect('el filtro activo en el encabezado', antes.filtro.includes('Centro'), antes.filtro);
          // Los cuatro indicadores del local activo, cada uno con su comparación.
          expect('los indicadores del filtro', antes.indicadores.length === 4, `${antes.indicadores.length} indicadores`);
          for (const k of antes.indicadores) {
            expect(`${k.id} tiene variación`, k.trend.length > 0, k.trend);
            expect(`${k.id} tiene dirección`, ['up', 'down', 'flat'].includes(k.direccion), k.direccion);
            expect(`${k.id} tiene la cifra del periodo anterior`, k.previo.length > 0, k.previo);
            expect(`${k.id} dice el periodo anterior`, k.texto.toLowerCase().includes('anterior'), k.texto);
          }
          // Cambiar el filtro: el grupo deja de pintar los indicadores del otro local.
          await page.selectOption('#filtro', 'norte');
          await page.waitForFunction(() => {
            const sombra = document.querySelector('iswc-stat-group')?.shadowRoot;
            const filtro = sombra?.querySelector('.filtro')?.textContent?.trim() ?? '';
            return filtro.includes('Norte');
          }, null, { timeout: 30_000 });
          const despues = await page.evaluate(ESTADO);
          expect('el filtro nuevo en el encabezado', despues.filtro.includes('Norte'), despues.filtro);
          expect('solo los indicadores del filtro nuevo', despues.indicadores.every((k) => k.id.startsWith('norte-')), despues.indicadores.map((k) => k.id).join(', '));
          expect('siguen siendo cuatro indicadores', despues.indicadores.length === 4, `${despues.indicadores.length} indicadores`);
        } finally {
          await servidor.apagar();
          await ctx.close();
        }
      } finally {
        await cerrarChromium(browser);
      }
    },
  },
]);
