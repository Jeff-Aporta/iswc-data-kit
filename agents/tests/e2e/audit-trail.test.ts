// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
// audit-trail.test.ts — e2e de la trazabilidad de los movimientos: quién, cuándo, qué cambió y desde qué local.
//
//   W-E2E-AT-01  la pagina siembra los movimientos por DER y la traza los pinta (actor, accion, local y fecha);
//   W-E2E-AT-02  al pulsar un movimiento se ven los cambios de cada campo y el componente avisa;
//   W-E2E-AT-03  el filtro por local deja solo los movimientos de ese local, y la traza sin movimientos avisa.
//
// La pagina es la de prueba propia del componente (`view/audit-trail/index.html`): sus datos los siembra el
// motor de navegador de DER (IndexedDB, con `localStorage` como respaldo). El kit y el motor de DER llegan por
// CDN: sin red, la prueba los sirve desde el clon local del repo, en su SHA pineado (`git show <sha>:<ruta>`).
// Si no hay clon local ni red, la prueba se salta con aviso: no es un fallo del codigo.
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import { serveDir } from '@std/http/file-server';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import type { Browser, Page } from 'playwright';
import { cerrarChromium, hayNavegadorDePruebas, lanzarChromium } from '../_shared/navegador.ts';

const raizRepo = fileURLToPath(new URL('../../../', import.meta.url));
const RUTA = 'view/audit-trail/index.html';

/** Los clones locales (kit, motor de DER y controles): con ellos la prueba funciona sin red. */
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
const hayClones = !!CLON_KIT && !!CLON_DER;

/** El contenido de un fichero en un SHA, del clon local (sin red). */
async function gitShow(repo: string, sha: string, ruta: string): Promise<string | null> {
  try {
    const salida = await new Deno.Command('git', { args: ['-C', repo, 'show', `${sha}:${ruta}`], stdout: 'piped', stderr: 'null' }).output();
    if (!salida.success) return null;
    return new TextDecoder().decode(salida.stdout);
  } catch {
    return null;
  }
}

/**
 * El contenido de un fichero de un repo del ecosistema, servido desde su clon local: en el SHA que pide la
 * URL y, si ese SHA no esta en el clon, el HEAD del clon (lo que hay en la maquina).
 */
async function servirDe(repo: string | null, sha: string, ruta: string): Promise<string | null> {
  if (!repo) return null;
  const enElSha = await gitShow(repo, sha, ruta);
  if (enElSha !== null) return enElSha;
  return gitShow(repo, 'HEAD', ruta);
}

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

/** El estado de la pagina: las trazas, sus movimientos y lo que han emitido. */
const ESTADO = () => {
  const prueba = (globalThis as {
    pruebaAuditTrail?: {
      filas?: unknown[];
      locales?: unknown[];
      movimientos?: unknown[];
      eventos?: { id: string; tipo: string; detalle: Record<string, unknown> }[];
    };
  }).pruebaAuditTrail;
  const trazas = [...document.querySelectorAll('iswc-audit-trail')].map((el) => {
    const sombra = (el as HTMLElement & { shadowRoot: ShadowRoot | null }).shadowRoot;
    return {
      id: el.id,
      cuenta: (sombra?.querySelector('.cuenta')?.textContent ?? '').trim(),
      movimientos: sombra?.querySelectorAll('.movimiento').length ?? 0,
      vacio: (sombra?.querySelector('.vacio')?.textContent ?? '').trim(),
      actores: [...(sombra?.querySelectorAll('.actor') ?? [])].map((a) => a.textContent?.trim() ?? ''),
      locales: [...(sombra?.querySelectorAll('.local') ?? [])].map((l) => l.textContent?.trim() ?? ''),
      estados: (sombra?.querySelectorAll('.movimiento-btn[aria-expanded="true"]') ?? []).length,
    };
  });
  const eventos = prueba?.eventos ?? [];
  return {
    definido: Boolean(customElements.get('iswc-audit-trail')),
    sembrado: prueba?.filas?.length ?? 0,
    locales: prueba?.locales?.length ?? 0,
    trazas,
    eventos: eventos.length,
    ultimo: eventos.length ? eventos[eventos.length - 1]!.detalle : null,
  };
};

/** El tipo de una respuesta segun su ruta (para el CDN sin red). */
const tipoDe = (ruta: string): string => (ruta.endsWith('.css') ? 'text/css' : ruta.endsWith('.json') ? 'application/json' : 'text/javascript');

/**
 * Abre la pagina de prueba con el CDN servido desde los clones locales: devuelve el navegador y la pagina
 * (o un motivo para saltarse la prueba).
 */
async function abrirPagina(): Promise<{ browser: Browser; page: Page; errores: string[]; motivo: string }> {
  const browser = await lanzarChromium();
  const errores: string[] = [];
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errores.push(String(e).slice(0, 200)));
  page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text().slice(0, 200)); });
  if (hayClones) {
    await page.route('https://**/*', async (ruta) => {
      const url = ruta.request().url();
      if (!/cdn\.jsdelivr\.net|raw\.githack\.com/.test(url)) { await ruta.continue(); return; }
      const kit = url.match(/is-webcomponents@([0-9a-f]{40})\/dist\/cdn\/(.*)$/);
      const ui = url.match(/iswc-ui-kit@([0-9a-f]{40})\/dist\/cdn\/(.*)$/);
      const der = url.match(/DER@([0-9a-f]{40})\/(.*)$/);
      let cuerpo: string | null = null;
      let rutaLocal = '';
      if (kit) {
        cuerpo = await servirDe(CLON_KIT, kit[1]!, `dist/cdn/${kit[2]}`);
        rutaLocal = kit[2]!;
      } else if (ui) {
        cuerpo = await servirDe(CLON_UI, ui[1]!, `dist/cdn/${ui[2]}`);
        rutaLocal = ui[2]!;
      } else if (der) {
        cuerpo = await servirDe(CLON_DER, der[1]!, der[2]!);
        rutaLocal = der[2]!;
      }
      if (cuerpo === null) { await ruta.abort(); return; }
      await ruta.fulfill({ body: cuerpo, contentType: tipoDe(rutaLocal) });
    });
  }
  const servidor = await servir();
  await page.goto(servidor.base + RUTA, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.documentElement.hasAttribute('data-app-ready'), null, { timeout: 60_000 });
  const definido = await page.evaluate(() => Boolean(customElements.get('iswc-audit-trail')));
  if (!definido) {
    await ctx.close();
    await cerrarChromium(browser);
    await servidor.apagar();
    return { browser, page, errores, motivo: 'el kit no se pudo cargar (sin red hacia el CDN)' };
  }
  await page.waitForFunction(() => document.querySelectorAll('iswc-audit-trail').length >= 3, null, { timeout: 60_000 });
  return { browser, page, errores, motivo: '' };
}

export default definirPruebas([
  {
    nombre: 'W-E2E-AT-01 la pagina siembra los movimientos por DER y la traza los pinta',
    categoria: 'what',
    timeoutMs: 240_000,
    async correr({ expect, saltar, diag }) {
      if (!hayNavegador) { saltar('sin navegador de pruebas en esta maquina'); return; }
      const { browser, page, errores, motivo } = await abrirPagina();
      try {
        if (motivo) { saltar(motivo); return; }
        if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
        const estado = await page.evaluate(ESTADO);
        expect('los movimientos estan en la base de datos del navegador', estado.sembrado === 6, String(estado.sembrado));
        expect('los locales estan en la base de datos del navegador', estado.locales === 2, String(estado.locales));
        const completa = estado.trazas.find((t) => t.id === 'at-completa');
        expect('la traza ve los seis movimientos', completa?.movimientos === 6, String(completa?.movimientos));
        expect('la cuenta dice cuantos hay', (completa?.cuenta ?? '').includes('6'), completa?.cuenta ?? '');
        expect('se ve quien hizo el movimiento', (completa?.actores ?? []).includes('Ana Torres'), JSON.stringify(completa?.actores));
        expect('se ve desde que local', (completa?.locales ?? []).includes('Local centro'), JSON.stringify(completa?.locales));
      } finally {
        await browser.close();
      }
    },
  },
  {
    nombre: 'W-E2E-AT-02 al pulsar un movimiento se ven sus cambios y el componente avisa',
    categoria: 'what',
    timeoutMs: 240_000,
    async correr({ expect, saltar, diag }) {
      if (!hayNavegador) { saltar('sin navegador de pruebas en esta maquina'); return; }
      const { browser, page, errores, motivo } = await abrirPagina();
      try {
        if (motivo) { saltar(motivo); return; }
        if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
        await page.locator('#at-completa .movimiento-btn').first().click();
        await page.waitForFunction(() => {
          const traza = document.getElementById('at-completa');
          return (traza?.shadowRoot?.querySelector('.cambio')?.textContent ?? '').includes('total');
        }, null, { timeout: 30_000 });
        const estado = await page.evaluate(ESTADO);
        const completa = estado.trazas.find((t) => t.id === 'at-completa');
        expect('el movimiento queda desplegado', completa?.estados === 1, String(completa?.estados));
        expect('el componente avisa del movimiento', estado.eventos >= 1, String(estado.eventos));
        expect('el aviso lleva el id del movimiento', estado.ultimo?.id === 'm1', JSON.stringify(estado.ultimo));
        expect('el aviso dice que esta abierto', estado.ultimo?.abierto === true, JSON.stringify(estado.ultimo));
      } finally {
        await browser.close();
      }
    },
  },
  {
    nombre: 'W-E2E-AT-03 el filtro por local deja solo los de ese local y la traza vacia avisa',
    categoria: 'what',
    timeoutMs: 240_000,
    async correr({ expect, saltar, diag }) {
      if (!hayNavegador) { saltar('sin navegador de pruebas en esta maquina'); return; }
      const { browser, page, errores, motivo } = await abrirPagina();
      try {
        if (motivo) { saltar(motivo); return; }
        if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
        await page.locator('#at-completa [data-clave="filtroLocal:Local centro"]').click();
        await page.waitForFunction(() => {
          const traza = document.getElementById('at-completa');
          return (traza?.shadowRoot?.querySelectorAll('.movimiento').length ?? 0) === 3;
        }, null, { timeout: 30_000 });
        const estado = await page.evaluate(ESTADO);
        const completa = estado.trazas.find((t) => t.id === 'at-completa');
        expect('solo quedan los movimientos del local', completa?.movimientos === 3, String(completa?.movimientos));
        expect('la cuenta dice cuantos quedan a la vista', (completa?.cuenta ?? '').includes('3 de 6'), completa?.cuenta ?? '');
        const local = estado.trazas.find((t) => t.id === 'at-local');
        expect('el filtro puesto desde fuera se respeta', local?.movimientos === 3, String(local?.movimientos));
        const vacia = estado.trazas.find((t) => t.id === 'at-vacio');
        expect('la traza sin movimientos avisa que no hay nada a la vista', (vacia?.vacio ?? '').includes('Sin movimientos'), vacia?.vacio ?? '');
      } finally {
        await browser.close();
      }
    },
  },
]);
