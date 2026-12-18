// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// purchase-order.test.ts — la orden de compra: el proveedor, las lineas, el total y la lista.
//
//   W-PO-01  la lista muestra las ordenes guardadas (con su proveedor y su total);
//   W-PO-02  agregar una linea la muestra y suma al total;
//   W-PO-03  guardar avisa con la orden completa (proveedor, lineas y total) y limpia el formulario;
//   W-PO-04  guardar sin proveedor avisa el motivo (`iswc-purchase-order-error`);
//   W-PO-05  una linea sin cantidad avisa el motivo;
//   W-PO-06  quitar una linea la quita y recalcula el total;
//   W-PO-07  abrir una orden de la lista muestra su detalle y avisa.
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
await import(new URL('src/js/components/iswdt/data/purchase-order.ts', raiz).href);

/** El componente con sus datos (los proveedores y las ordenes guardadas). */
type ElOrden = HTMLElement & { shadowRoot: ShadowRoot | null; proveedor: string; fecha: string; insumo: string; cantidad: number; precio: number; unidad: string; lineasOrden: { id: string; insumo: string; cantidad: number; precio: number; unidad: string }[]; total: number; };

/** Los proveedores de la prueba. */
const PROVEEDORES = JSON.stringify([
  { id: 'pv1', nombre: 'Distribuidora del Norte', contacto: '310 555 0101', nit: '900-1' },
  { id: 'pv2', nombre: 'Insumos del Sur', contacto: '310 555 0202', nit: '900-2' },
]);

/** Las ordenes ya guardadas (la lista). */
const ORDENES = JSON.stringify([
  {
    id: 'oc1',
    proveedor_id: 'pv1',
    proveedor: 'Distribuidora del Norte',
    fecha: '2026-12-10',
    estado: 'enviada',
    lineas: [{ id: 'l1', insumo: 'Harina', cantidad: 20, precio: 3500, unidad: 'kg' }],
    total: 70000,
  },
]);

/** Monta la orden con sus datos y la espera pintada. */
async function montar(atributos: Record<string, string> = {}) {
  const el = dom.window.document.createElement('iswc-purchase-order') as ElOrden;
  el.setAttribute('proveedores', PROVEEDORES);
  el.setAttribute('ordenes', ORDENES);
  for (const [nombre, valor] of Object.entries(atributos)) el.setAttribute(nombre, valor);
  const eventos: { tipo: string; detalle: Record<string, unknown> }[] = [];
  for (const tipo of ['iswc-purchase-order-save', 'iswc-purchase-order-error', 'iswc-purchase-order-select']) {
    el.addEventListener(tipo, (ev) => {
      eventos.push({ tipo, detalle: (ev as CustomEvent).detail as Record<string, unknown> });
    });
  }
  dom.window.document.body.appendChild(el);
  await new Promise((r) => setTimeout(r, 0));
  const sombra = el.shadowRoot!;
  const texto = (selector: string): string => sombra.querySelector(selector)?.textContent?.trim() ?? '';
  return { el, sombra, eventos, texto };
}

/** Le da a la linea nueva sus valores y la agrega (como si el usuario la escribiera). */
async function agregarLinea(el: ElOrden, insumo: string, cantidad: number, precio: number, unidad: string): Promise<void> {
  el.insumo = insumo;
  el.cantidad = cantidad;
  el.precio = precio;
  el.unidad = unidad;
  await new Promise((r) => setTimeout(r, 0));
  const buttonControl = el.shadowRoot?.querySelector('.agregar') as HTMLElement | null;
  buttonControl?.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true, composed: true }));
  await new Promise((r) => setTimeout(r, 0));
}

export default definirPruebas([
  {
    nombre: 'W-PO-01 la lista muestra las ordenes guardadas con su proveedor y su total',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { sombra, texto } = await montar();
      const filas = [...sombra.querySelectorAll('.orden-fila')];
      eq('la lista tiene la orden guardada', filas.length, 1);
      expect('se ve el proveedor de la orden', texto('.listado').includes('Distribuidora del Norte'), texto('.listado'));
      expect('se ve el total de la orden', texto('.listado').includes('70000'), texto('.listado'));
      eq('el proveedor es una opcion del desplegable', sombra.querySelectorAll('iswc-option').length, 5);
    },
  },
  {
    nombre: 'W-PO-02 agregar una linea la muestra y suma al total',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { el, sombra, texto } = await montar();
      await agregarLinea(el, 'Harina', 10, 3500, 'kg');
      eq('la linea se agrego', el.lineasOrden.length, 1);
      eq('el total es la cantidad por el precio', el.total, 35000);
      eq('la tabla tiene una linea', sombra.querySelectorAll('.linea').length, 1);
      expect('se ve el insumo de la linea', texto('.linea').includes('Harina'), texto('.linea'));
      expect('se ve el total de la orden', texto('.orden .total').includes('35000'), texto('.orden .total'));
    },
  },
  {
    nombre: 'W-PO-03 guardar avisa con la orden completa y limpia el formulario',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { el, sombra, eventos } = await montar({ proveedor: 'pv1' });
      await agregarLinea(el, 'Harina', 10, 3500, 'kg');
      const buttonControl = sombra.querySelector('.guardar') as HTMLElement | null;
      buttonControl?.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true, composed: true }));
      await new Promise((r) => setTimeout(r, 0));
      const guardada = eventos.find((e) => e.tipo === 'iswc-purchase-order-save');
      expect('hubo el aviso de la orden guardada', !!guardada, JSON.stringify(eventos));
      eq('el aviso lleva el proveedor', guardada?.detalle.proveedor_id, 'pv1');
      eq('el aviso lleva el nombre del proveedor', guardada?.detalle.proveedor, 'Distribuidora del Norte');
      eq('el aviso lleva la fecha', guardada?.detalle.fecha, el.fecha);
      eq('el aviso lleva el estado', guardada?.detalle.estado, 'borrador');
      eq('el aviso lleva el total', guardada?.detalle.total, 35000);
      const lineas = guardada?.detalle.lineas as { insumo: string; cantidad: number; precio: number; unidad: string }[];
      eq('el aviso lleva una linea', lineas.length, 1);
      eq('la linea lleva el insumo', lineas[0]?.insumo, 'Harina');
      eq('la linea lleva la cantidad', lineas[0]?.cantidad, 10);
      eq('la linea lleva el precio', lineas[0]?.precio, 3500);
      eq('la linea lleva la unidad', lineas[0]?.unidad, 'kg');
      eq('el formulario queda limpio', el.lineasOrden.length, 0);
    },
  },
  {
    nombre: 'W-PO-04 guardar sin proveedor avisa el motivo',
    categoria: 'what',
    async correr({ expect, eq, }) {
      const { el, sombra, eventos, texto } = await montar();
      await agregarLinea(el, 'Harina', 10, 3500, 'kg');
      const buttonControl = sombra.querySelector('.guardar') as HTMLElement | null;
      buttonControl?.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true, composed: true }));
      await new Promise((r) => setTimeout(r, 0));
      const error = eventos.find((e) => e.tipo === 'iswc-purchase-order-error');
      expect('hubo el aviso del error', !!error, JSON.stringify(eventos));
      expect('el motivo dice que falta el proveedor', (error?.detalle.motivo ?? '').includes('proveedor'), error?.detalle.motivo);
      eq('no se aviso de la orden guardada', eventos.filter((e) => e.tipo === 'iswc-purchase-order-save').length, 0);
      expect('el error se ve', texto('.error').length > 0, texto('.error'));
    },
  },
  {
    nombre: 'W-PO-05 una linea sin cantidad avisa el motivo',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { el, eventos } = await montar();
      await agregarLinea(el, 'Harina', 0, 3500, 'kg');
      const error = eventos.find((e) => e.tipo === 'iswc-purchase-order-error');
      expect('hubo el aviso del error', !!error, JSON.stringify(eventos));
      expect('el motivo dice que la cantidad no vale', (error?.detalle.motivo ?? '').includes('cantidad'), error?.detalle.motivo);
      eq('la linea no se agrego', el.lineasOrden.length, 0);
    },
  },
  {
    nombre: 'W-PO-06 quitar una linea la quita y recalcula el total',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { el, sombra } = await montar();
      await agregarLinea(el, 'Harina', 10, 3500, 'kg');
      await agregarLinea(el, 'Azucar', 4, 2000, 'kg');
      eq('hay dos lineas', el.lineasOrden.length, 2);
      eq('el total suma las dos lineas', el.total, 43000);
      const quitar = sombra.querySelector('.quitar') as HTMLElement | null;
      quitar?.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true, composed: true }));
      await new Promise((r) => setTimeout(r, 0));
      eq('quedo una linea', el.lineasOrden.length, 1);
      eq('quedo la linea que no se quito', el.lineasOrden[0]?.insumo, 'Azucar');
      eq('el total se recalculo', el.total, 8000);
      expect('el boton de quitar tiene etiqueta', !!quitar?.getAttribute('aria-label'), quitar?.getAttribute('aria-label'));
    },
  },
  {
    nombre: 'W-PO-07 abrir una orden de la lista muestra su detalle y avisa',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { sombra, eventos, texto } = await montar();
      const open = sombra.querySelector('.abrir') as HTMLElement | null;
      open?.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true, composed: true }));
      await new Promise((r) => setTimeout(r, 0));
      const seleccion = eventos.find((e) => e.tipo === 'iswc-purchase-order-select');
      expect('hubo el aviso de la orden abierta', !!seleccion, JSON.stringify(eventos));
      eq('el aviso lleva el id de la orden', seleccion?.detalle.id, 'oc1');
      expect('se ve el detalle de la orden', texto('.detalle').includes('Harina'), texto('.detalle'));
      eq('el boton de abrir dice que esta abierto', open?.getAttribute('aria-expanded'), 'true');
    },
  },
]);
