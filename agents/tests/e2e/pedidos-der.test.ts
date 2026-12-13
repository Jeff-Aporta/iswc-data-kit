// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// pedidos.test.ts — e2e del tablero de pedidos: la demo guarda con el motor de navegador de DER
// (IndexedDB, con `localStorage` como respaldo), así que el pedido, sus estados y sus reglas siguen
// igual, pero ahora viven en entidades DER.
//
//   W-PED-01  el pedido entra (el motor de DER le da el id) y el tablero lo pinta
//   W-PED-02  el pedido cambia de etapa (el tablero avisa y la demo guarda en el motor)
//   W-PED-03  tras recargar, el pedido y su etapa siguen ahí (la base de datos del navegador)
//
// La página se sirve desde la raíz del monorepo (los repos hermanos también salen), porque en local
// la demo usa los `dist` recién compilados en vez del CDN.
import { join } from 'node:path';
import { basename } from 'node:path';
import { serveDir } from '@std/http/file-server';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { abrir, esperar } from '../../scripts/gate/e2e/harness.ts';

const RAIZ = Deno.cwd();
const MONOREPO = join(RAIZ, '..');
const RUTA_PAGINA = `/${basename(RAIZ)}/demo/pedidos/index.html`;

type Sesion = Awaited<ReturnType<typeof abrir>>;
let s: Sesion;
let servidor: Deno.HttpServer | null = null;

/**
 * El servidor propio: la raíz del monorepo (la demo usa los `dist` de los repos hermanos).
 * El puerto lo pide el sistema (0 = libre): uno fijo choca con el servidor de otro agente en la misma
 * máquina y la prueba se cae por el entorno (no por el código).
 */
async function levantarServidor(): Promise<string> {
  const fijado = Deno.env.get('E2E_PEDIDOS_PORT');
  const puerto = fijado ? Number(fijado) : 0;
  servidor = Deno.serve({ hostname: '127.0.0.1', port: puerto, onListen: () => {} }, (req) => serveDir(req, { fsRoot: MONOREPO, quiet: true }));
  const elegido = (servidor.addr as Deno.NetAddr).port;
  return `http://127.0.0.1:${elegido}/`;
}

/** Espera a que el motor de DER tenga las tarjetas en la etapa dada (el guardado es asíncrono). */
async function esperarGuardado(etapa: string): Promise<boolean> {
  for (let i = 0; i < 60; i++) {
    const hay = await s.page.evaluate(async (e: string) => {
      const motor = (globalThis as { demoPedidos?: { motor?: { listar(t: string): Promise<{ stage?: string }[]> } } }).demoPedidos?.motor;
      if (!motor) return false;
      const tarjetas = await motor.listar('tarjetas');
      return tarjetas.some((t) => t.stage === e);
    }, etapa);
    if (hay) return true;
    await new Promise((r) => setTimeout(r, 200));
  }
  return false;
}

/** Las etapas del tablero con las tarjetas que tiene cada una. */
function etapas(): Promise<{ stage: string; n: number }[]> {
  return s.page.evaluate(() => {
    const t = document.getElementById('tablero');
    return [...(t?.querySelectorAll('iswc-kanban-column') ?? [])].map((c) => ({ stage: c.getAttribute('stage') ?? '', n: c.querySelectorAll('iswc-kanban-card').length }));
  });
}

export default definirPruebas([
  {
    nombre: 'W-PED-01 el pedido entra con el id que da el motor de DER',
    categoria: 'what',
    async correr({ expect }) {
      const id = await s.page.evaluate(() => (globalThis as { demoPedidos?: { pedido?: { id?: string } } }).demoPedidos?.pedido?.id ?? '');
      expect('el motor de DER generó el id del pedido', id !== '', `id="${id}"`);
      const info = await s.page.evaluate(() => document.getElementById('info-pedido')?.textContent ?? '');
      expect('el tablero pinta el pedido', info.includes(`Pedido #${id}`), info);
      const guardado = await s.page.evaluate(async () => {
        const motor = (globalThis as { demoPedidos?: { motor?: { obtener(p: string, pk: string): Promise<{ id?: string } | null> } } }).demoPedidos?.motor;
        const id = (globalThis as { demoPedidos?: { pedido?: { id?: string } } }).demoPedidos?.pedido?.id ?? '';
        return (await motor?.obtener('pedidos', id))?.id ?? '';
      });
      expect('el pedido está en la base de datos del navegador', guardado === id, `guardado="${guardado}"`);
    },
  },
  {
    nombre: 'W-PED-02 el pedido cambia de etapa (de pendiente a preparación)',
    categoria: 'what',
    async correr({ expect }) {
      // El tablero abre su diálogo de nota: se confirma para que la tarjeta cambie de etapa.
      await s.page.evaluate(() => {
        const t = document.getElementById('tablero') as (HTMLElement & { move?: (c: HTMLElement[], e: string, o: object) => Promise<boolean> }) | null;
        const card = t?.querySelector('iswc-kanban-card');
        if (!t || !card) throw new Error('no hay tablero ni tarjetas');
        (globalThis as { __mover?: Promise<boolean> }).__mover = t.move?.([card], 'preparacion', { via: 'api' });
      });
      await esperar(s.page, () => {
        const t = document.getElementById('tablero');
        return Boolean(t?.shadowRoot?.querySelector('iswc-dialog .kb-ok'));
      }, 10_000);
      await s.page.evaluate(() => {
        const t = document.getElementById('tablero');
        const ok = t?.shadowRoot?.querySelector('iswc-dialog .kb-ok') as HTMLElement | null;
        ok?.click();
      });
      const movido = await s.page.evaluate(async () => await (globalThis as { __mover?: Promise<boolean> }).__mover);
      expect('la tarjeta cambió de etapa', movido === true, String(movido));
      const lasEtapas = await etapas();
      expect('la etapa de preparación tiene la tarjeta', (lasEtapas.find((e) => e.stage === 'preparacion')?.n ?? 0) > 0, JSON.stringify(lasEtapas));
      expect('el motor guardó la etapa nueva', await esperarGuardado('preparacion'), 'las tarjetas guardadas no están en preparación');
    },
  },
  {
    nombre: 'W-PED-03 tras recargar, el pedido y su etapa siguen ahí',
    categoria: 'what',
    async correr({ expect }) {
      const antes = await s.page.evaluate(() => (globalThis as { demoPedidos?: { pedido?: { id?: string } } }).demoPedidos?.pedido?.id ?? '');
      const base = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
      await s.page.goto(new URL(RUTA_PAGINA, base).href, { waitUntil: 'load' });
      await esperar(s.page, () => document.documentElement.hasAttribute('data-app-ready'), 15_000);
      const despues = await s.page.evaluate(() => (globalThis as { demoPedidos?: { pedido?: { id?: string } } }).demoPedidos?.pedido?.id ?? '');
      expect('el pedido es el mismo tras recargar', despues === antes && despues !== '', `antes=${antes} después=${despues}`);
      const lasEtapas = await etapas();
      expect('la etapa se conservó', (lasEtapas.find((e) => e.stage === 'preparacion')?.n ?? 0) > 0, JSON.stringify(lasEtapas));
    },
  },
], {
  antes: async () => {
    Deno.env.set('E2E_BASE_URL', await levantarServidor());
    s = await abrir(RUTA_PAGINA);
  },
  despues: async () => {
    await s?.cerrar();
    await servidor?.shutdown();
    servidor = null;
  },
});
