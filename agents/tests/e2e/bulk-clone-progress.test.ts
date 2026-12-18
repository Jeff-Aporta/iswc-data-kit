// @contexto agents/specs/foundation/70-pruebas-gate-y-sync.md
// bulk-clone-progress.test.ts — e2e de la clonación masiva entre locales: el progreso y su historial.
//
//   W-E2E-BCP-01  la pagina siembra las clonaciones por DER y pinta una fila por clonación;
//   W-E2E-BCP-02  el panel muestra la clonación en curso con su avance y cada estado se ve escrito;
//   W-E2E-BCP-03  cancelar avisa y el estado cambia en la base de datos.
//
// La página es la de prueba propia del componente (`view/bulk-clone-progress/index.html`): sus datos los siembra el
// motor de navegador de DER (IndexedDB, con `localStorage` de respaldo). El kit y el motor de DER llegan por
// CDN: sin red, la prueba los sirve desde los clones locales del repo, en su SHA pineado (`git show <sha>:<ruta>`).
// Si no hay clon local ni red, la prueba se salta con aviso: no es un fallo del codigo.
import { fileURLToPath } from 'node:url';
import { serveDir } from '@std/http/file-server';
import { definirPruebas } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';
import { cerrarChromium, hayNavegadorDePruebas, lanzarChromium } from '../_shared/navegador.ts';
import { CLON_DER, CLON_UI, enrutarCdn, hayClones, shaDelPluginUi, shasDeLaPagina } from '../_shared/clones.ts';

const raizRepo = fileURLToPath(new URL('../../../', import.meta.url));
const RUTA = 'view/bulk-clone-progress/index.html';

/** Los SHA pineados (el del kit y el del motor de DER) salen del import map de la propia pagina. */
const pagina = await Deno.readTextFile(raizRepo + RUTA).catch(() => '');
const { kit: SHA_KIT, der: SHA_DER } = shasDeLaPagina(pagina);
/** El SHA del plugin de UI (los controles del kit): lo declara el registro de plugins del propio kit. */
const SHA_UI = await shaDelPluginUi(SHA_KIT);
const hayClonesUtiles = hayClones && !!CLON_DER && !!CLON_UI && SHA_KIT !== '' && SHA_DER !== '' && SHA_UI !== '';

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

/** El estado de la pagina: las filas pintadas, el panel y lo que ha emitido el componente. */
const ESTADO = () => {
  const el = document.getElementById('progreso') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
  const sombra = el?.shadowRoot ?? null;
  const filas = [...(sombra?.querySelectorAll('.fila') ?? [])].map((fila) => ({
    id: fila.getAttribute('data-id') ?? '',
    estado: fila.getAttribute('data-estado') ?? '',
    estadoTexto: (fila.querySelector('.celda-estado')?.textContent ?? '').trim(),
    ruta: (fila.querySelector('.celda-origen')?.textContent ?? '').trim(),
    progreso: (fila.querySelector('.celda-progreso')?.textContent ?? '').trim(),
  }));
  const prueba = (globalThis as {
    pruebaBulkClone?: {
      clonaciones?: { id: string; estado: string }[];
      eventos?: { tipo: string; detalle: Record<string, unknown> }[];
    };
  }).pruebaBulkClone;
  return {
    definido: Boolean(customElements.get('iswc-bulk-clone-progress')),
    sembrado: prueba?.clonaciones?.length ?? 0,
    filas,
    panel: (sombra?.querySelector('.actual-ruta')?.textContent ?? '').trim(),
    cifras: (sombra?.querySelector('.actual-cifras')?.textContent ?? '').trim(),
    estadoPanel: (sombra?.querySelector('.actual-estado')?.textContent ?? '').trim(),
    valorBarra: sombra?.querySelector('.barra')?.getAttribute('value') ?? '',
    eventos: prueba?.eventos ?? [],
    base: prueba?.clonaciones ?? [],
  };
};

/** Cancela la primera clonacion en curso (el boton de cancelar de su fila). */
const CANCELAR = () => {
  const el = document.getElementById('progreso') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
  const sombra = el?.shadowRoot ?? null;
  const fila = [...(sombra?.querySelectorAll('.fila') ?? [])].find((f) => f.getAttribute('data-estado') === 'en-proceso');
  const botones = [...(fila?.querySelectorAll('.accion') ?? [])];
  const boton = botones[1] as HTMLElement | undefined;
  boton?.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
  return Boolean(boton);
};

/** Sirve el CDN desde los clones locales (en su SHA pineado) y abre la pagina. */
async function abrir(guion?: (page: import('playwright').Page) => Promise<void>): Promise<{ ok: boolean; motivo: string; estado: ReturnType<typeof ESTADO>; errores: string[] }> {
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
      const definido = await page.evaluate(() => Boolean(customElements.get('iswc-bulk-clone-progress')));
      if (!definido) return { ok: false, motivo: 'el kit no se pudo cargar (sin red hacia el CDN)', estado: null as never, errores };
      await page.waitForFunction(() => (document.getElementById('progreso')?.shadowRoot?.querySelectorAll('.fila').length ?? 0) >= 5, null, { timeout: 60_000 });
      if (guion) await guion(page);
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
    nombre: 'W-E2E-BCP-01 la pagina siembra las clonaciones por DER y pinta una fila por clonación',
    categoria: 'what',
    timeoutMs: 240_000,
    async correr({ expect, saltar, diag }) {
      if (!hayNavegador) { saltar('sin navegador de pruebas en esta maquina'); return; }
      const { ok, motivo, estado, errores } = await abrir();
      if (!ok) { saltar(motivo); return; }
      if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
      expect('las clonaciones estan en la base de datos del navegador', estado.sembrado === 5, String(estado.sembrado));
      expect('hay una fila por clonacion', estado.filas.length === 5, String(estado.filas.length));
      expect('el panel muestra la clonacion en curso', estado.panel.includes('Local Norte') && estado.panel.includes('Local Sur'), estado.panel);
      expect('el panel muestra cuanto va', estado.cifras.includes('78 de 120'), estado.cifras);
      expect('el panel muestra el porcentaje', estado.cifras.includes('65%'), estado.cifras);
      expect('la barra lleva el porcentaje', estado.valorBarra === '65', estado.valorBarra);
      expect('la pagina no dejo errores', errores.length === 0, errores.join(' | '));
    },
  },
  {
    nombre: 'W-E2E-BCP-02 el historial muestra cada estado escrito',
    categoria: 'what',
    timeoutMs: 240_000,
    async correr({ expect, saltar, diag }) {
      if (!hayNavegador) { saltar('sin navegador de pruebas en esta maquina'); return; }
      const { ok, motivo, estado, errores } = await abrir();
      if (!ok) { saltar(motivo); return; }
      if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
      const estados = estado.filas.map((f) => f.estadoTexto);
      expect('la clonacion en curso lo dice', estados.includes('En proceso'), JSON.stringify(estados));
      expect('la completada lo dice', estados.includes('Completada'), JSON.stringify(estados));
      expect('la que fallo lo dice', estados.includes('Con error'), JSON.stringify(estados));
      expect('la pendiente lo dice', estados.includes('Pendiente'), JSON.stringify(estados));
      expect('la cancelada lo dice', estados.includes('Cancelada'), JSON.stringify(estados));
      expect('el panel dice el estado de la clonacion en curso', estado.estadoPanel === 'En proceso', estado.estadoPanel);
    },
  },
  {
    nombre: 'W-E2E-BCP-03 cancelar avisa y el estado cambia en la base de datos',
    categoria: 'what',
    timeoutMs: 240_000,
    async correr({ expect, saltar, diag }) {
      if (!hayNavegador) { saltar('sin navegador de pruebas en esta maquina'); return; }
      const guion = async (page: import('playwright').Page): Promise<void> => {
        await page.evaluate(CANCELAR);
        await page.waitForTimeout(600);
      };
      const { ok, motivo, estado, errores } = await abrir(guion);
      if (!ok) { saltar(motivo); return; }
      if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
      const avisos = estado.eventos.filter((e) => e.tipo === 'cancel');
      expect('hubo el aviso de cancelar', avisos.length === 1, JSON.stringify(estado.eventos));
      expect('el aviso lleva el id de la clonacion', avisos[0]?.detalle.id === 'cl1', JSON.stringify(avisos[0]?.detalle));
      const fila = estado.filas.find((f) => f.id === 'cl1');
      expect('la fila queda cancelada', fila?.estado === 'cancelada', JSON.stringify(fila));
      expect('la base de datos guarda el estado', estado.base.find((c) => c.id === 'cl1')?.estado === 'cancelada', JSON.stringify(estado.base));
    },
  },
]);
