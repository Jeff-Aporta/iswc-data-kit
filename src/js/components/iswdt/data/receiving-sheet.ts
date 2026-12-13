// @contexto INDICE.md · src/components/data/receiving-sheet.md
import { define, emit } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, state } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { pedirTag } from '@jeff-aporta/iswc-base/core/pedir-tag.min.mjs';
import type { LineaFactura, ReceivingSheetEventos, Reparto, StockIngresado } from './schemas/receiving-sheet.schemas.js';
import { LineasFacturaSchema, RepartosSchema, StockIngresadoSchema } from './schemas/receiving-sheet.schemas.js';
import type { Bodega, Stock } from './schemas/warehouse-tree.schemas.js';
import { BodegasSchema, StockSchemaLista } from './schemas/warehouse-tree.schemas.js';
import type { ZodType } from 'zod';
import css from 'iswc:css';

// Los controles viven en la LIB iswc-ui (protocolo 17): se piden por tag al loader, no se importan por ruta.
void Promise.all(['iswc-input', 'iswc-select', 'iswc-option', 'iswc-button', 'iswc-icon'].map((t) => pedirTag(t)));

// Los textos del componente, en su propio diccionario (el del kit los resuelve por idioma).
registrarTerminos('es', {
  receivingSheetTitle: 'Ingreso de mercadería',
  receivingSheetSupplier: 'Proveedor',
  receivingSheetNumber: 'Factura',
  receivingSheetDate: 'Fecha',
  receivingSheetItem: 'Insumo',
  receivingSheetAmount: 'Cantidad',
  receivingSheetPrice: 'Precio unitario',
  receivingSheetWarehouse: 'Bodega',
  receivingSheetAssigned: 'Repartido',
  receivingSheetPending: 'Falta',
  receivingSheetAssign: 'Asignar',
  receivingSheetRemove: (n: unknown, b: unknown) => `Quitar ${String(n)} de ${String(b)}`,
  receivingSheetClear: 'Vaciar el reparto',
  receivingSheetRegister: 'Registrar ingreso',
  receivingSheetLinesTitle: 'Líneas de la factura',
  receivingSheetDistributionTitle: 'Reparto entre bodegas',
  receivingSheetStockTitle: 'Stock después del ingreso',
  receivingSheetEmptyLines: 'La factura no tiene líneas',
  receivingSheetEmptyDistribution: 'Todavía no has repartido ninguna línea',
  receivingSheetEmptyStock: 'No hay existencias que actualizar',
  receivingSheetBefore: 'Antes',
  receivingSheetIn: 'Entra',
  receivingSheetAfter: 'Después',
  receivingSheetTotal: 'Total',
  receivingSheetNoWarehouse: 'Elige la bodega que recibe la línea',
  receivingSheetNoAmount: 'La cantidad a repartir debe ser mayor que cero',
  receivingSheetTooMuch: 'La cantidad supera lo que falta por repartir',
  receivingSheetPendingLines: (n: unknown) => `Hay ${String(n)} líneas sin repartir por completo`,
  receivingSheetNoLines: 'La factura no tiene líneas',
  receivingSheetRegistered: (n: unknown, b: unknown) => `Ingreso registrado: ${String(n)} líneas en ${String(b)} bodegas`,
  receivingSheetAssignedLine: (n: unknown, b: unknown) => `${String(n)} a ${String(b)}`,
});

/** El numero de decimales con los que se ven las cantidades. */
const DECIMALES = 2;

/** La fecha de hoy (AAAA-MM-DD, la hora local). */
const hoy = (): string => {
  const ahora = new Date();
  const mes = String(ahora.getMonth() + 1).padStart(2, '0');
  const dia = String(ahora.getDate()).padStart(2, '0');
  return `${String(ahora.getFullYear())}-${mes}-${dia}`;
};

/** La diferencia entre dos numeros, sin el ruido de los flotantes. */
const EPSILON = 0.000001;

/**
 * <iswc-receiving-sheet> — el ingreso de una factura o de la mercaderia: reparte las lineas entre bodegas
 * y actualiza el stock.
 *
 *   <iswc-receiving-sheet
 *     lineas='[{"id":"l1","insumo_id":"h","insumo":"Harina","cantidad":20,"unidad":"kg","precio":3500}]'
 *     bodegas='[{"id":"b1","nombre":"Bodega central"}]'
 *     stock='[{"id":"s1","bodega_id":"b1","insumo_id":"h","insumo":"Harina","cantidad":10,"unidad":"kg","minimo":5}]'
 *     proveedor="Distribuidora del Norte"
 *     numero="F-001">
 *   </iswc-receiving-sheet>
 *
 * Cada linea se reparte entre las bodegas: se elige la bodega y la cantidad que entra en ella. Cuando todas las
 * lineas estan repartidas, el componente calcula el stock de cada bodega y avisa con `iswc-receiving-sheet-receive`
 * (el reparto y el stock despues del ingreso): quien lo escucha lo guarda en la base de datos (el motor de
 * navegador de DER).
 *
 * Atributos <iswc-receiving-sheet>
 *   lineas     string  — las lineas de la factura (JSON: id, insumo_id, insumo, cantidad, unidad, precio).
 *   bodegas    string  — las bodegas (JSON: id, nombre, padre, orden, tipo, activo).
 *   stock      string  — las existencias (JSON: id, bodega_id, insumo_id, insumo, cantidad, unidad, minimo).
 *   proveedor  string  — el proveedor del ingreso.
 *   numero     string  — el numero de la factura.
 *   fecha      string  — la fecha del ingreso (AAAA-MM-DD).
 *   moneda     string  — el simbolo de la moneda del total.
 *
 * Eventos
 *   iswc-receiving-sheet-receive  detail: { proveedor, numero, fecha, total, lineas, reparto, stock }
 *   iswc-receiving-sheet-error    detail: { motivo }
 */
class IswcReceivingSheet extends IswcReactive {
  static override tag = 'iswc-receiving-sheet';
  static override css = css;
  static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };
  static override deps = ['iswc-button', 'iswc-icon'];
  declare static events: ReceivingSheetEventos;

  /** Las lineas de la factura (JSON). */
  @prop() accessor lineas = '';
  /** Las bodegas (JSON). */
  @prop() accessor bodegas = '';
  /** Las existencias (JSON). */
  @prop() accessor stock = '';
  /** El proveedor del ingreso. */
  @prop() accessor proveedor = '';
  /** El numero de la factura. */
  @prop() accessor numero = '';
  /** La fecha del ingreso. */
  @prop() accessor fecha = '';
  /** El simbolo de la moneda del total. */
  @prop() accessor moneda = '$';
  /** El reparto: linea → bodega → cantidad. */
  @state() accessor reparto: Record<string, Record<string, number>> = {};
  /** La bodega elegida por linea. */
  @state() accessor bodegaElegida: Record<string, string> = {};
  /** La cantidad a repartir por linea (el texto que se escribe). */
  @state() accessor cantidadElegida: Record<string, string> = {};
  /** El motivo del ultimo error (o vacio). */
  @state() accessor error = '';
  /** Lo que se anuncia a los lectores de pantalla. */
  @state() accessor anuncio = '';

  /** Cache de las lineas ya parseadas. */
  #claveLineas = '';
  #lineasCache: LineaFactura[] = [];
  /** Cache de las bodegas ya parseadas. */
  #claveBodegas = '';
  #bodegasCache: Bodega[] = [];
  /** Cache de las existencias ya parseadas. */
  #claveStock = '';
  #stockCache: Stock[] = [];
  /** La cantidad que se ofrecio por defecto en cada linea (para saber si el usuario la cambio). */
  #prefill: Record<string, string> = {};

  /** Las lineas de la factura (una lista mala se trata como lista vacia). */
  get lineasDatos(): LineaFactura[] {
    if (this.#claveLineas === this.lineas) return this.#lineasCache;
    this.#claveLineas = this.lineas;
    this.#lineasCache = this.#parsea(this.lineas, LineasFacturaSchema);
    return this.#lineasCache;
  }

  /** Las bodegas (las mismas del arbol de bodegas). */
  get bodegasDatos(): Bodega[] {
    if (this.#claveBodegas === this.bodegas) return this.#bodegasCache;
    this.#claveBodegas = this.bodegas;
    this.#bodegasCache = this.#parsea(this.bodegas, BodegasSchema);
    return this.#bodegasCache;
  }

  /** Las existencias (las mismas del arbol de bodegas). */
  get stockDatos(): Stock[] {
    if (this.#claveStock === this.stock) return this.#stockCache;
    this.#claveStock = this.stock;
    this.#stockCache = this.#parsea(this.stock, StockSchemaLista);
    return this.#stockCache;
  }

  /** El total de la factura (la suma de las lineas). */
  get total(): number {
    return this.lineasDatos.reduce((suma, linea) => suma + linea.cantidad * linea.precio, 0);
  }

  /** Todos los repartos (las lineas repartidas, una por bodega). */
  get repartos(): Reparto[] {
    const salida: Reparto[] = [];
    for (const linea of this.lineasDatos) {
      const porBodega = this.reparto[linea.id] ?? {};
      for (const [bodegaId, cantidad] of Object.entries(porBodega)) {
        if (cantidad <= 0) continue;
        const bodega = this.bodegasDatos.find((b) => b.id === bodegaId);
        salida.push({
          linea_id: linea.id,
          bodega_id: bodegaId,
          bodega: bodega?.nombre ?? bodegaId,
          insumo_id: linea.insumo_id,
          insumo: linea.insumo,
          cantidad,
          unidad: linea.unidad,
        });
      }
    }
    return RepartosSchema.parse(salida);
  }

  /** El stock despues del ingreso (las existencias de cada bodega, con lo que entra). */
  get stockIngresado(): StockIngresado[] {
    const filas: StockIngresado[] = this.stockDatos.map((fila) => ({
      id: fila.id,
      bodega_id: fila.bodega_id,
      bodega: this.bodegasDatos.find((b) => b.id === fila.bodega_id)?.nombre ?? fila.bodega_id,
      insumo_id: fila.insumo_id,
      insumo: fila.insumo,
      anterior: fila.cantidad,
      ingreso: 0,
      cantidad: fila.cantidad,
      unidad: fila.unidad,
      minimo: fila.minimo,
    }));
    for (const reparto of this.repartos) {
      let fila = filas.find((f) => f.bodega_id === reparto.bodega_id && f.insumo_id === reparto.insumo_id);
      if (!fila) {
        fila = {
          id: `s-${reparto.bodega_id}-${reparto.insumo_id}`,
          bodega_id: reparto.bodega_id,
          bodega: reparto.bodega,
          insumo_id: reparto.insumo_id,
          insumo: reparto.insumo,
          anterior: 0,
          ingreso: 0,
          cantidad: 0,
          unidad: reparto.unidad,
          minimo: 0,
        };
        filas.push(fila);
      }
      fila.ingreso += reparto.cantidad;
      fila.cantidad += reparto.cantidad;
    }
    return StockIngresadoSchema.array().parse(filas);
  }

  /** La cantidad ya repartida de una linea. */
  asignadoDe(linea: LineaFactura): number {
    const porBodega = this.reparto[linea.id] ?? {};
    return Object.values(porBodega).reduce((suma, cantidad) => suma + cantidad, 0);
  }

  /** Lo que falta por repartir de una linea. */
  restanteDe(linea: LineaFactura): number {
    return Math.max(0, linea.cantidad - this.asignadoDe(linea));
  }

  /** Si todas las lineas estan repartidas por completo. */
  get completo(): boolean {
    return this.lineasDatos.length > 0 && this.lineasDatos.every((linea) => this.restanteDe(linea) <= EPSILON);
  }

  /** Cuantas lineas faltan por repartir. */
  get pendientes(): number {
    return this.lineasDatos.filter((linea) => this.restanteDe(linea) > EPSILON).length;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.fecha) this.fecha = hoy();
  }

  /** Los estados del componente (los que el CSS puede leer con `:state(...)`). */
  override actualizado(): void {
    this.estado('vacio', this.lineasDatos.length === 0);
    this.estado('completo', this.completo);
    this.estado('pendiente', this.pendientes > 0);
  }

  override render() {
    const lineas = this.lineasDatos;
    const repartos = this.repartos;
    const stock = this.stockIngresado.filter((fila) => fila.ingreso > 0);
    return html`<div class="base" part="base">
      <section class="cabecera" part="cabecera" aria-label=${this.t('receivingSheetTitle')}>
        <h3 class="titulo" part="titulo">${this.t('receivingSheetTitle')}</h3>
        <div class="datos" part="datos">
          <iswc-input
            class="campo"
            part="campo"
            name="proveedor"
            label=${this.t('receivingSheetSupplier')}
            value=${this.proveedor}
            @iswc-input=${this.#alEscribirProveedor}
          ></iswc-input>
          <iswc-input
            class="campo"
            part="campo"
            name="numero"
            label=${this.t('receivingSheetNumber')}
            value=${this.numero}
            @iswc-input=${this.#alEscribirNumero}
          ></iswc-input>
          <iswc-input
            class="campo"
            part="campo"
            name="fecha"
            label=${this.t('receivingSheetDate')}
            value=${this.fecha}
            @iswc-input=${this.#alEscribirFecha}
          ></iswc-input>
        </div>
      </section>
      <section class="lineas" part="lineas" aria-label=${this.t('receivingSheetLinesTitle')}>
        <table class="tabla" part="tabla">
          <caption class="sr">${this.t('receivingSheetLinesTitle')}</caption>
          <thead>
            <tr>
              <th scope="col">${this.t('receivingSheetItem')}</th>
              <th scope="col">${this.t('receivingSheetAmount')}</th>
              <th scope="col">${this.t('receivingSheetAssigned')}</th>
              <th scope="col">${this.t('receivingSheetPending')}</th>
              <th scope="col">${this.t('receivingSheetWarehouse')}</th>
              <th scope="col">${this.t('receivingSheetAssign')}</th>
            </tr>
          </thead>
          <tbody>
            ${repetir(lineas, (l) => l.id, (l) => this.#linea(l))}
          </tbody>
        </table>
        <p class="vacio" part="vacio" ?hidden=${lineas.length > 0}>${this.t('receivingSheetEmptyLines')}</p>
      </section>
      <section class="reparto" part="reparto" aria-label=${this.t('receivingSheetDistributionTitle')}>
        <h4 class="subtitulo" part="subtitulo">${this.t('receivingSheetDistributionTitle')}</h4>
        <ul class="reparto-lista" part="reparto-lista">
          ${repetir(repartos, (r) => `${r.linea_id}:${r.bodega_id}`, (r) => this.#reparto(r))}
        </ul>
        <p class="vacio" part="vacio" ?hidden=${repartos.length > 0}>${this.t('receivingSheetEmptyDistribution')}</p>
      </section>
      <section class="stock" part="stock" aria-label=${this.t('receivingSheetStockTitle')}>
        <h4 class="subtitulo" part="subtitulo">${this.t('receivingSheetStockTitle')}</h4>
        <table class="tabla" part="tabla">
          <caption class="sr">${this.t('receivingSheetStockTitle')}</caption>
          <thead>
            <tr>
              <th scope="col">${this.t('receivingSheetWarehouse')}</th>
              <th scope="col">${this.t('receivingSheetItem')}</th>
              <th scope="col">${this.t('receivingSheetBefore')}</th>
              <th scope="col">${this.t('receivingSheetIn')}</th>
              <th scope="col">${this.t('receivingSheetAfter')}</th>
            </tr>
          </thead>
          <tbody>
            ${repetir(stock, (f) => f.id, (f) => this.#filaStock(f))}
          </tbody>
        </table>
        <p class="vacio" part="vacio" ?hidden=${stock.length > 0}>${this.t('receivingSheetEmptyStock')}</p>
      </section>
      <div class="acciones" part="acciones">
        <iswc-button
          class="registrar"
          part="registrar"
          variant="solid"
          color="brand"
          @click=${this.#registrar}
        >${this.t('receivingSheetRegister')}</iswc-button>
        <iswc-button
          class="vaciar"
          part="vaciar"
          variant="ghost"
          @click=${this.#vaciar}
        >${this.t('receivingSheetClear')}</iswc-button>
        <p class="total" part="total">${this.t('receivingSheetTotal')}: ${this.moneda} ${this.#numero(this.total)}</p>
      </div>
      <p class="error" part="error" ?hidden=${!this.error}>${this.error}</p>
      <span class="sr" part="anuncio" aria-live="polite" aria-atomic="true">${this.anuncio}</span>
    </div>`;
  }

  /** Una linea de la factura (una fila de la tabla). */
  #linea(linea: LineaFactura): ReturnType<typeof html> {
    const elegido = this.bodegaElegida[linea.id] ?? '';
    const texto = this.cantidadElegida[linea.id] ?? '';
    return html`<tr class="linea" part="linea">
      <td class="celda-insumo" part="celda-insumo">${linea.insumo}</td>
      <td class="celda-cantidad" part="celda-cantidad">${this.#numero(linea.cantidad)} ${linea.unidad}</td>
      <td class="celda-repartido" part="celda-repartido">${this.#numero(this.asignadoDe(linea))}</td>
      <td class="celda-falta" part="celda-falta">${this.#numero(this.restanteDe(linea))}</td>
      <td class="celda-bodega" part="celda-bodega">
        <iswc-select
          class="campo"
          part="campo"
          name=${`bodega-${linea.id}`}
          label=${this.t('receivingSheetWarehouse')}
          value=${elegido}
          @iswc-change=${(evento: Event) => this.#elegirBodega(linea, evento)}
        >
          <iswc-option value="">—</iswc-option>
          ${repetir(this.bodegasDatos, (b) => b.id, (b) => html`<iswc-option value=${b.id}>${b.nombre}</iswc-option>`)}
        </iswc-select>
      </td>
      <td class="celda-asignar" part="celda-asignar">
        <iswc-input
          class="campo"
          part="campo"
          name=${`cantidad-${linea.id}`}
          type="number"
          inputmode="decimal"
          min="0"
          label=${this.t('receivingSheetAmount')}
          value=${texto}
          @iswc-input=${(evento: Event) => this.#escribirCantidad(linea, evento)}
        ></iswc-input>
        <iswc-button
          class="asignar"
          part="asignar"
          variant="solid"
          color="brand"
          @click=${() => this.#asignar(linea)}
        >${this.t('receivingSheetAssign')}</iswc-button>
      </td>
    </tr>`;
  }

  /** Un reparto (una linea de la lista del reparto). */
  #reparto(reparto: Reparto): ReturnType<typeof html> {
    return html`<li class="reparto-linea" part="reparto-linea">
      <span class="reparto-insumo" part="reparto-insumo">${reparto.insumo}</span>
      <span class="reparto-bodega" part="reparto-bodega">${reparto.bodega}</span>
      <span class="reparto-cantidad" part="reparto-cantidad">${this.#numero(reparto.cantidad)} ${reparto.unidad}</span>
      <button
        class="quitar"
        part="quitar"
        type="button"
        aria-label=${this.t('receivingSheetRemove', reparto.insumo, reparto.bodega)}
        @click=${() => this.#quitar(reparto.linea_id, reparto.bodega_id)}
      >
        <iswc-icon icon="mdi:close" aria-hidden="true"></iswc-icon>
      </button>
    </li>`;
  }

  /** Una fila del stock despues del ingreso. */
  #filaStock(fila: StockIngresado): ReturnType<typeof html> {
    return html`<tr class="stock-fila" part="stock-fila">
      <td class="celda-bodega" part="celda-bodega">${fila.bodega}</td>
      <td class="celda-insumo" part="celda-insumo">${fila.insumo}</td>
      <td class="celda-antes" part="celda-antes">${this.#numero(fila.anterior)}</td>
      <td class="celda-entra" part="celda-entra">${this.#numero(fila.ingreso)}</td>
      <td class="celda-despues" part="celda-despues">${this.#numero(fila.cantidad)}</td>
    </tr>`;
  }

  /** Parsea un JSON con un esquema (una lista mala se trata como lista vacia). */
  #parsea<T>(texto: string, esquema: ZodType<T[]>): T[] {
    if (!texto) return [];
    try {
      const bruto: unknown = JSON.parse(texto);
      const parseo = esquema.safeParse(bruto);
      return parseo.success ? parseo.data : [];
    } catch {
      return [];
    }
  }

  /** Escribe el proveedor. */
  #alEscribirProveedor = (evento: Event): void => {
    this.proveedor = String((evento as CustomEvent<{ value?: string }>).detail?.value ?? '');
    this.error = '';
  };

  /** Escribe el numero de la factura. */
  #alEscribirNumero = (evento: Event): void => {
    this.numero = String((evento as CustomEvent<{ value?: string }>).detail?.value ?? '');
    this.error = '';
  };

  /** Escribe la fecha del ingreso. */
  #alEscribirFecha = (evento: Event): void => {
    this.fecha = String((evento as CustomEvent<{ value?: string }>).detail?.value ?? '');
    this.error = '';
  };

  /** Elige la bodega de una linea (y ofrece la cantidad que falta). */
  #elegirBodega(linea: LineaFactura, evento: Event): void {
    const valor = String((evento as CustomEvent<{ value?: string }>).detail?.value ?? '');
    const elegidas = { ...this.bodegaElegida, [linea.id]: valor };
    this.bodegaElegida = elegidas;
    const texto = this.cantidadElegida[linea.id] ?? '';
    const previo = this.#prefill[linea.id] ?? '';
    if (!texto || texto === previo) {
      const restante = this.restanteDe(linea);
      const nuevo = restante > 0 ? String(Number(restante.toFixed(DECIMALES))) : '';
      this.cantidadElegida = { ...this.cantidadElegida, [linea.id]: nuevo };
      this.#prefill[linea.id] = nuevo;
    }
    this.error = '';
  }

  /** Escribe la cantidad a repartir de una linea. */
  #escribirCantidad(linea: LineaFactura, evento: Event): void {
    const valor = String((evento as CustomEvent<{ value?: string }>).detail?.value ?? '');
    this.cantidadElegida = { ...this.cantidadElegida, [linea.id]: valor };
    this.error = '';
  }

  /** Asigna una cantidad de la linea a la bodega elegida. */
  #asignar(linea: LineaFactura): void {
    const bodegaId = this.bodegaElegida[linea.id] ?? '';
    if (!bodegaId) {
      this.#falla(this.t('receivingSheetNoWarehouse'));
      return;
    }
    const texto = this.cantidadElegida[linea.id] ?? '';
    const cantidad = Number(texto);
    if (!Number.isFinite(cantidad) || cantidad <= 0) {
      this.#falla(this.t('receivingSheetNoAmount'));
      return;
    }
    const restante = this.restanteDe(linea);
    if (cantidad > restante + EPSILON) {
      this.#falla(this.t('receivingSheetTooMuch'));
      return;
    }
    const porBodega = { ...(this.reparto[linea.id] ?? {}) };
    porBodega[bodegaId] = (porBodega[bodegaId] ?? 0) + cantidad;
    this.reparto = { ...this.reparto, [linea.id]: porBodega };
    this.error = '';
    const bodega = this.bodegasDatos.find((b) => b.id === bodegaId);
    this.anuncio = this.t('receivingSheetAssignedLine', this.#numero(cantidad), bodega?.nombre ?? bodegaId);
  }

  /** Quita el reparto de una linea en una bodega. */
  #quitar(lineaId: string, bodegaId: string): void {
    const porBodega = { ...(this.reparto[lineaId] ?? {}) };
    delete porBodega[bodegaId];
    this.reparto = { ...this.reparto, [lineaId]: porBodega };
    this.error = '';
  }

  /** Vacia el reparto entero. */
  #vaciar = (): void => {
    this.reparto = {};
    this.bodegaElegida = {};
    this.cantidadElegida = {};
    this.#prefill = {};
    this.error = '';
    this.anuncio = '';
  };

  /** Registra el ingreso (y avisa de lo que no se puede registrar). */
  #registrar = (): void => {
    if (!this.lineasDatos.length) {
      this.#falla(this.t('receivingSheetNoLines'));
      return;
    }
    if (!this.completo) {
      this.#falla(this.t('receivingSheetPendingLines', String(this.pendientes)));
      return;
    }
    const repartos = this.repartos;
    const stock = this.stockIngresado;
    this.error = '';
    emit(this, 'iswc-receiving-sheet-receive', {
      proveedor: this.proveedor,
      numero: this.numero,
      fecha: this.fecha,
      total: this.total,
      lineas: this.lineasDatos.map((linea) => ({ ...linea })),
      reparto: repartos,
      stock,
    });
    this.reparto = {};
    this.bodegaElegida = {};
    this.cantidadElegida = {};
    this.#prefill = {};
    const bodegas = new Set(repartos.map((r) => r.bodega_id)).size;
    this.anuncio = this.t('receivingSheetRegistered', String(repartos.length), String(bodegas));
  };

  /** Anota un error y avisa de el. */
  #falla(motivo: string): void {
    this.error = motivo;
    this.anuncio = motivo;
    emit(this, 'iswc-receiving-sheet-error', { motivo });
  }

  /** El numero tal como se ve (sin separadores de miles). */
  #numero(valor: number): string {
    if (!Number.isFinite(valor)) return '0';
    return String(Number(valor.toFixed(DECIMALES)));
  }
}

define(IswcReceivingSheet);
