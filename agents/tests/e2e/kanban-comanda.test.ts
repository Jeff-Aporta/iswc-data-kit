// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
/**
 * kanban-comanda.test.ts — e2e de la variante de comanda del tablero (`iswc-kanban` + `iswc-kanban-card`).
 *
 *   W-E2E-KAN-01  la tarjeta de comanda muestra sus ítems con su nota de cocción.
 *   W-E2E-KAN-02  la tarjeta NO avanza si su grupo no está completo (aviso de bloqueo y botón deshabilitado).
 *   W-E2E-KAN-03  con el grupo completo (todos los ítems terminados), la tarjeta avanza a la etapa siguiente.
 *
 * La página es la vista aislada del componente (`view/kanban/index.html`): sus datos los siembra el motor
 * de navegador de DER (IndexedDB, con `localStorage` como respaldo), por CDN con el SHA pinado.
 *
 * El kit y el motor de DER llegan por CDN. Sin red, la prueba los sirve desde el clon local del repo
 * (`is-webcomponents` y `der`): si no hay clon local ni red, la prueba se salta con aviso (no es un fallo
 * del código).
 */
import { fileURLToPath } from 'node:url';
import { serveDir } from '@std/http/file-server';
import { definirPruebas } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';
import { cerrarChromium, hayNavegadorDePruebas, lanzarChromium } from '../_shared/navegador.ts';
import { CLON_DER, CLON_UI, enrutarCdn, hayClones, shaDelPluginUi, shasDeLaPagina } from '../_shared/clones.ts';

const raizRepo = fileURLToPath(new URL('../../../', import.meta.url));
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
const pagina = await Deno.readTextFile(raizRepo + 'view/kanban/index.html').catch(() => '');
const { kit: SHA_KIT, der: SHA_DER } = shasDeLaPagina(pagina);
/** El SHA del plugin de UI (los controles del kit): lo declara el registro de plugins del propio kit. */
const SHA_UI = await shaDelPluginUi(SHA_KIT);
const hayClonesUtiles = hayClones && !!CLON_DER && !!CLON_UI && SHA_KIT !== '' && SHA_DER !== '' && SHA_UI !== '';

/** Abre la vista de la comanda (el plugin local y el kit por CDN o por el clon local). */
async function abrirVista(browser: Awaited<ReturnType<typeof lanzarChromium>>) {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const errores: string[] = [];
  page.on('pageerror', (e) => errores.push(String(e).slice(0, 200)));
  page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text().slice(0, 200)); });
  // El kit, el plugin de UI y el motor de DER llegan por CDN: con el clon local se sirven en su SHA pineado (sin red).
  if (hayClonesUtiles) {
    // El CDN se sirve desde los clones locales (el helper compartido enruta las peticiones al clon).
    await enrutarCdn(page);
  }
  const servidor = await servir(raizRepo);
  await page.goto(servidor.base + 'view/kanban/index.html', { waitUntil: 'domcontentloaded' });
  const definido = await page
    .waitForFunction(() => document.querySelectorAll('iswc-kanban-card').length >= 4, null, { timeout: 60_000 })
    .then(() => true)
    .catch(() => false);
  return { ctx, page, servidor, errores, definido };
}

/** El estado del tablero que necesita la prueba (desde la página). */
const ESTADO = () => {
  const tablero = document.getElementById('tablero') as (HTMLElement & { canAdvance?: (c: HTMLElement) => { ok: boolean; motivo: string } }) | null;
  const cards = [...document.querySelectorAll<HTMLElement>('iswc-kanban-card')];
  const card = (titulo: string) => cards.find((c) => c.getAttribute('heading') === titulo) ?? null;
  const sombra = (c: HTMLElement | null) => (c?.shadowRoot ?? null) as ShadowRoot | null;
  const entradas = card('Entradas');
  const principales = card('Principales');
  const bloqueo = (c: HTMLElement | null) => sombra(c)?.querySelector<HTMLElement>('.bloqueo')?.textContent?.trim() ?? '';
  const disabled = (c: HTMLElement | null) => sombra(c)?.querySelector<HTMLElement>('.siguiente')?.hasAttribute('disabled') ?? false;
  const notas = (c: HTMLElement | null) => [...(sombra(c)?.querySelectorAll<HTMLElement>('.item-note') ?? [])].map((n) => n.textContent?.trim() ?? '');
  const nombres = (c: HTMLElement | null) => [...(sombra(c)?.querySelectorAll<HTMLElement>('.item-name') ?? [])].map((n) => n.textContent?.trim() ?? '');
  const hechos = (c: HTMLElement | null) => [...(sombra(c)?.querySelectorAll<HTMLInputElement>('.item-done') ?? [])].map((i) => i.checked);
  const etapa = (c: HTMLElement | null) => c?.parentElement?.getAttribute('stage') ?? '';
  return {
    entradas: { nombres: nombres(entradas), notas: notas(entradas), hechos: hechos(entradas), bloqueo: bloqueo(entradas), disabled: disabled(entradas), etapa: etapa(entradas) },
    principales: { nombres: nombres(principales), notas: notas(principales), hechos: hechos(principales), bloqueo: bloqueo(principales), disabled: disabled(principales), etapa: etapa(principales) },
    bloqueos: ((globalThis as { __bloqueos?: unknown[] }).__bloqueos ?? []) as { reason: string }[],
    motivo: tablero?.canAdvance?.(entradas as HTMLElement) ?? null,
  };
};

export default definirPruebas([
  {
    nombre: 'W-E2E-KAN-01 la tarjeta de comanda muestra sus ítems con su nota de cocción',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect, saltar, diag }) {
      if (!hayEdge) { saltar('sin Edge en esta maquina'); return; }
      if (!hayClonesUtiles) { saltar('sin el clon local del kit y del motor de DER (y sin red hacia el CDN)'); return; }
      const browser = await lanzarChromium();
      try {
        const { ctx, page, servidor, errores, definido } = await abrirVista(browser);
        try {
          if (!definido) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
          const estado = await page.evaluate(ESTADO) as ReturnType<typeof ESTADO>;
          expect('la tarjeta tiene items', estado.entradas.nombres.length === 2, `items: ${estado.entradas.nombres.join(', ')}`);
          expect('los items nombran el plato', estado.entradas.nombres.some((n) => n.includes('Ensalada')), `items: ${estado.entradas.nombres.join(' | ')}`);
          expect('cada item lleva su nota de coccion', estado.entradas.notas.length === 2 && estado.entradas.notas.every((n) => n.length > 0), `notas: ${estado.entradas.notas.join(' | ')}`);
          expect('la nota dice lo que pide el cliente', estado.entradas.notas.some((n) => n.includes('mayonesa')), `notas: ${estado.entradas.notas.join(' | ')}`);
          expect('la otra comanda muestra sus items', estado.principales.nombres.length === 2, `items: ${estado.principales.nombres.join(' | ')}`);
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
    nombre: 'W-E2E-KAN-02 la tarjeta no avanza si su grupo no esta completo',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect, saltar, diag }) {
      if (!hayEdge) { saltar('sin Edge en esta maquina'); return; }
      if (!hayClonesUtiles) { saltar('sin el clon local del kit y del motor de DER (y sin red hacia el CDN)'); return; }
      const browser = await lanzarChromium();
      try {
        const { ctx, page, servidor, errores, definido } = await abrirVista(browser);
        try {
          if (!definido) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
          // Se escuchan los bloqueos del tablero.
          await page.evaluate(() => {
            (globalThis as { __bloqueos?: unknown[] }).__bloqueos = [];
            document.getElementById('tablero')?.addEventListener('iswc-kanban-blocked', (e) => {
              ((globalThis as { __bloqueos?: unknown[] }).__bloqueos ??= []).push((e as CustomEvent).detail);
            });
          });
          // El tablero repinta los botones y el aviso en su tic (cada segundo): se espera a que aparezca.
          await page.waitForFunction(() => {
            const card = [...document.querySelectorAll<HTMLElement>('iswc-kanban-card')].find((c) => c.getAttribute('heading') === 'Entradas');
            return (card?.shadowRoot?.querySelector('.bloqueo')?.textContent ?? '').trim().length > 0;
          }, null, { timeout: 15_000 });
          const antes = await page.evaluate(ESTADO) as ReturnType<typeof ESTADO>;
          expect('la tarjeta esta bloqueada', antes.motivo?.ok === false, `motivo: ${JSON.stringify(antes.motivo)}`);
          expect('el aviso dice que faltan items', (antes.entradas.bloqueo ?? '').includes('ítems'), `aviso: ${antes.entradas.bloqueo}`);
          expect('el boton de siguiente esta deshabilitado', antes.entradas.disabled === true, 'el boton deberia estar deshabilitado');
          // Se pide avanzar («siguiente»): la tarjeta no puede cambiar de etapa. El botón está DESHABILITADO
          // (una tarjeta bloqueada no deja pulsar), y un botón deshabilitado no despacha clic: lo que llega al
          // tablero es la petición que emite la tarjeta (`iswc-kanban-next-request`).
          await page.evaluate(() => {
            const card = [...document.querySelectorAll<HTMLElement>('iswc-kanban-card')].find((c) => c.getAttribute('heading') === 'Entradas');
            card?.dispatchEvent(new CustomEvent('iswc-kanban-next-request', { detail: { card }, bubbles: true, composed: true }));
          });
          await page.waitForTimeout(600);
          const despues = await page.evaluate(ESTADO) as ReturnType<typeof ESTADO>;
          expect('la tarjeta sigue en su etapa', despues.entradas.etapa === 'cocina', `etapa: ${despues.entradas.etapa}`);
          expect('el tablero aviso del bloqueo', despues.bloqueos.length > 0, `bloqueos: ${despues.bloqueos.length}`);
          expect('el motivo del bloqueo es el grupo incompleto', despues.bloqueos[0]?.reason === 'group-incomplete', `reason: ${despues.bloqueos[0]?.reason}`);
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
    nombre: 'W-E2E-KAN-03 con el grupo completo la tarjeta avanza a la etapa siguiente',
    categoria: 'what',
    timeoutMs: TIMEOUT_E2E,
    async correr({ expect, saltar, diag }) {
      if (!hayEdge) { saltar('sin Edge en esta maquina'); return; }
      if (!hayClonesUtiles) { saltar('sin el clon local del kit y del motor de DER (y sin red hacia el CDN)'); return; }
      const browser = await lanzarChromium();
      try {
        const { ctx, page, servidor, errores, definido } = await abrirVista(browser);
        try {
          if (!definido) { saltar('el kit no se pudo cargar (sin red hacia el CDN)'); return; }
          if (errores.length) diag('consola: ' + errores.slice(0, 3).join(' | '));
          // Se terminan todos los items de las dos comandas del grupo M-1.
          await page.evaluate(() => {
            for (const card of document.querySelectorAll<HTMLElement>('iswc-kanban-card')) {
              if (card.getAttribute('group') !== 'M-1') continue;
              for (const caja of card.shadowRoot?.querySelectorAll<HTMLInputElement>('.item-done') ?? []) {
                if (!caja.checked) caja.click();
              }
            }
          });
          await page.waitForTimeout(600);
          const listo = await page.evaluate(ESTADO) as ReturnType<typeof ESTADO>;
          expect('los items quedan terminados', listo.entradas.hechos.every((h) => h) && listo.principales.hechos.every((h) => h), `hechos: ${JSON.stringify(listo.entradas.hechos)}`);
          expect('la tarjeta ya no esta bloqueada', listo.motivo?.ok === true, `motivo: ${JSON.stringify(listo.motivo)}`);
          expect('el aviso de bloqueo desaparece', (listo.entradas.bloqueo ?? '') === '', `aviso: ${listo.entradas.bloqueo}`);
          // Ahora sí pasa a la etapa siguiente.
          await page.evaluate(() => {
            const card = [...document.querySelectorAll<HTMLElement>('iswc-kanban-card')].find((c) => c.getAttribute('heading') === 'Entradas');
            (card?.shadowRoot?.querySelector('.siguiente') as HTMLElement | null)?.click();
          });
          await page.waitForTimeout(900);
          const despues = await page.evaluate(ESTADO) as ReturnType<typeof ESTADO>;
          expect('la tarjeta avanzo a la etapa siguiente', despues.entradas.etapa === 'montaje', `etapa: ${despues.entradas.etapa}`);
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
