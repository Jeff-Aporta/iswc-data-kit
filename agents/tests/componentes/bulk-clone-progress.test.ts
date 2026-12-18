// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// bulk-clone-progress.test.ts — la clonación masiva entre locales: el progreso y su historial.
//
//   W-BCP-01  el panel muestra la clonación en curso con su ruta, su avance y su porcentaje;
//   W-BCP-02  el historial muestra una fila por clonación, con su estado escrito;
//   W-BCP-03  elegir una clonación del historial avisa con su id y la pone en `actual`;
//   W-BCP-04  cancelar una clonación en curso avisa, y reintentar una con error tambien;
//   W-BCP-05  sin clonaciones lo dice (y no inventa cifras).
//
// El DOM se monta con jsdom (no hace falta navegador ni red): lo que se mira es lo QUE se ve.
import { JSDOM } from 'jsdom';
import { definirPruebas } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';

const raiz = new URL('../../../', import.meta.url);

// El DOM (jsdom) es el que define `HTMLElement`: el componente se importa con sus globals ya puestos.
const dom = new JSDOM('<!doctype html><body></body>', { pretendToBeVisual: true });
const globales = globalThis as unknown as Record<string, unknown>;
for (const clave of ['window', 'document', 'HTMLElement', 'Element', 'Node', 'NodeFilter', 'customElements', 'CustomEvent', 'Event', 'CSSStyleSheet', 'ShadowRoot', 'MutationObserver', 'requestAnimationFrame', 'getComputedStyle', 'navigator', 'DocumentFragment', 'KeyboardEvent', 'MouseEvent']) {
  if (dom.window[clave] !== undefined) globales[clave] = dom.window[clave];
}
await import(new URL('src/js/components/iswdt/data/bulk-clone-progress.ts', raiz).href);

/** El componente con sus datos (las clonaciones del historial). */
type ElProgreso = HTMLElement & { shadowRoot: ShadowRoot | null; actual: string; clonacionesDatos: { id: string; origen: string; destino: string; tipo: string; estado: string; total: number; completados: number; errores: number }[]; enCurso: { id: string; origen: string; destino: string; estado: string; total: number; completados: number } | null; };

/** Las clonaciones de la prueba: una en curso y tres mas en el historial. */
const CLONACIONES = JSON.stringify([
  { id: 'cl1', origen: 'Local Norte', destino: 'Local Sur', tipo: 'productos', estado: 'en-proceso', total: 120, completados: 78, errores: 2, fecha: '2026-12-11' },
  { id: 'cl2', origen: 'Local Norte', destino: 'Local Centro', tipo: 'proveedores', estado: 'completada', total: 30, completados: 30, errores: 0, fecha: '2026-12-10' },
  { id: 'cl3', origen: 'Local Sur', destino: 'Local Este', tipo: 'ingredientes', estado: 'error', total: 40, completados: 12, errores: 3, fecha: '2026-12-09' },
  { id: 'cl4', origen: 'Local Sur', destino: 'Local Oeste', tipo: 'productos', estado: 'pendiente', total: 10, completados: 0, errores: 0, fecha: '2026-12-12' },
]);

/** Monta el componente con sus datos y la espera pintada. */
async function montar(atributos: Record<string, string> = {}, clonaciones = CLONACIONES) {
  const el = dom.window.document.createElement('iswc-bulk-clone-progress') as ElProgreso;
  el.setAttribute('clonaciones', clonaciones);
  for (const [nombre, valor] of Object.entries(atributos)) el.setAttribute(nombre, valor);
  const eventos: { tipo: string; detalle: Record<string, unknown> }[] = [];
  for (const tipo of ['iswc-bulk-clone-progress-select', 'iswc-bulk-clone-progress-cancel', 'iswc-bulk-clone-progress-retry']) {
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

/** Pulsa un boton de accion de una fila del historial (por su indice dentro de la fila). */
async function pulsarFila(sombra: ShadowRoot, fila: number, boton: number): Promise<void> {
  const botones = [...(sombra.querySelectorAll('.fila')[fila]?.querySelectorAll('.accion') ?? [])];
  const elegido = botones[boton] as HTMLElement | undefined;
  elegido?.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true, composed: true }));
  await new Promise((r) => setTimeout(r, 0));
}

export default definirPruebas([
  {
    nombre: 'W-BCP-01 el panel muestra la clonación en curso con su ruta, su avance y su porcentaje',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { el, sombra, texto } = await montar();
      eq('la clonación en curso es la primera en proceso', el.enCurso?.id, 'cl1');
      expect('se ve la ruta del local de origen al de destino', texto('.actual-ruta').includes('Local Norte') && texto('.actual-ruta').includes('Local Sur'), texto('.actual-ruta'));
      expect('se ve el tipo de datos que se clona', texto('.actual-tipo').includes('Productos'), texto('.actual-tipo'));
      expect('se ve cuanto va de cuanto es', texto('.actual-cifras').includes('78 de 120'), texto('.actual-cifras'));
      expect('se ve el porcentaje', texto('.actual-cifras').includes('65%'), texto('.actual-cifras'));
      expect('se ve lo que falta', texto('.actual-cifras').includes('Faltan 42'), texto('.actual-cifras'));
      const barra = sombra.querySelector('.barra');
      eq('la barra lleva el porcentaje', barra?.getAttribute('value'), '65');
    },
  },
  {
    nombre: 'W-BCP-02 el historial muestra una fila por clonación, con su estado escrito',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { sombra } = await montar();
      const filas = [...sombra.querySelectorAll('.fila')];
      eq('hay una fila por clonación', filas.length, 4);
      const estados = filas.map((fila) => fila.getAttribute('data-estado'));
      expect('la clonación en curso lo dice', estados.includes('en-proceso'), JSON.stringify(estados));
      expect('la completada lo dice', estados.includes('completada'), JSON.stringify(estados));
      expect('la que fallo lo dice', estados.includes('error'), JSON.stringify(estados));
      expect('la pendiente lo dice', estados.includes('pendiente'), JSON.stringify(estados));
      const textos = filas.map((fila) => (fila.querySelector('.celda-estado')?.textContent ?? '').trim());
      expect('el estado se escribe (no solo el color)', textos.includes('En proceso') && textos.includes('Completada') && textos.includes('Con error') && textos.includes('Pendiente'), JSON.stringify(textos));
    },
  },
  {
    nombre: 'W-BCP-03 elegir una clonación del historial avisa con su id y la pone en `actual`',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { el, sombra, eventos } = await montar();
      await pulsarFila(sombra, 2, 0);
      const aviso = eventos.find((e) => e.tipo === 'iswc-bulk-clone-progress-select');
      expect('hubo el aviso', !!aviso, JSON.stringify(eventos));
      eq('el aviso lleva el id de la clonacion', aviso?.detalle.id, 'cl3');
      eq('el aviso lleva el local de origen', aviso?.detalle.origen, 'Local Sur');
      eq('el aviso lleva el estado', aviso?.detalle.estado, 'error');
      eq('la clonacion elegida queda en `actual`', el.actual, 'cl3');
    },
  },
  {
    nombre: 'W-BCP-04 cancelar una clonación en curso avisa, y reintentar una con error tambien',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { sombra, eventos } = await montar();
      await pulsarFila(sombra, 0, 1);
      const aviso = eventos.find((e) => e.tipo === 'iswc-bulk-clone-progress-cancel');
      expect('hubo el aviso de cancelar', !!aviso, JSON.stringify(eventos));
      eq('el aviso lleva el id', aviso?.detalle.id, 'cl1');
      eq('el aviso lleva cuanto va', aviso?.detalle.completados, 78);
      await pulsarFila(sombra, 2, 1);
      const aviso2 = eventos.find((e) => e.tipo === 'iswc-bulk-clone-progress-retry');
      expect('hubo el aviso de reintentar', !!aviso2, JSON.stringify(eventos));
      eq('el aviso lleva el id', aviso2?.detalle.id, 'cl3');
      eq('el aviso lleva el tipo de datos', aviso2?.detalle.tipo, 'ingredientes');
    },
  },
  {
    nombre: 'W-BCP-05 sin clonaciones lo dice (y no inventa cifras)',
    categoria: 'what',
    async correr({ expect, eq }) {
      const { el, texto } = await montar({}, '[]');
      eq('no hay clonacion en curso', el.enCurso, null);
      expect('lo dice', texto('.vacio').includes('No hay clonaciones'), texto('.vacio'));
      expect('no hay filas en el historial', el.shadowRoot?.querySelectorAll('.fila').length === 0, String(el.shadowRoot?.querySelectorAll('.fila').length));
    },
  },
]);
