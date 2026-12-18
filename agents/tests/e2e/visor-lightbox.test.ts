// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
/**
 * visor-lightbox.test.ts — e2e del visor ampliado (Edge headless: el navegador de pruebas del repo).
 *
 *   W-E2E-VIS-01  el visor de diagramas abre el dialog del genérico y muestra su barra de animación
 *                 en el slot `toolbar-lead` (sin reimplementar la barra).
 *   W-E2E-VIS-02  el zoom y el desplazamiento son los del genérico: el botón de zoom escala el
 *                 contenido y la rueda desplaza.
 *   W-E2E-VIS-03  el botón de código abre el panel de código del genérico (slot `code-panel`).
 *
 * El visor hereda del `iswc-lightbox` del núcleo: si el kit no se puede cargar (esta maquina sin
 * red), la prueba se salta con aviso (no es un fallo del codigo).
 */
import { fileURLToPath } from 'node:url';
import { serveDir } from '@std/http/file-server';
import { definirPruebas } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';
import { cerrarChromium, hayNavegadorDePruebas, lanzarChromium } from '../_shared/navegador.ts';

const raizRepo = fileURLToPath(new URL('../../../', import.meta.url));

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

/** Timeout de estas pruebas: Edge real y la carga del kit desde el CDN. */
const TIMEOUT_E2E = 240_000;

/** Abre la demo de vistas (carga el plugin y el kit) y devuelve la pagina. */
async function abrirDemo(browser: Awaited<ReturnType<typeof lanzarChromium>>) {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const errores: string[] = [];
  page.on('pageerror', (e) => errores.push(String(e).slice(0, 200)));
  const servidor = await servir(raizRepo);
  await page.goto(servidor.base + 'view/demo/vistas/index.html', { waitUntil: 'domcontentloaded' });
  // El kit se pide por CDN: sin red el tag nunca se define.
  const definido = await page
    .waitForFunction(() => !!customElements.get('iswd-diagram-lightbox'), null, { timeout: 60_000 })
    .then(() => true)
    .catch(() => false);
  return { ctx, page, servidor, errores, definido };
}

/** Crea el visor de diagramas, lo abre y devuelve su estado desde la pagina. */
const ABRIR = () => {
  const lb = document.createElement('iswd-diagram-lightbox');
  // Id propio: la galeria tambien pinta un <iswd-diagram-lightbox> en su ficha.
  lb.id = 'visor-prueba';
  lb.setAttribute('kind', 'sequence');
  lb.payload = {
    sequence: {
      title: 'Login de usuario',
      actors: [{ id: 'u', label: 'Usuario' }, { id: 'a', label: 'AuthAPI' }],
      messages: [{ from: 'u', to: 'a', label: 'login()' }],
    },
  };
  document.body.appendChild(lb);
  try {
    lb.open = true;
  } catch (e) {
    return { error: String(e) };
  }
  return { error: '' };
};

export default definirPruebas([
  {
    nombre: 'W-E2E-VIS-01 el visor abre el dialog del generico y monta su barra en el slot toolbar-lead',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect, saltar, diag }) {
      if (!hayEdge) { saltar('sin Edge en esta maquina'); return; }
      const browser = await lanzarChromium();
      try {
        const { ctx, page, servidor, errores, definido } = await abrirDemo(browser);
        try {
          if (!definido) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
          const apertura = await page.evaluate(ABRIR) as { error: string };
          const estado = await page.evaluate(() => {
            const lb = document.getElementById('visor-prueba') as (HTMLElement & {
              open: boolean;
              shadowRoot: ShadowRoot;
            }) | null;
            if (!lb) return null;
            const dlg = lb.shadowRoot.querySelector('.lb') as HTMLDialogElement | null;
            const slot = lb.shadowRoot.querySelector('slot[name="toolbar-lead"]') as HTMLSlotElement | null;
            const nav = lb.querySelector('.lb-nav');
            return {
              abierto: !!dlg?.open,
              atributo: lb.hasAttribute('open'),
              barra: slot ? slot.assignedElements().length : 0,
              hayNav: !!nav,
            };
          });
          expect('el visor existe', estado !== null, 'no se encontro el visor en la pagina');
          if (!estado) return;
          expect('el dialog esta abierto', estado.abierto, `el dialog del generico no se abrio (error: ${apertura.error}, atributo open: ${estado.atributo})`);
          expect('la barra tiene elementos', estado.barra > 0, 'el slot toolbar-lead esta vacio');
          expect('la barra de diagramas esta montada', estado.hayNav, 'falta la barra de diagramas');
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
    nombre: 'W-E2E-VIS-02 el zoom y el desplazamiento son los del visor generico',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect, saltar, diag }) {
      if (!hayEdge) { saltar('sin Edge en esta maquina'); return; }
      const browser = await lanzarChromium();
      try {
        const { ctx, page, servidor, errores, definido } = await abrirDemo(browser);
        try {
          if (!definido) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
          await page.evaluate(ABRIR);
          const estado = await page.evaluate(() => {
            const lb = document.getElementById('visor-prueba') as (HTMLElement & {
              view: { scale: number; x: number; y: number };
              zoomIn(factor?: number): void;
              shadowRoot: ShadowRoot;
            }) | null;
            if (!lb) return null;
            const stage = lb.shadowRoot.querySelector('.lb-stage') as HTMLElement | null;
            const host = lb.shadowRoot.querySelector('.lb-host') as HTMLElement | null;
            const antes = { ...lb.view };
            lb.zoomIn();
            const conZoom = { ...lb.view };
            stage?.dispatchEvent(new WheelEvent('wheel', { deltaY: 120, bubbles: true, cancelable: true }));
            const conPan = { ...lb.view };
            return { antes, conZoom, conPan, transform: host?.style.transform ?? '' };
          });
          expect('el visor existe', estado !== null, 'no se encontro el visor en la pagina');
          if (!estado) return;
          expect('el zoom empieza en 1', estado.antes.scale === 1, `scale inicial: ${estado.antes.scale}`);
          expect('el boton de zoom escala', estado.conZoom.scale > 1, `scale tras zoom: ${estado.conZoom.scale}`);
          expect('el contenido se transforma', estado.transform.includes('scale('), `transform: ${estado.transform}`);
          expect('la rueda desplaza', estado.conPan.y !== estado.conZoom.y, `y: ${estado.conZoom.y} -> ${estado.conPan.y}`);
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
    nombre: 'W-E2E-VIS-03 el boton de codigo abre el panel de codigo del visor generico',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect, saltar, diag }) {
      if (!hayEdge) { saltar('sin Edge en esta maquina'); return; }
      const browser = await lanzarChromium();
      try {
        const { ctx, page, servidor, errores, definido } = await abrirDemo(browser);
        try {
          if (!definido) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
          await page.evaluate(ABRIR);
          const estado = await page.evaluate(() => {
            const lb = document.getElementById('visor-prueba') as (HTMLElement & {
              shadowRoot: ShadowRoot;
            }) | null;
            if (!lb) return null;
            const code = lb.shadowRoot.querySelector('.lb-code') as HTMLElement | null;
            const antes = code?.hidden ?? true;
            (lb.querySelector('[data-act="code"]') as HTMLElement | null)?.click();
            const despues = code?.hidden ?? true;
            const area = lb.querySelector('.lb-code__area') as HTMLTextAreaElement | null;
            return { antes, despues, tieneArea: !!area, contenido: area?.value ?? '' };
          });
          expect('el visor existe', estado !== null, 'no se encontro el visor en la pagina');
          if (!estado) return;
          expect('el panel arranca oculto', estado.antes, 'el panel de codigo deberia estar oculto');
          expect('el boton de codigo abre el panel', !estado.despues, 'el panel de codigo no se abrio');
          expect('el panel tiene area de texto', estado.tieneArea, 'falta el area de texto del codigo');
          expect('el area trae el payload', estado.contenido.includes('payload'), `contenido: ${estado.contenido}`);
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
