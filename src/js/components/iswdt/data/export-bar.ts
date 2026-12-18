// @contexto INDICE.md · src/components/data/export-bar.md
import { emit, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { pedirTag } from '@jeff-aporta/iswc-base/core/pedir-tag.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { crearNodo as createNode } from '@jeff-aporta/iswc-base/core/dom.min.mjs';
import { atributosDe, PropsElement } from '@jeff-aporta/iswc-base/core/props-element.min.mjs';
import { ExportBarPropsSchema } from './schemas/export-bar.schemas.js';
import type { ExportBarEvents, ExportBarProps, ExportDetail, ExportState, ExportFormat } from './schemas/export-bar.schemas.js';
import css from 'iswc:css';

// Los botones viven en la LIB iswc-ui (protocolo 17): se piden por tag al loader, no se importan por ruta.
void Promise.all(['iswc-button'].map((tag) => pedirTag(tag)));

// Los textos del componente, en su propio diccionario (el del kit los resuelve por idioma).
registrarTerminos('es', {
  exportBarTitulo: 'Exportar',
  exportBarCsv: 'CSV',
  exportBarExcel: 'Excel',
  exportBarPreparando: 'Preparando la descarga…',
  exportBarListo: (formato: unknown, nombre: unknown, n: unknown) => `Listo: ${String(nombre)} (${String(n)} filas, ${String(formato).toUpperCase()})`,
  exportBarVacio: 'No hay filas para exportar',
  exportBarError: (motivo: unknown) => `No se pudo exportar: ${String(motivo)}`,
});

/**
 * <iswc-export-bar> — exporta el conjunto filtrado a CSV y a Excel y avisa del estado de la descarga.
 *
 *   <iswc-export-bar titulo="Ventas" filas='[{"id":"v1","total":10}]' nombre="ventas"></iswc-export-bar>
 *
 * El conjunto filtrado llega en `filas` (lo lee la app del DER del navegador y lo pasa aqui). La barra tiene un
 * boton por formato: cada uno arma el archivo, dispara la descarga y deja el estado escrito (preparando, listo,
 * sin filas o con error). Cada cambio de estado se avisa con `iswc-export-bar-estado` y el archivo preparado con
 * `iswc-export-bar-export`.
 *
 * CSS parts: base, titulo, filtros, acciones, boton, estado.
 * CSS custom properties: --iswc-export-bar-radius, --iswc-export-bar-border, --iswc-export-bar-gap.
 */

/** La extensión de cada formato. */
const EXTENSION: Record<ExportFormat, string> = { csv: 'csv', excel: 'xls' };

/** El tipo MIME de cada formato (el que va en el blob de la descarga). */
const MIME: Record<ExportFormat, string> = {
  csv: 'text/csv;charset=utf-8',
  excel: 'application/vnd.ms-excel;charset=utf-8',
};

/** El nombre de la hoja del XML de Excel. */
const HOJA = 'Datos';

/** El BOM del CSV: para que Excel respete el UTF-8. */
const BOM = '\uFEFF';

const INICIAL: ExportBarProps = {
  titulo: 'Exportar',
  filas: [],
  columnas: '',
  nombre: 'exportacion',
  filtros: '',
  descargar: true,
};

/** El texto de una celda: lo que se ve (los nulos van vacios). */
const textoDe = (valor: unknown): string => (valor === null || valor === undefined ? '' : String(valor));

/** Un valor de CSV: entre comillas si trae comilla, punto y coma o salto de linea. */
const celdaCsv = (valor: unknown): string => {
  const texto = textoDe(valor);
  if (!/[";\n\r]/.test(texto)) return texto;
  return `"${texto.replace(/"/g, '""')}"`;
};

/** El CSV del conjunto filtrado (con BOM, para que Excel respete el UTF-8). */
const csvDe = (columnas: string[], filas: Record<string, unknown>[]): string => {
  const lineas = [columnas.map((columna) => celdaCsv(columna)).join(',')];
  for (const fila of filas) lineas.push(columnas.map((columna) => celdaCsv(fila[columna])).join(','));
  return `${BOM}${lineas.join('\r\n')}\r\n`;
};

/** El texto de una cell de Excel, con sus entidades XML. */
const celdaXml = (valor: unknown): string =>
  textoDe(valor)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

/** El XML de Excel (SpreadsheetML): la hoja que Excel abre sin install nada. */
const excelDe = (columnas: string[], filas: Record<string, unknown>[]): string => {
  const celdas = (valores: unknown[]): string =>
    valores
      .map((valor) => {
        const numero = typeof valor === 'number' && Number.isFinite(valor);
        return `<Cell><Data ss:Type="${numero ? 'Number' : 'String'}">${celdaXml(numero ? valor : textoDe(valor))}</Data></Cell>`;
      })
      .join('');
  const encabezados = `<Row>${celdas(columnas)}</Row>`;
  const cuerpo = filas.map((fila) => `<Row>${celdas(columnas.map((columna) => fila[columna]))}</Row>`).join('');
  return `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
<Worksheet ss:Name="${HOJA}"><Table>${encabezados}${cuerpo}</Table></Worksheet>
</Workbook>`;
};

class IswcExportBar extends PropsElement<ExportBarProps> {
  static override tag = 'iswc-export-bar';
  static override css = css;
  static override observed = atributosDe(INICIAL);
  declare static events: ExportBarEvents;
  /** La raiz del shadow (donde vive la barra). */
  #raiz: ShadowRoot;
  /** Los nodos pintados (se actualizan, no se rehacen: el foco no se pierde). */
  #controles: { barra?: HTMLElement; titulo?: HTMLElement; huecos?: HTMLSlotElement; filtros?: HTMLElement; estado?: HTMLElement; botones: HTMLElement[] } = { botones: [] };
  /** El estado de la ultima exportacion. */
  #estado: ExportState = 'inactivo';
  /** El texto que se ve (el del estado). */
  #mensaje = '';
  /** La firma del conjunto filtrado (para saber cuando cambian las filas). */
  #firma = '';

  constructor() {
    super(INICIAL, ExportBarPropsSchema.partial());
    this.#raiz = this.shadowRoot!;
    this.#construir();
  }

  /** El estado de la ultima exportacion (`inactivo`, `preparando`, `listo`, `vacio` o `error`). */
  get estadoExport(): ExportState {
    return this.#estado;
  }

  /** El texto visible del estado. */
  get mensajeExport(): string {
    return this.#mensaje;
  }

  protected override pintar(): void {
    const { titulo, filtros } = this.props;
    this.#controles.barra?.setAttribute('aria-label', titulo || this.t('exportBarTitulo'));
    const hueco = this.#controles.huecos;
    if (hueco && hueco.assignedNodes().length === 0) hueco.textContent = titulo || this.t('exportBarTitulo');
    if (this.#controles.filtros) {
      this.#controles.filtros.textContent = filtros;
      this.#controles.filtros.hidden = filtros === '';
    }
    this.estado('filtros', filtros !== '');
    const firma = JSON.stringify([this.props.columnas, this.props.filas]);
    if (firma !== this.#firma) {
      this.#firma = firma;
      this.#reinicia();
    }
  }

  /** La barra: el rotulo, los filtros, los dos botones y el estado. */
  #construir(): void {
    const barra = createNode('div', { class: 'barra', part: 'base', role: 'group' });
    this.#controles.barra = barra;

    const titulo = createNode('span', { class: 'titulo', part: 'titulo' });
    const hueco = createNode('slot', { name: 'label' });
    titulo.appendChild(hueco);
    this.#controles.titulo = titulo;
    this.#controles.huecos = hueco as HTMLSlotElement;
    barra.appendChild(titulo);

    const filtros = createNode('span', { class: 'filtros', part: 'filtros' });
    this.#controles.filtros = filtros;
    barra.appendChild(filtros);

    const actions = createNode('span', { class: 'actions', part: 'actions' });
    for (const formato of ['csv', 'excel'] as ExportFormat[]) {
      const buttonControl = createNode(
        'iswc-button',
        { class: 'buttonControl', part: 'buttonControl', 'data-formato': formato, variant: 'soft', color: 'neutral' },
        this.t(formato === 'csv' ? 'exportBarCsv' : 'exportBarExcel'),
      );
      buttonControl.addEventListener('click', () => void this.exportar(formato));
      this.#controles.botones.push(buttonControl);
      actions.appendChild(buttonControl);
    }
    barra.appendChild(actions);

    const estado = createNode('p', { class: 'estado', part: 'estado', role: 'status', 'aria-live': 'polite' });
    this.#controles.estado = estado;
    barra.appendChild(estado);

    this.#raiz.replaceChildren(barra);
  }

  /** Las columnas de la exportacion: las pedidas o, si no, las que traen las filas. */
  #columnas(): string[] {
    const pedidas = this.props.columnas
      .split(',')
      .map((columna) => columna.trim())
      .filter((columna) => columna !== '');
    if (pedidas.length) return pedidas;
    const claves: string[] = [];
    for (const fila of this.props.filas) {
      for (const clave of Object.keys(fila)) {
        if (!claves.includes(clave)) claves.push(clave);
      }
    }
    return claves;
  }

  /** El nombre del archivo: el de la barra con la extension del formato. */
  #nombreDe(formato: ExportFormat): string {
    const base = this.props.nombre.trim() || 'exportacion';
    const limpio = base.replace(/[\\/:*?"<>|]+/g, '-');
    return `${limpio}.${EXTENSION[formato]}`;
  }

  /** Exporta el conjunto filtrado: arma el archivo, lo descarga y avisa del estado. */
  async exportar(formato: ExportFormat): Promise<ExportDetail> {
    const filas = this.props.filas;
    const columnas = this.#columnas();
    if (!filas.length) {
      this.#avanza('vacio', this.t('exportBarVacio'), formato, 0);
      return { formato, filas: 0, columnas, nombre: '', contenido: '', tamano: 0 };
    }
    this.#avanza('preparando', this.t('exportBarPreparando'), formato, filas.length);
    try {
      const contenido = formato === 'csv' ? csvDe(columnas, filas) : excelDe(columnas, filas);
      const nombre = this.#nombreDe(formato);
      if (this.props.descargar) this.#descarga(contenido, nombre, formato);
      const detalle: ExportDetail = { formato, filas: filas.length, columnas, nombre, contenido, tamano: contenido.length };
      this.#avanza('listo', this.t('exportBarListo', formato, nombre, filas.length), formato, filas.length);
      emit(this, 'iswc-export-bar-export', detalle);
      return detalle;
    } catch (error) {
      const motivo = error instanceof Error ? error.message : String(error);
      this.#avanza('error', this.t('exportBarError', motivo), formato, filas.length);
      return { formato, filas: 0, columnas, nombre: '', contenido: '', tamano: 0, error: motivo };
    }
  }

  /** La descarga del navegador: el blob, el renderLink y su clic. */
  #descarga(contenido: string, nombre: string, formato: ExportFormat): void {
    if (typeof URL.createObjectURL !== 'function') throw new Error('el navegador no puede create el archivo');
    const blob = new Blob([contenido], { type: MIME[formato] });
    const url = URL.createObjectURL(blob);
    const ancla = createNode('a', { href: url, download: nombre, rel: 'noopener' });
    document.body.appendChild(ancla);
    ancla.click();
    ancla.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  /** Cambia el estado, lo escribe y lo avisa. */
  #avanza(estado: ExportState, mensaje: string, formato: ExportFormat, filas: number): void {
    this.#estado = estado;
    this.#mensaje = mensaje;
    if (this.#controles.estado) this.#controles.estado.textContent = mensaje;
    this.estado('preparando', estado === 'preparando');
    this.estado('listo', estado === 'listo');
    this.estado('vacio', estado === 'vacio');
    this.estado('error', estado === 'error');
    emit(this, 'iswc-export-bar-estado', { estado, mensaje, formato, filas });
  }

  /** Vuelve al estado inicial (sin avisar): el conjunto filtrado cambio. */
  #reinicia(): void {
    this.#estado = 'inactivo';
    this.#mensaje = '';
    if (this.#controles.estado) this.#controles.estado.textContent = '';
    this.estado('preparando', false);
    this.estado('listo', false);
    this.estado('vacio', false);
    this.estado('error', false);
  }
}

define(IswcExportBar, 'IswcExportBar');
