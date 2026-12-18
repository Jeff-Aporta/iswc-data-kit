// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// transfer-locales.test.ts — el traspaso entre locales (origen y destino en locales distintos).
//
//   W-TRL-01  con `locales`, cada panel pinta su desplegable de local, con una opción por local;
//   W-TRL-02  el panel de origen solo muestra los items de su local (los de otros locales no se ven);
//   W-TRL-03  mover un item al destino lo cambia de local y lo saca del panel de origen;
//   W-TRL-04  cambiar el local de un panel repinta sus listas con los items de ese local;
//   W-TRL-05  los eventos avisan del cambio de local y de los locales del traspaso;
//   W-TRL-06  el botón de enviar aparece cuando los locales son distintos y emite `iswc-transfer-send`;
//   W-TRL-07  sin `locales` el traspaso se comporta como antes (las dos listas por `selected`).
//
// El DOM se monta con jsdom (no hace falta navegador ni red): lo que se mira es lo QUE se ve.
import { JSDOM } from 'jsdom';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';

const raiz = new URL('../../../', import.meta.url);

// El DOM (jsdom) es el que define `HTMLElement`: el componente se importa con sus globals ya puestos.
const dom = new JSDOM('<!doctype html><body></body>', { pretendToBeVisual: true });
const globales = globalThis as unknown as Record<string, unknown>;
for (const clave of ['window', 'document', 'HTMLElement', 'Element', 'Node', 'customElements', 'CustomEvent', 'Event', 'CSSStyleSheet', 'ShadowRoot', 'MutationObserver', 'requestAnimationFrame', 'getComputedStyle', 'navigator', 'DocumentFragment']) {
  if (dom.window[clave] !== undefined) globales[clave] = dom.window[clave];
}
await import(new URL('src/js/components/iswdt/data/transfer.ts', raiz).href);

/** Un item del traspaso (la existencia, con el local donde esta). */
const item = (valor: string, local: string, seleccionado = false): Element => {
  const el = dom.window.document.createElement('iswc-transfer-item');
  el.setAttribute('value', valor);
  el.setAttribute('local', local);
  el.textContent = valor;
  if (seleccionado) el.setAttribute('selected', '');
  return el;
};

/** Los items del caso: dos en el local de origen, uno en el de destino y otro en un tercero. */
const ITEMS = (): Element[] => [
  item('e1', 'l1'),
  item('e2', 'l1'),
  item('e3', 'l2'),
  item('e4', 'l3'),
];

const ATRIBUTOS = {
  locales: 'l1,l2,l3',
  'local-labels': 'Centro,Norte,Sur',
  'source-local': 'l1',
  'target-local': 'l2',
};

/** Monta un traspaso con sus items (ya dentro: el componente los lee al pintarse). */
async function montar(atributos: Record<string, string> = ATRIBUTOS, items: Element[] = ITEMS()) {
  const el = dom.window.document.createElement('iswc-transfer');
  for (const [nombre, valor] of Object.entries(atributos)) el.setAttribute(nombre, valor);
  for (const it of items) el.appendChild(it);
  dom.window.document.body.appendChild(el);
  await new Promise((r) => setTimeout(r, 0));
  const sombra = el.shadowRoot!;
  const visibles = (pane: 'source' | 'target'): string[] => [...sombra.querySelectorAll(`.pane.${pane} .item`)].map((d) => (d as HTMLElement).dataset.value ?? '');
  const selects = (): Element[] => [...sombra.querySelectorAll('.locals iswc-select')];
  return { el, sombra, visibles, selects };
}

/** Elige un local en el desplegable de un panel (el que emite el componente). */
const elegirLocal = (sombra: ShadowRoot, panel: 'source' | 'target', valor: string): void => {
  const select = [...sombra.querySelectorAll('.locals iswc-select')].find((s) => s.getAttribute('name') === `local-${panel}`);
  select?.dispatchEvent(new dom.window.CustomEvent('iswc-change', { detail: { value: valor } }));
};

export default definirPruebas([
  {
    nombre: 'W-TRL-01 con locales, cada panel pinta su desplegable, con una opcion por local',
    categoria: 'what',
    async correr({ expect }) {
      const { selects } = await montar();
      const lista = selects();
      expect('hay un desplegable por panel', lista.length === 2, String(lista.length));
      const opciones = [...(lista[0] as Element).querySelectorAll('iswc-option')].map((o) => o.getAttribute('value'));
      expect('el desplegable tiene un valor por local', JSON.stringify(opciones) === JSON.stringify(['l1', 'l2', 'l3']), JSON.stringify(opciones));
      const nombre = (lista[0] as Element).querySelector('iswc-option')?.textContent ?? '';
      expect('la opcion lleva el nombre visible del local', nombre === 'Centro', nombre);
      expect('sin locales no hay desplegables', (await montar({})).selects().length === 0, 'hay desplegables sin locales');
    },
  },
  {
    nombre: 'W-TRL-02 el panel de origen solo muestra los items de su local',
    categoria: 'what',
    async correr({ expect }) {
      const { visibles } = await montar();
      expect('en origen solo lo del local l1', JSON.stringify(visibles('source')) === JSON.stringify(['e1', 'e2']), JSON.stringify(visibles('source')));
      expect('en destino solo lo del local l2', JSON.stringify(visibles('target')) === JSON.stringify(['e3']), JSON.stringify(visibles('target')));
    },
  },
  {
    nombre: 'W-TRL-03 mover un item al destino lo cambia de local y lo saca del origen',
    categoria: 'what',
    async correr({ expect }) {
      const { el, sombra, visibles } = await montar();
      (sombra.querySelector('.pane.source .item') as HTMLElement).click();
      expect('el item sale del panel de origen', JSON.stringify(visibles('source')) === JSON.stringify(['e2']), JSON.stringify(visibles('source')));
      expect('el item entra en el panel de destino', JSON.stringify(visibles('target')) === JSON.stringify(['e1', 'e3']), JSON.stringify(visibles('target')));
      const local = el.querySelector('iswc-transfer-item[value="e1"]')?.getAttribute('local');
      expect('el item cambia al local del destino', local === 'l2', String(local));
    },
  },
  {
    nombre: 'W-TRL-04 cambiar el local de un panel repinta sus listas con los items de ese local',
    categoria: 'what',
    async correr({ expect }) {
      const { sombra, visibles } = await montar();
      elegirLocal(sombra, 'target', 'l3');
      expect('el destino muestra los items del local l3', JSON.stringify(visibles('target')) === JSON.stringify(['e4']), JSON.stringify(visibles('target')));
      elegirLocal(sombra, 'source', 'l3');
      expect('el origen muestra los items del local l3', JSON.stringify(visibles('source')) === JSON.stringify(['e4']), JSON.stringify(visibles('source')));
    },
  },
  {
    nombre: 'W-TRL-05 los eventos avisan del cambio de local y de los locales del traspaso',
    categoria: 'what',
    async correr({ expect }) {
      const { el, sombra } = await montar();
      const locales: unknown[] = [];
      const cambios: unknown[] = [];
      el.addEventListener('iswc-transfer-local-change', (ev) => locales.push((ev as CustomEvent<{ source: string; target: string; panel: string }>).detail));
      el.addEventListener('iswc-transfer-change', (ev) => cambios.push((ev as CustomEvent<{ sourceLocal: string; targetLocal: string }>).detail));
      elegirLocal(sombra, 'target', 'l3');
      const detalle = locales[0] as { source: string; target: string; panel: string } | undefined;
      expect('el evento de local se emite', locales.length === 1, String(locales.length));
      expect('el evento dice el panel y los dos locales', detalle?.panel === 'target' && detalle?.source === 'l1' && detalle?.target === 'l3', JSON.stringify(detalle));
      (sombra.querySelector('.pane.source .item') as HTMLElement).click();
      const cambio = cambios[0] as { sourceLocal: string; targetLocal: string } | undefined;
      expect('el cambio lleva los dos locales', cambio?.sourceLocal === 'l1' && cambio?.targetLocal === 'l3', JSON.stringify(cambio));
    },
  },
  {
    nombre: 'W-TRL-06 el boton de enviar aparece con locales distintos y avisa del traspaso',
    categoria: 'what',
    async correr({ expect }) {
      const { el, sombra } = await montar();
      const buttonControl = sombra.querySelector('[data-action="send"]') as HTMLElement;
      expect('el boton de enviar se ve', !buttonControl.hasAttribute('hidden'), 'esta escondido');
      const envios: unknown[] = [];
      el.addEventListener('iswc-transfer-send', (ev) => envios.push((ev as CustomEvent<{ origen: string; destino: string; items: string[] }>).detail));
      buttonControl.click();
      const detalle = envios[0] as { origen: string; destino: string; items: string[] } | undefined;
      expect('el evento se emite', envios.length === 1, String(envios.length));
      expect('lleva el origen y el destino', detalle?.origen === 'l1' && detalle?.destino === 'l2', JSON.stringify(detalle));
      expect('lleva los items del destino', JSON.stringify(detalle?.items) === JSON.stringify(['e3']), JSON.stringify(detalle?.items));
      const sinEnvio = await montar({ ...ATRIBUTOS, 'target-local': 'l1' });
      const oculto = sinEnvio.sombra.querySelector('[data-action="send"]') as HTMLElement;
      expect('con el mismo local no hay boton de enviar', oculto.hasAttribute('hidden'), 'se ve con el mismo local');
    },
  },
  {
    nombre: 'W-TRL-07 sin locales el traspaso se comporta como antes',
    categoria: 'what',
    async correr({ expect }) {
      const items = [item('a', ''), item('b', '', true), item('c', '')];
      const { el, sombra, visibles } = await montar({}, items);
      expect('el origen muestra los no seleccionados', JSON.stringify(visibles('source')) === JSON.stringify(['a', 'c']), JSON.stringify(visibles('source')));
      expect('el destino muestra los seleccionados', JSON.stringify(visibles('target')) === JSON.stringify(['b']), JSON.stringify(visibles('target')));
      expect('los valores son los del destino', JSON.stringify((el as unknown as { values: string[] }).values) === JSON.stringify(['b']), JSON.stringify((el as unknown as { values: string[] }).values));
      (sombra.querySelector('.pane.source .item') as HTMLElement).click();
      expect('al moverlo, entra en el destino', JSON.stringify(visibles('target')) === JSON.stringify(['a', 'b']), JSON.stringify(visibles('target')));
    },
  },
]);
