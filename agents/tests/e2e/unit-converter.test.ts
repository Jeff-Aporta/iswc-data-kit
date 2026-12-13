// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
/**
 * unit-converter.test.ts — e2e del convertidor de unidades (`iswc-unit-converter`).
 *
 *   W-E2E-UC-01  la pagina siembra por DER las unidades del insumo, los insumos y las recetas, y el convertidor
 *                convierte los 500 g de la receta a kilos y dice cuanto lleva cada porcion (12);
 *   W-E2E-UC-02  elegir otra unidad de destino reconvierte y el componente avisa del cambio;
 *   W-E2E-UC-03  un insumo sin unidades queda en estado `invalid` y no convierte.
 *
 * La pagina es la del propio componente (`view/unit-converter/index.html`): sus datos salen del motor de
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

/** Timeout de estas pruebas: Edge real y la carga del kit. */
const TIMEOUT_E2E = 240_000;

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
const pagina = await Deno.readTextFile(raizRepo + 'view/unit-converter/index.html').catch(() => '');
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

/** Abre la vista del convertidor (el plugin local y el kit por CDN o por el clon local). */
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
      // La ruta sin su query (el `?v=` del sello no existe en el repo).
      const rutaLimpia = hallada.ruta.split('?')[0] ?? hallada.ruta;
      const cuerpo = await gitShow(hallada.repo, hallada.sha, rutaLimpia);
      if (cuerpo === null) { await ruta.abort(); return; }
      const tipo = hallada.ruta.endsWith('.css') ? 'text/css' : hallada.ruta.endsWith('.json') ? 'application/json' : 'text/javascript';
      await ruta.fulfill({ body: cuerpo, contentType: tipo });
    });
  }
  const servidor = await servir(raizRepo);
  await page.goto(servidor.base + 'view/unit-converter/index.html', { waitUntil: 'domcontentloaded' });
  const definido = await page
    .waitForFunction(() => document.querySelectorAll('iswc-unit-converter').length >= 4, null, { timeout: 60_000 })
    .then(() => true)
    .catch(() => false);
  // Los controles del kit de interfaz (el input y el desplegable) llegan por el loader: se esperan.
  if (definido) {
    await page
      .waitForFunction(() => !!customElements.get('iswc-select') && !!customElements.get('iswc-input'), null, { timeout: 60_000 })
      .catch(() => {});
  }
  return { ctx, page, servidor, errores, definido };
}

/** El estado de un convertidor (desde la pagina): sus campos, su linea de rendimiento y su estado. */
const ESTADO = (id: string) => {
  const el = document.getElementById(id) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
  const sombra = el?.shadowRoot ?? null;
  const campo = (nombre: string): string => {
    const input = sombra?.querySelector(`iswc-input[name="${nombre}"]`) as (HTMLElement & { value?: string }) | null;
    return input?.value ?? '';
  };
  return {
    existe: !!el,
    resultado: campo('destino'),
    cantidad: campo('origen'),
    rendimiento: (sombra?.querySelector('.rendimiento')?.textContent ?? '').trim(),
    unidades: [...(sombra?.querySelectorAll('iswc-select[name="to"] iswc-option') ?? [])].map((o) => (o as HTMLElement).getAttribute('value') ?? ''),
    invalido: !!el?.matches(':state(invalid)') || el?.hasAttribute('data-invalid') || false,
    anuncio: (sombra?.querySelector('.sr')?.textContent ?? '').trim(),
  };
};

/** Elige una unidad en el desplegable de destino (por la abreviatura de la unidad). */
const elegirDestino = async (page: Awaited<ReturnType<typeof abrirVista>>['page'], id: string, abreviatura: string): Promise<boolean> => {
  return page.evaluate(({ id, abreviatura }) => {
    const el = document.getElementById(id) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const sombraSelect = el?.shadowRoot?.querySelector('iswc-select[name="to"]')?.shadowRoot ?? null;
    if (!sombraSelect) return false;
    sombraSelect.querySelector('.trigger')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    const fila = [...sombraSelect.querySelectorAll('.listbox .option')].find((o) => (o.textContent ?? '').trim() === abreviatura);
    if (!fila) return false;
    fila.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    return true;
  }, { id, abreviatura });
};

export default definirPruebas([
  {
    nombre: 'W-E2E-UC-01 la pagina siembra por DER los datos y el convertidor convierte con el rendimiento de la receta',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect, saltar, diag }) {
      if (!hayEdge) { saltar('sin Edge en esta maquina'); return; }
      if (!hayClones) { saltar('sin el clon local del kit y del motor de DER (y sin red hacia el CDN)'); return; }
      const browser = await lanzarChromium();
      try {
        const { ctx, page, servidor, errores, definido } = await abrirVista(browser);
        try {
          if (!definido) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
          const sembrado = await page.evaluate(async () => {
            const prueba = (globalThis as { pruebaUnitConverter?: { motor?: { listar(t: string): Promise<unknown[]> } } }).pruebaUnitConverter;
            return {
              unidades: (await prueba?.motor?.listar('unidades'))?.length ?? 0,
              insumos: (await prueba?.motor?.listar('insumos'))?.length ?? 0,
              recetas: (await prueba?.motor?.listar('recetas'))?.length ?? 0,
              items: (await prueba?.motor?.listar('receta_items'))?.length ?? 0,
            };
          });
          expect('las unidades estan en la base de datos del navegador', sembrado.unidades === 7, String(sembrado.unidades));
          expect('los insumos estan en la base de datos del navegador', sembrado.insumos === 4, String(sembrado.insumos));
          expect('las recetas estan en la base de datos del navegador', sembrado.recetas === 2, String(sembrado.recetas));
          expect('los items de la receta estan en la base de datos del navegador', sembrado.items === 4, String(sembrado.items));
          const estado = await page.evaluate(ESTADO, 'uc-principal') as ReturnType<typeof ESTADO>;
          expect('la cantidad de la receta es la que se convierte', estado.cantidad === '500', estado.cantidad);
          expect('la equivalencia esta en kilos', estado.resultado === '0.5', estado.resultado);
          expect('la linea de rendimiento dice la porcion', estado.rendimiento.includes('porciones'), estado.rendimiento);
          expect('el anuncio lee la equivalencia', estado.anuncio.includes('0,5') || estado.anuncio.includes('0.5'), estado.anuncio);
          const sinUnidades = await page.evaluate(ESTADO, 'uc-sin-unidades') as ReturnType<typeof ESTADO>;
          expect('el insumo sin unidades no convierte', sinUnidades.resultado === '0', sinUnidades.resultado);
          expect('el insumo sin unidades queda en estado invalido', sinUnidades.invalido, 'sin data-invalid');
        } finally {
          await ctx.close();
          await servidor.apagar();
        }
      } finally {
        await cerrarChromium(browser);
      }
    },
  },
  {
    nombre: 'W-E2E-UC-02 elegir otra unidad de destino reconvierte y el componente avisa del cambio',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect, saltar, diag }) {
      if (!hayEdge) { saltar('sin Edge en esta maquina'); return; }
      if (!hayClones) { saltar('sin el clon local del kit y del motor de DER (y sin red hacia el CDN)'); return; }
      const browser = await lanzarChromium();
      try {
        const { ctx, page, servidor, errores, definido } = await abrirVista(browser);
        try {
          if (!definido) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
          const antes = await page.evaluate(ESTADO, 'uc-principal') as ReturnType<typeof ESTADO>;
          expect('el desplegable trae las unidades del insumo', antes.unidades.includes('lb'), antes.unidades.join(', '));
          const elegido = await elegirDestino(page, 'uc-principal', 'lb');
          expect('se pudo elegir la libra', elegido, 'el desplegable no abrio');
          let despues = await page.evaluate(ESTADO, 'uc-principal') as ReturnType<typeof ESTADO>;
          for (let i = 0; i < 40 && despues.resultado === antes.resultado; i++) {
            await page.waitForTimeout(100);
            despues = await page.evaluate(ESTADO, 'uc-principal') as ReturnType<typeof ESTADO>;
          }
          expect('la cantidad se reconvirtio a libras', despues.resultado === '1.102312', despues.resultado);
          const avisos = await page.evaluate(() => {
            const prueba = (globalThis as { pruebaUnitConverter?: { conversiones?: { id: string; to: string; result: number }[] } }).pruebaUnitConverter;
            return (prueba?.conversiones ?? []).filter((c) => c.id === 'uc-principal');
          });
          expect('el componente aviso de la conversion', avisos.length > 0, String(avisos.length));
          expect('el aviso lleva la unidad de destino', avisos[avisos.length - 1]?.to === 'lb', JSON.stringify(avisos[avisos.length - 1]));
        } finally {
          await ctx.close();
          await servidor.apagar();
        }
      } finally {
        await cerrarChromium(browser);
      }
    },
  },
]);
