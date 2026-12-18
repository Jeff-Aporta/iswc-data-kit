// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// export-bar.test.ts — la barra que exporta el conjunto filtrado a CSV y a Excel.
//
//   W-EB-01  la barra pinta el rótulo, el filtro y los dos botones (CSV y Excel);
//   W-EB-02  exportar a CSV arma el archivo con la cabecera y las filas (en las columnas pedidas);
//   W-EB-03  exportar a Excel arma el XML de la hoja con las filas;
//   W-EB-04  el estado se avisa (preparando, luego listo) y se ve escrito;
//   W-EB-05  sin filas avisa que no hay nada que exportar y no baja ningún archivo;
//   W-EB-06  la descarga se dispara con el nombre del archivo.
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
await import(new URL('src/js/components/iswdt/data/export-bar.ts', raiz).href);

/** Las descargas que dispara la barra (el enlace con su nombre). */
const descargas: { nombre: string; href: string }[] = [];
URL.createObjectURL = () => 'blob:prueba-export-bar';
URL.revokeObjectURL = () => undefined;
dom.window.HTMLAnchorElement.prototype.click = function (): void {
  descargas.push({ nombre: this.getAttribute('download') ?? '', href: this.getAttribute('href') ?? '' });
};

/** El componente con su metodo publico de exportacion. */
type ExportBarEl = HTMLElement & { exportar: (formato: 'csv' | 'excel') => Promise<{ formato: string; filas: number; columnas: string[]; nombre: string; contenido: string; tamano: number }>; estadoExport: string; mensajeExport: string; };

/** El conjunto filtrado de la prueba: dos ventas con sus columnas. */
const FILAS = [
  { id: 'v1', cliente: 'Ana Torres', canal: 'pos', total: 120.5 },
  { id: 'v2', cliente: 'Luis Bongarí', canal: 'web', total: 80 },
];

/** Monta una barra con sus atributos y espera su primer pintado. */
async function montar(atributos: Record<string, string> = {}) {
  const el = dom.window.document.createElement('iswc-export-bar') as unknown as ExportBarEl;
  el.setAttribute('filas', JSON.stringify(FILAS));
  for (const [nombre, valor] of Object.entries(atributos)) el.setAttribute(nombre, valor);
  const estados: { estado: string; mensaje: string; formato: string; filas: number }[] = [];
  const exportados: { formato: string; filas: number; columnas: string[]; nombre: string; contenido: string }[] = [];
  el.addEventListener('iswc-export-bar-estado', (ev) => {
    estados.push((ev as CustomEvent<{ estado: string; mensaje: string; formato: string; filas: number }>).detail);
  });
  el.addEventListener('iswc-export-bar-export', (ev) => {
    exportados.push((ev as CustomEvent<{ formato: string; filas: number; columnas: string[]; nombre: string; contenido: string }>).detail);
  });
  dom.window.document.body.appendChild(el);
  await new Promise((r) => setTimeout(r, 0));
  const sombra = el.shadowRoot!;
  return {
    el,
    sombra,
    estados,
    exportados,
    texto: (selector: string) => (sombra.querySelector(selector)?.textContent ?? '').trim(),
  };
}

export default definirPruebas([
  {
    nombre: 'W-EB-01 la barra pinta el rotulo, el filtro y los dos botones',
    categoria: 'what',
    async correr({ expect }) {
      const { sombra, texto } = await montar({ titulo: 'Ventas', filtros: 'canal: punto de venta' });
      expect('el rotulo es el titulo de la barra', texto('.titulo') === 'Ventas', texto('.titulo'));
      expect('el filtro se ve a la vista', texto('.filtros') === 'canal: punto de venta', texto('.filtros'));
      const formatos = [...sombra.querySelectorAll('iswc-button')].map((b) => b.getAttribute('data-formato') ?? '');
      expect('hay un boton por formato', JSON.stringify(formatos) === JSON.stringify(['csv', 'excel']), JSON.stringify(formatos));
      expect('la barra es un grupo con su nombre', sombra.querySelector('.barra')?.getAttribute('role') === 'group' && sombra.querySelector('.barra')?.getAttribute('aria-label') === 'Ventas', sombra.querySelector('.barra')?.getAttribute('aria-label') ?? '');
      expect('el estado se anuncia a los lectores de pantalla', sombra.querySelector('.estado')?.getAttribute('role') === 'status' && sombra.querySelector('.estado')?.getAttribute('aria-live') === 'polite', sombra.querySelector('.estado')?.getAttribute('aria-live') ?? '');
    },
  },
  {
    nombre: 'W-EB-02 exportar a CSV arma el archivo con la cabecera y las filas',
    categoria: 'what',
    async correr({ expect }) {
      const { el, exportados } = await montar({ columnas: 'id,cliente,total' });
      const detalle = await el.exportar('csv');
      const lineas = detalle.contenido.replace(/^\uFEFF/, '').trim().split('\r\n');
      expect('la primera linea es la cabecera', lineas[0] === 'id,cliente,total', lineas[0] ?? '');
      expect('cada fila es una linea del conjunto', lineas.length === 3, String(lineas.length));
      expect('la primera fila lleva sus valores', lineas[1] === 'v1,Ana Torres,120.5', lineas[1] ?? '');
      expect('el archivo se llama como la barra', detalle.nombre === 'exportacion.csv', detalle.nombre);
      expect('el componente avisa del archivo', exportados.length === 1 && exportados[0]!.formato === 'csv', JSON.stringify(exportados));
    },
  },
  {
    nombre: 'W-EB-03 exportar a Excel arma el XML de la hoja con las filas',
    categoria: 'what',
    async correr({ expect }) {
      const { el } = await montar({ columnas: 'id,cliente,total', nombre: 'ventas' });
      const detalle = await el.exportar('excel');
      expect('el archivo es una hoja de Excel', detalle.contenido.includes('<Workbook') && detalle.contenido.includes('ss:Name="Datos"'), detalle.contenido.slice(0, 120));
      expect('la cabecera va en su fila', detalle.contenido.includes('<Row><Cell><Data ss:Type="String">id</Data></Cell>'), 'la cabecera');
      expect('los numeros van como numeros', detalle.contenido.includes('<Data ss:Type="Number">120.5</Data>'), 'el total');
      expect('el nombre lleva la extension de Excel', detalle.nombre === 'ventas.xls', detalle.nombre);
    },
  },
  {
    nombre: 'W-EB-04 el estado se avisa y se ve escrito',
    categoria: 'what',
    async correr({ expect }) {
      const { el, estados, texto } = await montar({ nombre: 'ventas' });
      expect('la barra empieza quieta', estados.length === 0, String(estados.length));
      await el.exportar('csv');
      expect('el estado se avisa dos veces (preparando y listo)', estados.length === 2, JSON.stringify(estados.map((e) => e.estado)));
      expect('el primero es preparando', estados[0]!.estado === 'preparando', estados[0]!.estado);
      expect('el segundo es listo', estados[1]!.estado === 'listo', estados[1]!.estado);
      expect('el aviso lleva las filas exportadas', estados[1]!.filas === 2 && estados[1]!.formato === 'csv', JSON.stringify(estados[1]));
      expect('el texto se ve escrito', texto('.estado').includes('ventas.csv') && texto('.estado').includes('2 filas'), texto('.estado'));
    },
  },
  {
    nombre: 'W-EB-05 sin filas avisa que no hay nada que exportar',
    categoria: 'what',
    async correr({ expect }) {
      const { el, estados, texto } = await montar({ filas: '[]' });
      const antes = descargas.length;
      const detalle = await el.exportar('csv');
      expect('el estado es el de sin filas', estados.length === 1 && estados[0]!.estado === 'vacio', JSON.stringify(estados.map((e) => e.estado)));
      expect('el texto lo dice', texto('.estado') === 'No hay filas para exportar', texto('.estado'));
      expect('no se baja ningun archivo', descargas.length === antes, String(descargas.length - antes));
      expect('no hay archivo que devolver', detalle.nombre === '' && detalle.filas === 0, JSON.stringify(detalle));
    },
  },
  {
    nombre: 'W-EB-06 la descarga se dispara con el nombre del archivo',
    categoria: 'what',
    async correr({ expect }) {
      const { el } = await montar({ nombre: 'ventas' });
      const antes = descargas.length;
      await el.exportar('csv');
      expect('se baja un archivo', descargas.length === antes + 1, String(descargas.length - antes));
      expect('con el nombre de la barra y su extension', descargas[descargas.length - 1]!.nombre === 'ventas.csv', descargas[descargas.length - 1]!.nombre);
    },
  },
]);
