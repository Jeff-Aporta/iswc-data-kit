// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// stock-level.test.ts — el nivel de stock de un insumo (cantidad, mínimo, aviso y unidad).
//
//   W-SL-01  el componente pinta la etiqueta, el nivel con su unidad y el pie con el mínimo y el aviso;
//   W-SL-02  el estado sale de los números (bajo, en alerta o correcto) y se ve escrito;
//   W-SL-03  el mínimo manda sobre el aviso (por debajo de los dos, el estado es bajo);
//   W-SL-04  sin existencias el texto es «Sin stock»;
//   W-SL-05  la barra se escala con el mayor de los tres números y marca el mínimo y el aviso;
//   W-SL-06  el componente emite `iswc-stock-level-change` al pintarse y al cambiar el nivel.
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
await import(new URL('src/js/components/iswdt/data/stock-level.ts', raiz).href);

/** El detalle que emite el componente. */
type Detalle = { etiqueta: string; cantidad: number; minimo: number; alerta: number; unidad: string; estado: string; estadoTexto: string; };

/** Monta un nivel con sus atributos y espera su primer pintado. */
async function montar(atributos: Record<string, string>) {
  const el = dom.window.document.createElement('iswc-stock-level');
  for (const [nombre, valor] of Object.entries(atributos)) el.setAttribute(nombre, valor);
  const cambios: Detalle[] = [];
  el.addEventListener('iswc-stock-level-change', (ev) => {
    cambios.push((ev as CustomEvent<Detalle>).detail);
  });
  dom.window.document.body.appendChild(el);
  await new Promise((r) => setTimeout(r, 0));
  const sombra = el.shadowRoot!;
  return {
    el,
    sombra,
    cambios,
    texto: (selector: string) => (sombra.querySelector(selector)?.textContent ?? '').trim(),
    estado: () => sombra.querySelector<HTMLElement>('.nivel')?.dataset.estado ?? '',
  };
}

/** El insumo por encima de su aviso (el estado es correcto). */
const ACEITE: Record<string, string> = { etiqueta: 'Aceite', cantidad: '40', minimo: '10', alerta: '25', unidad: 'L' };
/** El insumo por debajo de su aviso (pero por encima de su mínimo). */
const HARINA: Record<string, string> = { etiqueta: 'Harina', cantidad: '8', minimo: '5', alerta: '10', unidad: 'kg' };
/** El insumo por debajo de su mínimo. */
const SAL: Record<string, string> = { etiqueta: 'Sal', cantidad: '2', minimo: '5', alerta: '10', unidad: 'kg' };

export default definirPruebas([
  {
    nombre: 'W-SL-01 el componente pinta la etiqueta, el nivel con su unidad y el pie con el mínimo y el aviso',
    categoria: 'what',
    async correr({ expect }) {
      const { texto } = await montar(HARINA);
      expect('la etiqueta es el nombre del insumo', texto('.etiqueta') === 'Harina', texto('.etiqueta'));
      expect('el valor lleva la unidad', texto('.valor') === '8 kg', texto('.valor'));
      expect('el pie nombra el mínimo', texto('.pies').includes('Mínimo: 5 kg'), texto('.pies'));
      expect('el pie nombra el aviso', texto('.pies').includes('Aviso: 10 kg'), texto('.pies'));
    },
  },
  {
    nombre: 'W-SL-02 el estado sale de los números y se ve escrito',
    categoria: 'what',
    async correr({ expect }) {
      const correcto = await montar(ACEITE);
      expect('por encima del aviso el estado es correcto', correcto.estado() === 'ok', correcto.estado());
      expect('el texto del estado lo dice', correcto.texto('.estado') === 'Correcto', correcto.texto('.estado'));
      const enAlerta = await montar(HARINA);
      expect('por debajo del aviso el estado es alerta', enAlerta.estado() === 'alerta', enAlerta.estado());
      expect('el texto del estado lo dice', enAlerta.texto('.estado') === 'En alerta', enAlerta.texto('.estado'));
      const bajo = await montar(SAL);
      expect('por debajo del mínimo el estado es bajo', bajo.estado() === 'bajo', bajo.estado());
      expect('el texto del estado lo dice', bajo.texto('.estado') === 'Stock bajo', bajo.texto('.estado'));
    },
  },
  {
    nombre: 'W-SL-03 el mínimo manda sobre el aviso',
    categoria: 'what',
    async correr({ expect }) {
      const el = await montar({ ...SAL, cantidad: '1' });
      expect('por debajo de los dos el estado es bajo (no alerta)', el.estado() === 'bajo', el.estado());
      expect('el aviso por debajo del mínimo no cambia nada', el.estado() === 'bajo', el.estado());
    },
  },
  {
    nombre: 'W-SL-04 sin existencias el texto es «Sin stock»',
    categoria: 'what',
    async correr({ expect }) {
      const el = await montar({ ...SAL, cantidad: '0' });
      expect('el estado es bajo', el.estado() === 'bajo', el.estado());
      expect('el texto dice que no hay', el.texto('.estado') === 'Sin stock', el.texto('.estado'));
    },
  },
  {
    nombre: 'W-SL-05 la barra se escala con el mayor de los tres números y marca el mínimo y el aviso',
    categoria: 'what',
    async correr({ expect }) {
      const el = await montar(HARINA);
      const barra = el.sombra.querySelector<HTMLElement>('.barra')!;
      expect('el máximo de la barra es el mayor de los tres números', barra.getAttribute('aria-valuemax') === '10', String(barra.getAttribute('aria-valuemax')));
      expect('el valor actual es el nivel', barra.getAttribute('aria-valuenow') === '8', String(barra.getAttribute('aria-valuenow')));
      expect('el relleno es la parte del nivel', (el.sombra.querySelector<HTMLElement>('.relleno')!.style.inlineSize) === '80%', String(el.sombra.querySelector<HTMLElement>('.relleno')!.style.inlineSize));
      const marcaMinimo = el.sombra.querySelector<HTMLElement>('.marca-minimo')!;
      expect('la marca del mínimo está a la mitad', marcaMinimo.style.insetInlineStart === '50%', String(marcaMinimo.style.insetInlineStart));
      const marcaAlerta = el.sombra.querySelector<HTMLElement>('.marca-alerta')!;
      expect('la marca del aviso está al final', marcaAlerta.style.insetInlineStart === '100%', String(marcaAlerta.style.insetInlineStart));
      const sinUmbrales = await montar({ etiqueta: 'Canela', cantidad: '8', minimo: '0', alerta: '0', unidad: 'kg' });
      expect('sin mínimo no se pinta su marca', sinUmbrales.sombra.querySelector<HTMLElement>('.marca-minimo')!.hidden, 'la marca se ve');
      expect('sin aviso no se pinta su marca', sinUmbrales.sombra.querySelector<HTMLElement>('.marca-alerta')!.hidden, 'la marca se ve');
    },
  },
  {
    nombre: 'W-SL-06 el componente emite el nivel al pintarse y al cambiar',
    categoria: 'what',
    async correr({ expect }) {
      const { el, cambios } = await montar(ACEITE);
      expect('la primera emisión es la del nivel inicial', cambios.length === 1, String(cambios.length));
      expect('el detalle lleva el estado', cambios[0]!.estado === 'ok', cambios[0]!.estado);
      expect('el detalle lleva los números', cambios[0]!.cantidad === 40 && cambios[0]!.minimo === 10 && cambios[0]!.alerta === 25, JSON.stringify(cambios[0]));
      expect('el detalle lleva la unidad', cambios[0]!.unidad === 'L', cambios[0]!.unidad);
      el.setAttribute('cantidad', '2');
      await new Promise((r) => setTimeout(r, 0));
      expect('el cambio se emite', cambios.length === 2, String(cambios.length));
      expect('el estado emitido es el nuevo', cambios[1]!.estado === 'bajo', cambios[1]!.estado);
      expect('el texto emitido es el visible', cambios[1]!.estadoTexto === 'Stock bajo', cambios[1]!.estadoTexto);
    },
  },
]);
