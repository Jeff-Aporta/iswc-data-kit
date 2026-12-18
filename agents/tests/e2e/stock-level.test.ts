// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
// stock-level.test.ts — e2e del nivel de stock de un insumo.
//
//   W-E2E-SL-01  la pagina siembra los niveles por DER y pinta un componente por nivel, con su estado;
//   W-E2E-SL-02  cada estado se ve escrito (bajo, en alerta, correcto y sin stock);
//   W-E2E-SL-03  el componente emite el nivel con su estado.
//
// La página es la de prueba propia del componente (`view/stock-level/index.html`): sus datos los siembra el
// motor de navegador de DER (IndexedDB, con `localStorage` de respaldo). El kit y el motor de DER llegan por
// CDN: sin red, la prueba los sirve desde el clon local del repo, en su SHA pineado (`git show <sha>:<ruta>`).
// Si no hay clon local ni red, la prueba se salta con aviso: no es un fallo del codigo.
import { fileURLToPath } from 'node:url';
import { serveDir } from '@std/http/file-server';
import { definirPruebas } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';
import { cerrarChromium, hayNavegadorDePruebas, lanzarChromium } from '../_shared/navegador.ts';
import { CLON_DER, enrutarCdn, hayClones, shasDeLaPagina } from '../_shared/clones.ts';

const raizRepo = fileURLToPath(new URL('../../../', import.meta.url));
const RUTA = 'view/stock-level/index.html';

/** El SHA pineado del kit y el del motor de DER: los saca del import map de la propia pagina. */
const pagina = await Deno.readTextFile(raizRepo + RUTA).catch(() => '');
const { kit: SHA_KIT, der: SHA_DER } = shasDeLaPagina(pagina);
const hayClonesUtiles = hayClones && !!CLON_DER && SHA_KIT !== '' && SHA_DER !== '';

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

/** El estado de la pagina: los niveles pintados y lo que ha emitido el componente. */
const ESTADO = () => {
  const niveles = [...document.querySelectorAll('iswc-stock-level')].map((el) => {
    const sombra = (el as HTMLElement & { shadowRoot: ShadowRoot | null }).shadowRoot;
    return {
      id: el.id,
      estado: sombra?.querySelector<HTMLElement>('.nivel')?.dataset.estado ?? '',
      texto: (sombra?.querySelector('.estado')?.textContent ?? '').trim(),
      valor: (sombra?.querySelector('.valor')?.textContent ?? '').trim(),
    };
  });
  const prueba = (globalThis as { pruebaStockLevel?: { cambios?: { id: string; detalle: { estado: string; cantidad: number; unidad: string } }[]; filas?: unknown[] } }).pruebaStockLevel;
  const cambios = prueba?.cambios ?? [];
  return {
    definido: Boolean(customElements.get('iswc-stock-level')),
    sembrado: prueba?.filas?.length ?? 0,
    niveles,
    cambios: cambios.length,
    ultimo: cambios.length ? cambios[cambios.length - 1]!.detalle : null,
  };
};

/** Sirve el CDN desde los clones locales (en su SHA pineado) y abre la pagina. */
async function abrir(): Promise<{ ok: boolean; motivo: string; estado: ReturnType<typeof ESTADO>; errores: string[] }> {
  const browser = await lanzarChromium();
  const errores: string[] = [];
  try {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errores.push(String(e).slice(0, 200)));
    page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text().slice(0, 200)); });
    if (hayClonesUtiles) {
      // El CDN se sirve desde los clones locales (el helper compartido enruta las peticiones al clon).
      await enrutarCdn(page);
    }
    const servidor = await servir();
    try {
      await page.goto(servidor.base + RUTA, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => document.documentElement.hasAttribute('data-app-ready'), null, { timeout: 60_000 });
      const definido = await page.evaluate(() => Boolean(customElements.get('iswc-stock-level')));
      if (!definido) return { ok: false, motivo: 'el kit no se pudo cargar (sin red hacia el CDN)', estado: null as never, errores };
      await page.waitForFunction(() => document.querySelectorAll('iswc-stock-level').length >= 5, null, { timeout: 60_000 });
      const estado = await page.evaluate(ESTADO);
      return { ok: true, motivo: '', estado, errores };
    } finally {
      await servidor.apagar();
      await ctx.close();
    }
  } finally {
    await cerrarChromium(browser);
  }
}

export default definirPruebas([
  {
    nombre: 'W-E2E-SL-01 la pagina siembra los niveles por DER y pinta un componente por nivel',
    categoria: 'what',
    timeoutMs: 240_000,
    async correr({ expect, saltar, diag }) {
      if (!hayNavegador) { saltar('sin navegador de pruebas en esta maquina'); return; }
      const { ok, motivo, estado, errores } = await abrir();
      if (!ok) { saltar(motivo); return; }
      if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
      expect('los niveles estan en la base de datos del navegador', estado.sembrado === 5, String(estado.sembrado));
      expect('hay un componente por nivel', estado.niveles.length >= 5, String(estado.niveles.length));
      expect('cada nivel dice su cantidad con su unidad', estado.niveles.some((n) => n.valor === '8 kg'), JSON.stringify(estado.niveles.map((n) => n.valor)));
    },
  },
  {
    nombre: 'W-E2E-SL-02 cada estado se ve escrito',
    categoria: 'what',
    timeoutMs: 240_000,
    async correr({ expect, saltar, diag }) {
      if (!hayNavegador) { saltar('sin navegador de pruebas en esta maquina'); return; }
      const { ok, motivo, estado, errores } = await abrir();
      if (!ok) { saltar(motivo); return; }
      if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
      const por = (id: string) => estado.niveles.find((n) => n.id === id);
      expect('el insumo por debajo del minimo esta en stock bajo', por('sl-s1')?.estado === 'bajo', String(por('sl-s1')?.estado));
      expect('el texto lo dice', por('sl-s1')?.texto === 'Stock bajo', String(por('sl-s1')?.texto));
      expect('el insumo por debajo del aviso esta en alerta', por('sl-s2')?.estado === 'alerta', String(por('sl-s2')?.estado));
      expect('el insumo por encima del aviso esta correcto', por('sl-s3')?.estado === 'ok', String(por('sl-s3')?.estado));
      expect('el insumo sin existencias dice que no hay', por('sl-s4')?.texto === 'Sin stock', String(por('sl-s4')?.texto));
    },
  },
  {
    nombre: 'W-E2E-SL-03 el componente emite el nivel con su estado',
    categoria: 'what',
    timeoutMs: 240_000,
    async correr({ expect, saltar, diag }) {
      if (!hayNavegador) { saltar('sin navegador de pruebas en esta maquina'); return; }
      const { ok, motivo, estado, errores } = await abrir();
      if (!ok) { saltar(motivo); return; }
      if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
      expect('cada nivel avisa de su estado', estado.cambios >= 5, String(estado.cambios));
      expect('el aviso lleva el estado', !!estado.ultimo && ['ok', 'alerta', 'bajo'].includes(estado.ultimo.estado), JSON.stringify(estado.ultimo));
      expect('el aviso lleva la cantidad y la unidad', !!estado.ultimo && typeof estado.ultimo.cantidad === 'number' && estado.ultimo.unidad !== '', JSON.stringify(estado.ultimo));
    },
  },
]);
