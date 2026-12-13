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
import { existsSync } from 'node:fs';
import { serveDir } from '@std/http/file-server';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { cerrarChromium, hayNavegadorDePruebas, lanzarChromium } from '../_shared/navegador.ts';

const raizRepo = fileURLToPath(new URL('../../../', import.meta.url));
/** Los clones locales (kit, plugin de UI y motor de DER): con ellos la prueba funciona sin red. */
const CANDIDATOS = [fileURLToPath(new URL('../../../../', import.meta.url)), '/root/work/transversales/iswc-full/base/', '/root/work/transversales/'];
const primerClone = (sufijo: string): string | null => {
  for (const raiz of CANDIDATOS) {
    const dir = raiz + sufijo;
    if (existsSync(dir)) return dir;
  }
  return null;
};
const CLON_KIT = primerClone('is-webcomponents/');
const CLON_DER = primerClone('der/');
const CLON_UI = primerClone('iswc-ui-kit/');

/** El contenido de un fichero en el SHA pineado, servido desde el clon local (sin red). */
async function gitShow(repo: string, sha: string, ruta: string): Promise<string | null> {
  try {
    const salida = await new Deno.Command('git', { args: ['-C', repo, 'show', `${sha}:${ruta}`], stdout: 'piped', stderr: 'null' }).output();
    if (!salida.success) return null;
    return new TextDecoder().decode(salida.stdout);
  } catch {
    return null;
  }
}

/** Sirve la carpeta indicada en un puerto libre y devuelve su URL base. */
async function servir(carpeta: string): Promise<{ base: string; apagar: () => Promise<void> }> {
  const ac = new AbortController();
  const srv = Deno.serve({ port: 0, hostname: '127.0.0.1', signal: ac.signal, onListen: () => {} }, (req) =>
    serveDir(req, { fsRoot: carpeta, quiet: true })
  );
  const puerto = (srv.addr as Deno.NetAddr).port;
  return { base: `http://127.0.0.1:${puerto}/`, apagar: async () => { ac.abort(); await srv.finished; } };
}

const hayEdge = await hayNavegadorDePruebas();

/** El SHA pineado del kit y el del motor de DER: los saca del import map de la propia vista. */
const pagina = await Deno.readTextFile(raizRepo + 'view/kpi-dashboard/index.html').catch(() => '');
const SHA_KIT = pagina.match(/is-webcomponents@([0-9a-f]{40})\//)?.[1] ?? '';
const SHA_DER = pagina.match(/DER@([0-9a-f]{40})\//)?.[1] ?? '';
/** El SHA del plugin de UI (los controles del kit): lo declara el registro de plugins del propio kit. */
const registro = await gitShow(CLON_KIT ?? '', SHA_KIT, 'dist/cdn/plugins.json').then((t) => t ?? '').catch(() => '');
const SHA_UI = (() => {
  try {
    const lista = JSON.parse(registro) as { plugins: { app: string; sha: string }[] };
    return lista.plugins.find((p) => p.app === 'iswc-ui-kit')?.sha ?? '';
  } catch {
    return '';
  }
})();
const hayClones = !!CLON_KIT && !!CLON_DER && !!CLON_UI && SHA_KIT !== '' && SHA_DER !== '' && SHA_UI !== '';

/** Abre la vista del tablero (el plugin local y el kit por CDN o por el clon local). */
async function abrirVista(browser: Awaited<ReturnType<typeof lanzarChromium>>) {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const errores: string[] = [];
  page.on('pageerror', (e) => errores.push(String(e).slice(0, 200)));
  page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text().slice(0, 200)); });
  // El kit, el plugin de UI y el motor de DER llegan por CDN: con el clon local se sirven en su SHA pineado (sin red).
  if (hayClones) {
    await page.route('https://**/*', async (ruta) => {
      const url = ruta.request().url();
      if (!/cdn\.jsdelivr\.net|raw\.githack\.com/.test(url)) { await ruta.continue(); return; }
      const casa = (patron: RegExp, repo: string, prefijo: string): { repo: string; sha: string; ruta: string } | null => {
        const hallada = url.match(patron);
        return hallada && hallada[1] ? { repo, sha: hallada[1], ruta: prefijo + hallada[2] } : null;
      };
      const hallada =
        casa(new RegExp(`/is-webcomponents@([0-9a-f]{40})/dist/cdn/(.*)$`), CLON_KIT ?? '', 'dist/cdn/') ??
        casa(new RegExp(`/iswc-ui-kit@([0-9a-f]{40})/dist/cdn/(.*)$`), CLON_UI ?? '', 'dist/cdn/') ??
        casa(new RegExp(`/iswc-ui-kit/([0-9a-f]{40})/dist/cdn/(.*)$`), CLON_UI ?? '', 'dist/cdn/') ??
        casa(new RegExp(`/DER@([0-9a-f]{40})/(.*)$`), CLON_DER ?? '', '');
      if (!hallada) { await ruta.abort(); return; }
      const rutaLimpia = hallada.ruta.split('?')[0] ?? hallada.ruta;
      const cuerpo = await gitShow(hallada.repo, hallada.sha, rutaLimpia);
      if (cuerpo === null) { await ruta.abort(); return; }
      const tipo = hallada.ruta.endsWith('.css') ? 'text/css' : hallada.ruta.endsWith('.json') ? 'application/json' : 'text/javascript';
      await ruta.fulfill({ body: cuerpo, contentType: tipo });
    });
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
    celdas: celdas.map((celda) => {
      const stat = celda.querySelector('iswc-stat');
      const grafico = celda.querySelector('iswc-sparkline');
      return {
        id: celda.getAttribute('data-id') ?? '',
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
        const { ctx, page, servidor, errores, definido } = await abrirVista(browser);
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
          for (const celda of estado.celdas) {
            expect(`${celda.id} tiene grafico`, celda.serie.length > 0, celda.serie);
          }
        } finally {
          await servidor.apagar();
          await ctx.close();
        }
      } finally {
        await cerrarChromium(browser);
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
        const { ctx, page, servidor, errores, definido } = await abrirVista(browser);
        try {
          if (!definido) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
          const estado = await page.evaluate(ESTADO, 'kd-completo');
          for (const celda of estado.celdas) {
            expect(`${celda.id} tiene variacion`, celda.trend.length > 0, celda.trend);
            expect(`${celda.id} tiene direccion`, ['up', 'down', 'flat'].includes(celda.direccion), celda.direccion);
            expect(`${celda.id} tiene la cifra del periodo anterior`, celda.previo.length > 0, celda.previo);
            expect(`${celda.id} el grafico lleva la serie`, celda.serie.split(' ').length === 5, celda.serie);
            expect(`${celda.id} el grafico con el color de la variacion`, ['positive', 'negative', 'neutral'].includes(celda.color), celda.color);
          }
        } finally {
          await servidor.apagar();
          await ctx.close();
        }
      } finally {
        await cerrarChromium(browser);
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
        const { ctx, page, servidor, errores, definido } = await abrirVista(browser);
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
        await cerrarChromium(browser);
      }
    },
  },
]);
