// @contexto INDICE.md · agents/skills/README.md
// demo-playground.test.ts — e2e del PLAYGROUND (la galería `view/demo/`) de una LIB: abre el demo de un componente y
// comprueba lo que el autor pidió de todos los demos (fase 6, bloque B).
//
//   W-PG-01  el demo de iswd-gantt se abre y se monta sin errores de página (no se queda en blanco)
//   W-PG-02  el título de la primera sección es el tag del componente, `<iswd-gantt>`
//   W-PG-03  el demo trae un formulario de props editable (el playground con sus controles)
//   W-PG-04  el bloque SKILL enlaza el md REAL del componente y lo abre en una pestaña nueva
//   W-PG-05  el ojito abre un modal con el md formateado y no se ve gris
//
// La página es la galería de la propia LIB, servida por el runner e2e; el kit llega por CDN en su SHA pineado.
import { definirPruebas } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';
import { cerrarChromium, lanzarChromium } from '../_shared/navegador.ts';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const TAG = 'iswd-gantt';
const MD = '/vistas/iswd-gantt.md';

type Navegador = Awaited<ReturnType<typeof lanzarChromium>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;
const erroresDePagina: string[] = [];

/** Selecciona el componente en el nav de la galería y espera a que el demo se monte. */
async function abrirDemo(): Promise<void> {
  await pagina!.goto(new URL('view/demo/', BASE).href, { waitUntil: 'load' });
  await pagina!.waitForSelector(`[data-tag="${TAG}"]`, { timeout: 40_000 });
  await pagina!.click(`[data-tag="${TAG}"]`);
  await pagina!.waitForFunction(() => document.querySelectorAll('iswc-preview-component iswc-demo-section').length > 0, null, { timeout: 40_000 });
  await pagina!.waitForFunction(() => !!document.querySelector('iswc-preview-component iswc-cdn-snippet'), null, { timeout: 40_000 });
}

export default definirPruebas([
  {
    nombre: `W-PG-01 el demo de ${TAG} se abre y se monta sin errores de página`,
    categoria: 'what',
    async correr({ expect }) {
      const secciones = await pagina!.evaluate(() => document.querySelectorAll('iswc-preview-component iswc-demo-section').length);
      expect('el demo pinta secciones', secciones > 0, `secciones=${secciones}`);
      expect('la página no lanzó errores', erroresDePagina.length === 0, erroresDePagina.join(' | '));
    },
  },
  {
    nombre: `W-PG-02 el título de la primera sección es <${TAG}>`,
    categoria: 'what',
    async correr({ expect }) {
      const titulo = await pagina!.evaluate(() => document.querySelector('iswc-preview-component iswc-demo-section h2')?.textContent?.trim() ?? '');
      expect('el h2 de la primera sección es el tag', titulo === `<${TAG}>`, `titulo="${titulo}"`);
    },
  },
  {
    nombre: 'W-PG-03 el demo trae un formulario de props editable',
    categoria: 'what',
    async correr({ expect }) {
      // El formulario lo declara `spec` (los controles del playground): los de la ficha o los que arma el render.
      await pagina!.waitForFunction(() => ((document.querySelector('iswc-preview-component iswc-playground') as (HTMLElement & { spec?: unknown[] }) | null)?.spec?.length ?? 0) > 0, null, { timeout: 20_000 }).catch(() => {});
      const info = await pagina!.evaluate(() => {
        const pg = document.querySelector('iswc-preview-component iswc-playground') as (HTMLElement & { spec?: unknown[] }) | null;
        return { hay: !!pg, controles: pg?.spec?.length ?? 0 };
      });
      expect('hay un playground con formulario', info.hay, 'sin <iswc-playground>');
      expect('el formulario tiene controles', info.controles > 0, `controles=${info.controles}`);
    },
  },
  {
    nombre: 'W-PG-04 el bloque SKILL enlaza el md real y lo abre en una pestaña nueva',
    categoria: 'what',
    async correr({ expect }) {
      const skill = await pagina!.evaluate(() => {
        const raiz = document.querySelector('iswc-cdn-snippet')?.shadowRoot;
        const enlaces = Array.from(raiz?.querySelectorAll<HTMLAnchorElement>('.cdn__skill-link') ?? []);
        return enlaces.map((a) => ({ href: a.href, target: a.target }));
      });
      const modulo = skill.find((a) => a.href.endsWith(MD));
      expect(`hay un enlace al md real (…${MD})`, !!modulo, `enlaces=${JSON.stringify(skill)}`);
      expect('el enlace abre en una pestaña nueva', modulo?.target === '_blank', `target=${modulo?.target}`);
    },
  },
  {
    nombre: 'W-PG-05 el ojito abre un modal con el md formateado y no se ve gris',
    categoria: 'what',
    async correr({ expect }) {
      const color = await pagina!.evaluate(() => document.querySelector('iswc-cdn-snippet')?.shadowRoot?.querySelector('[data-ver-md]')?.getAttribute('color') ?? '');
      expect('el ojito no es neutral (gris)', color !== '' && color !== 'neutral', `color="${color}"`);
      await pagina!.evaluate(() => (document.querySelector('iswc-cdn-snippet')?.shadowRoot?.querySelector('[data-ver-md]') as HTMLElement).click());
      await pagina!.waitForFunction(() => {
        const md = document.querySelector('iswc-cdn-snippet')?.shadowRoot?.querySelector('[data-slot="md"]') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        return (md?.shadowRoot?.textContent ?? md?.textContent ?? '').length > 300;
      }, null, { timeout: 30_000 });
      const estado = await pagina!.evaluate(() => {
        const raiz = document.querySelector('iswc-cdn-snippet')!.shadowRoot!;
        const dialogo = raiz.querySelector('[data-slot="md-dialog"]') as HTMLElement & { open: boolean };
        const md = raiz.querySelector('[data-slot="md"]') as HTMLElement & { shadowRoot: ShadowRoot | null };
        return { abierto: dialogo.open, titulos: (md.shadowRoot ?? md).querySelectorAll('h1, h2, h3').length };
      });
      expect('el modal está abierto', estado.abierto, 'dialogo cerrado');
      expect('el md se ve formateado (con títulos)', estado.titulos > 0, `titulos=${estado.titulos}`);
    },
  },
], {
  antes: async () => {
    navegador = await lanzarChromium();
    pagina = await (await navegador.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
    pagina.on('pageerror', (e) => erroresDePagina.push(e.message));
    await abrirDemo();
  },
  despues: async () => {
    if (navegador) await cerrarChromium(navegador);
  },
});
