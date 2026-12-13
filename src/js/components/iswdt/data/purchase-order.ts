// @contexto INDICE.md · src/components/data/purchase-order.md
import { define, emit } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, state, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { pedirTag } from '@jeff-aporta/iswc-base/core/pedir-tag.min.mjs';
import type { LineaOrden, OrdenCompra, Proveedor, PurchaseOrderEventos } from './schemas/purchase-order.schemas.js';
import { ESTADOS_ORDEN, LineaOrdenSchema, OrdenesCompraSchema, ProveedoresSchema } from './schemas/purchase-order.schemas.js';
import css from 'iswc:css';

// Los controles viven en la LIB iswc-ui (protocolo 17): se piden por tag al loader, no se importan por ruta.
void Promise.all(['iswc-input', 'iswc-select', 'iswc-option', 'iswc-button', 'iswc-icon'].map((t) => pedirTag(t)));

// Los textos del componente, en su propio diccionario (el del kit los resuelve por idioma).
registrarTerminos('es', {
  purchaseOrderTitle: 'Orden de compra',
  purchaseOrderListTitle: 'Ordenes guardadas',
  purchaseOrderSupplier: 'Proveedor',
  purchaseOrderDate: 'Fecha',
  purchaseOrderState: 'Estado',
  purchaseOrderItem: 'Insumo',
  purchaseOrderAmount: 'Cantidad',
  purchaseOrderPrice: 'Precio unitario',
  purchaseOrderUnit: 'Unidad',
  purchaseOrderAddLine: 'Agregar linea',
  purchaseOrderSave: 'Guardar orden',
  purchaseOrderRemoveLine: (n: unknown) => `Quitar la linea de ${String(n)}`,
  purchaseOrderOpen: (n: unknown) => `Ver la orden ${String(n)}`,
  purchaseOrderEmptyLines: 'La orden no tiene lineas',
  purchaseOrderEmptyOrders: 'Todavia no hay ordenes guardadas',
  purchaseOrderEmptySuppliers: 'No hay proveedores dados de alta',
  purchaseOrderTotal: 'Total',
  purchaseOrderLines: 'Lineas',
  purchaseOrderActions: 'Acciones',
  purchaseOrderNoSupplier: 'Elige el proveedor de la orden',
  purchaseOrderNoLines: 'Agrega al menos una linea a la orden',
  purchaseOrderNoAmount: 'La cantidad de la linea debe ser mayor que cero',
  purchaseOrderNoPrice: 'El precio de la linea debe ser mayor que cero',
  purchaseOrderNoItem: 'Escribe el insumo de la linea',
  purchaseOrderSaved: (n: unknown, t: unknown) => `Orden guardada con ${String(n)} lineas por ${String(t)}`,
  purchaseOrderLineAdded: (n: unknown) => `Linea agregada: ${String(n)}`,
  purchaseOrderLineRemoved: (n: unknown) => `Linea quitada: ${String(n)}`,
  purchaseOrderOpened: (n: unknown) => `Orden abierta: ${String(n)}`,
});

/** El numero de decimales con los que se ven los precios. */
const DECIMALES = 2;

/** La fecha de hoy (AAAA-MM-DD, la hora local). */
const hoy = (): string => {
  const ahora = new Date();
  const mes = String(ahora.getMonth() + 1).padStart(2, '0');
  const dia = String(ahora.getDate()).padStart(2, '0');
  return `${String(ahora.getFullYear())}-${mes}-${dia}`;
};

/**
 * <iswc-purchase-order> — la orden de compra: el proveedor, las lineas (el insumo, la cantidad y el
 * precio), el total y la lista de las ordenes guardadas.
 *
 *   <iswc-purchase-order
 *     proveedores='[{"id":"pv1","nombre":"Distribuidora del Norte"}]'
 *     ordenes='[{"id":"oc1","proveedor_id":"pv1","proveedor":"Distribuidora del Norte","fecha":"2026-12-11","estado":"enviada","total":120000}]'>
 *   </iswc-purchase-order>
 *
 * El componente arma la orden (las lineas, las cantidades y el total) y avisa con
 * `iswc-purchase-order-save`: quien lo escucha la guarda en la base de datos (el motor de navegador
 * de DER) y vuelve a pintar la lista con `ordenes`.
 *
 * Atributos <iswc-purchase-order>
 *   proveedores  string  — los proveedores (JSON: id, nombre, contacto, nit).
 *   ordenes      string  — las ordenes guardadas (JSON: id, proveedor_id, proveedor, fecha, estado, lineas, total).
 *   proveedor    string  — el id del proveedor elegido.
 *   fecha        string  — la fecha de la orden (AAAA-MM-DD).
 *   estado       string  — el estado de la orden (borrador, enviada o recibida).
 *   moneda       string  — el simbolo de la moneda del total.
 *
 * Eventos
 *   iswc-purchase-order-save   detail: { id, proveedor_id, proveedor, fecha, estado, lineas, total }
 *   iswc-purchase-order-error  detail: { motivo }
 *   iswc-purchase-order-select detail: { id, orden }
 */
class IswcPurchaseOrder extends IswcReactive {
  static override tag = 'iswc-purchase-order';
  static override css = css;
  static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };
  static override deps = ['iswc-button', 'iswc-icon'];
  declare static events: PurchaseOrderEventos;

  /** Los proveedores (JSON). */
  @prop() accessor proveedores = '';
  /** Las ordenes guardadas (JSON). */
  @prop() accessor ordenes = '';
  /** El id del proveedor elegido. */
  @prop() accessor proveedor = '';
  /** La fecha de la orden (AAAA-MM-DD). */
  @prop() accessor fecha = '';
  /** El estado de la orden. */
  @prop({ enum: ESTADOS_ORDEN }) accessor estadoOrden: (typeof ESTADOS_ORDEN)[number] = 'borrador';
  /** El simbolo de la moneda del total. */
  @prop() accessor moneda = '$';
  /** Las lineas de la orden que se esta armando. */
  @state() accessor lineas: LineaOrden[] = [];
  /** El insumo de la linea nueva. */
  @state() accessor insumo = '';
  /** La cantidad de la linea nueva. */
  @state() accessor cantidad = 0;
  /** El precio unitario de la linea nueva. */
  @state() accessor precio = 0;
  /** La unidad de la linea nueva. */
  @state() accessor unidad = '';
  /** El id de la orden abierta (la que se ve en detalle). */
  @state() accessor abierta = '';
  /** El motivo del ultimo error (o vacio). */
  @state() accessor error = '';
  /** Lo que se anuncia a los lectores de pantalla. */
  @state() accessor anuncio = '';

  /** El numero de linea (para que dos lineas del mismo insumo no se pisen). */
  #secuencia = 0;
  /** Cache de los proveedores ya parseados. */
  #claveProveedores = '';
  #proveedoresCache: Proveedor[] = [];
  /** Cache de las ordenes ya parseadas. */
  #claveOrdenes = '';
  #ordenesCache: OrdenCompra[] = [];

  /** Los proveedores ya parseados (una lista mala se trata como lista vacia). */
  get proveedoresDatos(): Proveedor[] {
    if (this.#claveProveedores === this.proveedores) return this.#proveedoresCache;
    this.#claveProveedores = this.proveedores;
    this.#proveedoresCache = this.#parseaProveedores(this.proveedores);
    return this.#proveedoresCache;
  }

  /** Las ordenes ya parseadas (una lista mala se trata como lista vacia). */
  get ordenesDatos(): OrdenCompra[] {
    if (this.#claveOrdenes === this.ordenes) return this.#ordenesCache;
    this.#claveOrdenes = this.ordenes;
    this.#ordenesCache = this.#parseaOrdenes(this.ordenes);
    return this.#ordenesCache;
  }

  /** Las lineas de la orden que se esta armando (una copia: la lista es del componente). */
  get lineasOrden(): LineaOrden[] {
    return this.lineas.map((linea) => ({ ...linea }));
  }

  /** El total de la orden que se esta armando (la suma de las lineas). */
  get total(): number {
    return this.lineas.reduce((suma, linea) => suma + (Number(linea.cantidad) || 0) * (Number(linea.precio) || 0), 0);
  }

  /** La orden abierta (la que se ve en detalle). */
  get ordenAbierta(): OrdenCompra | null {
    return this.ordenesDatos.find((orden) => orden.id === this.abierta) ?? null;
  }

  /** Cambian los datos (los proveedores o las ordenes): se vuelve a pintar. */
  @watch(['proveedores', 'ordenes'])
  alCambiar(): void {
    this.#coherencia();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.fecha) this.fecha = hoy();
    this.#coherencia();
  }

  override render() {
    const proveedores = this.proveedoresDatos;
    const ordenes = this.ordenesDatos;
    const abierta = this.ordenAbierta;
    return html`<div class="base" part="base">
      <section class="orden" part="orden" aria-label=${this.t('purchaseOrderTitle')}>
        <h3 class="titulo" part="titulo">${this.t('purchaseOrderTitle')}</h3>
        <div class="campos" part="campos">
          <iswc-select
            class="campo"
            part="campo"
            name="proveedor"
            label=${this.t('purchaseOrderSupplier')}
            value=${this.proveedor}
            @iswc-change=${this.#alCambiarProveedor}
          >
            ${repetir(proveedores, (p) => p.id, (p) => html`<iswc-option value=${p.id}>${p.nombre}</iswc-option>`)}
          </iswc-select>
          <iswc-input
            class="campo"
            part="campo"
            name="fecha"
            label=${this.t('purchaseOrderDate')}
            value=${this.fecha}
            @iswc-input=${this.#alEscribirFecha}
          ></iswc-input>
          <iswc-select
            class="campo"
            part="campo"
            name="estado"
            label=${this.t('purchaseOrderState')}
            value=${this.estadoOrden}
            @iswc-change=${this.#alCambiarEstado}
          >
            ${repetir(ESTADOS_ORDEN, (e) => e, (e) => html`<iswc-option value=${e}>${e}</iswc-option>`)}
          </iswc-select>
        </div>
        <p class="vacio" part="vacio" ?hidden=${proveedores.length > 0}>${this.t('purchaseOrderEmptySuppliers')}</p>
        <div class="linea-campos" part="linea-campos">
          <iswc-input
            class="campo"
            part="campo"
            name="insumo"
            label=${this.t('purchaseOrderItem')}
            value=${this.insumo}
            @iswc-input=${this.#alEscribirInsumo}
          ></iswc-input>
          <iswc-input
            class="campo"
            part="campo"
            name="cantidad"
            type="number"
            inputmode="decimal"
            min="0"
            label=${this.t('purchaseOrderAmount')}
            value=${this.#numero(this.cantidad)}
            @iswc-input=${this.#alEscribirCantidad}
          ></iswc-input>
          <iswc-input
            class="campo"
            part="campo"
            name="precio"
            type="number"
            inputmode="decimal"
            min="0"
            label=${this.t('purchaseOrderPrice')}
            value=${this.#numero(this.precio)}
            @iswc-input=${this.#alEscribirPrecio}
          ></iswc-input>
          <iswc-input
            class="campo"
            part="campo"
            name="unidad"
            label=${this.t('purchaseOrderUnit')}
            value=${this.unidad}
            @iswc-input=${this.#alEscribirUnidad}
          ></iswc-input>
          <iswc-button
            class="agregar"
            part="agregar"
            variant="solid"
            color="brand"
            @click=${this.#agregarLinea}
          >${this.t('purchaseOrderAddLine')}</iswc-button>
        </div>
        <table class="tabla" part="tabla">
          <caption class="sr">${this.t('purchaseOrderTitle')}</caption>
          <thead>
            <tr>
              <th scope="col">${this.t('purchaseOrderItem')}</th>
              <th scope="col">${this.t('purchaseOrderAmount')}</th>
              <th scope="col">${this.t('purchaseOrderPrice')}</th>
              <th scope="col">${this.t('purchaseOrderTotal')}</th>
              <th scope="col">${this.t('purchaseOrderActions')}</th>
            </tr>
          </thead>
          <tbody>
            ${repetir(this.lineas, (l) => l.id, (l) => this.#linea(l))}
          </tbody>
        </table>
        <p class="vacio" part="vacio" ?hidden=${this.lineas.length > 0}>${this.t('purchaseOrderEmptyLines')}</p>
        <p class="total" part="total">${this.t('purchaseOrderTotal')}: ${this.moneda} ${this.#numero(this.total)}</p>
        <iswc-button
          class="guardar"
          part="guardar"
          variant="solid"
          color="brand"
          @click=${this.#guardar}
        >${this.t('purchaseOrderSave')}</iswc-button>
        <p class="error" part="error" ?hidden=${!this.error}>${this.error}</p>
      </section>
      <section class="listado" part="listado" aria-label=${this.t('purchaseOrderListTitle')}>
        <h3 class="titulo" part="titulo">${this.t('purchaseOrderListTitle')}</h3>
        <table class="tabla" part="tabla">
          <caption class="sr">${this.t('purchaseOrderListTitle')}</caption>
          <thead>
            <tr>
              <th scope="col">${this.t('purchaseOrderDate')}</th>
              <th scope="col">${this.t('purchaseOrderSupplier')}</th>
              <th scope="col">${this.t('purchaseOrderState')}</th>
              <th scope="col">${this.t('purchaseOrderLines')}</th>
              <th scope="col">${this.t('purchaseOrderTotal')}</th>
              <th scope="col">${this.t('purchaseOrderActions')}</th>
            </tr>
          </thead>
          <tbody>
            ${repetir(ordenes, (o) => o.id, (o) => this.#orden(o))}
          </tbody>
        </table>
        <p class="vacio" part="vacio" ?hidden=${ordenes.length > 0}>${this.t('purchaseOrderEmptyOrders')}</p>
        ${abierta ? html`<div class="detalle" part="detalle">
          <h4 class="titulo-detalle" part="titulo-detalle">${abierta.proveedor}</h4>
          <ul class="detalle-lineas" part="detalle-lineas">
            ${repetir(abierta.lineas, (l) => l.id, (l) => html`<li class="detalle-linea" part="detalle-linea">
              <span class="detalle-insumo" part="detalle-insumo">${l.insumo}</span>
              <span class="detalle-cantidad" part="detalle-cantidad">${this.#numero(l.cantidad)} ${l.unidad}</span>
              <span class="detalle-subtotal" part="detalle-subtotal">${this.moneda} ${this.#numero(l.cantidad * l.precio)}</span>
            </li>`)}
          </ul>
          <p class="total" part="total">${this.t('purchaseOrderTotal')}: ${this.moneda} ${this.#numero(abierta.total)}</p>
        </div>` : ''}
      </section>
      <span class="sr" part="anuncio" aria-live="polite" aria-atomic="true">${this.#anuncio()}</span>
    </div>`;
  }

  /** Una linea de la orden que se esta armando. */
  #linea(linea: LineaOrden): ReturnType<typeof html> {
    return html`<tr class="linea" part="linea">
      <td class="celda-insumo" part="celda-insumo">${linea.insumo}</td>
      <td class="celda-cantidad" part="celda-cantidad">${this.#numero(linea.cantidad)} ${linea.unidad}</td>
      <td class="celda-precio" part="celda-precio">${this.moneda} ${this.#numero(linea.precio)}</td>
      <td class="celda-subtotal" part="celda-subtotal">${this.moneda} ${this.#numero(linea.cantidad * linea.precio)}</td>
      <td class="celda-accion" part="celda-accion">
        <button
          class="quitar"
          part="quitar"
          type="button"
          aria-label=${this.t('purchaseOrderRemoveLine', linea.insumo)}
          @click=${() => this.#quitarLinea(linea.id)}
        >
          <iswc-icon icon="mdi:close" aria-hidden="true"></iswc-icon>
        </button>
      </td>
    </tr>`;
  }

  /** Una orden guardada (una fila de la lista). */
  #orden(orden: OrdenCompra): ReturnType<typeof html> {
    const abierta = this.abierta === orden.id;
    return html`<tr class="orden-fila" part="orden-fila" aria-selected=${abierta ? 'true' : 'false'}>
      <td class="celda-fecha" part="celda-fecha">${orden.fecha}</td>
      <td class="celda-proveedor" part="celda-proveedor">${orden.proveedor}</td>
      <td class="celda-estado" part="celda-estado">${orden.estado}</td>
      <td class="celda-lineas" part="celda-lineas">${String(orden.lineas.length)}</td>
      <td class="celda-total" part="celda-total">${this.moneda} ${this.#numero(orden.total)}</td>
      <td class="celda-accion" part="celda-accion">
        <button
          class="abrir"
          part="abrir"
          type="button"
          aria-label=${this.t('purchaseOrderOpen', orden.id)}
          aria-expanded=${abierta ? 'true' : 'false'}
          @click=${() => this.#abrirOrden(orden)}
        >
          <iswc-icon icon="mdi:cart-outline" aria-hidden="true"></iswc-icon>
        </button>
      </td>
    </tr>`;
  }

  /** El texto que se anuncia (el error o lo que ha pasado). */
  #anuncio(): string {
    if (this.error) return this.error;
    return this.anuncio;
  }

  /** Parsea el JSON de los proveedores (una lista mala se trata como lista vacia). */
  #parseaProveedores(texto: string): Proveedor[] {
    if (!texto) return [];
    try {
      const bruto: unknown = JSON.parse(texto);
      const parseo = ProveedoresSchema.safeParse(bruto);
      return parseo.success ? parseo.data : [];
    } catch {
      return [];
    }
  }

  /** Parsea el JSON de las ordenes (una lista mala se trata como lista vacia). */
  #parseaOrdenes(texto: string): OrdenCompra[] {
    if (!texto) return [];
    try {
      const bruto: unknown = JSON.parse(texto);
      const parseo = OrdenesCompraSchema.safeParse(bruto);
      return parseo.success ? parseo.data : [];
    } catch {
      return [];
    }
  }

  /** Deja la orden coherente: el proveedor elegido existe y la fecha esta puesta. */
  #coherencia(): void {
    const ids = new Set(this.proveedoresDatos.map((p) => p.id));
    if (this.proveedor && !ids.has(this.proveedor)) this.proveedor = '';
    if (!this.fecha) this.fecha = hoy();
    const abierta = this.ordenesDatos.find((orden) => orden.id === this.abierta);
    if (!abierta) this.abierta = '';
  }

  /** Elige el proveedor de la orden. */
  #alCambiarProveedor = (evento: Event): void => {
    const valor = String((evento as CustomEvent<{ value?: string }>).detail?.value ?? '');
    if (!valor) return;
    this.proveedor = valor;
    this.error = '';
  };

  /** Cambia el estado de la orden. */
  #alCambiarEstado = (evento: Event): void => {
    const valor = String((evento as CustomEvent<{ value?: string }>).detail?.value ?? '');
    if (!valor) return;
    this.estadoOrden = (ESTADOS_ORDEN as readonly string[]).includes(valor) ? (valor as (typeof ESTADOS_ORDEN)[number]) : 'borrador';
    this.error = '';
  };

  /** Escribe la fecha de la orden. */
  #alEscribirFecha = (evento: Event): void => {
    this.fecha = String((evento as CustomEvent<{ value?: string }>).detail?.value ?? '');
    this.error = '';
  };

  /** Escribe el insumo de la linea nueva. */
  #alEscribirInsumo = (evento: Event): void => {
    this.insumo = String((evento as CustomEvent<{ value?: string }>).detail?.value ?? '');
    this.error = '';
  };

  /** Escribe la cantidad de la linea nueva. */
  #alEscribirCantidad = (evento: Event): void => {
    const valor = Number((evento as CustomEvent<{ value?: string }>).detail?.value ?? '');
    this.cantidad = Number.isFinite(valor) ? valor : 0;
    this.error = '';
  };

  /** Escribe el precio unitario de la linea nueva. */
  #alEscribirPrecio = (evento: Event): void => {
    const valor = Number((evento as CustomEvent<{ value?: string }>).detail?.value ?? '');
    this.precio = Number.isFinite(valor) ? valor : 0;
    this.error = '';
  };

  /** Escribe la unidad de la linea nueva. */
  #alEscribirUnidad = (evento: Event): void => {
    this.unidad = String((evento as CustomEvent<{ value?: string }>).detail?.value ?? '');
    this.error = '';
  };

  /** Agrega una linea a la orden (y avisa de lo que no se puede agregar). */
  #agregarLinea = (): void => {
    const problema = this.#problemaLinea();
    if (problema) {
      this.error = problema;
      emit(this, 'iswc-purchase-order-error', { motivo: problema });
      return;
    }
    this.#secuencia += 1;
    const linea: LineaOrden = {
      id: `l${String(this.#secuencia)}`,
      insumo: this.insumo.trim(),
      cantidad: this.cantidad,
      precio: this.precio,
      unidad: this.unidad.trim(),
    };
    const parseo = LineaOrdenSchema.safeParse(linea);
    if (!parseo.success) {
      this.error = this.t('purchaseOrderNoItem');
      emit(this, 'iswc-purchase-order-error', { motivo: this.error });
      return;
    }
    this.lineas = [...this.lineas, parseo.data];
    this.insumo = '';
    this.cantidad = 0;
    this.precio = 0;
    this.unidad = '';
    this.error = '';
    this.#anuncia(this.t('purchaseOrderLineAdded', linea.insumo));
  };

  /** Quita una linea de la orden. */
  #quitarLinea(id: string): void {
    const linea = this.lineas.find((l) => l.id === id);
    if (!linea) return;
    this.lineas = this.lineas.filter((l) => l.id !== id);
    this.#anuncia(this.t('purchaseOrderLineRemoved', linea.insumo));
  };

  /** Abre una orden de la lista (y avisa). */
  #abrirOrden(orden: OrdenCompra): void {
    this.abierta = this.abierta === orden.id ? '' : orden.id;
    this.#anuncia(this.t('purchaseOrderOpened', orden.id));
    emit(this, 'iswc-purchase-order-select', { id: orden.id, orden });
  };

  /** Guarda la orden (y avisa de lo que no se puede guardar). */
  #guardar = (): void => {
    const problema = this.#problemaOrden();
    if (problema) {
      this.error = problema;
      emit(this, 'iswc-purchase-order-error', { motivo: problema });
      return;
    }
    const proveedor = this.proveedoresDatos.find((p) => p.id === this.proveedor);
    const total = this.total;
    const orden: OrdenCompra = {
      id: `oc-${String(Date.now().toString(36))}`,
      proveedor_id: this.proveedor,
      proveedor: proveedor?.nombre ?? this.proveedor,
      fecha: this.fecha,
      estado: this.estadoOrden,
      lineas: this.lineasOrden,
      total,
    };
    this.error = '';
    emit(this, 'iswc-purchase-order-save', { ...orden, lineas: orden.lineas });
    this.lineas = [];
    this.insumo = '';
    this.cantidad = 0;
    this.precio = 0;
    this.unidad = '';
    this.#anuncia(this.t('purchaseOrderSaved', String(orden.lineas.length), this.#numero(total)));
  };

  /** El problema de la linea nueva (o `null` si se puede agregar). */
  #problemaLinea(): string | null {
    if (!this.insumo.trim()) return this.t('purchaseOrderNoItem');
    if (!(this.cantidad > 0)) return this.t('purchaseOrderNoAmount');
    if (!(this.precio > 0)) return this.t('purchaseOrderNoPrice');
    return null;
  };

  /** El problema de la orden (o `null` si se puede guardar). */
  #problemaOrden(): string | null {
    if (!this.proveedor) return this.t('purchaseOrderNoSupplier');
    if (!this.lineas.length) return this.t('purchaseOrderNoLines');
    return null;
  };

  /** El texto que se anuncia (el estado vivo del componente). */
  #anuncia(texto: string): void {
    this.error = '';
    this.anuncio = texto;
  }

  /** El numero tal como se ve (coma decimal, sin separadores de miles). */
  #numero(valor: number): string {
    if (!Number.isFinite(valor)) return '0';
    return String(Number(valor.toFixed(DECIMALES)));
  }
}

define(IswcPurchaseOrder);
