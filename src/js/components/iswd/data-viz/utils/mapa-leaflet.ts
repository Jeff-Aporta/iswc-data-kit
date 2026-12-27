// @contexto INDICE.md · src/js/components/iswd/data-viz/maps.md
/**
 * Motor `leaflet` de <iswc-maps>: Leaflet 1.9 (CDN, carga perezosa) con teselas de OpenStreetMap y una piel
 * minimalista por filtros CSS (gris en claro, invertida en oscuro; sigue el tema del kit en vivo), rutas por
 * calles con OSRM (servidor público) y animación de un marcador a lo largo de la ruta, girando según su
 * rumbo. Sin red para la ruta: línea recta con estimado por distancia. Todo gratis y sin llaves.
 */
const LEAFLET = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/';
/** Lo que se mueve va encima de lo fijo: Leaflet ordena por latitud y un punto quieto más al sur taparía al repartidor. */
const MOVING_LAYER = 1000;
const OSRM = 'https://router.project-osrm.org/route/v1/driving/';
// Piel minimalista (estilo de apps de movilidad). La licencia de los datos (ODbL) y de CARTO exige mencionarlos:
// queda una sola línea discreta, sin la bandera ni el enlace de Leaflet.
// Teselas OSM sin llave; la piel minimalista (gris en claro, invertida en oscuro) la pone el CSS por data-tema.
const TESELAS = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const CREDITO = '© OpenStreetMap';

/** ¿El tema efectivo del kit es oscuro? data-theme del documento o, si no hay, la preferencia del sistema. */
function temaOscuro(): boolean {
  const t = document.documentElement.getAttribute('data-theme') || document.documentElement.getAttribute('data-mode') || '';
  if (/dark|oscuro/.test(t)) return true;
  if (/light|claro/.test(t)) return false;
  return matchMedia('(prefers-color-scheme: dark)').matches;
}

/** [lat, lon] */
export type Punto = [number, number];
/** Instrucción de la ruta (giro, calle) con su punto. */
export type Paso = { text: string; at: Punto; distance: number };
/** Ruta calculada: puntos, metros, segundos y pasos. `exacta` = vino de OSRM (no línea recta). */
export type Ruta = { coords: Punto[]; distance: number; duration: number; steps: Paso[]; exacta: boolean };

/**
 * Plantilla de enlace externo por defecto de una acción de marcador: abre la posición en Google Maps.
 * `{lat}` y `{lng}` se sustituyen por las coordenadas del punto de la acción.
 */
export const ENLACE_MAPS_POR_DEFECTO = 'https://www.google.com/maps/search/?api=1&query={lat},{lng}';

/**
 * Acción de un marcador (una entrada del menú de información).
 *
 *   label      texto del menú (obligatorio).
 *   icon       id de icono del kit ('mdi:map-marker'); opcional.
 *   point      punto al que apunta la acción; por defecto, la posición actual del marcador.
 *   href       plantilla del enlace externo ('{lat}', '{lng}'); por defecto, `link` del marcador.
 *   target     destino del enlace ('_blank' por defecto).
 *   rel        rel del enlace ('noopener noreferrer' por defecto).
 *   onSelect   acción de código: si está, el componente NO abre el enlace (la app lo hace).
 */
export type AccionMarcador = { label: string; icon?: string; point?: Punto; href?: string; target?: string; rel?: string; onSelect?: (punto: Punto) => void; };

/**
 * Opciones de un marcador: HTML propio (emoji, svg) o el pin por defecto, y su ficha de información.
 *
 *   role       papel del punto ('repartidor', 'restaurante', 'cliente'…): se muestra en la ficha.
 *   updatedAt  ms de la última posición conocida: la ficha dice «actualizado hace X».
 *   tooltip    texto extra de la ficha.
 *   actions    acciones del menú de info (se abren con el botón de información).
 *   link       plantilla del enlace externo por defecto de las acciones.
 */
export type OpcionesMarcador = { /** Pin del color de la marca, con la punta en el punto. */ pin?: boolean; html?: string; label?: string; size?: number; rotate?: boolean; role?: string; updatedAt?: number; tooltip?: string; actions?: AccionMarcador[]; link?: string; };

/** ¿El marcador lleva ficha de información (la del kit) o basta la etiqueta de Leaflet? */
export function tieneInfo(o: OpcionesMarcador): boolean {
  return !!(o.actions?.length || o.updatedAt || o.role || o.tooltip);
}
/** Control de una animación en curso. */
export type Recorrido = { stop(): void; readonly progress: number; done: Promise<void> };

// deno-lint-ignore no-explicit-any
type L = any;
let carga: Promise<L> | null = null;

/** Carga Leaflet una vez por documento. */
function cargarLeaflet(): Promise<L> {
  const w = globalThis as unknown as { L?: L };
  if (w.L) return Promise.resolve(w.L);
  carga ??= new Promise((ok, ko) => {
    const s = document.createElement('script');
    s.src = LEAFLET + 'leaflet.js';
    s.onload = () => ok(w.L);
    s.onerror = () => ko(new Error('No se pudo cargar Leaflet'));
    document.head.appendChild(s);
  });
  return carga;
}

/** Distancia en metros entre dos puntos (haversine). */
export function metros(a: Punto, b: Punto): number {
  const R = 6371000;
  const rad = Math.PI / 180;
  const dLat = (b[0] - a[0]) * rad;
  const dLon = (b[1] - a[1]) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Rumbo en grados (0 = norte, sentido horario). */
function rumbo(a: Punto, b: Punto): number {
  const rad = Math.PI / 180;
  const y = Math.sin((b[1] - a[1]) * rad) * Math.cos(b[0] * rad);
  const x = Math.cos(a[0] * rad) * Math.sin(b[0] * rad) - Math.sin(a[0] * rad) * Math.cos(b[0] * rad) * Math.cos((b[1] - a[1]) * rad);
  return (Math.atan2(y, x) / rad + 360) % 360;
}

const GIROS: Record<string, string> = { left: 'Gira a la izquierda', right: 'Gira a la derecha', 'slight left': 'Ligeramente a la izquierda', 'slight right': 'Ligeramente a la derecha', 'sharp left': 'Gira cerrado a la izquierda', 'sharp right': 'Gira cerrado a la derecha', straight: 'Sigue derecho', uturn: 'Da la vuelta' };

/** Texto en español de un paso de OSRM. */
function textoPaso(st: { name?: string; maneuver: { type: string; modifier?: string } }): string {
  const calle = st.name ? ' por ' + st.name : '';
  const t = st.maneuver.type;
  if (t === 'depart') return 'Sale' + calle;
  if (t === 'arrive') return 'Llega al destino';
  if (t === 'roundabout' || t === 'rotary') return 'Toma la glorieta' + calle;
  return (GIROS[st.maneuver.modifier || 'straight'] || 'Continúa') + calle;
}

/** Pin de mapa del color de la marca; la punta (abajo, en el centro) es el punto exacto. */
const PIN = '<svg class="iswc-map-pin" viewBox="0 0 24 32" aria-hidden="true"><path d="M12 31C12 31 23 19.5 23 12A11 11 0 1 0 1 12C1 19.5 12 31 12 31Z"/><circle cx="12" cy="12" r="4.2"/></svg>';

/** Id del marcador que se mueve al elegir un punto. */
const ELEGIDO = 'elegido';

export class MapaLeaflet {
  #L: L = null;
  #mapa: L = null;
  #marcas = new Map<string, L>();
  #opciones = new Map<string, OpcionesMarcador>();
  #capas: L[] = [];
  #teselas: L = null;
  #oscuro = false;
  /** Al pulsar un marcador: lo usa el componente para abrir su ficha de información. */
  #alPulsar: ((id: string) => void) | null = null;
  readonly listo: Promise<void>;

  constructor(raiz: ShadowRoot, contenedor: HTMLElement, centro: Punto, zoom: number, alPulsar?: (id: string) => void) {
    this.#alPulsar = alPulsar ?? null;
    // La hoja de Leaflet va dentro del shadow: fuera no alcanzaría al mapa.
    const hoja = document.createElement('link');
    hoja.rel = 'stylesheet';
    hoja.href = LEAFLET + 'leaflet.css';
    raiz.prepend(hoja);
    this.listo = cargarLeaflet().then((L) => {
      this.#L = L;
      this.#mapa = L.map(contenedor, { zoomControl: false, attributionControl: false }).setView(centro, zoom);
      L.control.attribution({ prefix: false, position: 'bottomright' }).addAttribution(CREDITO).addTo(this.#mapa);
      this.#piel();
      // Sigue el tema en vivo: cambio de data-theme en el documento o de la preferencia del sistema.
      new MutationObserver(() => this.#piel()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-mode', 'class'] });
      matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => this.#piel());
      // El contenedor puede haber cambiado de tamaño mientras cargaba.
      new ResizeObserver(() => this.#mapa?.invalidateSize()).observe(contenedor);
    });
  }

  /** Pone la piel clara u oscura según el tema (solo si cambió). */
  #piel() {
    const oscuro = temaOscuro();
    if (this.#teselas && oscuro === this.#oscuro) return;
    this.#oscuro = oscuro;
    this.#teselas ??= this.#L.tileLayer(TESELAS, { maxZoom: 19 }).addTo(this.#mapa);
    this.#mapa.getContainer().dataset.tema = oscuro ? 'oscuro' : 'claro';
  }

  /** Encuadra marcadores y ruta (tras recalcular el tamaño, p. ej. al pasar a un modal). */
  async encuadrar(margen = 40) {
    await this.listo;
    this.#mapa.invalidateSize();
    const capas = [...this.#marcas.values(), ...this.#capas];
    if (!capas.length) return;
    this.#mapa.fitBounds(this.#L.featureGroup(capas).getBounds(), { padding: [margen, margen] });
  }

  /** Centra el mapa. */
  async centrar(p: Punto, zoom?: number) { await this.listo; this.#mapa.setView(p, zoom ?? this.#mapa.getZoom()); }

  /** Agrega o mueve un marcador. Con `html` usa ese contenido (emoji, svg, ícono). */
  async marcador(id: string, p: Punto, o: OpcionesMarcador = {}) {
    await this.listo;
    const L = this.#L;
    const tam = o.size ?? 34;
    const icono = o.pin
      ? L.divIcon({ className: 'iswc-map-icono', html: PIN, iconSize: [30, 40], iconAnchor: [15, 40], tooltipAnchor: [0, -36] })
      : o.html
      ? L.divIcon({ className: 'iswc-map-icono', html: `<div class="iswc-map-icono-in" style="font-size:${tam * 0.7}px;width:${tam}px;height:${tam}px">${o.html}</div>`, iconSize: [tam, tam], iconAnchor: [tam / 2, tam / 2] })
      : new L.Icon.Default({ imagePath: LEAFLET + 'images/' });
    // Las opciones se acumulan: actualizar un dato (updatedAt, acciones) no borra el resto.
    this.#opciones.set(id, { ...(this.#opciones.get(id) ?? {}), ...o });
    const previo = this.#marcas.get(id);
    if (previo) {
      if (!previo.getLatLng().equals(p)) previo.setZIndexOffset(MOVING_LAYER);
      previo.setLatLng(p);
      previo.setIcon(icono);
      this.#prepararElemento(previo, id);
      return;
    }
    const m = L.marker(p, { icon: icono, title: o.label || id }).addTo(this.#mapa);
    // Con ficha de información la etiqueta la pone el kit (tooltip); si no, la de Leaflet.
    if (o.label && !tieneInfo(o)) m.bindTooltip(o.label);
    m.on('click', () => this.#alPulsar?.(id));
    this.#marcas.set(id, m);
    if (id === ELEGIDO) this.#alArrastrar?.(m);
    this.#prepararElemento(m, id);
  }

  /** Pone (o mueve) el punto elegido: un pin que se puede arrastrar. */
  async elegir(p: Punto): Promise<void> {
    await this.marcador(ELEGIDO, p, { pin: true, label: 'Punto elegido' });
    this.#marcas.get(ELEGIDO)?.dragging?.enable();
  }

  #alArrastrar: ((m: L) => void) | null = null;
  /** Deja elegir un punto: con un clic en el mapa o arrastrando el pin. */
  async permitirElegir(alElegir: (p: Punto) => void): Promise<void> {
    await this.listo;
    this.#L.control.zoom({ position: 'topright', zoomInTitle: 'Acercar', zoomOutTitle: 'Alejar' }).addTo(this.#mapa);
    // Leaflet da vueltas al mundo: la longitud vuelve siempre a -180..180.
    const aPunto = (ll: L): Punto => { const { lat, lng } = ll.wrap(); return [lat, lng]; };
    this.#mapa.on('click', (e: L) => {
      const p = aPunto(e.latlng);
      void this.elegir(p).then(() => alElegir(p));
    });
    this.#alArrastrar = (m) => m.on('dragend', () => alElegir(aPunto(m.getLatLng())));
    const puesto = this.#marcas.get(ELEGIDO);
    if (puesto) this.#alArrastrar(puesto);
  }

  /** El elemento DOM del marcador (ancla de la ficha y destino del foco). */
  elemento(id: string): HTMLElement | null {
    const m = this.#marcas.get(id);
    return (m?.getElement?.() as HTMLElement | null) ?? null;
  }

  /** Posición actual del marcador (null si no existe). */
  posicion(id: string): Punto | null {
    const m = this.#marcas.get(id);
    if (!m) return null;
    const ll = m.getLatLng();
    return [ll.lat, ll.lng];
  }

  /** Opciones acumuladas del marcador. */
  opciones(id: string): OpcionesMarcador | undefined {
    return this.#opciones.get(id);
  }

  /** Actualiza datos de la ficha de un marcador sin recrearlo (p. ej. la última posición conocida). */
  actualizar(id: string, o: Partial<OpcionesMarcador>): void {
    const prev = this.#opciones.get(id);
    if (!prev) return;
    this.#opciones.set(id, { ...prev, ...o });
  }

  /** Etiqueta simple de Leaflet (respaldo cuando el kit no aporta la ficha). */
  aviso(id: string, texto: string): void {
    const m = this.#marcas.get(id);
    if (!m) return;
    m.unbindTooltip?.();
    m.bindTooltip(texto);
  }

  /** El marcador necesita id y foco: la ficha se ancla a él. */
  #prepararElemento(m: L, id: string): void {
    const el = m.getElement?.() as HTMLElement | null;
    if (!el) return;
    el.id = `iswc-maps-mk-${id.replace(/[^\w-]/g, '-')}`;
    el.setAttribute('tabindex', '0');
    el.setAttribute('role', 'button');
  }

  /** Ruta por calles más corta en tiempo (OSRM); sin red, línea recta a 25 km/h. La dibuja y encuadra. */
  async ruta(desde: Punto, hasta: Punto, color = '#3b82f6'): Promise<Ruta> {
    await this.listo;
    let r: Ruta;
    try {
      const url = `${OSRM}${desde[1]},${desde[0]};${hasta[1]},${hasta[0]}?overview=full&geometries=geojson&steps=true`;
      const j = await (await fetch(url)).json();
      const ruta = j.routes?.[0];
      if (!ruta) throw new Error('sin ruta');
      const steps: Paso[] = ruta.legs.flatMap((l: { steps: { name?: string; distance: number; maneuver: { type: string; modifier?: string; location: [number, number] } }[] }) => l.steps.map((st) => ({ text: textoPaso(st), at: [st.maneuver.location[1], st.maneuver.location[0]] as Punto, distance: st.distance })));
      r = { coords: ruta.geometry.coordinates.map((c: [number, number]) => [c[1], c[0]] as Punto), distance: ruta.distance, duration: ruta.duration, steps, exacta: true };
    } catch {
      const d = metros(desde, hasta);
      r = { coords: [desde, hasta], distance: d, duration: d / (25000 / 3600), steps: [{ text: 'Ruta directa (sin servicio de rutas)', at: desde, distance: d }], exacta: false };
    }
    const L = this.#L;
    for (const c of this.#capas) c.remove();
    const sombra = L.polyline(r.coords, { color: '#000', weight: 9, opacity: 0.18 }).addTo(this.#mapa);
    const linea = L.polyline(r.coords, { color, weight: 5, opacity: 0.9, dashArray: r.exacta ? undefined : '8 8' }).addTo(this.#mapa);
    this.#capas = [sombra, linea];
    this.#mapa.fitBounds(linea.getBounds(), { padding: [30, 30] });
    return r;
  }

  /**
   * Mueve el marcador `id` por la ruta en `ms` milisegundos, girándolo según el rumbo. `alPaso` avisa cada
   * instrucción al pasar por ella; `alAvance` da la fracción recorrida.
   */
  animar(id: string, ruta: Ruta, ms: number, alPaso?: (p: Paso, i: number) => void, alAvance?: (f: number) => void): Recorrido {
    const m = this.#marcas.get(id);
    m?.setZIndexOffset(MOVING_LAYER);
    const pts = ruta.coords;
    const acum = [0];
    for (let i = 1; i < pts.length; i++) acum.push(acum[i - 1]! + metros(pts[i - 1]!, pts[i]!));
    const total = acum.at(-1) || 1;
    const pasoEn = ruta.steps.map((s) => {
      let mejor = 0;
      let dMin = Infinity;
      pts.forEach((p, i) => { const d = metros(p, s.at); if (d < dMin) { dMin = d; mejor = i; } });
      return acum[mejor]!;
    });
    let siguientePaso = 0;
    let progreso = 0;
    let vivo = true;
    let fin!: () => void;
    const done = new Promise<void>((ok) => { fin = ok; });
    const t0 = performance.now();
    const cuadro = (t: number) => {
      if (!vivo || !m) return;
      progreso = Math.min(1, (t - t0) / ms);
      const d = progreso * total;
      let i = acum.findIndex((a) => a >= d);
      if (i <= 0) i = 1;
      const a = pts[i - 1]!;
      const b = pts[i]! ?? a;
      const tramo = acum[i]! - acum[i - 1]! || 1;
      const f = (d - acum[i - 1]!) / tramo;
      m.setLatLng([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
      const el = m.getElement()?.querySelector('.iswc-map-icono-in') as HTMLElement | null;
      // El ícono mira a la derecha (este): se resta 90° al rumbo; hacia el oeste se espeja para no ir de cabeza.
      if (el) { const r = rumbo(a, b); const oeste = r > 180; el.style.transform = `rotate(${oeste ? r - 270 : r - 90}deg)${oeste ? ' scaleX(-1)' : ''}`; }
      while (siguientePaso < pasoEn.length && d >= pasoEn[siguientePaso]!) { alPaso?.(ruta.steps[siguientePaso]!, siguientePaso); siguientePaso++; }
      alAvance?.(progreso);
      if (progreso < 1) requestAnimationFrame(cuadro);
      else fin();
    };
    requestAnimationFrame(cuadro);
    return { stop: () => { vivo = false; fin(); }, get progress() { return progreso; }, done };
  }
}
