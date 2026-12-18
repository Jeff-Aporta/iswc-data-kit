// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// report-filters.test.ts — la barra de filtros de los reportes (rango, local, canal, usuario y turno).
//
//   W-RF-01  la barra pinta un desplegable por dimensión (con sus opciones) y no pinta los que no tienen;
//   W-RF-02  al elegir un valor, el componente emite el conjunto de filtros aplicados;
//   W-RF-03  el rango por defecto (los últimos 30 días) viene en el conjunto;
//   W-RF-04  la opción «Todos» deja la dimensión sin valor;
//   W-RF-05  el botón de limpiar deja el conjunto sin dimensiones y con el periodo por defecto;
//   W-RF-06  el conjunto también se avisa en el documento (`iswc-filtro-cambio`);
//   W-RF-07  el calendario del rango vive en un popover del kit (no empuja la barra) y el disparador
//             muestra el rango;
//   W-RF-08  «Limpiar» es el último control de la fila de campos.
//   W-RF-09  el disparador del rango marca el estado sin rango (placeholder) y con rango.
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
await import(new URL('src/js/components/iswdt/data/report-filters.ts', raiz).href);

/** Los atributos de una barra con sus dimensiones. */
const ATRIBUTOS: Record<string, string> = {
  locales: 'l1,l2',
  'local-labels': 'Local Centro,Local Norte',
  canales: 'pos,web',
  'canal-labels': 'Punto de venta,Web',
  usuarios: 'u1',
  'usuario-labels': 'Ana Torres',
  turnos: 'manana,tarde',
  'turno-labels': 'Mañana,Tarde',
};

/** Monta una barra y espera su primer pintado (y la emisión inicial). */
async function montar(atributos: Record<string, string> = ATRIBUTOS) {
  const el = dom.window.document.createElement('iswc-report-filters');
  for (const [nombre, valor] of Object.entries(atributos)) el.setAttribute(nombre, valor);
  const cambios: { local: string; canal: string; usuario: string; turno: string; periodo: string; rango: { desde: string; hasta: string }; aplicados: { clave: string; valor: string }[]; resumen: string }[] = [];
  el.addEventListener('iswc-report-filters-change', (ev) => {
    const detalle = (ev as CustomEvent<{ local: string; canal: string; usuario: string; turno: string; periodo: string; rango: { desde: string; hasta: string }; aplicados: { clave: string; valor: string }[]; resumen: string }>).detail;
    cambios.push(detalle);
  });
  dom.window.document.body.appendChild(el);
  await new Promise((r) => setTimeout(r, 0));
  const sombra = el.shadowRoot!;
  return {
    el,
    sombra,
    cambios,
    /** El desplegable de una dimensión. */
    select: (clave: string) => sombra.querySelector(`iswc-select[name="${clave}"]`),
    /** Elige un valor en el desplegable de una dimensión (como el `iswc-select` avisa). */
    elegir: async (clave: string, valor: string) => {
      const select = sombra.querySelector(`iswc-select[name="${clave}"]`);
      if (!select) return false;
      select.dispatchEvent(new dom.window.CustomEvent('iswc-change', { detail: { value: valor } }));
      await new Promise((r) => setTimeout(r, 0));
      return true;
    },
  };
}

export default definirPruebas([
  {
    nombre: 'W-RF-01 la barra pinta un desplegable por dimensión y no pinta los que no tienen opciones',
    categoria: 'what',
    async correr({ expect }) {
      const { sombra } = await montar();
      const nombres = [...sombra.querySelectorAll('iswc-select')].map((s) => s.getAttribute('name') ?? '');
      expect('hay un desplegable por dimensión y el del periodo', JSON.stringify(nombres) === JSON.stringify(['periodo', 'local', 'canal', 'usuario', 'turno']), JSON.stringify(nombres));
      const opciones = [...(sombra.querySelector('iswc-select[name="local"]')?.querySelectorAll('iswc-option') ?? [])].map((o) => o.getAttribute('value') ?? '');
      expect('el desplegable de local trae sus opciones y la de todos', JSON.stringify(opciones) === JSON.stringify(['__todos__', 'l1', 'l2']), JSON.stringify(opciones));
      const sinOpciones = await montar({ ...ATRIBUTOS, usuarios: '', 'usuario-labels': '' });
      const nombresSinUsuario = [...sinOpciones.sombra.querySelectorAll('iswc-select')].map((s) => s.getAttribute('name') ?? '');
      expect('una dimensión sin opciones no se pinta', !nombresSinUsuario.includes('usuario'), JSON.stringify(nombresSinUsuario));
    },
  },
  {
    nombre: 'W-RF-02 al elegir un valor, el componente emite el conjunto de filtros aplicados',
    categoria: 'what',
    async correr({ expect }) {
      const { cambios, elegir } = await montar();
      expect('la primera emisión es la del conjunto inicial', cambios.length === 1, String(cambios.length));
      await elegir('local', 'l1');
      expect('el cambio se emite', cambios.length === 2, String(cambios.length));
      const conjunto = cambios[1]!;
      expect('lleva el local elegido', conjunto.local === 'l1', conjunto.local);
      expect('las demás dimensiones van vacías', conjunto.canal === '' && conjunto.usuario === '' && conjunto.turno === '', JSON.stringify(conjunto));
      expect('los filtros aplicados son los que tienen valor', JSON.stringify(conjunto.aplicados.map((a) => a.clave)) === JSON.stringify(['rango', 'local']), JSON.stringify(conjunto.aplicados.map((a) => a.clave)));
    },
  },
  {
    nombre: 'W-RF-03 el rango por defecto (los últimos 30 días) viene en el conjunto',
    categoria: 'what',
    async correr({ expect }) {
      const { cambios } = await montar();
      const conjunto = cambios[0]!;
      expect('el periodo es el de por defecto', conjunto.periodo === '30d', conjunto.periodo);
      expect('el rango tiene las dos fechas', /^\d{4}-\d{2}-\d{2}$/.test(conjunto.rango.desde) && /^\d{4}-\d{2}-\d{2}$/.test(conjunto.rango.hasta), JSON.stringify(conjunto.rango));
      const conPeriodo = await montar({ ...ATRIBUTOS, periodo: 'hoy' });
      const conjuntoHoy = conPeriodo.cambios[0]!;
      expect('el periodo de hoy deja el rango en el día de hoy', conjuntoHoy.rango.desde === conjuntoHoy.rango.hasta, JSON.stringify(conjuntoHoy.rango));
    },
  },
  {
    nombre: 'W-RF-04 la opción «Todos» deja la dimensión sin valor',
    categoria: 'what',
    async correr({ expect }) {
      const { cambios, elegir } = await montar();
      await elegir('canal', 'pos');
      expect('el canal queda elegido', cambios[1]!.canal === 'pos', cambios[1]!.canal);
      await elegir('canal', '__todos__');
      expect('con «Todos» el canal vuelve a estar vacío', cambios[2]!.canal === '', cambios[2]!.canal);
      expect('los filtros aplicados ya no lo incluyen', !cambios[2]!.aplicados.some((a) => a.clave === 'canal'), JSON.stringify(cambios[2]!.aplicados.map((a) => a.clave)));
    },
  },
  {
    nombre: 'W-RF-05 el botón de limpiar deja el conjunto sin dimensiones y con el periodo por defecto',
    categoria: 'what',
    async correr({ expect }) {
      const { cambios, elegir, sombra } = await montar();
      await elegir('local', 'l1');
      const limpiar = sombra.querySelector('[data-action="clear"]');
      expect('hay botón de limpiar', !!limpiar, 'no hay botón');
      limpiar?.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
      await new Promise((r) => setTimeout(r, 0));
      const conjunto = cambios[cambios.length - 1]!;
      expect('el local se quitó', conjunto.local === '', conjunto.local);
      expect('vuelve el periodo por defecto', conjunto.periodo === '30d', conjunto.periodo);
      expect('el cambio se emite al limpiar', cambios.length === 3, String(cambios.length));
    },
  },
  {
    nombre: 'W-RF-06 el conjunto también se avisa en el documento (`iswc-filtro-cambio`)',
    categoria: 'what',
    async correr({ expect }) {
      const avisos: { id?: string; valor?: string }[] = [];
      const oyente = (ev: Event) => avisos.push((ev as CustomEvent<{ id?: string; valor?: string }>).detail);
      dom.window.document.addEventListener('iswc-filtro-cambio', oyente);
      const { cambios } = await montar();
      dom.window.document.removeEventListener('iswc-filtro-cambio', oyente);
      expect('el documento recibe el aviso', avisos.length === 1, String(avisos.length));
      expect('el aviso lleva el identificador del filtro', avisos[0]?.id === 'filtros', String(avisos[0]?.id));
      expect('el aviso lleva el resumen', (avisos[0]?.valor ?? '').length > 0, String(avisos[0]?.valor));
      expect('el resumen coincide con el del evento', avisos[0]?.valor === cambios[0]?.resumen, `${avisos[0]?.valor} vs ${cambios[0]?.resumen}`);
    },
  },
  {
    nombre: 'W-RF-07 el calendario del rango vive en un popover del kit y el disparador muestra el rango',
    categoria: 'what',
    async correr({ expect }) {
      const { sombra, cambios } = await montar();
      const popover = sombra.querySelector('iswc-popover');
      expect('el rango se abre en un popover del kit', !!popover, 'no hay popover');
      const picker = popover?.querySelector('iswc-date-range-picker');
      expect('el calendario va dentro del popover', !!picker, 'el calendario no esta en el popover');
      const barra = sombra.querySelector('.barra');
      const enLaBarra = [...(barra?.children ?? [])].some((c) => c.localName === 'iswc-date-range-picker');
      expect('el calendario no esta en la fila de la barra (no la empuja)', !enLaBarra, 'el calendario esta en la barra');
      const disparador = sombra.querySelector('.rango-disparador');
      const texto = (disparador?.textContent ?? '').trim();
      const rango = cambios[0]!.rango;
      expect('el disparador muestra el rango', texto.includes(rango.desde) && texto.includes(rango.hasta), texto);
    },
  },
  {
    nombre: 'W-RF-08 «Limpiar» es el último control de la fila de campos',
    categoria: 'what',
    async correr({ expect }) {
      const { sombra } = await montar();
      const barra = sombra.querySelector('.barra');
      const hijos = [...(barra?.children ?? [])];
      const limpiar = sombra.querySelector('[data-action="clear"]');
      expect('hay botón de limpiar', !!limpiar, 'no hay botón');
      const indice = hijos.indexOf(limpiar as Element);
      const resumen = sombra.querySelector('.resumen');
      expect('el botón va al final de la fila de campos', indice === hijos.length - 2, `${indice} de ${hijos.length}`);
      expect('después del botón solo queda el resumen', hijos[indice + 1] === resumen, 'el resumen no va detrás');
    },
  },
  {
    nombre: 'W-RF-09 el disparador del rango marca el estado sin rango (placeholder) y con rango',
    categoria: 'what',
    async correr({ expect }) {
      const conRango = await montar();
      const disparador = conRango.sombra.querySelector('.rango-disparador');
      expect('con rango el disparador no es un placeholder', disparador?.hasAttribute('data-vacio') === false, 'esta marcado como vacio');
      expect('con rango el disparador muestra las dos fechas', (disparador?.textContent ?? '').includes(' - '), String(disparador?.textContent));
      const sinRango = await montar({ periodo: 'personal' });
      const vacio = sinRango.sombra.querySelector('.rango-disparador');
      expect('sin rango el disparador se marca como placeholder', vacio?.hasAttribute('data-vacio') === true, 'no esta marcado como vacio');
      expect('sin rango el disparador avisa que no hay rango', (vacio?.textContent ?? '').trim().length > 0, String(vacio?.textContent));
    },
  },
]);
