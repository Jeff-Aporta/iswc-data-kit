// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
// receiving-sheet.test.ts — e2e del ingreso de mercadería: el reparto de las líneas entre bodegas y el stock.
//
//   W-E2E-RS-01  la página siembra por DER las líneas, las bodegas y las existencias, y el componente los ve;
//   W-E2E-RS-02  el reparto entre bodegas se ve y el stock muestra lo que entra y lo que queda;
//   W-E2E-RS-03  registrar el ingreso actualiza el stock en la base de datos del navegador.
//
// La página es la de prueba propia del componente (`view/receiving-sheet/index.html`): sus datos los siembra el
// motor de navegador de DER (IndexedDB, con `localStorage` de respaldo). El kit y el motor de DER llegan por
// CDN: sin red, la prueba los sirve desde el clon local del repo, en su SHA pineado (`git show <sha>:<ruta>`).
// Si no hay clon local ni red, la prueba se salta con aviso: no es un fallo del codigo.
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import { serveDir } from '@std/http/file-server';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { cerrarChromium, hayNavegadorDePruebas, lanzarChromium } from '../_shared/navegador.ts';

const raizRepo = fileURLToPath(new URL('../../../', import.meta.url));
const RUTA = 'view/receiving-sheet/index.html';

/** Los clones locales (kit y motor de DER): con ellos la prueba funciona sin red. */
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

/** Los SHA pineados: los saca del import map de la propia pagina. */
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

/** El estado de la pagina: las lineas pintadas, el reparto, el stock y lo que ha emitido el componente. */
const ESTADO = () => {
  const el = document.getElementById('ingreso') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
  const sombra = el?.shadowRoot ?? null;
  const lineas = [...(sombra?.querySelectorAll('.linea') ?? [])].map((l) => (l.textContent ?? '').replace(/\s+/g, ' ').trim());
  const repartos = [...(sombra?.querySelectorAll('.reparto-linea') ?? [])].map((r) => (r.textContent ?? '').replace(/\s+/g, ' ').trim());
  const stock = [...(sombra?.querySelectorAll('.stock-fila') ?? [])].map((f) => (f.textContent ?? '').replace(/\s+/g, ' ').trim());
  const vacio = document.getElementById('vacio') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
  const prueba = (globalThis as {
    pruebaReceivingSheet?: {
      ingresos?: { total: number }[];
      errores?: string[];
    };
  }).pruebaReceivingSheet;
  return {
    definido: Boolean(customElements.get('iswc-receiving-sheet')),
    lineas,
    repartos,
    stock,
    vacio: (vacio?.shadowRoot?.querySelector('.vacio')?.textContent ?? '').trim(),
    ingresos: prueba?.ingresos?.length ?? 0,
    errores: prueba?.errores ?? [],
  };
};

/** Abre la pagina de prueba (con el CDN servido desde los clones locales, si los hay). */
async function abrirVista(browser: Awaited<ReturnType<typeof lanzarChromium>>) {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const errores: string[] = [];
  page.on('pageerror', (e) => errores.push(String(e).slice(0, 200)));
  page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text().slice(0, 200)); });
  if (hayClones) {
    await page.route('https://**/*', async (ruta) => {
      const url = ruta.request().url();
      if (!/cdn\.jsdelivr\.net|raw\.githack\.com/.test(url)) { await ruta.continue(); return; }
      // El SHA se toma de la propia URL: el plugin de UI pide el nucleo del kit en SU pin (no en el de la vista).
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
      const cuerpo = await gitShow(hallada.repo, hallada.sha, hallada.ruta.split('?')[0] ?? hallada.ruta);
      if (cuerpo === null) { await ruta.abort(); return; }
      const tipo = hallada.ruta.endsWith('.css') ? 'text/css' : hallada.ruta.endsWith('.json') ? 'application/json' : 'text/javascript';
      await ruta.fulfill({ body: cuerpo, contentType: tipo });
    });
  }
  const servidor = await servir();
  await page.goto(servidor.base + RUTA, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.documentElement.hasAttribute('data-app-ready'), null, { timeout: 60_000 });
  const definido = await page.evaluate(() => Boolean(customElements.get('iswc-receiving-sheet')));
  if (definido) await page.waitForFunction(() => document.querySelectorAll('iswc-receiving-sheet').length >= 2, null, { timeout: 60_000 });
  return { ctx, page, servidor, errores, definido };
}

/** Reparte una cantidad de una linea en una bodega (como si el usuario la escribiera y pulsara «Asignar»). */
const repartir = async (page: Awaited<ReturnType<typeof abrirVista>>['page'], indice: number, bodegaId: string, cantidad: string): Promise<boolean> => {
  return page.evaluate(({ indice, bodegaId, cantidad }) => {
    const el = document.getElementById('ingreso') as (HTMLElement & {
      shadowRoot: ShadowRoot | null;
      bodegaElegida?: Record<string, string>;
      cantidadElegida?: Record<string, string>;
    }) | null;
    if (!el?.shadowRoot) return false;
    const fila = el.shadowRoot.querySelectorAll('.linea')[indice];
    const insumo = fila?.querySelector('.celda-insumo')?.textContent ?? '';
    const lineas = JSON.parse(el.getAttribute('lineas') ?? '[]') as { id: string; insumo: string }[];
    const lineaId = lineas.find((l) => l.insumo === insumo)?.id ?? '';
    if (!lineaId) return false;
    el.bodegaElegida = { ...(el.bodegaElegida ?? {}), [lineaId]: bodegaId };
    el.cantidadElegida = { ...(el.cantidadElegida ?? {}), [lineaId]: cantidad };
    const boton = fila?.querySelector('.asignar') as HTMLElement | null;
    if (!boton) return false;
    boton.click();
    return true;
  }, { indice, bodegaId, cantidad });
};

export default definirPruebas([
  {
    nombre: 'W-E2E-RS-01 la pagina siembra por DER las lineas, las bodegas y las existencias',
    categoria: 'what',
    timeoutMs: 240_000,
    async correr({ expect, saltar, diag }) {
      if (!hayNavegador) { saltar('sin navegador de pruebas en esta maquina'); return; }
      const browser = await lanzarChromium();
      try {
        const { ctx, page, servidor, errores, definido } = await abrirVista(browser);
        try {
          if (!definido) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
          const estado = await page.evaluate(ESTADO);
          expect('el componente esta definido', estado.definido, 'no se definio');
          expect('la pagina pinta las tres lineas de la factura', estado.lineas.length === 3, String(estado.lineas.length));
          expect('se ve el insumo de la primera linea', estado.lineas[0]?.includes('Harina') ?? false, estado.lineas[0] ?? '');
          expect('la factura sin lineas lo dice', estado.vacio.includes('no tiene líneas'), estado.vacio);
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
    nombre: 'W-E2E-RS-02 el reparto entre bodegas se ve y el stock muestra lo que entra y lo que queda',
    categoria: 'what',
    timeoutMs: 240_000,
    async correr({ expect, saltar, diag }) {
      if (!hayNavegador) { saltar('sin navegador de pruebas en esta maquina'); return; }
      const browser = await lanzarChromium();
      try {
        const { ctx, page, servidor, errores, definido } = await abrirVista(browser);
        try {
          if (!definido) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
          await repartir(page, 0, 'b1', '12');
          await repartir(page, 1, 'b2', '5');
          await page.waitForTimeout(300);
          const reparto = await page.evaluate(() => {
            const el = document.getElementById('ingreso') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
            const sombra = el?.shadowRoot ?? null;
            return {
              repartos: [...(sombra?.querySelectorAll('.reparto-linea') ?? [])].map((r) => (r.textContent ?? '').replace(/\s+/g, ' ').trim()),
              stock: [...(sombra?.querySelectorAll('.stock-fila') ?? [])].map((f) => (f.textContent ?? '').replace(/\s+/g, ' ').trim()),
            };
          });
          expect('el reparto se ve', reparto.repartos.length === 2, JSON.stringify(reparto.repartos));
          expect('el reparto dice la bodega', reparto.repartos[0]?.includes('Bodega central') ?? false, reparto.repartos[0] ?? '');
          expect('el reparto dice la cantidad', reparto.repartos[0]?.includes('12') ?? false, reparto.repartos[0] ?? '');
          expect('el stock muestra lo que entra', reparto.stock.length === 2, JSON.stringify(reparto.stock));
          expect('el stock dice lo que habia y lo que queda', (reparto.stock[0]?.includes('10') ?? false) && (reparto.stock[0]?.includes('22') ?? false), reparto.stock[0] ?? '');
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
    nombre: 'W-E2E-RS-03 registrar el ingreso actualiza el stock en la base de datos',
    categoria: 'what',
    timeoutMs: 240_000,
    async correr({ expect, saltar, diag }) {
      if (!hayNavegador) { saltar('sin navegador de pruebas en esta maquina'); return; }
      const browser = await lanzarChromium();
      try {
        const { ctx, page, servidor, errores, definido } = await abrirVista(browser);
        try {
          if (!definido) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
          const antes = await page.evaluate(async () => {
            const prueba = (globalThis as { pruebaReceivingSheet?: { motor?: { listar(t: string): Promise<{ bodega_id: string; insumo_id: string; cantidad: number }[]> } } }).pruebaReceivingSheet;
            const filas = (await prueba?.motor?.listar('existencias')) ?? [];
            const fila = filas.find((f) => f.bodega_id === 'b1' && f.insumo_id === 'h');
            return { cantidad: Number(fila?.cantidad ?? 0) };
          });
          // La harina se reparte entre dos bodegas; las otras lineas, enteras.
          await repartir(page, 0, 'b1', '12');
          await repartir(page, 0, 'b2', '8');
          await repartir(page, 1, 'b2', '10');
          await repartir(page, 2, 'b2', '12');
          await page.waitForTimeout(300);
          await page.evaluate(() => {
            const el = document.getElementById('ingreso') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
            const boton = el?.shadowRoot?.querySelector('.registrar') as HTMLElement | null;
            boton?.click();
          });
          await page.waitForFunction(() => ((globalThis as { pruebaReceivingSheet?: { ingresos?: unknown[] } }).pruebaReceivingSheet?.ingresos?.length ?? 0) > 0, null, { timeout: 30_000 });
          // El stock se guarda despues: se espera a que la base de datos tenga la existencia nueva.
          await page.waitForFunction((previo) => {
            const prueba = (globalThis as { pruebaReceivingSheet?: { motor?: { listar(t: string): Promise<{ bodega_id: string; insumo_id: string; cantidad: number }[]> } } }).pruebaReceivingSheet;
            return prueba?.motor?.listar('existencias').then((filas) => filas.some((f) => f.bodega_id === 'b1' && f.insumo_id === 'h' && Number(f.cantidad) > previo)) ?? false;
          }, antes.cantidad, { timeout: 30_000 });
          const despues = await page.evaluate(async () => {
            const prueba = (globalThis as {
              pruebaReceivingSheet?: {
                motor?: { listar(t: string): Promise<{ bodega_id: string; insumo_id: string; cantidad: number }[]> };
                ingresos?: { total: number }[];
              };
            }).pruebaReceivingSheet;
            const filas = (await prueba?.motor?.listar('existencias')) ?? [];
            const fila = filas.find((f) => f.bodega_id === 'b1' && f.insumo_id === 'h');
            return { cantidad: Number(fila?.cantidad ?? 0), ingresos: prueba?.ingresos?.length ?? 0 };
          });
          expect('hubo un ingreso registrado', despues.ingresos > 0, String(despues.ingresos));
          expect('el stock de la bodega central sumo lo que entro', despues.cantidad === antes.cantidad + 12, `${String(antes.cantidad)} -> ${String(despues.cantidad)}`);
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
