// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
// report-filters.test.ts — e2e de la barra de filtros de los reportes.
//
//   W-E2E-RF-01  la pagina siembra los locales, los canales, los usuarios y los turnos por DER y la barra
//                pinta un desplegable por dimensión;
//   W-E2E-RF-02  elegir un local en su desplegable emite el conjunto de filtros aplicados (con ese local);
//   W-E2E-RF-03  el resumen dice los filtros que hay y el boton de limpiar los quita.
//   W-E2E-RF-04  el calendario abierto (en el popover del kit) no ensancha la pagina ni se sale de la ventana;
//   W-E2E-RF-05  el registro de la vista es el bloque de codigo del kit, con un evento por linea.
//
// La página es la de prueba propia del componente (`view/report-filters/index.html`): sus datos los siembra el
// DER del navegador (IndexedDB). Si el kit no se puede cargar (esta maquina sin red hacia el CDN), la prueba
// se salta con aviso: no es un fallo del código.
import { fileURLToPath } from 'node:url';
import { serveDir } from '@std/http/file-server';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { cerrarChromium, hayNavegadorDePruebas, lanzarChromium } from '../_shared/navegador.ts';

const raizRepo = fileURLToPath(new URL('../../../', import.meta.url));
const RUTA = 'view/report-filters/index.html';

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

/** El estado de la barra: sus desplegables, su resumen y el conjunto que ha emitido. */
const ESTADO = () => {
  const barra = document.getElementById('rf-completa');
  const sombra = barra?.shadowRoot ?? null;
  const selects = [...(sombra?.querySelectorAll('iswc-select') ?? [])];
  const prueba = (globalThis as { pruebaReportFilters?: { cambios?: { id: string; detalle: { local: string; canal: string; usuario: string; turno: string; resumen: string; aplicados: { clave: string; valor: string; texto: string }[] } }[] } }).pruebaReportFilters;
  const cambios = prueba?.cambios ?? [];
  return {
    definido: Boolean(customElements.get('iswc-report-filters')),
    desplegables: selects.map((s) => s.getAttribute('name') ?? ''),
    conShadow: selects.filter((s) => Boolean((s as HTMLElement & { shadowRoot: ShadowRoot | null }).shadowRoot)).length,
    resumen: (sombra?.querySelector('.resumen')?.textContent ?? '').trim(),
    ultimo: cambios.length ? cambios[cambios.length - 1]!.detalle : null,
    cambios: cambios.length,
  };
};

/** Elige un valor en el desplegable de una dimensión (como lo hace el usuario). */
const ELEGIR = ({ clave, etiqueta }: { clave: string; etiqueta: string }) => {
  const barra = document.getElementById('rf-completa');
  const select = barra?.shadowRoot?.querySelector(`iswc-select[name="${clave}"]`) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | undefined;
  const sombra = select?.shadowRoot;
  if (!sombra) return 'sin shadow';
  sombra.querySelector('.base')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  const fila = [...sombra.querySelectorAll('.listbox .option')].find((o) => (o.textContent ?? '').trim() === etiqueta);
  if (!fila) return 'sin la opción';
  fila.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  return 'ok';
};

/** Abre el calendario del rango (el disparador abre el popover del kit). */
const ABRIR_CALENDARIO = (id: string) => {
  const barra = document.getElementById(id);
  const disparador = barra?.shadowRoot?.querySelector('.rango-disparador') as HTMLElement | undefined;
  if (!disparador) return 'sin disparador';
  disparador.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
  return 'ok';
};

/** Las medidas de la pagina con el calendario abierto: el ancho que se usa y el ancho que hay. */
const MEDIDAS = () => {
  const scroll = document.scrollingElement;
  const barras = ['rf-completa', 'rf-reducida', 'rf-vacia'].map((id) => {
    const el = document.getElementById(id);
    const sombra = el?.shadowRoot ?? null;
    const barra = sombra?.querySelector('.barra') as HTMLElement | null;
    const caja = barra?.getBoundingClientRect() ?? null;
    const fuera = barra ? [...barra.children].filter((c) => {
      const r = c.getBoundingClientRect();
      return r.width > 0 && (r.left < caja!.left - 0.5 || r.right > caja!.right + 0.5);
    }).map((c) => c.localName) : [];
    const cuerpo = (sombra?.querySelector('iswc-popover') as HTMLElement | undefined)?.shadowRoot?.querySelector('.body') as HTMLElement | null;
    const capa = cuerpo?.getBoundingClientRect() ?? null;
    return {
      id,
      fuera,
      capaFuera: capa ? capa.left < -0.5 || capa.right > document.documentElement.clientWidth + 0.5 || capa.top < -0.5 || capa.bottom > document.documentElement.clientHeight + 0.5 : false,
    };
  });
  return {
    scrollWidth: scroll?.scrollWidth ?? 0,
    clientWidth: scroll?.clientWidth ?? 0,
    barras,
  };
};

/** El registro de la vista: el bloque de codigo del kit y sus lineas. */
const REGISTRO = () => {
  const log = document.getElementById('log');
  const valor = (log as (HTMLElement & { value?: string }) | null)?.value ?? log?.getAttribute('value') ?? '';
  return { tag: log?.localName ?? '', lineas: valor.split('\n').filter((l) => l.trim() !== '').length, valor };
};

export default definirPruebas([
  {
    nombre: 'W-E2E-RF-01 la pagina siembra los datos por DER y la barra pinta sus desplegables',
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
          // Sin el kit (esta maquina sin red hacia el CDN) la prueba se salta: no es un fallo del componente.
          const hayKit = await page.evaluate(() => Boolean(customElements.get('iswc-report-filters')));
          if (!hayKit) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          // Los controles del kit (los desplegables) llegan por el loader: se espera a que estén definidos.
          await page.waitForFunction(() => {
            const barra = document.getElementById('rf-completa');
            const selects = [...(barra?.shadowRoot?.querySelectorAll('iswc-select') ?? [])];
            return selects.length >= 5 && selects.every((s) => Boolean((s as HTMLElement & { shadowRoot: ShadowRoot | null }).shadowRoot));
          }, null, { timeout: 60_000 });
          const estado = await page.evaluate(ESTADO);
          if (!estado.definido) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
          expect('un desplegable por dimensión y el del periodo', JSON.stringify(estado.desplegables) === JSON.stringify(['periodo', 'local', 'canal', 'usuario', 'turno']), JSON.stringify(estado.desplegables));
          expect('los desplegables estan definidos', estado.conShadow === 5, String(estado.conShadow));
          const sembrado = await page.evaluate(async () => {
            const prueba = (globalThis as { pruebaReportFilters?: { motor?: { listar(t: string): Promise<unknown[]> } } }).pruebaReportFilters;
            const cuenta = async (t: string) => (await prueba?.motor?.listar(t))?.length ?? 0;
            return { locales: await cuenta('locales'), canales: await cuenta('canales'), usuarios: await cuenta('usuarios'), turnos: await cuenta('turnos') };
          });
          expect('los locales estan en la base de datos del navegador', sembrado.locales === 3, String(sembrado.locales));
          expect('los canales estan en la base de datos del navegador', sembrado.canales === 3, String(sembrado.canales));
          expect('los usuarios estan en la base de datos del navegador', sembrado.usuarios === 3, String(sembrado.usuarios));
          expect('los turnos estan en la base de datos del navegador', sembrado.turnos === 3, String(sembrado.turnos));
          expect('la barra emite el conjunto inicial', estado.cambios >= 1, String(estado.cambios));
          expect('el rango por defecto viene en el conjunto', /^\d{4}-\d{2}-\d{2}$/.test(estado.ultimo?.rango?.desde ?? ''), JSON.stringify(estado.ultimo?.rango));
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
    nombre: 'W-E2E-RF-02 elegir un local emite el conjunto de filtros aplicados',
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
          const elegido = await page.evaluate(ELEGIR, { clave: 'local', etiqueta: 'Local Norte' });
          expect('el desplegable acepto el local', elegido === 'ok', elegido);
          await page.waitForFunction(() => {
            const prueba = (globalThis as { pruebaReportFilters?: { cambios?: { detalle: { local: string } }[] } }).pruebaReportFilters;
            const cambios = prueba?.cambios ?? [];
            return cambios.length > 0 && cambios[cambios.length - 1]!.detalle.local === 'l2';
          }, null, { timeout: 30_000 });
          const despues = await page.evaluate(ESTADO);
          expect('el conjunto emitido lleva el local elegido', despues.ultimo?.local === 'l2', String(despues.ultimo?.local));
          const aplicados = despues.ultimo?.aplicados ?? [];
          expect('los filtros aplicados incluyen el local', aplicados.some((a) => a.clave === 'local' && a.valor === 'l2'), JSON.stringify(aplicados));
          expect('el resumen nombra el local', despues.resumen.includes('Local Norte'), despues.resumen);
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
    nombre: 'W-E2E-RF-03 el boton de limpiar deja el conjunto sin filtros',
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
          await page.evaluate(ELEGIR, { clave: 'local', etiqueta: 'Local Norte' });
          await page.waitForFunction(() => {
            const prueba = (globalThis as { pruebaReportFilters?: { cambios?: { detalle: { local: string } }[] } }).pruebaReportFilters;
            const cambios = prueba?.cambios ?? [];
            return cambios.length > 0 && cambios[cambios.length - 1]!.detalle.local === 'l2';
          }, null, { timeout: 30_000 });
          await page.evaluate(() => {
            const barra = document.getElementById('rf-completa');
            const boton = barra?.shadowRoot?.querySelector('[data-action="clear"]') as HTMLElement | undefined;
            boton?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
          });
          await page.waitForFunction(() => {
            const prueba = (globalThis as { pruebaReportFilters?: { cambios?: { detalle: { local: string; canal: string } }[] } }).pruebaReportFilters;
            const cambios = prueba?.cambios ?? [];
            const ultimo = cambios.length ? cambios[cambios.length - 1]!.detalle : null;
            return !!ultimo && ultimo.local === '' && ultimo.canal === '';
          }, null, { timeout: 30_000 });
          const despues = await page.evaluate(ESTADO);
          expect('tras limpiar no queda ningun filtro de dimension', despues.ultimo?.local === '' && despues.ultimo?.canal === '', JSON.stringify(despues.ultimo));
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
    nombre: 'W-E2E-RF-04 el calendario abierto no ensancha la pagina ni se sale de la ventana',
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
          const definido = await page.evaluate(() => Boolean(customElements.get('iswc-report-filters')));
          if (!definido) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
          for (const ancho of [1280, 900, 390]) {
            await page.setViewportSize({ width: ancho, height: 900 });
            await page.waitForTimeout(300);
            for (const id of ['rf-completa', 'rf-reducida', 'rf-vacia']) {
              const abierto = await page.evaluate(ABRIR_CALENDARIO, id);
              expect(`el disparador del rango abre (${ancho}px, ${id})`, abierto === 'ok', abierto);
              await page.waitForTimeout(400);
              const medidas = await page.evaluate(MEDIDAS);
              expect(`la pagina no se ensancha (${ancho}px, ${id})`, medidas.scrollWidth === medidas.clientWidth, `${medidas.scrollWidth} vs ${medidas.clientWidth}`);
              const barra = medidas.barras.find((b) => b.id === id)!;
              expect(`ningun control se sale de la barra (${ancho}px, ${id})`, barra.fuera.length === 0, barra.fuera.join(','));
              expect(`la capa del calendario cabe en la ventana (${ancho}px, ${id})`, !barra.capaFuera, 'la capa se sale');
            }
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
    nombre: 'W-E2E-RF-05 el registro de la vista es el bloque de codigo del kit, con un evento por linea',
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
          const definido = await page.evaluate(() => Boolean(customElements.get('iswc-report-filters')));
          if (!definido) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
          const registro = await page.evaluate(REGISTRO);
          expect('el registro es el bloque de codigo del kit', registro.tag === 'iswc-code', registro.tag);
          expect('el registro trae el JSON de los eventos', registro.valor.trim().startsWith('['), registro.valor.slice(0, 40));
          expect('cada evento va en su linea', registro.lineas >= 4, String(registro.lineas));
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
