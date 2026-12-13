// @contexto agents/specs/foundation/70-pruebas-gate-y-sync.md
// stock-count.test.ts — e2e de la toma de inventario: el conteo, la diferencia y el ajuste.
//
//   W-E2E-SC-01  la pagina siembra las existencias por DER y pinta una linea por insumo;
//   W-E2E-SC-02  cada estado de la linea se ve escrito (contado, faltante, sobrante y sin contar);
//   W-E2E-SC-03  contar un insumo avisa el conteo con su diferencia y generar el ajuste avisa las lineas.
//
// La página es la de prueba propia del componente (`view/stock-count/index.html`): sus datos los siembra el
// motor de navegador de DER (IndexedDB, con `localStorage` de respaldo). El kit y el motor de DER llegan por
// CDN: sin red, la prueba los sirve desde el clon local del repo, en su SHA pineado (`git show <sha>:<ruta>`).
// Si no hay clon local ni red, la prueba se salta con aviso: no es un fallo del codigo.
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import { serveDir } from '@std/http/file-server';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { cerrarChromium, hayNavegadorDePruebas, lanzarChromium } from '../_shared/navegador.ts';

const raizRepo = fileURLToPath(new URL('../../../', import.meta.url));
const RUTA = 'view/stock-count/index.html';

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

/** El SHA pineado del kit y el del motor de DER: los saca del import map de la propia pagina. */
const pagina = await Deno.readTextFile(raizRepo + RUTA).catch(() => '');
const SHA_KIT = pagina.match(/is-webcomponents@([0-9a-f]{40})\//)?.[1] ?? '';
const SHA_DER = pagina.match(/DER@([0-9a-f]{40})\//)?.[1] ?? '';
/** El SHA del plugin de UI (los controles del kit): lo declara el registro de plugins del propio kit. */
const SHA_UI = await gitShow(CLON_KIT ?? '', SHA_KIT, 'dist/cdn/plugins.json').then((texto) => {
  try {
    const lista = JSON.parse(texto ?? '') as { plugins: { app: string; sha: string }[] };
    return lista.plugins.find((p) => p.app === 'iswc-ui-kit')?.sha ?? '';
  } catch {
    return '';
  }
}).catch(() => '');
const hayClones = !!CLON_KIT && !!CLON_DER && !!CLON_UI && SHA_KIT !== '' && SHA_DER !== '' && SHA_UI !== '';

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

/** El estado de la pagina: las lineas pintadas y lo que ha emitido el componente. */
const ESTADO = () => {
  const toma = document.getElementById('toma') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
  const sombra = toma?.shadowRoot ?? null;
  const lineas = [...(sombra?.querySelectorAll('.linea') ?? [])].map((fila) => ({
    insumo: (fila.querySelector('.celda-insumo')?.textContent ?? '').trim(),
    existencia: (fila.querySelector('.celda-existencia')?.textContent ?? '').trim(),
    diferencia: (fila.querySelector('.celda-diferencia')?.textContent ?? '').trim(),
    estado: (fila.querySelector('.celda-estado')?.textContent ?? '').trim(),
    tipo: fila.getAttribute('data-tipo') ?? '',
  }));
  const prueba = (globalThis as {
    pruebaStockCount?: {
      conteos?: { insumo_id: string; conteo: number; diferencia: number }[];
      ajustes?: { total_lineas: number; faltantes: number; sobrantes: number; diferencia_neta: number; lineas: { id: string; tipo: string }[] }[];
      errores?: string[];
      existencias?: unknown[];
    };
  }).pruebaStockCount;
  return {
    definido: Boolean(customElements.get('iswc-stock-count')),
    sembrado: prueba?.existencias?.length ?? 0,
    lineas,
    conteos: prueba?.conteos ?? [],
    ajustes: prueba?.ajustes ?? [],
    errores: prueba?.errores ?? [],
  };
};

/** Cuenta el primer insumo sin contar (como si el usuario escribiera el conteo). */
const CONTAR = (valor: string) => {
  const toma = document.getElementById('toma') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
  const sombra = toma?.shadowRoot ?? null;
  const filas = [...(sombra?.querySelectorAll('.linea') ?? [])];
  const celda = filas[0]?.querySelector('iswc-input');
  celda?.dispatchEvent(new CustomEvent('iswc-input', { detail: { value: valor }, bubbles: true, composed: true }));
  return filas.length;
};

/** Genera el ajuste (el boton del shadow). */
const AJUSTAR = () => {
  const toma = document.getElementById('toma') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
  const boton = toma?.shadowRoot?.querySelector('.ajustar');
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
    if (hayClones) {
      await page.route('https://**/*', async (ruta) => {
        const url = ruta.request().url();
        if (!/cdn\.jsdelivr\.net|raw\.githack\.com/.test(url)) { await ruta.continue(); return; }
        // El CDN pide los modulos por su SHA (el del pin o el que lleva dentro el loader): se sirve
        // cualquiera de los tres repos desde su clon local, en el SHA que pide la pagina.
        const kit = url.match(/\/is-webcomponents@([0-9a-f]{40})\/dist\/cdn\/(.*)$/);
        const ui = url.match(/\/iswc-ui-kit[@/]([0-9a-f]{40})\/dist\/cdn\/(.*)$/);
        const der = url.match(/\/DER@([0-9a-f]{40})\/(.*)$/);
        const hallada = kit
          ? { repo: CLON_KIT ?? '', sha: kit[1]!, ruta: `dist/cdn/${kit[2]}` }
          : ui
          ? { repo: CLON_UI ?? '', sha: ui[1]!, ruta: `dist/cdn/${ui[2]}` }
          : der
          ? { repo: CLON_DER ?? '', sha: der[1]!, ruta: der[2]! }
          : null;
        if (!hallada) { await ruta.abort(); return; }
        const cuerpo = await gitShow(hallada.repo, hallada.sha, hallada.ruta);
        if (cuerpo === null) { await ruta.abort(); return; }
        const tipo = hallada.ruta.endsWith('.css') ? 'text/css' : hallada.ruta.endsWith('.json') ? 'application/json' : 'text/javascript';
        await ruta.fulfill({ body: cuerpo, contentType: tipo });
      });
    }
    const servidor = await servir();
    try {
      await page.goto(servidor.base + RUTA, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => document.documentElement.hasAttribute('data-app-ready'), null, { timeout: 60_000 });
      const definido = await page.evaluate(() => Boolean(customElements.get('iswc-stock-count')));
      if (!definido) return { ok: false, motivo: 'el kit no se pudo cargar (sin red hacia el CDN)', estado: null as never, errores };
      await page.waitForFunction(() => (document.getElementById('toma')?.shadowRoot?.querySelectorAll('.linea').length ?? 0) >= 5, null, { timeout: 60_000 });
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
    nombre: 'W-E2E-SC-01 la pagina siembra las existencias por DER y pinta una linea por insumo',
    categoria: 'what',
    timeoutMs: 240_000,
    async correr({ expect, saltar, diag }) {
      if (!hayNavegador) { saltar('sin navegador de pruebas en esta maquina'); return; }
      const { ok, motivo, estado, errores } = await abrir();
      if (!ok) { saltar(motivo); return; }
      if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
      expect('las existencias estan en la base de datos del navegador', estado.sembrado === 5, String(estado.sembrado));
      expect('hay una linea por insumo', estado.lineas.length === 5, String(estado.lineas.length));
      expect('cada linea ve su existencia con su unidad', estado.lineas.some((l) => l.existencia === '20 kg'), JSON.stringify(estado.lineas.map((l) => l.existencia)));
      expect('la pagina no dejo errores', estado.errores.length === 0, estado.errores.join(' | '));
    },
  },
  {
    nombre: 'W-E2E-SC-02 cada estado de la linea se ve escrito',
    categoria: 'what',
    timeoutMs: 240_000,
    async correr({ expect, saltar, diag }) {
      if (!hayNavegador) { saltar('sin navegador de pruebas en esta maquina'); return; }
      const { ok, motivo, estado, errores } = await abrir();
      if (!ok) { saltar(motivo); return; }
      if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
      const por = (insumo: string) => estado.lineas.find((l) => l.insumo === insumo);
      expect('el insumo sin contar lo dice', por('Harina')?.estado === 'Sin contar', String(por('Harina')?.estado));
      expect('el insumo contado lo dice', por('Azucar')?.estado === 'Contado', String(por('Azucar')?.estado));
      expect('el insumo que falta lo dice', por('Sal')?.estado === 'Faltante', String(por('Sal')?.estado));
      expect('el insumo que sobra lo dice', por('Arroz')?.estado === 'Sobrante', String(por('Arroz')?.estado));
      expect('la diferencia del que falta va en negativo', por('Sal')?.diferencia === '-2', String(por('Sal')?.diferencia));
      expect('la diferencia del que sobra lleva su signo', por('Arroz')?.diferencia === '+5', String(por('Arroz')?.diferencia));
    },
  },
  {
    nombre: 'W-E2E-SC-03 contar avisa el conteo y generar el ajuste avisa las lineas',
    categoria: 'what',
    timeoutMs: 240_000,
    async correr({ expect, saltar, diag }) {
      if (!hayNavegador) { saltar('sin navegador de pruebas en esta maquina'); return; }
      const guion = async (page: import('playwright').Page): Promise<void> => {
        await page.evaluate(CONTAR, '18');
        await page.waitForTimeout(300);
        await page.evaluate(AJUSTAR);
        await page.waitForTimeout(500);
      };
      const { ok, motivo, estado, errores } = await abrir(guion);
      if (!ok) { saltar(motivo); return; }
      if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
      expect('el conteo avisa con el insumo y su diferencia', estado.conteos.length >= 1, JSON.stringify(estado.conteos));
      expect('el aviso lleva la diferencia', estado.conteos[estado.conteos.length - 1]?.diferencia === -2, JSON.stringify(estado.conteos));
      expect('el ajuste avisa con las lineas contadas', estado.ajustes.length === 1, JSON.stringify(estado.ajustes));
      expect('el ajuste lleva las cuatro lineas contadas', estado.ajustes[0]?.total_lineas === 4, JSON.stringify(estado.ajustes[0]?.total_lineas));
      expect('el ajuste cuenta los faltantes', estado.ajustes[0]?.faltantes === 2, JSON.stringify(estado.ajustes[0]?.faltantes));
      expect('el ajuste cuenta los sobrantes', estado.ajustes[0]?.sobrantes === 1, JSON.stringify(estado.ajustes[0]?.sobrantes));
      expect('el ajuste lleva la diferencia neta', estado.ajustes[0]?.diferencia_neta === 1, JSON.stringify(estado.ajustes[0]?.diferencia_neta));
    },
  },
]);
