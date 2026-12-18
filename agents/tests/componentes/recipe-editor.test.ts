// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// recipe-editor.test.ts — el escandallo de una receta: los insumos, el rendimiento, el costo y el margen.
//
//   W-RE-01  con las lineas del escandallo, calcula el costo total, el costo por porcion y el margen;
//   W-RE-02  sin rendimiento no hay costo por porcion; sin precio de venta no hay margen (y avisa);
//   W-RE-03  editar la cantidad o el costo unitario recalcula el subtotal y los totales;
//   W-RE-04  quitar un insumo lo saca del escandallo; agregar uno del catalogo lo mete;
//   W-RE-05  los eventos `iswc-recipe-change` y `iswc-recipe-save` llevan el escandallo completo;
//   W-RE-06  la receta vacia queda en estado `empty`, el margen negativo en `negativo`, y un JSON malo no rompe.
//
// El DOM se monta con jsdom (no hace falta navegador ni red): lo que se mira es lo QUE se ve.
import { JSDOM } from 'jsdom';
import { definirPruebas } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';

const raiz = new URL('../../../', import.meta.url);

// El DOM (jsdom) es el que define `HTMLElement`: el componente se importa con sus globals ya puestos.
const dom = new JSDOM('<!doctype html><body></body>', { pretendToBeVisual: true });
const globales = globalThis as unknown as Record<string, unknown>;
for (const clave of ['window', 'document', 'HTMLElement', 'Element', 'Node', 'NodeFilter', 'customElements', 'CustomEvent', 'Event', 'CSSStyleSheet', 'ShadowRoot', 'MutationObserver', 'requestAnimationFrame', 'getComputedStyle', 'navigator', 'DocumentFragment']) {
  if (dom.window[clave] !== undefined) globales[clave] = dom.window[clave];
}
await import(new URL('src/js/components/iswdt/data/recipe-editor.ts', raiz).href);

/** Las lineas del escandallo (el JSON que espera el componente). */
const ITEMS = JSON.stringify([
  { id: 'r1', insumo_id: 'harina', nombre: 'Harina', unidad: 'g', cantidad: 500, costo_unitario: 0.004 },
  { id: 'r2', insumo_id: 'sal', nombre: 'Sal', unidad: 'g', cantidad: 20, costo_unitario: 0.002 },
]);

/** El catalogo de insumos. */
const INSUMOS = JSON.stringify([
  { id: 'harina', nombre: 'Harina', unidad: 'g', costo_unitario: 0.004 },
  { id: 'sal', nombre: 'Sal', unidad: 'g', costo_unitario: 0.002 },
  { id: 'huevos', nombre: 'Huevos', unidad: 'u', costo_unitario: 0.12 },
]);

/** Monta un editor con sus atributos y lo espera pintado. */
async function montar(atributos: Record<string, string> = {}) {
  const el = dom.window.document.createElement('iswc-recipe-editor');
  el.setAttribute('items', ITEMS);
  el.setAttribute('insumos', INSUMOS);
  el.setAttribute('rendimiento', '12');
  el.setAttribute('precio-venta', '3.5');
  for (const [nombre, valor] of Object.entries(atributos)) {
    if (valor === '') el.removeAttribute(nombre);
    else el.setAttribute(nombre, valor);
  }
  const cambios: Record<string, unknown>[] = [];
  const guardados: Record<string, unknown>[] = [];
  el.addEventListener('iswc-recipe-change', (ev) => {
    cambios.push((ev as CustomEvent).detail as Record<string, unknown>);
  });
  el.addEventListener('iswc-recipe-save', (ev) => {
    guardados.push((ev as CustomEvent).detail as Record<string, unknown>);
  });
  dom.window.document.body.appendChild(el);
  await new Promise((r) => setTimeout(r, 0));
  const sombra = el.shadowRoot!;
  const texto = (selector: string): string => sombra.querySelector(selector)?.textContent?.trim() ?? '';
  return { el, sombra, cambios, guardados, texto };
}

/** Escribe en uno de los campos de una linea (el input del shadow). */
const escribir = async (sombra: ShadowRoot, item: string, campo: 'cantidad' | 'costo', valor: string): Promise<void> => {
  const entrada = sombra.querySelector(`iswc-input[data-item="${item}"][data-campo="${campo}"]`) as (HTMLElement & { dispatchEvent: (e: Event) => boolean }) | null;
  entrada?.dispatchEvent(new dom.window.CustomEvent('iswc-input', { detail: { value: valor }, bubbles: true, composed: true }));
  await new Promise((r) => setTimeout(r, 0));
};

export default definirPruebas([
  {
    nombre: 'W-RE-01 calcula el costo total, el costo por porcion y el margen',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { el, texto } = await montar();
      eq('el costo total', Math.round(el.costoTotal * 100) / 100, 2.04);
      eq('el costo por porcion', Math.round(el.costoPorcion * 100) / 100, 0.17);
      eq('el margen', Math.round(el.margen * 100) / 100, 3.33);
      eq('el margen en porcentaje', Math.round(el.margenPorcentaje * 10) / 10, 95.1);
      expect('el resumen muestra el costo total', texto('[part="costo-total"]').includes('2,04') || texto('[part="costo-total"]').includes('2.04'), texto('[part="costo-total"]'));
      expect('el resumen muestra el margen', texto('[part="margen"]').includes('95,1') || texto('[part="margen"]').includes('95.1'), texto('[part="margen"]'));
    },
  },
  {
    nombre: 'W-RE-02 sin rendimiento no hay costo por porcion y sin precio no hay margen',
    categoria: 'what',
    async correr({ expect, eq }) {
      const sinRendimiento = await montar({ rendimiento: '0' });
      eq('sin rendimiento no hay costo por porcion', sinRendimiento.el.costoPorcion, 0);
      eq('sin rendimiento el costo total sigue', Math.round(sinRendimiento.el.costoTotal * 100) / 100, 2.04);
      const sinPrecio = await montar({ 'precio-venta': '0' });
      eq('sin precio de venta no hay margen', sinPrecio.el.margen, 0);
      eq('sin precio de venta no hay porcentaje', sinPrecio.el.margenPorcentaje, 0);
      expect('el aviso de que no hay margen se ve', sinPrecio.texto('.aviso').includes('precio'), sinPrecio.texto('.aviso'));
    },
  },
  {
    nombre: 'W-RE-03 editar la cantidad o el costo unitario recalcula los totales',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { el, sombra, texto } = await montar();
      await escribir(sombra, 'r1', 'cantidad', '1000');
      eq('la cantidad escrita manda', el.lineas[0]?.cantidad, 1000);
      eq('el costo total se recalcula', Math.round(el.costoTotal * 100) / 100, 4.04);
      expect('el subtotal de la linea se ve', texto('[part="subtotal"]').includes('4') || texto('[part="subtotal"]').includes('4,00'), texto('[part="subtotal"]'));
      await escribir(sombra, 'r2', 'costo', '0.01');
      eq('el costo unitario escrito manda', el.lineas[1]?.costo_unitario, 0.01);
      eq('el costo total vuelve a bajar', Math.round(el.costoTotal * 100) / 100, 4.2);
    },
  },
  {
    nombre: 'W-RE-04 quitar un insumo lo saca y agregar uno del catalogo lo mete',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { el, sombra } = await montar();
      const quitar = sombra.querySelector('.quitar[data-item="r2"]') as HTMLElement | null;
      quitar?.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true, composed: true }));
      await new Promise((r) => setTimeout(r, 0));
      eq('la linea quitada no esta', el.lineas.length, 1);
      eq('el costo total baja', Math.round(el.costoTotal * 100) / 100, 2);
      const elegir = sombra.querySelector('iswc-select') as (HTMLElement & { dispatchEvent: (e: Event) => boolean }) | null;
      elegir?.dispatchEvent(new dom.window.CustomEvent('iswc-change', { detail: { value: 'huevos' }, bubbles: true, composed: true }));
      await new Promise((r) => setTimeout(r, 0));
      const agregar = sombra.querySelector('.agregar-boton') as HTMLElement | null;
      agregar?.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true, composed: true }));
      await new Promise((r) => setTimeout(r, 0));
      eq('la linea agregada esta', el.lineas.length, 2);
      eq('la linea agregada es la del catalogo', el.lineas[1]?.insumo_id, 'huevos');
      eq('la linea agregada nace en cero', el.lineas[1]?.cantidad, 0);
      eq('la linea agregada trae el costo del catalogo', el.lineas[1]?.costo_unitario, 0.12);
    },
  },
  {
    nombre: 'W-RE-05 los eventos llevan el escandallo completo',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { el, sombra, cambios, guardados } = await montar();
      expect('hubo al menos un cambio', cambios.length > 0, String(cambios.length));
      const ultimo = cambios[cambios.length - 1]!;
      eq('el aviso lleva las lineas', Array.isArray(ultimo.lineas) ? ultimo.lineas.length : 0, 2);
      eq('el aviso lleva el costo total', Math.round(Number(ultimo.costoTotal) * 100) / 100, 2.04);
      eq('el aviso lleva el margen', Math.round(Number(ultimo.margen) * 100) / 100, 3.33);
      const guardar = sombra.querySelector('.guardar') as HTMLElement | null;
      guardar?.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true, composed: true }));
      await new Promise((r) => setTimeout(r, 0));
      eq('hubo un guardado', guardados.length, 1);
      eq('el guardado lleva el escandallo', Math.round(Number(guardados[0]?.costoTotal) * 100) / 100, 2.04);
      expect('el escandallo se puede leer como JSON', el.escandalloJson.includes('costoTotal'), el.escandalloJson.slice(0, 80));
    },
  },
  {
    nombre: 'W-RE-06 la receta vacia, el margen negativo y un JSON malo',
    categoria: 'what',
    async correr({ expect, eq }) {
      const vacio = await montar({ items: '[]' });
      eq('no hay lineas', vacio.el.lineas.length, 0);
      eq('no hay costo', vacio.el.costoTotal, 0);
      expect('el estado empty esta puesto', vacio.el.hasAttribute('data-empty'), 'sin data-empty');
      const negativo = await montar({ 'precio-venta': '0.1' });
      expect('el estado negativo esta puesto', negativo.el.hasAttribute('data-negativo'), 'sin data-negativo');
      const roto = await montar({ items: '{esto no es json' });
      eq('un JSON roto no rompe el escandallo', roto.el.lineas.length, 0);
      eq('un JSON roto no da costo', roto.el.costoTotal, 0);
    },
  },
]);
