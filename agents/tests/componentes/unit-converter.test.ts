// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// unit-converter.test.ts — el convertidor de unidades de un insumo y el rendimiento de la receta.
//
//   W-UC-01  con las unidades del insumo, convierte la cantidad de una unidad a otra (500 g son 0,5 kg);
//   W-UC-02  con el rendimiento de la receta, dice cuanto lleva cada porcion;
//   W-UC-03  cambiar la unidad de destino (o escribir en el campo) recalcula la conversion;
//   W-UC-04  el boton de intercambiar cambia las dos unidades y las dos cantidades;
//   W-UC-05  el evento `iswc-unit-convert` avisa de la conversion;
//   W-UC-06  un insumo sin unidades (o con un JSON malo) queda en estado `invalid` y no convierte.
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
await import(new URL('src/js/components/iswdt/data/unit-converter.ts', raiz).href);

/** Las unidades de un insumo (el JSON que espera el componente). */
const UNIDADES = JSON.stringify([
  { id: 'g', nombre: 'Gramo', abreviatura: 'g', factor: 1 },
  { id: 'kg', nombre: 'Kilogramo', abreviatura: 'kg', factor: 1000 },
  { id: 'lb', nombre: 'Libra', abreviatura: 'lb', factor: 453.592 },
]);

/** Monta un convertidor con sus atributos y lo espera pintado. */
async function montar(atributos: Record<string, string> = {}) {
  const el = dom.window.document.createElement('iswc-unit-converter');
  el.setAttribute('units', UNIDADES);
  el.setAttribute('value', '500');
  el.setAttribute('from', 'g');
  el.setAttribute('to', 'kg');
  for (const [nombre, valor] of Object.entries(atributos)) {
    if (valor === '') el.removeAttribute(nombre);
    else el.setAttribute(nombre, valor);
  }
  const eventos: { value: number; from: string; to: string; result: number; porRendimiento: number | null }[] = [];
  el.addEventListener('iswc-unit-convert', (ev) => {
    eventos.push((ev as CustomEvent).detail as (typeof eventos)[number]);
  });
  dom.window.document.body.appendChild(el);
  await new Promise((r) => setTimeout(r, 0));
  const sombra = el.shadowRoot!;
  const texto = (selector: string): string => sombra.querySelector(selector)?.textContent?.trim() ?? '';
  return { el, sombra, eventos, texto };
}

/** Escribe en uno de los dos campos (el input del shadow). */
const escribir = async (sombra: ShadowRoot, nombre: string, valor: string): Promise<void> => {
  const campo = sombra.querySelector(`iswc-input[name="${nombre}"]`) as (HTMLElement & { dispatchEvent: (e: Event) => boolean }) | null;
  campo?.dispatchEvent(new dom.window.CustomEvent('iswc-input', { detail: { value: valor }, bubbles: true, composed: true }));
  await new Promise((r) => setTimeout(r, 0));
};

/** Elige una unidad en uno de los dos desplegables. */
const elegir = async (sombra: ShadowRoot, nombre: string, valor: string): Promise<void> => {
  const desplegable = sombra.querySelector(`iswc-select[name="${nombre}"]`) as (HTMLElement & { dispatchEvent: (e: Event) => boolean }) | null;
  desplegable?.dispatchEvent(new dom.window.CustomEvent('iswc-change', { detail: { value: valor }, bubbles: true, composed: true }));
  await new Promise((r) => setTimeout(r, 0));
};

export default definirPruebas([
  {
    nombre: 'W-UC-01 convierte la cantidad entre las unidades del insumo',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { el } = await montar();
      eq('la cantidad convertida', el.resultado, 0.5);
      eq('el factor de conversion', el.factor, 0.001);
      eq('la unidad de destino por defecto', el.getAttribute('to'), 'kg');
    },
  },
  {
    nombre: 'W-UC-02 con el rendimiento de la receta dice cuanto lleva cada porcion',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { el, texto } = await montar({ rendimiento: '12', 'rendimiento-label': 'porciones' });
      eq('la cantidad por porcion', el.porRendimiento, 0.5 / 12);
      expect('la linea de rendimiento nombra la porcion', texto('.rendimiento').includes('porciones'), texto('.rendimiento'));
      const sinReceta = await montar();
      eq('sin receta no hay cantidad por porcion', sinReceta.el.porRendimiento, null);
      expect('sin receta la linea de rendimiento no se ve', sinReceta.texto('.rendimiento') === '', sinReceta.texto('.rendimiento'));
    },
  },
  {
    nombre: 'W-UC-03 cambiar la unidad de destino o escribir en el campo recalcula la conversion',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { el, sombra } = await montar();
      await elegir(sombra, 'to', 'lb');
      eq('la conversion a libras', Math.round(el.resultado * 1000) / 1000, 1.102);
      await escribir(sombra, 'origen', '2000');
      eq('la cantidad escrita manda', el.value, 2000);
      eq('la conversion se recalcula', Math.round(el.resultado * 1000) / 1000, 4.409);
      await escribir(sombra, 'destino', '10');
      eq('escribir en el destino recalcula el origen', Math.round(el.value * 100) / 100, 4535.92);
    },
  },
  {
    nombre: 'W-UC-04 el boton de intercambiar cambia las dos unidades y las dos cantidades',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { el, sombra } = await montar();
      const boton = sombra.querySelector('.intercambiar') as HTMLElement | null;
      boton?.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true, composed: true }));
      await new Promise((r) => setTimeout(r, 0));
      eq('la unidad de origen es la de destino', el.from, 'kg');
      eq('la unidad de destino es la de origen', el.to, 'g');
      eq('la cantidad viaja con su unidad', el.value, 0.5);
      eq('la equivalencia se invierte', el.resultado, 500);
    },
  },
  {
    nombre: 'W-UC-05 el evento iswc-unit-convert avisa de la conversion',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { el, eventos } = await montar({ rendimiento: '10' });
      expect('hubo al menos un aviso', eventos.length > 0, String(eventos.length));
      const ultimo = eventos[eventos.length - 1]!;
      eq('la cantidad del aviso', ultimo.value, 500);
      eq('la unidad de origen del aviso', ultimo.from, 'g');
      eq('la unidad de destino del aviso', ultimo.to, 'kg');
      eq('el resultado del aviso', ultimo.result, 0.5);
      eq('la cantidad por porcion del aviso', Math.round((ultimo.porRendimiento ?? 0) * 1000) / 1000, 0.05);
    },
  },
  {
    nombre: 'W-UC-06 un insumo sin unidades queda en estado invalid y no convierte',
    categoria: 'what',
    async correr({ expect, eq }) {
      const sinUnidades = await montar({ units: '' });
      eq('no hay conversion', sinUnidades.el.resultado, 0);
      expect('el estado invalid esta puesto', sinUnidades.el.hasAttribute('data-invalid'), 'sin data-invalid');
      const jsonMalo = await montar({ units: '{esto no es json' });
      eq('un JSON malo tampoco convierte', jsonMalo.el.resultado, 0);
      expect('el estado invalid esta puesto', jsonMalo.el.hasAttribute('data-invalid'), 'sin data-invalid');
    },
  },
]);
