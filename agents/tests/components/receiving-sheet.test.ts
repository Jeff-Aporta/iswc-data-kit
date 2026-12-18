// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// receiving-sheet.test.ts — el ingreso de mercadería: el reparto de las líneas entre bodegas y el stock.
//
//   W-RS-01  la tabla de líneas muestra el insumo, la cantidad, lo repartido y lo que falta;
//   W-RS-02  asignar reparte la cantidad en la bodega elegida (la lista del reparto y las columnas);
//   W-RS-03  no se puede asignar más de lo que falta (avisa el motivo);
//   W-RS-04  registrar con líneas sin repartir avisa el motivo y no emite el ingreso;
//   W-RS-05  registrar con todo repartido emite el ingreso con el reparto y el stock calculado;
//   W-RS-06  quitar un reparto lo devuelve a lo que falta;
//   W-RS-07  una factura sin líneas lo dice.
//
// El DOM se monta con jsdom (no hace falta navegador ni red): lo que se mira es lo QUE se ve.
import { JSDOM } from 'jsdom';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';

const raiz = new URL('../../../', import.meta.url);

// El DOM (jsdom) es el que define `HTMLElement`: el componente se importa con sus globals ya puestos.
const dom = new JSDOM('<!doctype html><html lang="es"><body></body></html>', { pretendToBeVisual: true });
const globales = globalThis as unknown as Record<string, unknown>;
for (const clave of ['window', 'document', 'HTMLElement', 'Element', 'Node', 'NodeFilter', 'customElements', 'CustomEvent', 'Event', 'CSSStyleSheet', 'ShadowRoot', 'MutationObserver', 'requestAnimationFrame', 'getComputedStyle', 'navigator', 'DocumentFragment', 'KeyboardEvent', 'MouseEvent']) {
  if (dom.window[clave] !== undefined) globales[clave] = dom.window[clave];
}
await import(new URL('src/js/components/iswdt/data/receiving-sheet.ts', raiz).href);

/** El componente con sus datos (las líneas, las bodegas y las existencias). */
type ElIngreso = HTMLElement & { shadowRoot: ShadowRoot | null; lineas: string; bodegas: string; stock: string; reparto: Record<string, Record<string, number>>; repartos: { bodega_id: string; bodega: string; insumo: string; cantidad: number }[]; stockIngresado: { bodega_id: string; insumo_id: string; anterior: number; ingreso: number; cantidad: number }[]; total: number; completo: boolean; pendientes: number; };

/** Las líneas de la factura de la prueba. */
const LINEAS = JSON.stringify([
  { id: 'l1', insumo_id: 'h', insumo: 'Harina', cantidad: 20, unidad: 'kg', precio: 3500 },
  { id: 'l2', insumo_id: 'a', insumo: 'Azúcar', cantidad: 10, unidad: 'kg', precio: 4000 },
]);

/** Las bodegas de la prueba. */
const BODEGAS = JSON.stringify([
  { id: 'b1', nombre: 'Bodega central', padre: '', tipo: 'bodega' },
  { id: 'b2', nombre: 'Nevera', padre: 'b1', tipo: 'nevera' },
]);

/** Las existencias de la prueba (la harina ya está en la bodega central). */
const STOCK = JSON.stringify([
  { id: 'e1', bodega_id: 'b1', insumo_id: 'h', insumo: 'Harina', cantidad: 10, unidad: 'kg', minimo: 5 },
]);

/** Monta el ingreso con sus datos y lo espera pintado. */
async function montar(atributos: Record<string, string> = {}) {
  const el = dom.window.document.createElement('iswc-receiving-sheet') as ElIngreso;
  el.setAttribute('lineas', LINEAS);
  el.setAttribute('bodegas', BODEGAS);
  el.setAttribute('stock', STOCK);
  el.setAttribute('proveedor', 'Distribuidora del Norte');
  el.setAttribute('numero', 'F-001');
  for (const [nombre, valor] of Object.entries(atributos)) el.setAttribute(nombre, valor);
  const eventos: { tipo: string; detalle: Record<string, unknown> }[] = [];
  for (const tipo of ['iswc-receiving-sheet-receive', 'iswc-receiving-sheet-error']) {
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

/** Elige la bodega de una línea (como si el usuario abriera el desplegable). */
async function elegirBodega(sombra: ShadowRoot, indice: number, bodegaId: string): Promise<void> {
  const fila = sombra.querySelectorAll('.linea')[indice]!;
  const select = fila.querySelector('iswc-select')!;
  select.dispatchEvent(new dom.window.CustomEvent('iswc-change', { detail: { value: bodegaId }, bubbles: true, composed: true }));
  await new Promise((r) => setTimeout(r, 0));
}

/** Escribe la cantidad a repartir de una línea (como si el usuario la escribiera). */
async function escribirCantidad(sombra: ShadowRoot, indice: number, cantidad: string): Promise<void> {
  const fila = sombra.querySelectorAll('.linea')[indice]!;
  const input = fila.querySelector('iswc-input')!;
  input.dispatchEvent(new dom.window.CustomEvent('iswc-input', { detail: { value: cantidad }, bubbles: true, composed: true }));
  await new Promise((r) => setTimeout(r, 0));
}

/** Pulsa el boton de asignar de una línea. */
async function asignar(sombra: ShadowRoot, indice: number): Promise<void> {
  const fila = sombra.querySelectorAll('.linea')[indice]!;
  const buttonControl = fila.querySelector('.asignar')!;
  buttonControl.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true, composed: true }));
  await new Promise((r) => setTimeout(r, 0));
}

/** Reparte una cantidad de una linea en una bodega (el camino completo). */
async function repartir(sombra: ShadowRoot, indice: number, bodegaId: string, cantidad: string): Promise<void> {
  await elegirBodega(sombra, indice, bodegaId);
  await escribirCantidad(sombra, indice, cantidad);
  await asignar(sombra, indice);
}

export default definirPruebas([
  {
    nombre: 'W-RS-01 la tabla de lineas muestra el insumo, la cantidad, lo repartido y lo que falta',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { sombra, texto } = await montar();
      const filas = [...sombra.querySelectorAll('.linea')];
      eq('hay una fila por linea', filas.length, 2);
      expect('se ve el insumo de la linea', texto('.linea').includes('Harina'), texto('.linea'));
      expect('se ve la cantidad que entra', texto('.celda-cantidad').includes('20 kg'), texto('.celda-cantidad'));
      expect('no hay nada repartido todavia', texto('.celda-repartido') === '0', texto('.celda-repartido'));
      expect('falta toda la cantidad', texto('.celda-falta') === '20', texto('.celda-falta'));
      expect('se ve el total de la factura', texto('.total').includes('110000'), texto('.total'));
    },
  },
  {
    nombre: 'W-RS-02 asignar reparte la cantidad en la bodega elegida',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { el, sombra, texto } = await montar();
      await repartir(sombra, 0, 'b1', '12');
      eq('la linea queda repartida en la bodega', el.reparto.l1?.b1, 12);
      eq('el reparto lo dice con el nombre de la bodega', el.repartos[0]?.bodega, 'Bodega central');
      eq('el reparto lleva la cantidad', el.repartos[0]?.cantidad, 12);
      expect('se ve el reparto en la lista', texto('.reparto-lista').includes('Bodega central'), texto('.reparto-lista'));
      expect('lo repartido ya no falta', texto('.celda-repartido') === '12', texto('.celda-repartido'));
      expect('lo que falta es lo que sobra', texto('.celda-falta') === '8', texto('.celda-falta'));
    },
  },
  {
    nombre: 'W-RS-03 no se puede asignar mas de lo que falta',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { el, sombra, eventos, texto } = await montar();
      await repartir(sombra, 0, 'b1', '25');
      eq('no se reparto nada', el.reparto.l1, undefined);
      const error = eventos.find((e) => e.tipo === 'iswc-receiving-sheet-error');
      expect('hubo el aviso del error', !!error, JSON.stringify(eventos));
      expect('el motivo dice que sobra', (error?.detalle.motivo ?? '').includes('supera'), error?.detalle.motivo);
      expect('el error se ve', texto('.error').length > 0, texto('.error'));
    },
  },
  {
    nombre: 'W-RS-04 registrar con lineas sin repartir avisa el motivo y no emite el ingreso',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { el, sombra, eventos, texto } = await montar();
      await repartir(sombra, 0, 'b1', '12');
      const buttonControl = sombra.querySelector('.registrar')!;
      buttonControl.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true, composed: true }));
      await new Promise((r) => setTimeout(r, 0));
      const error = eventos.find((e) => e.tipo === 'iswc-receiving-sheet-error');
      expect('hubo el aviso del error', !!error, JSON.stringify(eventos));
      expect('el motivo dice que falta repartir', (error?.detalle.motivo ?? '').includes('sin repartir'), error?.detalle.motivo);
      eq('no se aviso del ingreso', eventos.filter((e) => e.tipo === 'iswc-receiving-sheet-receive').length, 0);
      eq('falta una linea por repartir', el.pendientes, 2);
      expect('el error se ve', texto('.error').length > 0, texto('.error'));
    },
  },
  {
    nombre: 'W-RS-05 registrar con todo repartido emite el ingreso con el reparto y el stock calculado',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { el, sombra, eventos } = await montar();
      await repartir(sombra, 0, 'b1', '12');
      await repartir(sombra, 0, 'b2', '8');
      await repartir(sombra, 1, 'b1', '10');
      eq('todas las lineas estan repartidas', el.completo, true);
      const buttonControl = sombra.querySelector('.registrar')!;
      buttonControl.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true, composed: true }));
      await new Promise((r) => setTimeout(r, 0));
      const ingreso = eventos.find((e) => e.tipo === 'iswc-receiving-sheet-receive');
      expect('hubo el aviso del ingreso', !!ingreso, JSON.stringify(eventos));
      eq('el aviso lleva el proveedor', ingreso?.detalle.proveedor, 'Distribuidora del Norte');
      eq('el aviso lleva la factura', ingreso?.detalle.numero, 'F-001');
      eq('el aviso lleva el total', ingreso?.detalle.total, 110000);
      const reparto = ingreso?.detalle.reparto as { bodega_id: string; insumo: string; cantidad: number }[];
      eq('el reparto lleva tres partes', reparto.length, 3);
      eq('la primera parte va a la bodega central', reparto[0]?.bodega_id, 'b1');
      eq('la primera parte lleva la cantidad', reparto[0]?.cantidad, 12);
      const stock = ingreso?.detalle.stock as { bodega_id: string; insumo_id: string; anterior: number; ingreso: number; cantidad: number }[];
      const harinaCentral = stock.find((f) => f.bodega_id === 'b1' && f.insumo_id === 'h');
      eq('la harina ya estaba en la bodega central', harinaCentral?.anterior, 10);
      eq('a la bodega central entran 12 kg de harina', harinaCentral?.ingreso, 12);
      eq('la harina queda en 22 kg', harinaCentral?.cantidad, 22);
      const harinaNevera = stock.find((f) => f.bodega_id === 'b2' && f.insumo_id === 'h');
      eq('la nevera no tenia harina', harinaNevera?.anterior, 0);
      eq('a la nevera entran 8 kg de harina', harinaNevera?.ingreso, 8);
      eq('el reparto queda limpio', Object.keys(el.reparto).length, 0);
    },
  },
  {
    nombre: 'W-RS-06 quitar un reparto lo devuelve a lo que falta',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { el, sombra, texto } = await montar();
      await repartir(sombra, 0, 'b1', '12');
      const quitar = sombra.querySelector('.quitar')!;
      quitar.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true, composed: true }));
      await new Promise((r) => setTimeout(r, 0));
      eq('no queda nada repartido', el.reparto.l1?.b1, undefined);
      expect('vuelve a faltar toda la cantidad', texto('.celda-falta') === '20', texto('.celda-falta'));
      expect('el boton de quitar tiene etiqueta', !!quitar.getAttribute('aria-label'), quitar.getAttribute('aria-label'));
    },
  },
  {
    nombre: 'W-RS-07 una factura sin lineas lo dice',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { sombra, texto } = await montar({ lineas: '[]' });
      eq('no hay filas', sombra.querySelectorAll('.linea').length, 0);
      expect('lo dice', texto('.vacio').includes('no tiene líneas'), texto('.vacio'));
    },
  },
]);
