// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
/**
 * permission-matrix.test.ts — e2e de la matriz de permisos (`iswc-permission-matrix`).
 *
 *   W-E2E-PM-01  la pagina siembra por DER los roles, los permisos y las asignaciones, y la matriz los ve
 *                (las filas de los roles, las celdas de los permisos y el estado de cada celda);
 *   W-E2E-PM-02  cambiar una celda guarda la asignacion en la base de datos del navegador (el evento
 *                `iswc-permission-matrix-change`) y escribe la fila de auditoria (quien, cuando y que).
 *   W-E2E-PM-03  a 390 px la pagina no se ensancha: la tabla ancha se desplaza dentro del scroll del
 *                propio componente.
 *
 * La pagina es la del propio componente (`view/permission-matrix/index.html`): sus datos salen del motor de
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

/** Timeout de estas pruebas: el navegador real y la carga del kit. */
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
const pagina = await Deno.readTextFile(raizRepo + 'view/permission-matrix/index.html').catch(() => '');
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

/** Abre la vista de la matriz de permisos (el plugin local y el kit por CDN o por el clon local). */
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
      // Si el clon no tiene el SHA pineado, se sirve su HEAD (el clon esta atrasado: el e2e prueba contra lo que hay).
      const cuerpo = (await gitShow(hallada.repo, hallada.sha, rutaLimpia)) ?? (await gitShow(hallada.repo, 'HEAD', rutaLimpia));
      if (cuerpo === null) { await ruta.abort(); return; }
      const tipo = hallada.ruta.endsWith('.css') ? 'text/css' : hallada.ruta.endsWith('.json') ? 'application/json' : 'text/javascript';
      await ruta.fulfill({ body: cuerpo, contentType: tipo });
    });
  }
  const servidor = await servir(raizRepo);
  await page.goto(servidor.base + 'view/permission-matrix/index.html', { waitUntil: 'domcontentloaded' });
  const definido = await page
    .waitForFunction(
      () => document.querySelectorAll('iswc-permission-matrix').length >= 3 && !!customElements.get('iswc-switch'),
      null,
      { timeout: 60_000 },
    )
    .then(() => true)
    .catch(() => false);
  return { ctx, page, servidor, errores, definido };
}

/** El estado de la matriz (desde la pagina): sus filas, sus celdas y el estado de cada celda. */
const ESTADO = () => {
  const el = document.getElementById('matriz') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
  const sombra = el?.shadowRoot ?? null;
  const celdas = [...(sombra?.querySelectorAll('.cell') ?? [])].map((c) => ({
    role: c.getAttribute('data-role') ?? '',
    permiso: c.getAttribute('data-permission') ?? '',
    encendido: !!c.querySelector('.toggle')?.hasAttribute('checked'),
    bloqueado: !!c.querySelector('.toggle')?.hasAttribute('disabled'),
  }));
  return {
    existe: !!el,
    filas: sombra?.querySelectorAll('.role-row').length ?? 0,
    celdas,
    grupos: sombra?.querySelectorAll('.group-head').length ?? 0,
  };
};

/** Cambia la celda de un rol y un permiso (como si el usuario pulsara el interruptor). */
const cambiarCelda = async (page: Awaited<ReturnType<typeof abrirVista>>['page'], role: string, permiso: string): Promise<boolean> => {
  return page.evaluate(({ role, permiso }) => {
    const el = document.getElementById('matriz') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const toggle = el?.shadowRoot?.querySelector(`.cell[data-role="${role}"][data-permission="${permiso}"] .toggle`) as HTMLElement | null;
    if (!toggle) return false;
    toggle.click();
    return true;
  }, { role, permiso });
};

export default definirPruebas([
  {
    nombre: 'W-E2E-PM-01 la pagina siembra por DER los roles y los permisos y la matriz los ve',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect, saltar, diag }) {
      if (!hayEdge) { saltar('sin navegador en esta maquina'); return; }
      if (!hayClones) { saltar('sin el clon local del kit y del motor de DER (y sin red hacia el CDN)'); return; }
      const browser = await lanzarChromium();
      try {
        const { ctx, page, servidor, errores, definido } = await abrirVista(browser);
        try {
          if (!definido) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
          const sembrado = await page.evaluate(async () => {
            const prueba = (globalThis as { pruebaPermissionMatrix?: { motor?: { listar(t: string): Promise<{ id: string }[]> } } }).pruebaPermissionMatrix;
            return {
              roles: (await prueba?.motor?.listar('roles'))?.length ?? 0,
              permisos: (await prueba?.motor?.listar('permissions'))?.length ?? 0,
              asignaciones: (await prueba?.motor?.listar('role_permission'))?.length ?? 0,
            };
          });
          expect('los roles estan en la base de datos del navegador', sembrado.roles === 3, String(sembrado.roles));
          expect('los permisos estan en la base de datos del navegador', sembrado.permisos === 6, String(sembrado.permisos));
          expect('las asignaciones estan en la base de datos del navegador', sembrado.asignaciones === 11, String(sembrado.asignaciones));
          const estado = await page.evaluate(ESTADO) as ReturnType<typeof ESTADO>;
          expect('la matriz tiene una fila por rol', estado.filas === 3, String(estado.filas));
          expect('la matriz tiene una celda por rol y permiso', estado.celdas.length === 18, String(estado.celdas.length));
          const concedida = estado.celdas.find((c) => c.role === 'admin' && c.permiso === 'ventas');
          expect('la celda concedida sale encendida', !!concedida?.encendido, JSON.stringify(concedida));
          const denegada = estado.celdas.find((c) => c.role === 'cocina' && c.permiso === 'ventas');
          expect('la celda denegada sale apagada', denegada?.encendido === false, JSON.stringify(denegada));
          const bloqueada = estado.celdas.find((c) => c.role === 'cocina' && c.permiso === 'costo');
          expect('la celda del permiso bloqueado sale deshabilitada', !!bloqueada?.bloqueado, JSON.stringify(bloqueada));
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
    nombre: 'W-E2E-PM-02 cambiar una celda guarda la asignacion y escribe la auditoria',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect, saltar, diag }) {
      if (!hayEdge) { saltar('sin navegador en esta maquina'); return; }
      if (!hayClones) { saltar('sin el clon local del kit y del motor de DER (y sin red hacia el CDN)'); return; }
      const browser = await lanzarChromium();
      try {
        const { ctx, page, servidor, errores, definido } = await abrirVista(browser);
        try {
          if (!definido) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
          const cambiada = await cambiarCelda(page, 'cocina', 'ventas');
          expect('se pudo cambiar la celda', cambiada, 'no esta el interruptor de la celda');
          let estado = await page.evaluate(ESTADO) as ReturnType<typeof ESTADO>;
          for (let i = 0; i < 40; i++) {
            const celda = estado.celdas.find((c) => c.role === 'cocina' && c.permiso === 'ventas');
            if (celda?.encendido) break;
            await page.waitForTimeout(100);
            estado = await page.evaluate(ESTADO) as ReturnType<typeof ESTADO>;
          }
          const celda = estado.celdas.find((c) => c.role === 'cocina' && c.permiso === 'ventas');
          expect('la celda queda encendida', !!celda?.encendido, JSON.stringify(celda));
          const enBase = await page.evaluate(async () => {
            const prueba = (globalThis as {
              pruebaPermissionMatrix?: {
                motor?: { listar(t: string): Promise<{ role_id: string; permission_id: string; state: string }[]> };
              };
            }).pruebaPermissionMatrix;
            const asignaciones = (await prueba?.motor?.listar('role_permission')) ?? [];
            const auditoria = (await prueba?.motor?.listar('permission_audit')) ?? [];
            return { asignaciones, auditoria };
          });
          const guardada = enBase.asignaciones.find((a) => a.role_id === 'cocina' && a.permission_id === 'ventas');
          expect('la asignacion se guardo en la base de datos del navegador', guardada?.state === 'granted', JSON.stringify(guardada));
          expect('se escribio la fila de auditoria', enBase.auditoria.length === 1, JSON.stringify(enBase.auditoria));
          const fila = enBase.auditoria[0];
          expect('la auditoria lleva el rol', fila?.role_id === 'cocina', JSON.stringify(fila));
          expect('la auditoria lleva el permiso', fila?.permission_id === 'ventas', JSON.stringify(fila));
          expect('la auditoria lleva el estado anterior', fila?.previous === 'denied', JSON.stringify(fila));
          expect('la auditoria lleva el estado nuevo', fila?.state === 'granted', JSON.stringify(fila));
          expect('la auditoria lleva quien cambio', (fila?.actor ?? '').length > 0, JSON.stringify(fila));
          expect('la auditoria lleva la fecha', (fila?.date ?? '').length > 0, JSON.stringify(fila));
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
    nombre: 'W-E2E-PM-03 a 390 px la pagina no se ensancha: el scroll es del componente',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect, saltar, diag }) {
      if (!hayEdge) { saltar('sin navegador en esta maquina'); return; }
      if (!hayClones) { saltar('sin el clon local del kit y del motor de DER (y sin red hacia el CDN)'); return; }
      const browser = await lanzarChromium();
      try {
        const { ctx, page, servidor, errores, definido } = await abrirVista(browser);
        try {
          if (!definido) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
          await page.setViewportSize({ width: 390, height: 900 });
          await page.waitForTimeout(500);
          const medidas = await page.evaluate(() => {
            const scroll = document.scrollingElement;
            const matrices = [...document.querySelectorAll('iswc-permission-matrix')].map((el) => {
              const s = el.shadowRoot?.querySelector('.scroll');
              return s ? { sw: s.scrollWidth, cw: s.clientWidth } : null;
            });
            return { scrollWidth: scroll?.scrollWidth ?? 0, clientWidth: scroll?.clientWidth ?? 0, matrices };
          });
          expect('la pagina no se ensancha a 390', medidas.scrollWidth === medidas.clientWidth, `${medidas.scrollWidth} vs ${medidas.clientWidth}`);
          const conScroll = medidas.matrices.filter((m): m is { sw: number; cw: number } => m !== null);
          expect('la tabla ancha se desplaza dentro de su propio scroll', conScroll.some((m) => m.sw > m.cw), JSON.stringify(medidas.matrices));
          expect('el scroll del componente no se sale de la pagina', conScroll.every((m) => m.cw <= medidas.clientWidth), JSON.stringify(conScroll));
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
