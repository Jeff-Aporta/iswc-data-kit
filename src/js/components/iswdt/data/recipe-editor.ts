// @contexto INDICE.md · src/components/data/recipe-editor.md
import { define, emit } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, state, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { formato, registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { pedirTag } from '@jeff-aporta/iswc-base/core/pedir-tag.min.mjs';
import type { Escandallo, InsumoCatalogo, Linea, RecipeEditorEventos } from './schemas/recipe-editor.schemas.js';
import { CatalogoInsumosSchema, LineasEscandalloSchema } from './schemas/recipe-editor.schemas.js';
import css from 'iswc:css';

// Los controles viven en la LIB iswc-ui (protocolo 17): se piden por tag al loader, no se importan por ruta.
void Promise.all(['iswc-input', 'iswc-select', 'iswc-option', 'iswc-button', 'iswc-icon'].map((t) => pedirTag(t)));

// Los textos del componente, en su propio diccionario (el del kit los resuelve por idioma).
registrarTerminos('es', {
  recipeEditorRendimiento: 'Rendimiento',
  recipeEditorPrecioVenta: 'Precio de venta',
  recipeEditorInsumo: 'Insumo',
  recipeEditorCantidad: 'Cantidad',
  recipeEditorUnidad: 'Unidad',
  recipeEditorCostoUnitario: 'Costo unitario',
  recipeEditorSubtotal: 'Subtotal',
  recipeEditorAcciones: 'Acciones',
  recipeEditorTitulo: 'Escandallo de la receta',
  recipeEditorVacio: 'La receta todavía no tiene insumos',
  recipeEditorAgregar: 'Agregar insumo',
  recipeEditorAgregarBoton: 'Agregar',
  recipeEditorQuitar: 'Quitar el insumo del escandallo',
  recipeEditorCostoTotal: 'Costo total',
  recipeEditorCostoPorcion: 'Costo por porción',
  recipeEditorMargen: 'Margen',
  recipeEditorPorciones: 'porciones',
  recipeEditorSinPrecio: 'Sin precio de venta no hay margen',
  recipeEditorMargenNegativo: 'El margen es negativo: el plato se vende por debajo del costo',
  recipeEditorGuardar: 'Guardar escandallo',
  recipeEditorAnunciado: (costo: unknown, porcion: unknown, margen: unknown) => `Costo total ${String(costo)}, costo por porción ${String(porcion)}, margen ${String(margen)}`,
});

/** Los decimales con los que se ve el dinero (dos: los centimos). */
const DECIMALES_DINERO = 2;
/** Los decimales con los que se ve el porcentaje del margen (uno: basta para leerlo). */
const DECIMALES_PORCENTAJE = 1;

/**
 * <iswc-recipe-editor> — el escandallo de una receta: los insumos, el rendimiento, el costo y el margen.
 *
 *   <iswc-recipe-editor
 *     items='[{"id":"r1","insumo_id":"harina","nombre":"Harina","unidad":"g","cantidad":500,"costo_unitario":0.004}]'
 *     insumos='[{"id":"harina","nombre":"Harina","unidad":"g","costo_unitario":0.004}]'
 *     rendimiento="12" rendimiento-label="porciones" precio-venta="3.50" moneda="$">
 *   </iswc-recipe-editor>
 *
 * El `costo_unitario` de un insumo es el costo de UNA unidad del insumo (la misma unidad de la linea), de
 * modo que el subtotal de la linea es `cantidad x costo_unitario`. El rendimiento son las porciones que
 * rinde la receta: el costo porporcion es el costo total dividido por el rendimiento.
 *
 * Atributos <iswc-recipe-editor>
 *   items              string  — las lineas del escandallo (JSON: id, insumo_id, nombre, unidad, cantidad, costo_unitario).
 *   insumos            string  — el catalogo de insumos que se puede agregar (JSON: id, nombre, unidad, costo_unitario).
 *   rendimiento        number  — las porciones que rinde la receta (0 = la receta no rinde).
 *   rendimiento-label  string  — que rinde la receta ("porciones", "servicios").
 *   precio-venta       number  — el precio de venta del plato (0 = sin precio: no hay margen).
 *   moneda             string  — el simbolo de la moneda (para mostrar los importes).
 *
 * Eventos
 *   iswc-recipe-change  detail: { lineas, rendimiento, precioVenta, costoTotal, costoPorcion, margen, margenPorcentaje }
 *   iswc-recipe-save    detail: el mismo escandallo (el que se guarda).
 */
class IswcRecipeEditor extends IswcReactive {
  static override tag = 'iswc-recipe-editor';
  static override css = css;
  static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };
  static override deps = ['iswc-button', 'iswc-icon'];
  declare static events: RecipeEditorEventos;

  /** Las lineas del escandallo (JSON). */
  @prop() accessor items = '';
  /** El catalogo de insumos que se puede agregar (JSON). */
  @prop() accessor insumos = '';
  /** Las porciones que rinde la receta (0 = la receta no rinde). */
  @prop({ type: 'num' }) accessor rendimiento = 0;
  /** Que rinde la receta ("porciones", "servicios"). */
  @prop() accessor rendimientoLabel = '';
  /** El precio de venta del plato (0 = sin precio: no hay margen). */
  @prop({ type: 'num' }) accessor precioVenta = 0;
  /** El simbolo de la moneda. */
  @prop() accessor moneda = '$';
  /** Las lineas que se editan (el estado vivo del escandallo). */
  @state() accessor lineas: Linea[] = [];
  /** El insumo elegido en el desplegable de "agregar". */
  @state() accessor seleccion = '';

  /** Cache de las lineas ya parseadas (la lista solo se vuelve a leer si cambia el atributo). */
  #claveItems = '';
  #lineasCache: Linea[] = [];
  /** Cache del catalogo ya parseado (la lista solo se vuelve a leer si cambia el atributo). */
  #claveInsumos = '';
  #insumosCache: InsumoCatalogo[] = [];

  override connectedCallback(): void {
    super.connectedCallback();
    this.#cargar();
    this.#avisa();
  }

  /** Cambiaron las lineas o el catalogo: se vuelven a leer (y no se avisa: todavia no cambio nada). */
  @watch(['items', 'insumos'])
  alCambiarDatos(): void {
    this.#cargar();
  }

  /** El costo total del escandallo (la suma de los subtotales). */
  get costoTotal(): number {
    return this.lineas.reduce((total, linea) => total + linea.cantidad * linea.costo_unitario, 0);
  }

  /** El costo de una porcion (el costo total dividido por el rendimiento); 0 si la receta no rinde. */
  get costoPorcion(): number {
    if (!(this.rendimiento > 0)) return 0;
    return this.costoTotal / this.rendimiento;
  }

  /** El margen por porcion (el precio de venta menos el costo); 0 si no hay precio de venta. */
  get margen(): number {
    if (!(this.precioVenta > 0)) return 0;
    return this.precioVenta - this.costoPorcion;
  }

  /** El margen en porcentaje del precio de venta; 0 si no hay precio de venta. */
  get margenPorcentaje(): number {
    if (!(this.precioVenta > 0)) return 0;
    return (this.margen / this.precioVenta) * 100;
  }

  /** El escandallo completo (lo que viaja en los eventos). */
  get escandallo(): Escandallo {
    return {
      lineas: this.lineas.map((linea) => ({ ...linea })),
      rendimiento: this.rendimiento,
      precioVenta: this.precioVenta,
      costoTotal: this.costoTotal,
      costoPorcion: this.costoPorcion,
      margen: this.margen,
      margenPorcentaje: this.margenPorcentaje,
    };
  }

  /** El escandallo como JSON (lo que se guarda). */
  get escandalloJson(): string {
    return JSON.stringify(this.escandallo);
  }

  override render() {
    const lineas = this.lineas;
    const disponibles = this.#disponibles();
    const etiquetaRendimiento = this.rendimientoLabel || this.t('recipeEditorPorciones');
    return html`<div class="base" part="base">
      <div class="cabecera" part="cabecera">
        <iswc-input
          class="campo"
          part="campo"
          type="number"
          inputmode="numeric"
          min="0"
          label=${this.t('recipeEditorRendimiento')}
          hint=${etiquetaRendimiento}
          value=${this.#numero(this.rendimiento)}
          @iswc-input=${this.#alEscribirRendimiento}
        ></iswc-input>
        <iswc-input
          class="campo"
          part="campo"
          type="number"
          inputmode="decimal"
          min="0"
          step="0.01"
          label=${this.t('recipeEditorPrecioVenta')}
          prefix=${this.moneda}
          value=${this.#numero(this.precioVenta)}
          @iswc-input=${this.#alEscribirPrecio}
        ></iswc-input>
      </div>
      <table class="escandallo" part="escandallo">
        <caption class="titulo" part="titulo">${this.t('recipeEditorTitulo')}</caption>
        <thead>
          <tr>
            <th scope="col">${this.t('recipeEditorInsumo')}</th>
            <th scope="col">${this.t('recipeEditorCantidad')}</th>
            <th scope="col">${this.t('recipeEditorUnidad')}</th>
            <th scope="col">${this.t('recipeEditorCostoUnitario')}</th>
            <th scope="col">${this.t('recipeEditorSubtotal')}</th>
            <th scope="col"><span class="sr">${this.t('recipeEditorAcciones')}</span></th>
          </tr>
        </thead>
        <tbody>
          ${repetir(lineas, (linea) => linea.id, (linea) => html`<tr part="fila">
            <td class="celda insumo" part="celda">${linea.nombre}</td>
            <td class="celda" part="celda">
              <iswc-input
                class="celda-campo"
                part="entrada"
                type="number"
                inputmode="decimal"
                min="0"
                step="0.01"
                data-item=${linea.id}
                data-campo="cantidad"
                aria-label=${this.t('recipeEditorCantidad')}
                value=${this.#numero(linea.cantidad)}
                @iswc-input=${this.#alEscribirCampo}
              ></iswc-input>
            </td>
            <td class="celda unidad" part="celda">${linea.unidad}</td>
            <td class="celda" part="celda">
              <iswc-input
                class="celda-campo"
                part="entrada"
                type="number"
                inputmode="decimal"
                min="0"
                step="0.001"
                data-item=${linea.id}
                data-campo="costo"
                aria-label=${this.t('recipeEditorCostoUnitario')}
                value=${this.#numero(linea.costo_unitario)}
                @iswc-input=${this.#alEscribirCampo}
              ></iswc-input>
            </td>
            <td class="celda subtotal" part="subtotal">${this.#dinero(linea.cantidad * linea.costo_unitario)}</td>
            <td class="celda accion" part="celda">
              <iswc-button
                class="quitar"
                part="quitar"
                variant="soft"
                color="neutral"
                padding="square"
                data-item=${linea.id}
                aria-label=${this.t('recipeEditorQuitar')}
                title=${this.t('recipeEditorQuitar')}
                @click=${this.#alQuitar}
              >
                <iswc-icon slot="start" icon="mdi:close" aria-hidden="true"></iswc-icon>
              </iswc-button>
            </td>
          </tr>`)}
        </tbody>
      </table>
      <p class="vacio" part="vacio" ?hidden=${lineas.length > 0}>${this.t('recipeEditorVacio')}</p>
      <div class="agregar" part="agregar">
        <iswc-select
          class="campo"
          part="campo"
          label=${this.t('recipeEditorAgregar')}
          value=${this.seleccion}
          @iswc-change=${this.#alElegirInsumo}
        >
          ${repetir(disponibles, (insumo) => insumo.id, (insumo) => html`<iswc-option value=${insumo.id}>${insumo.nombre}</iswc-option>`)}
        </iswc-select>
        <iswc-button
          class="agregar-boton"
          part="agregar-boton"
          variant="soft"
          color="neutral"
          ?disabled=${!this.seleccion}
          @click=${this.#alAgregar}
        >
          <iswc-icon slot="start" icon="mdi:plus" aria-hidden="true"></iswc-icon>
          ${this.t('recipeEditorAgregarBoton')}
        </iswc-button>
      </div>
      <dl class="resumen" part="resumen">
        <div class="resumen-fila" part="resumen-fila">
          <dt>${this.t('recipeEditorCostoTotal')}</dt>
          <dd part="costo-total">${this.#dinero(this.costoTotal)}</dd>
        </div>
        <div class="resumen-fila" part="resumen-fila">
          <dt>${this.t('recipeEditorCostoPorcion')}</dt>
          <dd part="costo-porcion">${this.#dinero(this.costoPorcion)}</dd>
        </div>
        <div class="resumen-fila" part="resumen-fila">
          <dt>${this.t('recipeEditorMargen')}</dt>
          <dd part="margen">${this.#dinero(this.margen)} (${this.#porcentaje(this.margenPorcentaje)} %)</dd>
        </div>
      </dl>
      <p class="aviso" part="aviso" ?hidden=${!(this.precioVenta > 0)}>${this.t('recipeEditorSinPrecio')}</p>
      <p class="aviso" part="aviso" ?hidden=${this.margen >= 0}>${this.t('recipeEditorMargenNegativo')}</p>
      <div class="acciones" part="acciones">
        <iswc-button class="guardar" part="guardar" variant="solid" color="primary" @click=${this.#alGuardar}>
          <iswc-icon slot="start" icon="mdi:content-save-outline" aria-hidden="true"></iswc-icon>
          ${this.t('recipeEditorGuardar')}
        </iswc-button>
      </div>
      <span class="sr" part="anuncio" aria-live="polite" aria-atomic="true">
        ${this.t('recipeEditorAnunciado', this.#dinero(this.costoTotal), this.#dinero(this.costoPorcion), this.#dinero(this.margen))}
      </span>
    </div>`;
  }

  /** Tras cada pintado: los estados del escandallo. */
  override actualizado(): void {
    this.estado('empty', this.lineas.length === 0);
    this.estado('negativo', this.margen < 0);
  }

  /** Lee las lineas y el catalogo (los valida el esquema; algo malo se trata como lista vacia). */
  #cargar(): void {
    this.lineas = this.#lineas();
    this.#catalogo();
  }

  /** Las lineas del escandallo (con su id siempre puesto: la lista repetida lo usa de clave). */
  #lineas(): Linea[] {
    if (this.#claveItems === this.items) return this.#lineasCache;
    this.#claveItems = this.items;
    const parseo = LineasEscandalloSchema.safeParse(this.#parsea(this.items));
    const lineas = parseo.success ? parseo.data : [];
    this.#lineasCache = lineas.map((linea, indice) => ({
      ...linea,
      id: linea.id || linea.insumo_id || `linea-${indice}`,
    }));
    return this.#lineasCache;
  }

  /** El catalogo de insumos (con su id siempre puesto). */
  #catalogo(): InsumoCatalogo[] {
    if (this.#claveInsumos === this.insumos) return this.#insumosCache;
    this.#claveInsumos = this.insumos;
    const parseo = CatalogoInsumosSchema.safeParse(this.#parsea(this.insumos));
    this.#insumosCache = parseo.success ? parseo.data : [];
    return this.#insumosCache;
  }

  /** Parsea el JSON de un atributo (o devuelve una lista vacia si no es valido). */
  #parsea(texto: string): unknown {
    if (!texto) return [];
    try {
      return JSON.parse(texto);
    } catch {
      return [];
    }
  }

  /** Los insumos del catalogo que todavia no estan en el escandallo. */
  #disponibles(): InsumoCatalogo[] {
    const usados = new Set(this.lineas.map((linea) => linea.insumo_id).filter(Boolean));
    return this.#catalogo().filter((insumo) => !usados.has(insumo.id));
  }

  /** El usuario escribe el rendimiento. */
  #alEscribirRendimiento = (evento: Event): void => {
    const valor = Number((evento as CustomEvent<{ value?: string }>).detail?.value ?? '');
    if (!Number.isFinite(valor)) return;
    this.rendimiento = valor;
    this.#avisa();
  };

  /** El usuario escribe el precio de venta. */
  #alEscribirPrecio = (evento: Event): void => {
    const valor = Number((evento as CustomEvent<{ value?: string }>).detail?.value ?? '');
    if (!Number.isFinite(valor)) return;
    this.precioVenta = valor;
    this.#avisa();
  };

  /** El usuario escribe en un campo de una linea (la cantidad o el costo unitario). */
  #alEscribirCampo = (evento: Event): void => {
    const id = this.#idDelCampo(evento);
    const valor = Number((evento as CustomEvent<{ value?: string }>).detail?.value ?? '');
    if (!id || !Number.isFinite(valor)) return;
    if (this.#campoDelCampo(evento) === 'costo') this.#cambia(id, 'costo_unitario', valor);
    else this.#cambia(id, 'cantidad', valor);
  };

  /** El id de la linea a la que pertenece el campo (lo lleva el atributo `data-item`). */
  #idDelCampo(evento: Event): string {
    const campo = evento.target as HTMLElement | null;
    return campo?.getAttribute('data-item') ?? '';
  }

  /** Que campo es el del evento (la cantidad o el costo unitario; lo lleva `data-campo`). */
  #campoDelCampo(evento: Event): string {
    const campo = evento.target as HTMLElement | null;
    return campo?.getAttribute('data-campo') ?? 'cantidad';
  }

  /** Cambia un valor de una linea del escandallo (y avisa). */
  #cambia(id: string, campo: 'cantidad' | 'costo_unitario', valor: number): void {
    this.lineas = this.lineas.map((linea) => (linea.id === id ? { ...linea, [campo]: valor } : linea));
    this.#avisa();
  }

  /** El usuario quita un insumo del escandallo. */
  #alQuitar = (evento: Event): void => {
    const id = this.#idDelCampo(evento);
    if (!id) return;
    this.lineas = this.lineas.filter((linea) => linea.id !== id);
    this.#avisa();
  };

  /** El usuario elige el insumo que va a agregar. */
  #alElegirInsumo = (evento: Event): void => {
    this.seleccion = String((evento as CustomEvent<{ value?: string }>).detail?.value ?? '');
  };

  /** El usuario agrega el insumo elegido al escandallo. */
  #alAgregar = (): void => {
    const insumo = this.#catalogo().find((i) => i.id === this.seleccion);
    if (!insumo) return;
    const linea: Linea = {
      id: insumo.id,
      insumo_id: insumo.id,
      nombre: insumo.nombre,
      unidad: insumo.unidad,
      cantidad: 0,
      costo_unitario: insumo.costo_unitario,
    };
    this.lineas = [...this.lineas, linea];
    this.seleccion = '';
    this.#avisa();
  };

  /** El usuario guarda el escandallo. */
  #alGuardar = (): void => {
    emit(this, 'iswc-recipe-save', this.escandallo);
  };

  /** Avisa del cambio del escandallo (quien lo escucha guarda el dato). */
  #avisa(): void {
    emit(this, 'iswc-recipe-change', this.escandallo);
  }

  /** El numero tal como va en un campo de formulario (punto decimal, sin separadores). */
  #numero(valor: number): string {
    if (!Number.isFinite(valor)) return '';
    return String(Number(valor.toFixed(DECIMALES_DINERO + 2)));
  }

  /** El importe como se lee (con el simbolo de la moneda delante). */
  #dinero(valor: number): string {
    if (!Number.isFinite(valor)) return '';
    const texto = formato('number', this.locale, {
      minimumFractionDigits: DECIMALES_DINERO,
      maximumFractionDigits: DECIMALES_DINERO,
    }).format(valor);
    return `${this.moneda} ${texto}`;
  }

  /** El porcentaje como se lee (con un decimal). */
  #porcentaje(valor: number): string {
    if (!Number.isFinite(valor)) return '';
    return formato('number', this.locale, {
      minimumFractionDigits: 0,
      maximumFractionDigits: DECIMALES_PORCENTAJE,
    }).format(valor);
  }
}

define(IswcRecipeEditor);
