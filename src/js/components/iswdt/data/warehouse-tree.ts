// @contexto INDICE.md · src/components/data/warehouse-tree.md
import { define, emit } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, state, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { pedirTag } from '@jeff-aporta/iswc-base/core/pedir-tag.min.mjs';
import type { Bodega, Stock, WarehouseTreeEventos } from './schemas/warehouse-tree.schemas.js';
import { BodegasSchema, StockSchemaLista } from './schemas/warehouse-tree.schemas.js';
import css from 'iswc:css';

// Los controles viven en la LIB iswc-ui (protocolo 17): se piden por tag al loader, no se importan por ruta.
void Promise.all(['iswc-input', 'iswc-select', 'iswc-option', 'iswc-button', 'iswc-badge', 'iswc-icon'].map((t) => pedirTag(t)));

// Los textos del componente, en su propio diccionario (el del kit los resuelve por idioma).
registrarTerminos('es', {
  warehouseTreeTitle: 'Bodegas',
  warehouseTreeEmpty: 'No hay bodegas',
  warehouseTreeStockTitle: 'Existencias',
  warehouseTreeNoStock: 'Esta bodega no tiene existencias',
  warehouseTreeItems: (n: unknown) => `${String(n)} insumos`,
  warehouseTreeUnits: (n: unknown) => `${String(n)} unidades`,
  warehouseTreeLow: 'Bajo minimo',
  warehouseTreeTotal: 'Total',
  warehouseTreeTransferTitle: 'Traspaso entre bodegas',
  warehouseTreeOrigin: 'Bodega de origen',
  warehouseTreeTarget: 'Bodega de destino',
  warehouseTreeItem: 'Insumo',
  warehouseTreeAmount: 'Cantidad',
  warehouseTreeSend: 'Transferir',
  warehouseTreeSameWarehouse: 'El origen y el destino deben ser bodegas distintas',
  warehouseTreeNoItem: 'Elige el insumo a transferir',
  warehouseTreeNoAmount: 'Escribe una cantidad mayor que cero',
  warehouseTreeNoStockInOrigin: 'La bodega de origen no tiene existencias de ese insumo',
  warehouseTreeNotEnough: (n: unknown, u: unknown) => `La bodega de origen solo tiene ${String(n)} ${String(u)}`,
  warehouseTreeTransferDone: (c: unknown, u: unknown, i: unknown, o: unknown, d: unknown) => `Traspaso de ${String(c)} ${String(u)} de ${String(i)}: de ${String(o)} a ${String(d)}`,
  warehouseTreeSelected: (n: unknown) => `Bodega seleccionada: ${String(n)}`,
  warehouseTreeExpanded: (n: unknown) => `${String(n)} desplegada`,
  warehouseTreeCollapsed: (n: unknown) => `${String(n)} plegada`,
});

/** Un nodo del arbol ya preparado (con su nivel, sus hermanos y su posicion). */
type Nodo = {
  bodega: Bodega;
  nivel: number;
  tieneHijos: boolean;
  hermanos: number;
  posicion: number;
};

/** El numero de decimales que se muestran en las existencias. */
const DECIMALES = 3;

/**
 * <iswc-warehouse-tree> — el arbol de bodegas con las existencias de cada una y el traspaso entre bodegas.
 *
 *   <iswc-warehouse-tree
 *     warehouses='[{"id":"b1","nombre":"Central","padre":"","orden":1}]'
 *     stock='[{"id":"s1","bodega_id":"b1","insumo_id":"h","insumo":"Harina","cantidad":20,"unidad":"kg","minimo":5}]'>
 *   </iswc-warehouse-tree>
 *
 * El arbol (bodegas con jerarquia) es de datos: cada bodega dice quien es su `padre`. Al elegir una bodega se ve
 * lo que hay en ella (las existencias, con el aviso de las que estan por debajo del minimo) y se puede pedir un
 * traspaso a otra bodega (el componente avisa con `iswc-warehouse-transfer`: quien lo escucha lo guarda).
 *
 * Atributos <iswc-warehouse-tree>
 *   warehouses  string  — las bodegas (JSON: id, nombre, padre, orden, tipo, activo).
 *   stock       string  — las existencias (JSON: id, bodega_id, insumo_id, insumo, cantidad, unidad, minimo).
 *   seleccion   string  — el id de la bodega elegida.
 *   origen      string  — el id de la bodega de origen del traspaso.
 *   destino     string  — el id de la bodega de destino del traspaso.
 *   expanded    string  — los ids de las bodegas desplegadas (JSON); vacio = las del primer nivel.
 *
 * Eventos
 *   iswc-warehouse-select   detail: { id, nombre, bodega }
 *   iswc-warehouse-transfer detail: { origen, destino, insumo_id, insumo, cantidad, unidad }
 *   iswc-warehouse-error    detail: { motivo }
 */
class IswcWarehouseTree extends IswcReactive {
  static override tag = 'iswc-warehouse-tree';
  static override css = css;
  static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };
  static override deps = ['iswc-button', 'iswc-badge', 'iswc-icon'];
  declare static events: WarehouseTreeEventos;

  /** Las bodegas del arbol (JSON). */
  @prop() accessor warehouses = '';
  /** Las existencias de todas las bodegas (JSON). */
  @prop() accessor stock = '';
  /** El id de la bodega elegida. */
  @prop() accessor seleccion = '';
  /** El id de la bodega de origen del traspaso. */
  @prop() accessor origen = '';
  /** El id de la bodega de destino del traspaso. */
  @prop() accessor destino = '';
  /** Los ids de las bodegas desplegadas (JSON). */
  @prop() accessor expanded = '';
  /** El insumo que se va a traspasar. */
  @state() accessor insumo = '';
  /** La cantidad que se va a traspasar. */
  @state() accessor cantidad = 0;
  /** El id del nodo que tiene el foco del arbol. */
  @state() accessor foco = '';
  /** El motivo del ultimo error (o vacio). */
  @state() accessor error = '';
  /** Lo que se anuncia a los lectores de pantalla. */
  @state() accessor anuncio = '';

  /** Cache de las bodegas ya parseadas (la lista solo se vuelve a leer si cambia el atributo). */
  #claveBodegas = '';
  #bodegasCache: Bodega[] = [];
  /** Cache de las existencias ya parseadas. */
  #claveStock = '';
  #stockCache: Stock[] = [];

  /** Las bodegas del arbol (las valida el esquema; una lista mala se trata como lista vacia). */
  get bodegas(): Bodega[] {
    if (this.#claveBodegas === this.warehouses) return this.#bodegasCache;
    this.#claveBodegas = this.warehouses;
    this.#bodegasCache = this.#parseaBodegas(this.warehouses);
    return this.#bodegasCache;
  }

  /** Las existencias de todas las bodegas. */
  get existencias(): Stock[] {
    if (this.#claveStock === this.stock) return this.#stockCache;
    this.#claveStock = this.stock;
    this.#stockCache = this.#parseaStock(this.stock);
    return this.#stockCache;
  }

  /** Las existencias de una bodega. */
  existenciasDe(bodegaId: string): Stock[] {
    if (!bodegaId) return [];
    return this.existencias.filter((s) => s.bodega_id === bodegaId);
  }

  /** La suma de las existencias de una bodega. */
  totalDe(bodegaId: string): number {
    return this.existenciasDe(bodegaId).reduce((suma, s) => suma + (Number(s.cantidad) || 0), 0);
  }

  /** Cuantas existencias hay por debajo del minimo en una bodega. */
  cortosDe(bodegaId: string): number {
    return this.existenciasDe(bodegaId).filter((s) => (Number(s.cantidad) || 0) < (Number(s.minimo) || 0)).length;
  }

  /** Cambia el arbol (las bodegas o las existencias): se vuelve a pintar. */
  @watch(['warehouses', 'stock'])
  alCambiar(): void {
    this.#coherencia();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#coherencia();
  }

  /** Los nodos del arbol que se ven (los desplegados, en orden). */
  get nodos(): Nodo[] {
    const bodegas = this.bodegas;
    const hijos = new Map<string, Bodega[]>();
    const raices: Bodega[] = [];
    for (const bodega of bodegas) {
      const padre = bodega.padre && bodegas.some((b) => b.id === bodega.padre) ? bodega.padre : '';
      if (!padre) {
        raices.push(bodega);
        continue;
      }
      const lista = hijos.get(padre) ?? [];
      lista.push(bodega);
      hijos.set(padre, lista);
    }
    const ordenar = (lista: Bodega[]): Bodega[] => [...lista].sort((a, b) => (a.orden - b.orden) || a.nombre.localeCompare(b.nombre));
    const abiertas = this.#abiertas();
    const salida: Nodo[] = [];
    const visitar = (bodega: Bodega, nivel: number): void => {
      const hermanos = ordenar(hijos.get(bodega.id) ?? []);
      salida.push({ bodega, nivel, tieneHijos: hermanos.length > 0, hermanos: hermanos.length, posicion: salida.length + 1 });
      if (!hermanos.length || !abiertas.has(bodega.id)) return;
      for (const hijo of hermanos) visitar(hijo, nivel + 1);
    };
    for (const raiz of ordenar(raices)) visitar(raiz, 1);
    return salida;
  }

  override render() {
    const nodos = this.nodos;
    const bodegas = this.bodegas;
    const selected = this.bodegas.find((b) => b.id === this.seleccion) ?? null;
    const existencias = this.existenciasDe(this.seleccion);
    const total = this.totalDe(this.seleccion);
    const cortos = this.cortosDe(this.seleccion);
    const opcionesOrigen = bodegas;
    const opcionesDestino = bodegas.filter((b) => b.id !== this.origen);
    const delOrigen = this.existenciasDe(this.origen);
    return html`<div class="base" part="base">
      <div class="arbol" part="arbol">
        <h3 class="titulo" part="titulo">${this.t('warehouseTreeTitle')}</h3>
        <div class="arbol-lista" part="arbol-lista" role="tree" aria-label=${this.t('warehouseTreeTitle')}>
          ${repetir(nodos, (n) => n.bodega.id, (n) => this.#nodo(n, nodos))}
        </div>
        <p class="vacio" part="vacio" ?hidden=${bodegas.length > 0}>${this.t('warehouseTreeEmpty')}</p>
      </div>
      <div class="detalle" part="detalle">
        <h3 class="titulo" part="titulo">${this.t('warehouseTreeStockTitle')}</h3>
        <p class="seleccion" part="seleccion">${selected ? selected.nombre : this.t('warehouseTreeEmpty')}</p>
        <p class="resumen" part="resumen" ?hidden=${!selected}>
          ${selected ? `${this.t('warehouseTreeTotal')}: ${this.#numero(total)}` : ''}
        </p>
        <ul class="existencias" part="existencias">
          ${repetir(existencias, (s) => s.id, (s) => this.#existencia(s))}
        </ul>
        <p class="vacio" part="vacio" ?hidden=${existencias.length > 0}>${this.t('warehouseTreeNoStock')}</p>
        <p class="corto" part="corto" ?hidden=${cortos === 0}>${this.t('warehouseTreeLow')} (${String(cortos)})</p>
      </div>
      <div class="traspaso" part="traspaso">
        <h3 class="titulo" part="titulo">${this.t('warehouseTreeTransferTitle')}</h3>
        <div class="campos">
          <iswc-select
            class="campo"
            part="campo"
            name="origen"
            label=${this.t('warehouseTreeOrigin')}
            value=${this.origen}
            @iswc-change=${this.#alCambiarOrigen}
          >
            ${repetir(opcionesOrigen, (b) => b.id, (b) => html`<iswc-option value=${b.id}>${b.nombre}</iswc-option>`)}
          </iswc-select>
          <iswc-select
            class="campo"
            part="campo"
            name="destino"
            label=${this.t('warehouseTreeTarget')}
            value=${this.destino}
            @iswc-change=${this.#alCambiarDestino}
          >
            ${repetir(opcionesDestino, (b) => b.id, (b) => html`<iswc-option value=${b.id}>${b.nombre}</iswc-option>`)}
          </iswc-select>
          <iswc-select
            class="campo"
            part="campo"
            name="insumo"
            label=${this.t('warehouseTreeItem')}
            value=${this.insumo}
            @iswc-change=${this.#alCambiarInsumo}
          >
            ${repetir(delOrigen, (s) => s.insumo_id || s.id, (s) => html`<iswc-option value=${s.insumo_id || s.id}>${s.insumo}</iswc-option>`)}
          </iswc-select>
          <iswc-input
            class="campo"
            part="campo"
            name="cantidad"
            type="number"
            inputmode="decimal"
            min="0"
            label=${this.t('warehouseTreeAmount')}
            value=${this.#numero(this.cantidad)}
            @iswc-input=${this.#alEscribirCantidad}
          ></iswc-input>
        </div>
        <iswc-button
          class="enviar"
          part="enviar"
          variant="solid"
          color="brand"
          @click=${this.#transferir}
        >${this.t('warehouseTreeSend')}</iswc-button>
        <p class="error" part="error" ?hidden=${!this.error}>${this.error}</p>
        <span class="sr" part="anuncio" aria-live="polite" aria-atomic="true">${this.#anuncio()}</span>
      </div>
    </div>`;
  }

  /** Un nodo del arbol (una bodega): el desplegable, el nombre y el resumen de sus existencias. */
  #nodo(n: Nodo, nodos: Nodo[]): ReturnType<typeof html> {
    const abierta = this.#abiertas().has(n.bodega.id);
    const esFoco = (this.foco || nodos[0]?.bodega.id || '') === n.bodega.id;
    const total = this.totalDe(n.bodega.id);
    const insignia = this.t('warehouseTreeItems', String(this.existenciasDe(n.bodega.id).length));
    return html`<div
      class="nodo"
      part="nodo"
      role="treeitem"
      tabindex=${esFoco ? '0' : '-1'}
      data-bodega=${n.bodega.id}
      aria-level=${String(n.nivel)}
      aria-posinset=${String(n.posicion)}
      aria-setsize=${String(n.hermanos)}
      aria-selected=${this.seleccion === n.bodega.id ? 'true' : 'false'}
      aria-expanded=${n.tieneHijos ? (abierta ? 'true' : 'false') : null}
      @click=${() => this.#elegir(n.bodega)}
      @keydown=${(evento: Event) => this.#enElTeclado(evento, n, nodos)}
    >
      <button
        class="desplegar"
        part="desplegar"
        type="button"
        tabindex="-1"
        ?hidden=${!n.tieneHijos}
        aria-hidden="true"
        @click=${(evento: Event) => this.#desplegar(evento, n.bodega)}
      >
        <iswc-icon slot="start" icon=${abierta ? 'mdi:chevron-down' : 'mdi:chevron-right'} aria-hidden="true"></iswc-icon>
      </button>
      <span class="nombre" part="nombre">${n.bodega.nombre}</span>
      <span class="resumen-nodo" part="resumen-nodo">${insignia} · ${this.#numero(total)}</span>
    </div>`;
  }

  /** Una existencia (una fila del stock de la bodega elegida). */
  #existencia(s: Stock): ReturnType<typeof html> {
    const corto = (Number(s.cantidad) || 0) < (Number(s.minimo) || 0);
    return html`<li class="existencia" part="existencia">
      <span class="insumo" part="insumo">${s.insumo}</span>
      <span class="cantidad" part="cantidad">${this.#numero(s.cantidad)} ${s.unidad}</span>
      <iswc-badge
        class="corto-insumo"
        part="corto-insumo"
        color=${corto ? 'danger' : 'neutral'}
        ?hidden=${!corto}
      >${this.t('warehouseTreeLow')}</iswc-badge>
    </li>`;
  }

  /** El texto que se anuncia (el traspaso hecho o el error). */
  #anuncio(): string {
    if (this.error) return this.error;
    return this.anuncio;
  }


  /** Parsea el JSON de las bodegas (una lista mala se trata como lista vacia). */
  #parseaBodegas(texto: string): Bodega[] {
    if (!texto) return [];
    try {
      const bruto: unknown = JSON.parse(texto);
      const parseo = BodegasSchema.safeParse(bruto);
      return parseo.success ? parseo.data : [];
    } catch {
      return [];
    }
  }

  /** Parsea el JSON de las existencias (una lista mala se trata como lista vacia). */
  #parseaStock(texto: string): Stock[] {
    if (!texto) return [];
    try {
      const bruto: unknown = JSON.parse(texto);
      const parseo = StockSchemaLista.safeParse(bruto);
      return parseo.success ? parseo.data : [];
    } catch {
      return [];
    }
  }

  /** Las bodegas desplegadas (si no se dice nada, las del primer nivel). */
  #abiertas(): Set<string> {
    if (!this.expanded) {
      const raices = new Set<string>();
      const ids = new Set(this.bodegas.map((b) => b.id));
      for (const bodega of this.bodegas) {
        if (!bodega.padre || !ids.has(bodega.padre)) raices.add(bodega.id);
      }
      return raices;
    }
    try {
      const bruto: unknown = JSON.parse(this.expanded);
      if (!Array.isArray(bruto)) return new Set<string>();
      return new Set(bruto.map((v) => String(v)));
    } catch {
      return new Set<string>();
    }
  }

  /** Deja el arbol coherente: la bodega elegida existe y el foco esta en un nodo visible. */
  #coherencia(): void {
    const ids = new Set(this.bodegas.map((b) => b.id));
    if (this.seleccion && !ids.has(this.seleccion)) this.seleccion = '';
    if (this.origen && !ids.has(this.origen)) this.origen = '';
    if (this.destino && !ids.has(this.destino)) this.destino = '';
    const visibles = this.nodos.map((n) => n.bodega.id);
    if (!visibles.includes(this.foco)) this.foco = visibles[0] ?? '';
    const delOrigen = this.existenciasDe(this.origen);
    if (this.insumo && !delOrigen.some((s) => (s.insumo_id || s.id) === this.insumo)) this.insumo = delOrigen[0] ? (delOrigen[0].insumo_id || delOrigen[0].id) : '';
  }

  /** Elige una bodega del arbol (y avisa). */
  #elegir(bodega: Bodega): void {
    this.seleccion = bodega.id;
    this.foco = bodega.id;
    this.#anuncia(this.t('warehouseTreeSelected', bodega.nombre));
    emit(this, 'iswc-warehouse-select', { id: bodega.id, nombre: bodega.nombre, bodega });
  }

  /** Despliega o pliega una bodega. */
  #desplegar(evento: Event, bodega: Bodega): void {
    evento.stopPropagation();
    const abiertas = this.#abiertas();
    const abierta = abiertas.has(bodega.id);
    if (abierta) abiertas.delete(bodega.id);
    else abiertas.add(bodega.id);
    this.expanded = JSON.stringify([...abiertas]);
    this.foco = bodega.id;
    this.#anuncia(this.t(abierta ? 'warehouseTreeCollapsed' : 'warehouseTreeExpanded', bodega.nombre));
  }

  /** El teclado del arbol (las flechas, el inicio, el fin y la eleccion). */
  #enElTeclado(evento: Event, n: Nodo, nodos: Nodo[]): void {
    const teclado = evento as KeyboardEvent;
    const indice = nodos.findIndex((x) => x.bodega.id === n.bodega.id);
    if (indice < 0) return;
    const abiertas = this.#abiertas();
    const mover = (nuevo: number): void => {
      if (nuevo < 0 || nuevo >= nodos.length) return;
      this.foco = nodos[nuevo]!.bodega.id;
    };
    switch (teclado.key) {
      case 'ArrowDown':
        mover(indice + 1);
        break;
      case 'ArrowUp':
        mover(indice - 1);
        break;
      case 'Home':
        mover(0);
        break;
      case 'End':
        mover(nodos.length - 1);
        break;
      case 'ArrowRight':
        if (n.tieneHijos && !abiertas.has(n.bodega.id)) {
          abiertas.add(n.bodega.id);
          this.expanded = JSON.stringify([...abiertas]);
          this.foco = n.bodega.id;
        } else mover(indice + 1);
        break;
      case 'ArrowLeft': {
        const padre = nodos.slice(0, indice).reverse().find((x) => x.nivel < n.nivel);
        if (n.tieneHijos && abiertas.has(n.bodega.id)) {
          abiertas.delete(n.bodega.id);
          this.expanded = JSON.stringify([...abiertas]);
          this.foco = n.bodega.id;
        } else if (padre) mover(nodos.indexOf(padre));
        break;
      }
      case 'Enter':
      case ' ':
        this.#elegir(n.bodega);
        break;
      default:
        return;
    }
    teclado.preventDefault();
  }

  /** Elige la bodega de origen del traspaso. */
  #alCambiarOrigen = (evento: Event): void => {
    const valor = String((evento as CustomEvent<{ value?: string }>).detail?.value ?? '');
    if (!valor) return;
    this.origen = valor;
    this.insumo = '';
    this.error = '';
  };

  /** Elige la bodega de destino del traspaso. */
  #alCambiarDestino = (evento: Event): void => {
    const valor = String((evento as CustomEvent<{ value?: string }>).detail?.value ?? '');
    if (!valor) return;
    this.destino = valor;
    this.error = '';
  };

  /** Elige el insumo a traspasar (los que hay en la bodega de origen). */
  #alCambiarInsumo = (evento: Event): void => {
    const valor = String((evento as CustomEvent<{ value?: string }>).detail?.value ?? '');
    if (!valor) return;
    this.insumo = valor;
    this.error = '';
  };

  /** Escribe la cantidad a traspasar. */
  #alEscribirCantidad = (evento: Event): void => {
    const valor = Number((evento as CustomEvent<{ value?: string }>).detail?.value ?? '');
    this.cantidad = Number.isFinite(valor) ? valor : 0;
    this.error = '';
  };

  /** Pide el traspaso (y avisa de lo que se puede y de lo que no). */
  #transferir = (): void => {
    const problema = this.#problema();
    if (problema) {
      this.error = problema;
      emit(this, 'iswc-warehouse-error', { motivo: problema });
      return;
    }
    const origen = this.bodegas.find((b) => b.id === this.origen);
    const destino = this.bodegas.find((b) => b.id === this.destino);
    const fila = this.existenciasDe(this.origen).find((s) => (s.insumo_id || s.id) === this.insumo);
    this.error = '';
    emit(this, 'iswc-warehouse-transfer', {
      origen: this.origen,
      destino: this.destino,
      insumo_id: this.insumo,
      insumo: fila?.insumo ?? '',
      cantidad: this.cantidad,
      unidad: fila?.unidad ?? '',
    });
    this.#anuncia(this.t('warehouseTreeTransferDone', this.#numero(this.cantidad), fila?.unidad ?? '', fila?.insumo ?? '', origen?.nombre ?? this.origen, destino?.nombre ?? this.destino));
  };

  /** El problema del traspaso (o `null` si se puede hacer). */
  #problema(): string | null {
    if (!this.origen || !this.destino) return this.t('warehouseTreeSameWarehouse');
    if (this.origen === this.destino) return this.t('warehouseTreeSameWarehouse');
    if (!this.insumo) return this.t('warehouseTreeNoItem');
    if (!(this.cantidad > 0)) return this.t('warehouseTreeNoAmount');
    const fila = this.existenciasDe(this.origen).find((s) => (s.insumo_id || s.id) === this.insumo);
    if (!fila) return this.t('warehouseTreeNoStockInOrigin');
    if ((Number(fila.cantidad) || 0) < this.cantidad) return this.t('warehouseTreeNotEnough', this.#numero(fila.cantidad), fila.unidad);
    return null;
  }

  /** El texto que se anuncia (el estado vivo del componente). */
  #anuncia(texto: string): void {
    this.error = '';
    this.anuncio = texto;
  }

  /** El numero tal como va en un campo (punto decimal, sin separadores). */
  #numero(valor: number): string {
    if (!Number.isFinite(valor)) return '';
    return String(Number(valor.toFixed(DECIMALES)));
  }
}

define(IswcWarehouseTree);
