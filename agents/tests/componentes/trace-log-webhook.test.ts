// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// trace-log-webhook.test.ts — la bitácora de webhooks del componente `iswc-trace-log`.
//
//   W-TRC-01  un evento de webhook muestra su carga útil y su resultado;
//   W-TRC-02  la respuesta trae su estado HTTP y, con cuerpo, el cuerpo;
//   W-TRC-03  un evento normal (sin webhook) no trae bloque de webhook.
//
// El DOM se monta con jsdom (no hace falta navegador ni red): lo que se mira es lo QUE se ve.
import { JSDOM } from 'jsdom';
import { definirPruebas } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';

const raiz = new URL('../../../', import.meta.url);

// El DOM (jsdom) es el que define `HTMLElement`: el componente se importa con sus globals ya puestos.
const dom = new JSDOM('<!doctype html><body></body>', { pretendToBeVisual: true });
const globales = globalThis as unknown as Record<string, unknown>;
for (const clave of ['window', 'document', 'HTMLElement', 'Element', 'Node', 'customElements', 'CustomEvent', 'Event', 'CSSStyleSheet', 'ShadowRoot', 'MutationObserver', 'requestAnimationFrame', 'getComputedStyle', 'navigator', 'DocumentFragment']) {
  if (dom.window[clave] !== undefined) globales[clave] = dom.window[clave];
}
await import(new URL('src/js/components/iswdt/data/trace-log.ts', raiz).href);

/** Un evento de la bitácora: uno de webhook con carga útil y resultado, y uno normal. */
const eventoWebhook = (extra: Record<string, unknown>): Record<string, unknown> => ({
  seq: 1,
  ts: '2026-12-11T10:00:00.000Z',
  ms: 0,
  nivel: 'info',
  etapa: 'webhook',
  mensaje: 'Pedido enviado a la plataforma',
  tipo: 'webhook',
  destino: 'https://api.toteat.co/hooks/pedidos',
  ...extra,
});

const EVENTOS = [
  eventoWebhook({ carga: { pedido: 'A-1042' }, resultado: { estado: 200, ms: 180, cuerpo: { ok: true } } }),
  { seq: 2, ts: '2026-12-11T10:00:00.100Z', ms: 100, nivel: 'debug', etapa: 'cache', mensaje: 'Sin coincidencia en caché' },
];

/** Monta la bitácora con sus eventos y devuelve su sombra. */
async function montar(eventos: Record<string, unknown>[]) {
  const el = dom.window.document.createElement('iswc-trace-log');
  el.setAttribute('abierto', '');
  dom.window.document.body.appendChild(el);
  el.props = { eventos };
  await new Promise((r) => setTimeout(r, 0));
  return { el, sombra: el.shadowRoot! };
}

export default definirPruebas([
  {
    nombre: 'W-TRC-01 un evento de webhook muestra su carga util y su resultado',
    categoria: 'what',
    async correr({ expect }) {
      const { sombra } = await montar(EVENTOS);
      const bloque = sombra.querySelector('.webhook');
      expect('el evento de webhook tiene su bloque', !!bloque, `bloque: ${String(bloque)}`);
      const rotulos = [...(bloque?.querySelectorAll('.rotulo') ?? [])].map((r) => r.textContent?.trim() ?? '');
      expect('el bloque rotula la carga util', rotulos.includes('Carga útil'), `rotulos: ${rotulos.join(' | ')}`);
      expect('el bloque rotula el resultado', rotulos.includes('Resultado'), `rotulos: ${rotulos.join(' | ')}`);
      const carga = bloque?.querySelector('pre')?.textContent ?? '';
      expect('la carga util trae el payload', carga.includes('A-1042'), `carga: ${carga}`);
    },
  },
  {
    nombre: 'W-TRC-02 la respuesta trae su estado HTTP y su cuerpo',
    categoria: 'what',
    async correr({ expect }) {
      const { sombra } = await montar(EVENTOS);
      const fila = sombra.querySelector('.evento[data-tipo="webhook"]');
      expect('la insignia trae el estado HTTP', fila?.querySelector('iswc-badge')?.textContent?.trim() === '200', `insignia: ${fila?.querySelector('iswc-badge')?.textContent ?? ''}`);
      const linea = fila?.querySelector('.linea')?.textContent?.trim() ?? '';
      expect('la linea dice el estado HTTP', linea.includes('HTTP 200'), `linea: ${linea}`);
      const cuerpo = [...(fila?.querySelectorAll('pre') ?? [])].map((p) => p.textContent ?? '').join(' ');
      expect('el cuerpo de la respuesta se ve', cuerpo.includes('"ok": true'), `cuerpo: ${cuerpo}`);
    },
  },
  {
    nombre: 'W-TRC-03 un evento normal no trae bloque de webhook',
    categoria: 'what',
    async correr({ expect }) {
      const { sombra } = await montar(EVENTOS);
      const pasos = [...sombra.querySelectorAll('.evento')].filter((e) => e.getAttribute('data-tipo') === 'paso');
      expect('el evento normal se marca como paso', pasos.length === 1, `pasos: ${pasos.length}`);
      expect('el evento normal no tiene bloque de webhook', !pasos[0]?.querySelector('.webhook'), 'no deberia traer bloque');
    },
  },
]);
