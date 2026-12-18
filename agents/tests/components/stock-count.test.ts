// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// stock-count.test.ts — la toma de inventario: el conteo, la diferencia y el ajuste.
//
//   W-SC-01  la tabla muestra una linea por insumo, con su existencia;
//   W-SC-02  contar un insumo muestra la diferencia y su estado (contado, faltante o sobrante);
//   W-SC-03  el conteo avisa con el insumo, el conteo y la diferencia;
//   W-SC-04  generar el ajuste avisa con las lineas contadas y el resumen (faltantes, sobrantes y neta);
//   W-SC-05  generar el ajuste sin conteos avisa el motivo (`iswc-stock-count-error`).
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
await import(new URL('src/js/components/iswdt/data/stock-count.ts', raiz).href);

/** El componente con sus datos (las existencias de la bodega y los conteos ya tomados). */
type ElToma = HTMLElement & { shadowRoot: ShadowRoot | null; bodega: string; fecha: string; lineas: { id: string; nombre: string; unidad: string; existencia: number; conteo: number; diferencia: number; tipo: string }[]; lineasContadas: { id: string }[]; totalFaltante: number; totalSobrante: number; diferenciaNeta: number; };

/** Las existencias de la prueba (lo que hay en la bodega). */
const EXISTENCIAS = JSON.stringify([
  { id: 'in1', nombre: 'Harina', unidad: 'kg', cantidad: 20 },
  { id: 'in2', nombre: 'Azucar', unidad: 'kg', cantidad: 8 },
  { id: 'in3', nombre: 'Arroz', unidad: 'kg', cantidad: 25 },
]);

/** Los conteos que ya se habian tomado (el sal: 1 kg sobre 3 kg). */
const CONTEOS = JSON.stringify([{ id: 'in2', conteo: 1 }]);

/** Monta la toma con sus datos y la espera pintada. */
async function montar(atributos: Record<string, string> = {}, conteos = CONTEOS) {
  const el = dom.window.document.createElement('iswc-stock-count') as ElToma;
  el.setAttribute('existencias', EXISTENCIAS);
  el.setAttribute('conteos', conteos);
  el.setAttribute('bodega', 'Bodega central');
  el.setAttribute('fecha', '2026-12-11');
  for (const [nombre, valor] of Object.entries(atributos)) el.setAttribute(nombre, valor);
  const eventos: { tipo: string; detalle: Record<string, unknown> }[] = [];
  for (const tipo of ['iswc-stock-count-count', 'iswc-stock-count-adjust', 'iswc-stock-count-error']) {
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

/** Cuenta un insumo (como si el usuario escribiera el conteo). */
async function contar(el: ElToma, id: string, valor: string): Promise<void> {
  const fila = el.shadowRoot?.querySelectorAll('.linea') ?? [];
  const indice = el.lineas.findIndex((linea) => linea.id === id);
  const cell = fila[indice]?.querySelector('iswc-input');
  cell?.dispatchEvent(new dom.window.CustomEvent('iswc-input', { detail: { value: valor }, bubbles: true, composed: true }));
  await new Promise((r) => setTimeout(r, 0));
}

export default definirPruebas([
  {
    nombre: 'W-SC-01 la tabla muestra una linea por insumo, con su existencia',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { el, sombra, texto } = await montar();
      const filas = [...sombra.querySelectorAll('.linea')];
      eq('hay una linea por insumo', filas.length, 3);
      eq('el insumo esta en la tabla', texto('.celda-insumo').includes('Harina'), true);
      expect('se ve la existencia con su unidad', texto('.celda-existencia').includes('20 kg'), texto('.celda-existencia'));
      eq('las lineas tienen su existencia', el.lineas[0]?.existencia, 20);
      eq('el conteo que ven de fuera esta cargado', el.lineas[1]?.conteo, 1);
    },
  },
  {
    nombre: 'W-SC-02 contar un insumo muestra la diferencia y su estado',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { el, sombra } = await montar();
      await contar(el, 'in1', '18');
      eq('la diferencia es el conteo menos la existencia', el.lineas[0]?.diferencia, -2);
      eq('la linea esta en estado faltante', el.lineas[0]?.tipo, 'faltante');
      eq('la fila lo dice', sombra.querySelectorAll('.linea')[0]?.getAttribute('data-tipo'), 'faltante');
      expect('se ve la diferencia con su signo', (sombra.querySelectorAll('.linea')[0]?.querySelector('.celda-diferencia')?.textContent ?? '').includes('-2'), sombra.querySelectorAll('.linea')[0]?.querySelector('.celda-diferencia')?.textContent);
      await contar(el, 'in3', '30');
      eq('la linea que sobra esta en estado sobrante', el.lineas[2]?.tipo, 'sobrante');
      eq('su diferencia es positiva', el.lineas[2]?.diferencia, 5);
      await contar(el, 'in2', '8');
      eq('la linea contada igual esta en estado contado', el.lineas[1]?.tipo, 'contado');
      eq('su diferencia es cero', el.lineas[1]?.diferencia, 0);
    },
  },
  {
    nombre: 'W-SC-03 el conteo avisa con el insumo, el conteo y la diferencia',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { el, eventos } = await montar();
      await contar(el, 'in1', '18');
      const aviso = eventos.find((e) => e.tipo === 'iswc-stock-count-count');
      expect('hubo el aviso del conteo', !!aviso, JSON.stringify(eventos));
      eq('el aviso lleva el insumo', aviso?.detalle.insumo_id, 'in1');
      eq('el aviso lleva el nombre del insumo', aviso?.detalle.insumo, 'Harina');
      eq('el aviso lleva el conteo', aviso?.detalle.conteo, 18);
      eq('el aviso lleva la diferencia', aviso?.detalle.diferencia, -2);
    },
  },
  {
    nombre: 'W-SC-04 generar el ajuste avisa con las lineas contadas y el resumen',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { el, sombra, eventos } = await montar();
      await contar(el, 'in1', '18');
      await contar(el, 'in3', '30');
      const buttonControl = sombra.querySelector('.ajustar') as HTMLElement | null;
      buttonControl?.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true, composed: true }));
      await new Promise((r) => setTimeout(r, 0));
      const ajuste = eventos.find((e) => e.tipo === 'iswc-stock-count-adjust');
      expect('hubo el aviso del ajuste', !!ajuste, JSON.stringify(eventos));
      eq('el aviso lleva la bodega', ajuste?.detalle.bodega, 'Bodega central');
      eq('el aviso lleva la fecha', ajuste?.detalle.fecha, '2026-12-11');
      const lineas = ajuste?.detalle.lineas as { id: string; diferencia: number; tipo: string }[];
      eq('el ajuste lleva las lineas contadas', lineas.length, 3);
      eq('la diferencia neta es lo que sobra menos lo que falta', ajuste?.detalle.diferencia_neta, -4);
      eq('los faltantes se cuentan', ajuste?.detalle.faltantes, 2);
      eq('los sobrantes se cuentan', ajuste?.detalle.sobrantes, 1);
      eq('el resumen ve los faltantes', el.totalFaltante, 9);
      eq('el resumen ve los sobrantes', el.totalSobrante, 5);
    },
  },
  {
    nombre: 'W-SC-06 borrar el conteo devuelve la linea a sin contar',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { el } = await montar();
      eq('la linea venia contada', el.lineas[1]?.tipo, 'faltante');
      await contar(el, 'in2', '');
      eq('la linea vuelve a estar sin contar', el.lineas[1]?.tipo, 'sin-contar');
      eq('su diferencia se va', el.lineas[1]?.diferencia, 0);
      expect('no queda ninguna linea contada', el.lineasContadas.length === 0, String(el.lineasContadas.length));
    },
  },
  {
    nombre: 'W-SC-05 generar el ajuste sin conteos avisa el motivo',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { el, sombra, eventos, texto } = await montar({}, '[]');
      const buttonControl = sombra.querySelector('.ajustar') as HTMLElement | null;
      buttonControl?.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true, composed: true }));
      await new Promise((r) => setTimeout(r, 0));
      const error = eventos.find((e) => e.tipo === 'iswc-stock-count-error');
      expect('hubo el aviso del error', !!error, JSON.stringify(eventos));
      expect('el motivo dice que falta contar', (error?.detalle.motivo ?? '').length > 0, error?.detalle.motivo);
      eq('no se aviso del ajuste', eventos.filter((e) => e.tipo === 'iswc-stock-count-adjust').length, 0);
      expect('el error se ve', texto('.error').length > 0, texto('.error'));
    },
  },
]);
