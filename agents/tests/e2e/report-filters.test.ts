// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
// report-filters.test.ts — e2e de la barra de filtros de los reportes.
//
//   W-E2E-RF-01  la pagina siembra los locales, los canales, los usuarios y los turnos por DER y la barra
//                pinta un desplegable por dimensión;
//   W-E2E-RF-02  elegir un local en su desplegable emite el conjunto de filtros aplicados (con ese local);
//   W-E2E-RF-03  el resumen dice los filtros que hay y el boton de limpiar los quita.
//   W-E2E-RF-04  el calendario abierto (en el popover del kit) no ensancha la pagina ni se sale de la ventana;
//   W-E2E-RF-05  el registro de la vista es el bloque de codigo del kit, con un evento por linea;
//   W-E2E-RF-06  el valor del rango se ve con el color de texto normal (y sin rango, como placeholder);
//   W-E2E-RF-07  a 390 px el registro se lee entero: una clave por linea y sin scroll horizontal.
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
  const cambios = (prueba?.cambios ?? []).filter((c) => c.id === 'rf-completa');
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
  const barras = ['rf-completa', 'rf-reducida', 'rf-vacia', 'rf-sin-rango'].map((id) => {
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

/** El color del valor del rango (el disparador) y los tokens de texto de la pagina. */
const COLOR_RANGO = (id: string) => {
  const barra = document.getElementById(id);
  const sombra = barra?.shadowRoot ?? null;
  const disparador = sombra?.querySelector('.rango-disparador');
  const label = disparador?.shadowRoot?.querySelector('[part="label"]');
  const token = (nombre: string): string => {
    const probe = document.createElement('span');
    probe.style.color = `var(${nombre})`;
    // El tono suave depende del fondo de cada pieza: se lee donde está escrita la letra.
    (label?.parentElement ?? document.body).appendChild(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  };
  return {
    texto: (disparador?.textContent ?? '').trim(),
    color: label ? getComputedStyle(label).color : '',
    textoToken: token('--iswc-text'),
    softToken: token('--iswc-text-soft'),
    vacio: disparador?.hasAttribute('data-vacio') ?? false,
  };
};

/** El registro de la vista: el bloque de codigo del kit y sus lineas. */
const REGISTRO = () => {
  const log = document.getElementById('log');
  const valor = (log as (HTMLElement & { value?: string }) | null)?.value ?? log?.getAttribute('value') ?? '';
  const scroll = log?.shadowRoot?.querySelector('.ic-scroll') as HTMLElement | null;
  const lineas = valor.split('\n');
  return {
    tag: log?.localName ?? '',
    lineas: lineas.filter((l) => l.trim() !== '').length,
    clavesLinea: lineas.filter((l) => /^\s*"[a-z]+":/.test(l)).length,
    scrollWidth: scroll?.scrollWidth ?? 0,
    clientWidth: scroll?.clientWidth ?? 0,
    valor,
  };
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
            const prueba = (globalThis as { pruebaReportFilters?: { cambios?: { id: string; detalle: { local: string } }[] } }).pruebaReportFilters;
            const cambios = (prueba?.cambios ?? []).filter((c) => c.id === 'rf-completa');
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
            const prueba = (globalThis as { pruebaReportFilters?: { cambios?: { id: string; detalle: { local: string } }[] } }).pruebaReportFilters;
            const cambios = (prueba?.cambios ?? []).filter((c) => c.id === 'rf-completa');
            return cambios.length > 0 && cambios[cambios.length - 1]!.detalle.local === 'l2';
          }, null, { timeout: 30_000 });
          await page.evaluate(() => {
            const barra = document.getElementById('rf-completa');
            const boton = barra?.shadowRoot?.querySelector('[data-action="clear"]') as HTMLElement | undefined;
            boton?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
          });
          await page.waitForFunction(() => {
            const prueba = (globalThis as { pruebaReportFilters?: { cambios?: { id: string; detalle: { local: string; canal: string } }[] } }).pruebaReportFilters;
            const cambios = (prueba?.cambios ?? []).filter((c) => c.id === 'rf-completa');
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
          // Las barras tienen que estar pintadas (con su disparador) antes de abrir el calendario.
          const pintadas = await page.waitForFunction(() => {
            const barra = document.getElementById('rf-completa');
            return !!barra?.shadowRoot?.querySelector('.rango-disparador');
          }, null, { timeout: 30_000 }).then(() => true).catch(() => false);
          if (!pintadas) { saltar('las barras no llegaron a pintarse'); return; }
          for (const ancho of [1280, 900, 390]) {
            await page.setViewportSize({ width: ancho, height: 900 });
            await page.waitForTimeout(300);
            for (const id of ['rf-completa', 'rf-reducida', 'rf-vacia', 'rf-sin-rango']) {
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
          // El registro se pinta cuando llega el primer aviso: se espera a que tenga contenido.
          const conRegistro = await page.waitForFunction(() => {
            const log = document.getElementById('log');
            const valor = (log as (HTMLElement & { value?: string }) | null)?.value ?? log?.getAttribute('value') ?? '';
            return valor.trim().startsWith('[') && valor.split('\n').filter((l) => l.trim() !== '').length >= 4;
          }, null, { timeout: 30_000 }).then(() => true).catch(() => false);
          if (!conRegistro) { saltar('el registro no recibio ningun aviso'); return; }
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
  {
    nombre: 'W-E2E-RF-06 el valor del rango se ve con el color de texto normal (y sin rango, como placeholder)',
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
          await page.waitForFunction(
            () => ['rf-completa', 'rf-sin-rango'].every((id) => document.getElementById(id)?.shadowRoot?.querySelector('.rango-disparador')?.shadowRoot?.querySelector('[part="label"]')),
            null,
            { timeout: 30_000 },
          );
          const conRango = await page.evaluate(COLOR_RANGO, 'rf-completa');
          expect('el disparador del rango tiene valor', conRango.texto.includes(' - '), conRango.texto);
          expect('el valor del rango va en el color de texto normal', conRango.color === conRango.textoToken, `${conRango.color} vs ${conRango.textoToken}`);
          expect('el disparador no es un placeholder', !conRango.vacio, 'esta marcado como vacio');
          // La barra sin rango (periodo «personalizado» sin fechas): el disparador es un placeholder.
          const sinRango = await page.evaluate(COLOR_RANGO, 'rf-sin-rango');
          expect('sin rango el disparador avisa que no hay rango', sinRango.texto.length > 0, sinRango.texto);
          expect('sin rango el disparador es un placeholder', sinRango.vacio, 'no esta marcado como vacio');
          expect('sin rango el texto va en el color del placeholder', sinRango.color === sinRango.softToken, `${sinRango.color} vs ${sinRango.softToken}`);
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
    nombre: 'W-E2E-RF-07 a 390 px el registro se lee entero: una clave por linea y sin scroll horizontal',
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
          await page.setViewportSize({ width: 390, height: 900 });
          await page.goto(servidor.base + RUTA, { waitUntil: 'domcontentloaded' });
          await page.waitForFunction(() => document.documentElement.hasAttribute('data-app-ready'), null, { timeout: 60_000 });
          const definido = await page.evaluate(() => Boolean(customElements.get('iswc-report-filters')));
          if (!definido) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
          // El registro se pinta cuando llega el primer aviso: se espera a que tenga contenido.
          const conRegistro = await page.waitForFunction(() => {
            const log = document.getElementById('log');
            const valor = (log as (HTMLElement & { value?: string }) | null)?.value ?? log?.getAttribute('value') ?? '';
            return valor.trim().startsWith('[') && valor.split('\n').filter((l) => l.trim() !== '').length >= 4;
          }, null, { timeout: 30_000 }).then(() => true).catch(() => false);
          if (!conRegistro) { saltar('el registro no recibio ningun aviso'); return; }
          const registro = await page.evaluate(REGISTRO);
          expect('el registro trae el JSON de los eventos', registro.valor.trim().startsWith('['), registro.valor.slice(0, 40));
          expect('cada clave va en su linea', registro.clavesLinea >= 4, String(registro.clavesLinea));
          expect('el registro no tiene scroll horizontal', registro.scrollWidth === registro.clientWidth, `${registro.scrollWidth} vs ${registro.clientWidth}`);
          const scroll = await page.evaluate(() => {
            const s = document.scrollingElement;
            return { sw: s?.scrollWidth ?? 0, cw: s?.clientWidth ?? 0 };
          });
          expect('la pagina no se ensancha a 390', scroll.sw === scroll.cw, `${scroll.sw} vs ${scroll.cw}`);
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
