// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// warehouse-tree.test.ts — el arbol de bodegas, las existencias por bodega y el traspaso entre bodegas.
//
//   W-WT-01  el arbol muestra las bodegas con su jerarquia (los niveles y las hijos);
//   W-WT-02  elegir una bodega avisa (`iswc-warehouse-select`) y muestra sus existencias;
//   W-WT-03  el traspaso avisa con el origen, el destino, el insumo y la cantidad;
//   W-WT-04  un traspaso imposible (el mismo origen y destino) avisa el motivo (`iswc-warehouse-error`);
//   W-WT-05  el teclado mueve el foco por el arbol y Enter elige la bodega;
//   W-WT-06  las existencias por debajo del minimo se avisan.
//
// El DOM se monta con jsdom (no hace falta navegador ni red): lo que se mira es lo QUE se ve.
import { JSDOM } from 'jsdom';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';

const raiz = new URL('../../../', import.meta.url);

// El DOM (jsdom) es el que define `HTMLElement`: el componente se importa con sus globals ya puestos.
const dom = new JSDOM('<!doctype html><body></body>', { pretendToBeVisual: true });
const globales = globalThis as unknown as Record<string, unknown>;
for (const clave of ['window', 'document', 'HTMLElement', 'Element', 'Node', 'NodeFilter', 'customElements', 'CustomEvent', 'Event', 'CSSStyleSheet', 'ShadowRoot', 'MutationObserver', 'requestAnimationFrame', 'getComputedStyle', 'navigator', 'DocumentFragment', 'KeyboardEvent', 'MouseEvent']) {
  if (dom.window[clave] !== undefined) globales[clave] = dom.window[clave];
}
await import(new URL('src/js/components/iswdt/data/warehouse-tree.ts', raiz).href);

/** Las bodegas del arbol: la central, dos hijas suyas y una bodega suelta. */
const BODEGAS = JSON.stringify([
  { id: 'b1', nombre: 'Central', padre: '', orden: 1 },
  { id: 'b2', nombre: 'Sucursal norte', padre: 'b1', orden: 1 },
  { id: 'b3', nombre: 'Bodega fria', padre: 'b1', orden: 2 },
  { id: 'b4', nombre: 'Traslado', padre: '', orden: 2 },
]);

/** Las existencias: la masa madre de la central esta por debajo del minimo. */
const STOCK = JSON.stringify([
  { id: 's1', bodega_id: 'b1', insumo_id: 'h', insumo: 'Harina', cantidad: 20, unidad: 'kg', minimo: 5 },
  { id: 's2', bodega_id: 'b1', insumo_id: 'm', insumo: 'Masa madre', cantidad: 2, unidad: 'kg', minimo: 8 },
  { id: 's3', bodega_id: 'b2', insumo_id: 'h', insumo: 'Harina', cantidad: 6, unidad: 'kg', minimo: 5 },
]);

/** Monta el arbol con sus datos y lo espera pintado. */
async function montar(atributos: Record<string, string> = {}) {
  const el = dom.window.document.createElement('iswc-warehouse-tree');
  el.setAttribute('warehouses', BODEGAS);
  el.setAttribute('stock', STOCK);
  for (const [nombre, valor] of Object.entries(atributos)) el.setAttribute(nombre, valor);
  const eventos: { tipo: string; detalle: Record<string, unknown> }[] = [];
  for (const tipo of ['iswc-warehouse-select', 'iswc-warehouse-transfer', 'iswc-warehouse-error']) {
    el.addEventListener(tipo, (ev) => {
      eventos.push({ tipo, detalle: (ev as CustomEvent).detail as Record<string, unknown> });
    });
  }
  dom.window.document.body.appendChild(el);
  await new Promise((r) => setTimeout(r, 0));
  const sombra = el.shadowRoot!;
  const texto = (selector: string): string => sombra.querySelector(selector)?.textContent?.trim() ?? '';
  const nodos = [...sombra.querySelectorAll('.nodo')];
  return { el, sombra, eventos, texto, nodos };
}

/** El nodo del arbol de una bodega. */
const nodoDe = (sombra: ShadowRoot, id: string): HTMLElement | null =>
  sombra.querySelector(`.nodo[data-bodega="${id}"]`) as HTMLElement | null;

export default definirPruebas([
  {
    nombre: 'W-WT-01 el arbol muestra las bodegas con su jerarquia',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { nodos } = await montar();
      eq('las cuatro bodegas estan en el arbol', nodos.length, 4);
      const central = nodos.find((n) => n.getAttribute('data-bodega') === 'b1');
      const hija = nodos.find((n) => n.getAttribute('data-bodega') === 'b2');
      eq('la central es el primer nivel', central?.getAttribute('aria-level'), '1');
      eq('la hija es el segundo nivel', hija?.getAttribute('aria-level'), '2');
      eq('la central tiene hijas', central?.getAttribute('aria-expanded'), 'true');
      eq('la central esta elegida', central?.getAttribute('aria-selected'), 'false');
    },
  },
  {
    nombre: 'W-WT-02 elegir una bodega avisa y muestra sus existencias',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { el, sombra, eventos, texto } = await montar();
      const central = nodoDe(sombra, 'b1');
      central?.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true, composed: true }));
      await new Promise((r) => setTimeout(r, 0));
      eq('la bodega elegida es la central', el.getAttribute('seleccion'), 'b1');
      const seleccion = eventos.find((e) => e.tipo === 'iswc-warehouse-select');
      expect('hubo el aviso de la bodega elegida', !!seleccion, JSON.stringify(eventos));
      eq('el aviso lleva el id', seleccion?.detalle.id, 'b1');
      eq('el aviso lleva el nombre', seleccion?.detalle.nombre, 'Central');
      expect('se ven las existencias de la bodega', texto('.existencias').includes('Harina'), texto('.existencias'));
      expect('se ve la existencia corta', texto('.existencias').includes('Masa madre'), texto('.existencias'));
      eq('el total de la bodega', el.totalDe('b1'), 22);
      eq('las existencias cortas de la bodega', el.cortosDe('b1'), 1);
    },
  },
  {
    nombre: 'W-WT-03 el traspaso avisa con el origen, el destino, el insumo y la cantidad',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { el, sombra, eventos } = await montar({ origen: 'b1', destino: 'b2' });
      el.insumo = 'h';
      el.cantidad = 5;
      await new Promise((r) => setTimeout(r, 0));
      const buttonControl = sombra.querySelector('.enviar') as HTMLElement | null;
      buttonControl?.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true, composed: true }));
      await new Promise((r) => setTimeout(r, 0));
      const traspaso = eventos.find((e) => e.tipo === 'iswc-warehouse-transfer');
      expect('hubo el aviso del traspaso', !!traspaso, JSON.stringify(eventos));
      eq('el origen del aviso', traspaso?.detalle.origen, 'b1');
      eq('el destino del aviso', traspaso?.detalle.destino, 'b2');
      eq('el insumo del aviso', traspaso?.detalle.insumo_id, 'h');
      eq('la cantidad del aviso', traspaso?.detalle.cantidad, 5);
      eq('la unidad del aviso', traspaso?.detalle.unidad, 'kg');
      eq('no hubo error', eventos.filter((e) => e.tipo === 'iswc-warehouse-error').length, 0);
    },
  },
  {
    nombre: 'W-WT-04 un traspaso imposible avisa el motivo',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { el, sombra, eventos, texto } = await montar({ origen: 'b1', destino: 'b1' });
      el.insumo = 'h';
      el.cantidad = 5;
      await new Promise((r) => setTimeout(r, 0));
      const buttonControl = sombra.querySelector('.enviar') as HTMLElement | null;
      buttonControl?.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true, composed: true }));
      await new Promise((r) => setTimeout(r, 0));
      const error = eventos.find((e) => e.tipo === 'iswc-warehouse-error');
      expect('hubo el aviso del error', !!error, JSON.stringify(eventos));
      expect('el motivo dice que no pueden ser la misma', (error?.detalle.motivo ?? '').includes('distintas'), error?.detalle.motivo);
      eq('no se pidio el traspaso', eventos.filter((e) => e.tipo === 'iswc-warehouse-transfer').length, 0);
      expect('el error se ve', texto('.error').length > 0, texto('.error'));
    },
  },
  {
    nombre: 'W-WT-05 el teclado mueve el foco por el arbol y Enter elige la bodega',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { el, sombra, eventos } = await montar();
      const central = nodoDe(sombra, 'b1');
      central?.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, composed: true }));
      await new Promise((r) => setTimeout(r, 0));
      eq('el foco baja al nodo siguiente', el.foco, 'b2');
      const nodo = nodoDe(sombra, 'b2');
      eq('el nodo del foco es el del recorrido', nodo?.getAttribute('tabindex'), '0');
      nodo?.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true }));
      await new Promise((r) => setTimeout(r, 0));
      eq('Enter elige la bodega del foco', el.getAttribute('seleccion'), 'b2');
      expect('hubo el aviso de la bodega elegida', eventos.some((e) => e.tipo === 'iswc-warehouse-select'), JSON.stringify(eventos));
    },
  },
  {
    nombre: 'W-WT-06 las existencias por debajo del minimo se avisan',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { el } = await montar();
      eq('la central tiene una existencia corta', el.cortosDe('b1'), 1);
      eq('la sucursal no tiene existencias cortas', el.cortosDe('b2'), 0);
      const conMinimo = await montar({
        warehouses: JSON.stringify([{ id: 'x1', nombre: 'Bodega', padre: '', orden: 1 }]),
        stock: JSON.stringify([{ id: 'x2', bodega_id: 'x1', insumo_id: 'h', insumo: 'Harina', cantidad: 1, unidad: 'kg', minimo: 5 }]),
        seleccion: 'x1',
      });
      eq('la bodega con el minimo alto tiene una existencia corta', conMinimo.el.cortosDe('x1'), 1);
      expect('la existencia corta se ve en la lista', conMinimo.texto('.existencias').includes('Harina'), conMinimo.texto('.existencias'));
    },
  },
]);
