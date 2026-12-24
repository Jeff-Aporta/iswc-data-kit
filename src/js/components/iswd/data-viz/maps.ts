// @contexto INDICE.md · src/js/components/iswd/data-viz/maps.md
import { emit, IswcElement, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { withStyleAttrs } from '@jeff-aporta/iswc-base/core/attrs.min.mjs';

import { svgEl } from '@jeff-aporta/iswc-base/core/svg-chart-engine.min.mjs';
import type { Viewport, DragState, TileCfg } from "./schemas/maps.schemas.js";
import css from 'iswc:css';
import { MapaLeaflet } from './utils/mapa-leaflet.js';
import type { AccionMarcador, OpcionesMarcador, Paso, Punto, Recorrido, Ruta } from './utils/mapa-leaflet.js';
import { ENLACE_MAPS_POR_DEFECTO, tieneInfo } from './utils/mapa-leaflet.js';
import type { MapsEventos } from './schemas/maps.schemas.js';

/** Viewport geográfico (lon/lat) usado por <iswc-maps>. */

/** Estado de arrastre del usuario (pan). */

/** Config leída del slot JSON cuando `engine="tile"`. */

/**
 * «Hace X» en texto corto: segundos, minutos, horas o días. Se usa para el «actualizado hace…»
 * de la ficha del marcador (no depende de la configuración regional).
 */
function hace(ms: number): string {
  const seg = Math.max(0, Math.round((Date.now() - ms) / 1000));
  if (seg < 60) return `${seg} s`;
  const min = Math.round(seg / 60);
  if (min < 60) return `${min} min`;
  const hor = Math.round(min / 60);
  if (hor < 24) return `${hor} h`;
  return `${Math.round(hor / 24)} d`;
}

/**
 * <iswc-maps> — Visualizador geográfico.
 *
 * Modo nativo (default): lienzo SVG que mapea coordenadas (lat, lon) a un
 * viewport interno mediante una proyección equirectangular. Permite
 * marcadores, zoom y pan, todo sin dependencias externas.
 *
 * Modo tile: atributo `engine="tile"` y un `<script type="application/json">`
 * con `{ tileUrl, attribution, zoom, center }` para apuntar a un proveedor
 * (OpenStreetMap, etc.) embebido vía iframe (no requiere libs en este bundle).
 *
 * Atributos
 *   viewbox       cuadro inicial: "minLon,minLat,maxLon,maxLat" (default mundo)
 *   zoom          zoom inicial 1..n para vista controlada por JS
 *   engine        svg | tile | leaflet (Leaflet + teselas OSM + rutas OSRM; API abajo)
 *   center        "lat,lon" inicial en modo leaflet
 *   pickable      deja elegir un punto con un clic o arrastrando el pin (modo leaflet; emite iswc-pick)
 *
 * API del modo leaflet (promesas; esperan a que cargue Leaflet)
 *   addMarker(id, [lat, lon], { html, label, size })  agrega o mueve un marcador (html = emoji, svg…)
 *   updateMarker(id, { updatedAt, actions, … })      actualiza la ficha de un marcador sin recrearlo
 *   route([lat, lon], [lat, lon], color?)          ruta más rápida por calles → { coords, distance, duration, steps }
 *   travel(id, ruta, ms, alPaso?, alAvance?)       recorre la ruta girando el marcador según el rumbo
 *   center([lat, lon], zoom?)
 *   pick([lat, lon], zoom?)                        pone el punto elegido (sin emitir evento)
 *   interactive   boolean — false desactiva pan/zoom (mostrar)
 *
 * Ficha de un marcador (al pulsarlo): tooltip del kit con el rol, «actualizado hace X» y un botón de
 * info que abre un menú con las acciones del marcador (por defecto, abrirlo en Google Maps).
 *   addMarker(id, punto, { role: 'repartidor', updatedAt: Date.now(), link: 'https://…?query={lat},{lng}',
 *                          actions: [{ label: 'Abrir repartidor en Google Maps' }, { label: 'Abrir destino', point: destino }] })
 *
 * Marcadores
 *   <iswc-map-marker lat="4.6" lon="-74.0" label="Bogotá">
 *     <span slot="popup">Capital de Colombia</span>
 *   </iswc-map-marker>
 *
 * Eventos
 *   iswc-viewport   detail: { minLon, minLat, maxLon, maxLat }
 *   iswc-marker-click  detail: { marker }  (en modo leaflet, `marker` es el id del marcador)
 *   iswc-marker-action detail: { id, label, url, point }
 *   iswc-pick       detail: { lat, lon }  (con `pickable`)
 */
(() => {
  const OBSERVED = ['viewbox', 'zoom', 'engine', 'interactive'];

  class IswcMaps extends withStyleAttrs(IswcElement) {
    static override tag = 'iswc-maps';
    declare static events: MapsEventos;
    static override css = css;
    /** La ficha del marcador se monta con piezas del kit (tooltip, botón, menú). */
    static override deps = ['iswc-tooltip', 'iswc-button', 'iswc-icon', 'iswc-dropdown', 'iswc-dropdown-item'];

    static override observed = [...OBSERVED, 'grid-color', 'meridian-color'];
    #mounted = false;
    #vp: Viewport = { minLon: -180, minLat: -85, maxLon: 180, maxLat: 85 };
    #onWinPointerUp!: () => void;

    constructor() {
      super();
      this.shadowRoot!.innerHTML = /* html */ `
        <div part="root" class="root">
          <div class="zoom-info"></div>
          <div part="canvas" class="canvas"></div>
          <iswc-tooltip class="ficha" part="marker-info" trigger="manual" placement="top"></iswc-tooltip>
        </div>
      `;
      this.#canvas = this.shadowRoot!.querySelector<HTMLElement>('.canvas')!;
      this.#zoomInfo = this.shadowRoot!.querySelector<HTMLElement>('.zoom-info')!;
      this.#ficha = this.shadowRoot!.querySelector<HTMLElement>('.ficha')!;
      this.#canvas.addEventListener('wheel', (e: WheelEvent) => this.#onWheel(e), { passive: false });
      this.#canvas.addEventListener('pointerdown', (e: PointerEvent) => this.#onDown(e));
      this.#canvas.addEventListener('pointermove', (e: PointerEvent) => this.#onMove(e));
      this.#canvas.addEventListener('pointerup', () => this.#onUp());
      this.#onWinPointerUp = () => this.#endDrag();
      // Al cerrar la ficha se cierra también su menú (si quedó abierto).
      this.#ficha.addEventListener('iswc-after-hide', () => this.#ficha.querySelector('iswc-dropdown')?.removeAttribute('open'));
    }

    override connectedCallback(): void {
      super.connectedCallback();
      this.#mounted = true;
      this.#readViewbox();
      this.#render();
      this.#syncMarkers();
      window.addEventListener('pointerup', this.#onWinPointerUp);
    }

    override disconnectedCallback(): void {
      this.#mounted = false;
      window.removeEventListener('pointerup', this.#onWinPointerUp);
    }

    override attributeChangedCallback(name: string, oldVal: string | null, newVal: string | null): void {
      super.attributeChangedCallback(name, oldVal, newVal);
      if (!this.#mounted || oldVal === newVal) return;
      if (name === 'viewbox') this.#readViewbox();
      this.#render();
    }

    #readViewbox(): void {
      const v = this.getAttribute('viewbox');
      if (!v) return;
      const parts = v.split(',').map(Number);
      if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n))) return;
      const [a, b, c, d] = parts;
      if (a === undefined || b === undefined || c === undefined || d === undefined) return;
      this.#vp = { minLon: Math.min(a, c), maxLon: Math.max(a, c), minLat: Math.min(b, d), maxLat: Math.max(b, d) };
    }

    #engine(): string { return this.getAttribute('engine') || 'svg'; }

    #leaflet: MapaLeaflet | null = null;
    /** Motor leaflet (se crea una vez; los cambios de atributo no lo rehacen). */
    #mapa(): MapaLeaflet {
      if (!this.#leaflet) {
        const [la, lo] = (this.getAttribute('center') || '4.5339,-75.6811').split(',').map(Number);
        this.#canvas.classList.add('leaflet');
        this.#leaflet = new MapaLeaflet(this.shadowRoot!, this.#canvas, [la || 0, lo || 0], Number(this.getAttribute('zoom')) || 14, (id) => this.#pulsarMarcador(id));
        if (this.hasAttribute('pickable')) void this.#leaflet.permitirElegir(([lat, lon]) => emit(this, 'iswc-pick', { lat, lon }));
      }
      return this.#leaflet;
    }
    addMarker(id: string, p: Punto, o?: OpcionesMarcador) { return this.#mapa().marcador(id, p, o); }
    /** Actualiza la ficha de un marcador (rol, «actualizado hace», acciones) sin quitarlo del mapa. */
    updateMarker(id: string, o: OpcionesMarcador) {
      const previo = this.#mapa().opciones(id) ?? {};
      return this.#mapa().marcador(id, this.#mapa().posicion(id) ?? [0, 0], { ...previo, ...o });
    }
    /** Actualiza un dato de la ficha (p. ej. `updatedAt`) sin recrear el marcador ni moverlo. */
    actualizar(id: string, o: Partial<OpcionesMarcador>) { this.#mapa().actualizar(id, o); }
    route(desde: Punto, hasta: Punto, color?: string): Promise<Ruta> { return this.#mapa().ruta(desde, hasta, color); }
    travel(id: string, ruta: Ruta, ms: number, alPaso?: (p: Paso, i: number) => void, alAvance?: (f: number) => void): Recorrido { return this.#mapa().animar(id, ruta, ms, alPaso, alAvance); }
    center(p: Punto, zoom?: number) { return this.#mapa().centrar(p, zoom); }
    /** Pone el punto elegido y centra el mapa en el. */
    pick(p: Punto, zoom?: number) { void this.#mapa().centrar(p, zoom); return this.#mapa().elegir(p); }
    /** Encuadra todos los marcadores y la ruta (motor leaflet). */
    fit(margin?: number) { return this.#mapa().encuadrar(margin); }

    // ── Ficha del marcador: tooltip del kit con el rol, «actualizado hace X» y el menú de acciones ──
    /** Al pulsar un marcador: avisa y abre su ficha (si tiene datos). */
    #pulsarMarcador(id: string): void {
      emit(this, 'iswc-marker-click', { marker: id });
      const o = this.#mapa().opciones(id);
      if (!o || !tieneInfo(o)) return;
      const el = this.#mapa().elemento(id);
      if (!el) return;
      // Sin el tooltip del kit (app sin la pieza cargada): la etiqueta simple de Leaflet.
      if (!customElements.get('iswc-tooltip')) { this.#mapa().aviso(id, this.#textoInfo(o)); return; }
      this.#ficha.replaceChildren(this.#construirFicha(id, o));
      this.#ficha.setAttribute('for', el.id);
      this.#ficha.setAttribute('open', '');
    }

    /** Texto de la ficha: rol · etiqueta y «actualizado hace X». */
    #textoInfo(o: OpcionesMarcador): string {
      const titulo = [o.role, o.label].filter(Boolean).join(' · ');
      const cuando = o.updatedAt ? `actualizado hace ${hace(o.updatedAt)}` : (o.tooltip ?? '');
      return [titulo, cuando].filter(Boolean).join(' — ');
    }

    /** Construye el contenido del tooltip: rol, última actualización y el botón de info con su menú. */
    #construirFicha(id: string, o: OpcionesMarcador): HTMLElement {
      const caja = document.createElement('div');
      caja.className = 'mk-info';
      const titulo = document.createElement('div');
      titulo.className = 'mk-rol';
      titulo.textContent = [o.role, o.label].filter(Boolean).join(' · ');
      caja.appendChild(titulo);
      if (o.updatedAt || o.tooltip) {
        const act = document.createElement('div');
        act.className = 'mk-act';
        act.textContent = o.updatedAt ? `actualizado hace ${hace(o.updatedAt)}` : (o.tooltip ?? '');
        caja.appendChild(act);
      }
      if (o.actions?.length) {
        const menu = document.createElement('iswc-dropdown');
        menu.className = 'mk-menu';
        menu.setAttribute('placement', 'bottom-end');
        const boton = document.createElement('iswc-button');
        boton.className = 'mk-boton';
        boton.setAttribute('slot', 'trigger');
        boton.setAttribute('variant', 'text');
        boton.setAttribute('color', 'neutral');
        boton.setAttribute('size', 'small');
        boton.setAttribute('aria-label', 'Acciones del marcador');
        boton.setAttribute('title', 'Acciones del marcador');
        const icono = document.createElement('iswc-icon');
        icono.setAttribute('slot', 'start');
        icono.setAttribute('icon', 'mdi:information-outline');
        boton.appendChild(icono);
        menu.appendChild(boton);
        o.actions.forEach((accion, i) => {
          const item = document.createElement('iswc-dropdown-item');
          item.setAttribute('value', String(i));
          item.textContent = accion.label;
          item.dataset.href = this.#enlace(id, accion, o);
          if (accion.icon) {
            const ic = document.createElement('iswc-icon');
            ic.setAttribute('slot', 'icon');
            ic.setAttribute('icon', accion.icon);
            item.appendChild(ic);
          }
          menu.appendChild(item);
        });
        menu.addEventListener('iswc-dropdown-item-select', (ev) => {
          const item = (ev as CustomEvent<{ item?: HTMLElement }>).detail?.item;
          const accion = o.actions?.[Number(item?.getAttribute('value'))];
          if (!accion) return;
          this.#ejecutarAccion(id, accion, o);
        });
        caja.appendChild(menu);
      }
      return caja;
    }

    /** Enlace externo de una acción (plantilla con {lat} y {lng}). */
    #enlace(id: string, accion: AccionMarcador, o: OpcionesMarcador): string {
      const punto = accion.point ?? this.#mapa().posicion(id) ?? [0, 0];
      const plantilla = accion.href ?? o.link ?? ENLACE_MAPS_POR_DEFECTO;
      return plantilla.replaceAll('{lat}', String(punto[0])).replaceAll('{lng}', String(punto[1]));
    }

    /** Ejecuta la acción: la de código, o el enlace externo en pestaña nueva (rel=noopener). */
    #ejecutarAccion(id: string, accion: AccionMarcador, o: OpcionesMarcador): void {
      const punto = accion.point ?? this.#mapa().posicion(id) ?? [0, 0];
      const url = this.#enlace(id, accion, o);
      if (accion.onSelect) {
        accion.onSelect(punto);
      } else if (url) {
        const a = document.createElement('a');
        a.href = url;
        a.target = accion.target ?? '_blank';
        a.rel = accion.rel ?? 'noopener noreferrer';
        a.style.display = 'none';
        this.shadowRoot!.appendChild(a);
        a.click();
        a.remove();
      }
      emit(this, 'iswc-marker-action', { id, label: accion.label, url, point: punto });
    }

    #render(): void {
      const engine = this.#engine();
      if (engine === 'leaflet') { this.#mapa(); return; }
      this.#canvas.innerHTML = '';
      if (engine === 'tile') {
        this.#renderTile();
        return;
      }
      this.#renderSvg();
    }

    #renderTile(): void {
      const script = [...this.children].find((c: Element) => c.tagName === 'SCRIPT' && /json/i.test((c as HTMLScriptElement).type || ''));
      let cfg: TileCfg = {};
      try { cfg = script ? JSON.parse(script.textContent || '') as TileCfg : {}; } catch {}
      const url = cfg.tileUrl || 'https://www.openstreetmap.org/export/embed.html';
      const iframe = document.createElement('iframe');
      iframe.className = 'tile-iframe';
      iframe.loading = 'lazy';
      iframe.title = 'Mapa';
      const params: string[] = [];
      if (cfg.bbox) params.push(`bbox=${cfg.bbox}`);
      if (typeof cfg.zoom === 'number') params.push(`zoom=${cfg.zoom}`);
      if (cfg.center) params.push(`center=${cfg.center}`);
      params.push('layer=mapnik');
      iframe.src = url + (url.includes('?') ? '&' : '?') + params.join('&');
      this.#canvas.appendChild(iframe);
      if (cfg.attribution) {
        const attr = document.createElement('small');
        attr.className = 'attribution';
        attr.innerHTML = cfg.attribution;
        this.#canvas.appendChild(attr);
      }
    }

    #renderSvg(): void {
      const W = Math.max(this.#canvas.clientWidth, 320);
      const H = Math.max(this.#canvas.clientHeight, 240);
      const svg = svgEl('svg', { class: 'map', width: W, height: H, viewBox: `0 0 ${W} ${H}` });
      this.#canvas.appendChild(svg);
      // caja informativa del viewport
      const info = svgEl('text', { x: 8, y: 16, class: 'vp-text' });
      info.textContent = `${this.#vp.minLon.toFixed(2)},${this.#vp.minLat.toFixed(2)} → ${this.#vp.maxLon.toFixed(2)},${this.#vp.maxLat.toFixed(2)}`;
      svg.appendChild(info);
      // rejilla
      const g = 12, gs = 5;
      for (let i = 1; i < gs; i++) {
        svg.appendChild(svgEl('line', { x1: (W * i) / gs, x2: (W * i) / gs, y1: 0, y2: H, class: 'grid' }));
        svg.appendChild(svgEl('line', { x1: 0, x2: W, y1: (H * i) / gs, y2: (H * i) / gs, class: 'grid' }));
      }
      // paralelos/meridianos cada g grados
      for (let lat = Math.floor(this.#vp.minLat / g) * g; lat <= this.#vp.maxLat; lat += g) {
        const y = this.#project(lat, this.#vp.minLon, W, H).y;
        svg.appendChild(svgEl('line', { x1: 0, x2: W, y1: y, y2: y, class: 'meridian' }));
        const tickLabel = svgEl('text', { x: 4, y: y - 2, class: 'tick' });
        tickLabel.textContent = `${lat}°`;
        svg.appendChild(tickLabel);
      }
      for (let lon = Math.floor(this.#vp.minLon / g) * g; lon <= this.#vp.maxLon; lon += g) {
        const x = this.#project(this.#vp.minLat, lon, W, H).x;
        svg.appendChild(svgEl('line', { x1: x, x2: x, y1: 0, y2: H, class: 'meridian' }));
        const tickLabel = svgEl('text', { x: x + 4, y: 12, class: 'tick' });
        tickLabel.textContent = `${lon}°`;
        svg.appendChild(tickLabel);
      }
      // markers
      this.#syncMarkers();
      this.#emit();
    }

    #project(lat: number, lon: number, W: number, H: number): { x: number; y: number } {
      const x = ((lon - this.#vp.minLon) / (this.#vp.maxLon - this.#vp.minLon)) * W;
      // invertir lat (Y crece hacia abajo)
      const y = (1 - (lat - this.#vp.minLat) / (this.#vp.maxLat - this.#vp.minLat)) * H;
      return { x, y };
    }

    #syncMarkers(): void {
      const svg = this.shadowRoot!.querySelector<HTMLElement>('svg.map');
      if (!svg) return;
      const W = +(svg.getAttribute('width') || '0');
      const H = +(svg.getAttribute('height') || '0');
      const markers = [...this.querySelectorAll<HTMLElement>(':scope > iswc-map-marker')];
      for (const m of markers) {
        const lat = Number(m.getAttribute('lat'));
        const lon = Number(m.getAttribute('lon'));
        if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
        const p = this.#project(lat, lon, W, H);
        const c = svgEl('circle', { cx: p.x, cy: p.y, r: 6, class: 'marker' });
        c.addEventListener('click', () => emit(this, 'iswc-marker-click', { marker: m }));
        svg.appendChild(c);
        const label = m.getAttribute('label');
        if (label) {
          const t = svgEl('text', { x: p.x + 8, y: p.y + 4, class: 'marker-label' });
          t.textContent = label;
          svg.appendChild(t);
        }
      }
    }

    #onWheel(e: WheelEvent): void {
      if (this.#engine() !== 'svg' || !this.hasAttribute('interactive')) return;
      e.preventDefault();
      const z = Math.exp(-e.deltaY * 0.001);
      const W = this.#canvas.clientWidth;
      const H = this.#canvas.clientHeight;
      // punto actual bajo cursor → en mapa
      const r = this.#canvas.getBoundingClientRect();
      const mx = e.clientX - r.left;
      const my = e.clientY - r.top;
      const lonAt = this.#vp.minLon + (mx / W) * (this.#vp.maxLon - this.#vp.minLon);
      const latAt = this.#vp.maxLat - (my / H) * (this.#vp.maxLat - this.#vp.minLat);
      const w = this.#vp.maxLon - this.#vp.minLon;
      const h = this.#vp.maxLat - this.#vp.minLat;
      const newW = w * z;
      const newH = h * z;
      const fracX = (lonAt - this.#vp.minLon) / w;
      const fracY = (this.#vp.maxLat - latAt) / h;
      this.#vp = {
        minLon: lonAt - fracX * newW,
        maxLon: lonAt + (1 - fracX) * newW,
        minLat: latAt - (1 - fracY) * newH,
        maxLat: latAt + fracY * newH,
      };
      this.#render();
    }

    #onDown(e: PointerEvent): void {
      if (this.#engine() !== 'svg' || !this.hasAttribute('interactive')) return;
      this.#drag = { x: e.clientX, y: e.clientY, start: { ...this.#vp } };
      this.#canvas.style.cursor = 'grabbing';
    }
    #onMove(e: PointerEvent): void {
      const drag = this.#drag;
      if (!drag) return;
      const W = this.#canvas.clientWidth;
      const H = this.#canvas.clientHeight;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      const w = drag.start.maxLon - drag.start.minLon;
      const h = drag.start.maxLat - drag.start.minLat;
      this.#vp = {
        minLon: drag.start.minLon - (dx / W) * w,
        maxLon: drag.start.maxLon - (dx / W) * w,
        minLat: drag.start.minLat + (dy / H) * h,
        maxLat: drag.start.maxLat + (dy / H) * h,
      };
      this.#render();
    }
    #onUp(): void { this.#endDrag(); }
    #endDrag(): void { this.#drag = null; this.#canvas.style.cursor = ''; }
    #drag: DragState | null = null;

    #emit(): void {
      emit(this, 'iswc-viewport', { ...this.#vp });
    }

    #canvas!: HTMLElement;
    #zoomInfo!: HTMLElement;
    /** Tooltip del kit con la ficha del marcador (rol, última actualización, acciones). */
    #ficha!: HTMLElement;
  }

  define(IswcMaps);

  class IswcMapMarker extends IswcElement {
    static override tag = 'iswc-map-marker';
    static override shadowInit: ShadowRootInit | null = null;
    static override observed = ['lat', 'lon', 'label'];
    override connectedCallback(): void { /* re-sincroniza el padre cuando entra */ }
  }
  define(IswcMapMarker);
})();
