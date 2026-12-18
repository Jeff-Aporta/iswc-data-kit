// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// audit-trail.test.ts — la trazabilidad de los movimientos: quién, cuándo, qué cambió y desde qué local.
//
//   W-AT-01  la traza pinta el rótulo, la cuenta y cada movimiento (actor, acción, entidad, fecha y local);
//   W-AT-02  al desplegar un movimiento se ven los cambios de cada campo y se avisa;
//   W-AT-03  el filtro por local deja solo los movimientos de ese local y se avisa;
//   W-AT-04  sin movimientos avisa que no hay nada a la vista;
//   W-AT-05  la traza es accesible (roles, etiquetas y el estado de expansión).
//
// El DOM se monta con jsdom (no hace falta navegador ni red): lo que se mira es lo QUE se ve.
import { JSDOM } from 'jsdom';
import { definirPruebas } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';

const raiz = new URL('../../../', import.meta.url);

// El DOM (jsdom) es el que define `HTMLElement`: el componente se importa con sus globals ya puestos.
const dom = new JSDOM('<!doctype html><html lang="es"><body></body></html>', { pretendToBeVisual: true });
const globales = globalThis as unknown as Record<string, unknown>;
for (const clave of ['window', 'document', 'HTMLElement', 'Element', 'Node', 'customElements', 'CustomEvent', 'Event', 'CSSStyleSheet', 'ShadowRoot', 'MutationObserver', 'requestAnimationFrame', 'getComputedStyle', 'navigator', 'DocumentFragment']) {
  if (dom.window[clave] !== undefined) globales[clave] = dom.window[clave];
}
await import(new URL('src/js/components/iswdt/data/audit-trail.ts', raiz).href);

/** Los movimientos de la prueba: dos locales, tres usuarios y tres acciones. */
const MOVIMIENTOS = [
  { id: 'm1', ts: '2026-12-01T10:00:00.000Z', usuario: 'Ana Torres', accion: 'editó', entidad: 'Pedido A-1042', local: 'Local centro', cambios: [{ campo: 'total', antes: '100', despues: '120' }] },
  { id: 'm2', ts: '2026-12-01T12:30:00.000Z', usuario: 'Luis Bongarí', accion: 'creó', entidad: 'Producto Pan de queso', local: 'Local norte', cambios: [{ campo: 'precio', antes: '', despues: '3200' }] },
  { id: 'm3', ts: '2026-12-02T09:15:00.000Z', usuario: 'Ana Torres', accion: 'eliminó', entidad: 'Descuento Fin de semana', local: 'Local centro', cambios: [] },
];

/** Monta una traza con sus atributos y espera su primer pintado. */
async function montar(atributos: Record<string, string> = {}, movimientos: unknown[] = MOVIMIENTOS) {
  const el = dom.window.document.createElement('iswc-audit-trail');
  el.setAttribute('movimientos', JSON.stringify(movimientos));
  for (const [nombre, valor] of Object.entries(atributos)) el.setAttribute(nombre, valor);
  const filtros: { local: string; usuario: string; accion: string; visibles: number }[] = [];
  const abiertos: { id: string; abierto: boolean }[] = [];
  el.addEventListener('iswc-audit-trail-filtro', (ev) => {
    filtros.push((ev as CustomEvent<{ local: string; usuario: string; accion: string; visibles: number }>).detail);
  });
  el.addEventListener('iswc-audit-trail-movimiento', (ev) => {
    abiertos.push((ev as CustomEvent<{ id: string; abierto: boolean }>).detail);
  });
  dom.window.document.body.appendChild(el);
  await new Promise((r) => setTimeout(r, 0));
  const sombra = el.shadowRoot!;
  return {
    el,
    sombra,
    filtros,
    abiertos,
    texto: (selector: string) => (sombra.querySelector(selector)?.textContent ?? '').trim(),
    lista: () => [...sombra.querySelectorAll('.movimiento')],
  };
}

/** Pulsa un elemento del shadow (el foco y el clic). */
const pulsar = (nodo: Element | null): void => {
  (nodo as HTMLElement).dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
};

export default definirPruebas([
  {
    nombre: 'W-AT-01 la traza pinta el rotulo, la cuenta y cada movimiento',
    categoria: 'what',
    async correr({ expect }) {
      const { sombra, texto, lista } = await montar({ titulo: 'Auditoría del local' });
      expect('el rotulo es el titulo de la traza', texto('.titulo') === 'Auditoría del local', texto('.titulo'));
      expect('la cuenta dice cuantos movimientos hay', texto('.cuenta') === '3 movimientos', texto('.cuenta'));
      expect('se ven los tres movimientos', lista().length === 3, String(lista().length));
      const primero = lista()[0]!;
      expect('el primero dice quien lo hizo', primero.querySelector('.actor')?.textContent === 'Ana Torres', primero.querySelector('.actor')?.textContent ?? '');
      expect('el primero dice que hizo', primero.querySelector('.accion')?.textContent === 'editó', primero.querySelector('.accion')?.textContent ?? '');
      expect('el primero dice sobre que lo hizo', primero.querySelector('.entidad')?.textContent === 'Pedido A-1042', primero.querySelector('.entidad')?.textContent ?? '');
      expect('el primero dice desde que local', primero.querySelector('.local')?.textContent === 'Local centro', primero.querySelector('.local')?.textContent ?? '');
      expect('la fecha lleva su datetime en ISO', primero.querySelector('time')?.getAttribute('datetime') === '2026-12-01T10:00:00.000Z', primero.querySelector('time')?.getAttribute('datetime') ?? '');
    },
  },
  {
    nombre: 'W-AT-02 al desplegar un movimiento se ven los cambios y se avisa',
    categoria: 'what',
    async correr({ expect }) {
      const { sombra, abiertos, texto } = await montar();
      const boton = sombra.querySelector('[data-clave="mov:m1"]');
      pulsar(boton);
      expect('el movimiento queda desplegado', sombra.querySelector('.cambio') !== null, 'sin cambios');
      expect('se ve el campo que cambio', (sombra.querySelector('.campo')?.textContent ?? '') === 'total', sombra.querySelector('.campo')?.textContent ?? '');
      expect('se ve el valor anterior', (sombra.querySelector('.antes')?.textContent ?? '') === '100', sombra.querySelector('.antes')?.textContent ?? '');
      expect('se ve el valor nuevo', (sombra.querySelector('.despues')?.textContent ?? '') === '120', sombra.querySelector('.despues')?.textContent ?? '');
      expect('el componente avisa del movimiento', abiertos.length === 1 && abiertos[0]!.id === 'm1' && abiertos[0]!.abierto, JSON.stringify(abiertos));
      pulsar(sombra.querySelector('[data-clave="mov:m1"]'));
      expect('al volver a pulsarlo se cierra', sombra.querySelector('.cambio') === null, 'sigue abierto');
      expect('el componente avisa del cierre', abiertos.length === 2 && abiertos[1]!.abierto === false, JSON.stringify(abiertos));
    },
  },
  {
    nombre: 'W-AT-03 el filtro por local deja solo los movimientos de ese local y se avisa',
    categoria: 'what',
    async correr({ expect }) {
      const { sombra, filtros, lista } = await montar();
      pulsar(sombra.querySelector('[data-clave="filtroLocal:Local centro"]'));
      expect('solo quedan los movimientos del local', lista().length === 2, String(lista().length));
      expect('el filtro se avisa', filtros.length === 1 && filtros[0]!.local === 'Local centro', JSON.stringify(filtros));
      expect('el aviso dice cuantos quedan a la vista', filtros[0]!.visibles === 2, JSON.stringify(filtros[0]));
      expect('la ficha activa queda marcada', sombra.querySelector('[data-clave="filtroLocal:Local centro"]')?.getAttribute('aria-pressed') === 'true', sombra.querySelector('[data-clave="filtroLocal:Local centro"]')?.getAttribute('aria-pressed') ?? '');
      pulsar(sombra.querySelector('[data-clave="filtroLocal:__todos__"]'));
      expect('al quitar el filtro vuelven todos', lista().length === 3, String(lista().length));
      expect('el aviso va dos veces', filtros.length === 2, String(filtros.length));
    },
  },
  {
    nombre: 'W-AT-04 sin movimientos avisa que no hay nada a la vista',
    categoria: 'what',
    async correr({ expect }) {
      const { el, sombra, texto } = await montar({}, []);
      expect('la traza avisa que no hay movimientos', texto('.vacio') === 'Sin movimientos para este filtro.', texto('.vacio'));
      expect('el host queda en el estado vacio', el.hasAttribute('data-vacio'), 'no vacio');
    },
  },
  {
    nombre: 'W-AT-05 la traza es accesible (roles, etiquetas y expansion)',
    categoria: 'what',
    async correr({ expect }) {
      const { el, sombra } = await montar();
      expect('la traza es una region con su nombre', sombra.querySelector('.traza')?.getAttribute('aria-label') === 'Auditoría', sombra.querySelector('.traza')?.getAttribute('aria-label') ?? '');
      expect('la lista es una lista con su nombre', sombra.querySelector('.lista')?.getAttribute('aria-label') === 'Movimientos auditados', sombra.querySelector('.lista')?.getAttribute('aria-label') ?? '');
      expect('cada filtro es un grupo con su nombre', [...sombra.querySelectorAll('.grupo')].every((g) => g.getAttribute('role') === 'group' && (g.getAttribute('aria-label') ?? '') !== ''), 'un grupo sin nombre');
      expect('las fichas son botones con su estado', [...sombra.querySelectorAll('.ficha')].every((f) => f.getAttribute('aria-pressed') !== null), 'una ficha sin estado');
      expect('el boton del movimiento dice si esta desplegado', sombra.querySelector('[data-clave="mov:m1"]')?.getAttribute('aria-expanded') === 'false', sombra.querySelector('[data-clave="mov:m1"]')?.getAttribute('aria-expanded') ?? '');
      expect('el boton del movimiento nombra al actor, la accion, la entidad y el local', (sombra.querySelector('[data-clave="mov:m1"]')?.getAttribute('aria-label') ?? '').includes('Ana Torres · editó · Pedido A-1042'), sombra.querySelector('[data-clave="mov:m1"]')?.getAttribute('aria-label') ?? '');
      expect('sin filtro el host no esta filtrado', !el.hasAttribute('data-filtrado'), 'filtrado');
    },
  },
]);
