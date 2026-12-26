// @contexto INDICE.md · agents/tests/diagramas/README.md
/**
 * diagram-ficha.ts — la interacción de información de TODOS los diagramas (una sola pieza compartida).
 *
 *   - Ratón: al pasar sobre un elemento aparece UN tooltip (el mismo estilo de vidrio del DER): título,
 *     tipo, `description` y filas (atributos, items, relaciones). Ancho razonable (en em), siempre dentro
 *     del viewport.
 *   - Táctil: no hay tooltip. Una pulsación larga (~500 ms, anillo de feedback, se cancela si el dedo se
 *     mueve o se levanta) abre un MODAL con toda la ficha. El toque simple no hace nada: no rompe el
 *     scroll ni el pan/zoom.
 *   - Accesible: el modal es un diálogo (`iswc-dialog` del kit si está definido; si no, `<dialog>` nativo
 *     con `showModal`): Escape, foco atrapado y botón de cerrar.
 *
 * Quien dibuja decide QUÉ es la ficha (`describirElemento`); esta pieza decide CÓMO se muestra.
 * Se apaga con `hover="off"` (tooltip), `touch-modal="off"` (modal) o `hover: false` / `touchModal: false`
 * en el payload. Doc: diagram-ficha.md
 */
import { inlineMdWeb } from '@jeff-aporta/iswc-base/core/tk-inline-md.min.mjs';

/** Un bloque de filas de la ficha (atributos, items, relaciones…). */
export type FichaSeccion = { titulo: string; filas: string[] };

/** Lo que se muestra de un elemento del diagrama: título, tipo (rol), `descripcion` (md o html, sanitizada) y secciones. */
export type FichaDiagrama = { titulo: string; tipo?: string; descripcion?: string; secciones?: FichaSeccion[] };

/** Lo que la ficha necesita del diagrama anfitrión. */
export type AnfitrionFicha = HTMLElement & { readonly wrap: HTMLElement; readonly tooltipEl: HTMLElement; describirElemento(camino: EventTarget[]): FichaDiagrama | null };

type MdLite = { mdToHtml: (src: string, o?: Record<string, unknown>) => string };
let mdLite: MdLite | null = null;
let mdCarga: Promise<void> | null = null;

/** Carga el md-lite del kit (una vez, sin bloquear): mientras no llega se usa el markdown en línea. */
export function precargarMd(): Promise<void> {
  mdCarga ??= import('@jeff-aporta/iswc-base/helpers/md-lite.min.mjs')
    .then((m) => { mdLite = m as unknown as MdLite; })
    .catch(() => { /* sin md-lite: queda el markdown en línea */ });
  return mdCarga;
}

const ETIQUETAS_FUera = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'LINK', 'META', 'BASE', 'FORM', 'INPUT', 'BUTTON', 'TEXTAREA', 'SELECT', 'SVG', 'MATH']);

/** Sanea HTML: sin scripts ni marcos, sin `on*`, sin `javascript:` ni `data:` en enlaces. */
export function sanearHtml(html: string): string {
  const t = document.createElement('template');
  t.innerHTML = html;
  const recorrer = (n: Element): void => {
    for (const hijo of [...n.children]) {
      if (ETIQUETAS_FUera.has(hijo.tagName.toUpperCase())) { hijo.remove(); continue; }
      for (const a of [...hijo.attributes]) {
        const nombre = a.name.toLowerCase();
        const valor = a.value.trim().toLowerCase().replace(/[\s\u0000-\u001f]+/g, '');
        if (nombre.startsWith('on') || nombre === 'style' || nombre === 'srcdoc'
          || ((nombre === 'href' || nombre === 'src' || nombre === 'xlink:href') && /^(javascript|data|vbscript):/.test(valor))) {
          hijo.removeAttribute(a.name);
        }
      }
      if (hijo.tagName === 'A') { hijo.setAttribute('target', '_blank'); hijo.setAttribute('rel', 'noreferrer noopener'); }
      recorrer(hijo);
    }
  };
  recorrer(t.content as unknown as Element);
  return t.innerHTML;
}

/** `description` (md o html) → html sano. Con md-lite del kit si ya llegó; si no, markdown en línea. */
export function descripcionAHtml(src: string): string {
  const s = String(src ?? '').trim();
  if (!s) return '';
  if (/<\/?[a-z][\s\S]*>/i.test(s)) return sanearHtml(s);
  if (mdLite) return sanearHtml(mdLite.mdToHtml(s, { componentes: false }));
  return sanearHtml(s.split(/\n{2,}/).map((p) => `<p>${inlineMdWeb(p).replace(/\n/g, '<br>')}</p>`).join(''));
}

const ESTILOS = /* css */ `
:where(.dg-tooltip[popover]){border:0;margin:0;overflow:visible}
.dg-tooltip,.dg-tooltip[popover]{position:fixed!important;inset:auto;inline-size:max-content;min-inline-size:min(16em,calc(100vw - 1em));max-inline-size:min(28em,calc(100vw - 1em));padding:.55em .8em;font-size:.85em;white-space:normal;overflow-wrap:anywhere;z-index:60}
.dg-tooltip[hidden]{display:none!important}
.dg-tooltip__title{font-size:1em}
.dg-tooltip__tipo{display:block;font-size:.72em;opacity:.65;text-transform:uppercase;letter-spacing:.04em}
.dg-tooltip__desc p,.dg-ficha__desc p{margin:.3em 0}
.dg-tooltip__desc p:first-child,.dg-ficha__desc p:first-child{margin-block-start:0}
.dg-tooltip__sec{margin-block-start:.45em}
.dg-tooltip__sec-t{font-size:.72em;opacity:.65;text-transform:uppercase;letter-spacing:.04em}
.dg-tooltip__fila{display:block;line-height:1.4}
.dg-ficha-press{position:fixed;inline-size:2.6em;block-size:2.6em;margin:-1.3em 0 0 -1.3em;border:.15em solid var(--iswc-accent,#4f46e5);border-radius:50%;pointer-events:none;z-index:70;animation:dg-press .5s linear forwards}
@keyframes dg-press{from{transform:scale(.25);opacity:.9}to{transform:scale(1);opacity:.2}}
@media (prefers-reduced-motion:reduce){.dg-ficha-press{animation:none;opacity:.5}}
dialog.dg-ficha-modal{inline-size:min(34em,calc(100vw - 2em));max-block-size:calc(100vh - 2em);padding:0;border:1px solid var(--iswc-border);border-radius:var(--iswc-radius, .25em);background:var(--iswc-bg-elev,#fff);color:var(--iswc-text,#111);box-shadow:var(--iswc-shadow,0 1em 3em #0006)}
dialog.dg-ficha-modal::backdrop{background:#0008}
.dg-ficha{display:flex;flex-direction:column;max-block-size:calc(100vh - 2em)}
.dg-ficha__head{display:flex;align-items:flex-start;gap:.6em;padding:.8em 1em;border-block-end:1px solid var(--iswc-border)}
.dg-ficha__titulo{flex:1;margin:0;font-size:1.1em}
.dg-ficha__tipo{display:block;font-size:.7em;font-weight:400;opacity:.65;text-transform:uppercase;letter-spacing:.04em}
.dg-ficha__cerrar{flex:none;inline-size:2.2em;block-size:2.2em;border:0;border-radius:var(--iswc-radius, .25em);background:transparent;color:inherit;font-size:1em;cursor:pointer}
.dg-ficha__cerrar:hover,.dg-ficha__cerrar:focus-visible{background:color-mix(in srgb,currentColor 12%,transparent)}
.dg-ficha__cuerpo{padding:.8em 1em 1em;overflow:auto}
.dg-ficha__sec{margin-block-start:.9em}
.dg-ficha__sec h3{margin:0 0 .3em;font-size:.8em;opacity:.7;text-transform:uppercase;letter-spacing:.04em}
.dg-ficha__sec ul{margin:0;padding-inline-start:1.2em}
`;

/** Estilos compartidos de la ficha, una vez por shadow root. */
function asegurarEstilos(h: AnfitrionFicha): void {
  const raiz = h.shadowRoot;
  if (!raiz || raiz.querySelector('style[data-dg-ficha]')) return;
  const st = document.createElement('style');
  st.setAttribute('data-dg-ficha', '');
  st.textContent = ESTILOS;
  raiz.appendChild(st);
}

/**
 * El tooltip vive en la capa superior (popover manual): ningún `overflow` ni `transform` de un ancestro
 * (el contenedor del diagrama, una pestaña, el pan/zoom) lo recorta ni le cambia el origen.
 */
function subirACapaSuperior(tip: HTMLElement): void {
  const t = tip as HTMLElement & { showPopover?: () => void };
  if (typeof t.showPopover !== 'function') return;
  if (!tip.hasAttribute('popover')) tip.setAttribute('popover', 'manual');
  if (!tip.matches(':popover-open')) { try { t.showPopover(); } catch { /* desconectado */ } }
}

/**
 * Coloca un tooltip `position: fixed` junto al puntero SIEMPRE dentro del viewport (a la derecha/abajo si
 * cabe; si no, al otro lado). Mide el origen real del bloque contenedor (un ancestro con `transform`
 * lo cambiaría) y compensa.
 */
export function posicionarTooltip(tip: HTMLElement, cx: number, cy: number, margen = 8): void {
  subirACapaSuperior(tip);
  tip.style.left = '0px';
  tip.style.top = '0px';
  const o = tip.getBoundingClientRect();
  const vw = document.documentElement.clientWidth;
  const vh = document.documentElement.clientHeight;
  let x = cx + 16;
  if (x + o.width > vw - margen) x = cx - 16 - o.width;
  x = Math.max(margen, Math.min(x, vw - margen - o.width));
  let y = cy + 22;
  if (y + o.height > vh - margen) y = cy - 14 - o.height;
  y = Math.max(margen, Math.min(y, vh - margen - o.height));
  tip.style.left = `${x - o.left}px`;
  tip.style.top = `${y - o.top}px`;
}

const MAX_FILAS_TOOLTIP = 8;

function pintarTooltip(tip: HTMLElement, f: FichaDiagrama): void {
  tip.replaceChildren();
  tip.classList.add('iswc-rich');
  const t = document.createElement('span');
  t.className = 'dg-tooltip__title';
  t.innerHTML = inlineMdWeb(f.titulo);
  tip.appendChild(t);
  if (f.tipo) {
    const tp = document.createElement('span');
    tp.className = 'dg-tooltip__tipo';
    tp.textContent = f.tipo;
    tip.appendChild(tp);
  }
  if (f.descripcion) {
    const d = document.createElement('div');
    d.className = 'dg-tooltip__desc';
    d.innerHTML = descripcionAHtml(f.descripcion);
    tip.appendChild(d);
  }
  for (const s of f.secciones ?? []) {
    if (!s.filas.length) continue;
    const sec = document.createElement('div');
    sec.className = 'dg-tooltip__sec';
    const st = document.createElement('span');
    st.className = 'dg-tooltip__sec-t';
    st.textContent = s.titulo;
    sec.appendChild(st);
    for (const fila of s.filas.slice(0, MAX_FILAS_TOOLTIP)) {
      const r = document.createElement('span');
      r.className = 'dg-tooltip__fila';
      r.innerHTML = inlineMdWeb(fila);
      sec.appendChild(r);
    }
    if (s.filas.length > MAX_FILAS_TOOLTIP) {
      const r = document.createElement('span');
      r.className = 'dg-tooltip__fila';
      r.textContent = `… +${s.filas.length - MAX_FILAS_TOOLTIP}`;
      sec.appendChild(r);
    }
    tip.appendChild(sec);
  }
}

/** Contenido completo de la ficha (el del modal). */
function cuerpoFicha(f: FichaDiagrama, cerrar: () => void): HTMLElement {
  const raiz = document.createElement('div');
  raiz.className = 'dg-ficha';
  const head = document.createElement('div');
  head.className = 'dg-ficha__head';
  const h = document.createElement('h2');
  h.className = 'dg-ficha__titulo';
  h.innerHTML = inlineMdWeb(f.titulo);
  if (f.tipo) {
    const tp = document.createElement('span');
    tp.className = 'dg-ficha__tipo';
    tp.textContent = f.tipo;
    h.appendChild(tp);
  }
  const x = document.createElement('button');
  x.type = 'button';
  x.className = 'dg-ficha__cerrar';
  x.setAttribute('aria-label', 'Cerrar');
  x.textContent = '✕';
  x.addEventListener('click', cerrar);
  head.append(h, x);
  const cuerpo = document.createElement('div');
  cuerpo.className = 'dg-ficha__cuerpo';
  if (f.descripcion) {
    const d = document.createElement('div');
    d.className = 'dg-ficha__desc';
    d.innerHTML = descripcionAHtml(f.descripcion);
    cuerpo.appendChild(d);
  }
  for (const s of f.secciones ?? []) {
    if (!s.filas.length) continue;
    const sec = document.createElement('div');
    sec.className = 'dg-ficha__sec';
    const st = document.createElement('h3');
    st.textContent = s.titulo;
    const ul = document.createElement('ul');
    for (const fila of s.filas) {
      const li = document.createElement('li');
      li.innerHTML = inlineMdWeb(fila);
      ul.appendChild(li);
    }
    sec.append(st, ul);
    cuerpo.appendChild(sec);
  }
  raiz.append(head, cuerpo);
  return raiz;
}

/** Abre el modal de la ficha: `iswc-dialog` del kit si está definido; si no, `<dialog>` nativo. */
export function abrirFichaModal(h: AnfitrionFicha, f: FichaDiagrama): HTMLElement | null {
  const raiz = h.shadowRoot;
  if (!raiz) return null;
  asegurarEstilos(h);
  raiz.querySelectorAll('.dg-ficha-modal').forEach((n) => n.remove());
  let modal: HTMLElement;
  const kit = customElements.get('iswc-dialog');
  if (kit) {
    const dlg = document.createElement('iswc-dialog') as HTMLElement & { show?: () => void; open?: boolean };
    dlg.className = 'dg-ficha-modal';
    dlg.setAttribute('label', f.titulo.replace(/[*`_]/g, ''));
    dlg.appendChild(cuerpoFicha(f, () => dlg.remove()));
    dlg.addEventListener('iswc-after-hide', () => dlg.remove());
    raiz.appendChild(dlg);
    if (typeof dlg.show === 'function') dlg.show();
    else dlg.open = true;
    modal = dlg;
  } else {
    const dlg = document.createElement('dialog');
    dlg.className = 'dg-ficha-modal';
    dlg.setAttribute('aria-label', f.titulo.replace(/[*`_]/g, ''));
    const cerrar = (): void => { dlg.close(); };
    dlg.appendChild(cuerpoFicha(f, cerrar));
    dlg.addEventListener('close', () => dlg.remove());
    // Clic en el fondo (fuera de la caja) cierra; no el «clic» fantasma que sigue a la pulsación larga.
    const abierto = performance.now();
    dlg.addEventListener('click', (e) => { if (e.target === dlg && performance.now() - abierto > 900) dlg.close(); });
    raiz.appendChild(dlg);
    dlg.showModal();
    modal = dlg;
  }
  return modal;
}

const MS_PULSACION_LARGA = 500;
const PX_TOLERANCIA = 10;

function apagado(h: AnfitrionFicha, atributo: string, clavePayload: string): boolean {
  const a = h.getAttribute(atributo);
  if (a === 'off' || a === 'false' || a === 'none') return true;
  const p = (h as { payload?: Record<string, unknown> | null }).payload;
  return !!p && typeof p === 'object' && p[clavePayload] === false;
}

/**
 * Instala hover (ratón) y pulsación larga (táctil) sobre `h.wrap`. Devuelve el desinstalador.
 * El anfitrión implementa `describirElemento`; null = nada que mostrar ahí.
 */
export function instalarFicha(h: AnfitrionFicha, opts: { tooltipPropio?: boolean } = {}): () => void {
  const wrap = h.wrap;
  asegurarEstilos(h);
  void precargarMd();
  let temporizador: ReturnType<typeof setTimeout> | null = null;
  let origen = { x: 0, y: 0 };
  let anillo: HTMLElement | null = null;
  let tragarClic = false;

  const quitarAnillo = (): void => { anillo?.remove(); anillo = null; };
  const cancelar = (): void => {
    if (temporizador) clearTimeout(temporizador);
    temporizador = null;
    quitarAnillo();
  };

  const alMover = (e: PointerEvent): void => {
    if (e.pointerType === 'touch') {
      if (temporizador && Math.hypot(e.clientX - origen.x, e.clientY - origen.y) > PX_TOLERANCIA) cancelar();
      return;
    }
    if (opts.tooltipPropio || apagado(h, 'hover', 'hover')) return;
    const f = h.describirElemento(e.composedPath());
    if (!f) { h.tooltipEl.hidden = true; return; }
    h.tooltipEl.hidden = false;
    pintarTooltip(h.tooltipEl, f);
    posicionarTooltip(h.tooltipEl, e.clientX, e.clientY);
  };
  const alSalir = (e: PointerEvent): void => {
    if (e.pointerType === 'touch') return;
    if (!opts.tooltipPropio) h.tooltipEl.hidden = true;
  };
  const alPulsar = (e: PointerEvent): void => {
    if (e.pointerType !== 'touch' || apagado(h, 'touch-modal', 'touchModal')) return;
    const camino = e.composedPath();
    if (!h.describirElemento(camino)) return;
    cancelar();
    origen = { x: e.clientX, y: e.clientY };
    const raiz = h.shadowRoot;
    if (raiz) {
      anillo = document.createElement('div');
      anillo.className = 'dg-ficha-press';
      anillo.style.left = `${e.clientX}px`;
      anillo.style.top = `${e.clientY}px`;
      raiz.appendChild(anillo);
    }
    temporizador = setTimeout(() => {
      temporizador = null;
      quitarAnillo();
      const f = h.describirElemento(camino);
      if (!f) return;
      tragarClic = true;
      setTimeout(() => { tragarClic = false; }, 700);
      abrirFichaModal(h, f);
    }, MS_PULSACION_LARGA);
  };
  const alSoltar = (): void => cancelar();
  const alClic = (e: Event): void => {
    if (!tragarClic) return;
    e.stopPropagation();
    e.preventDefault();
    tragarClic = false;
  };
  // En táctil, la pulsación larga dispara el menú contextual: se suprime mientras corre.
  const alMenu = (e: Event): void => { if (temporizador || tragarClic) e.preventDefault(); };

  wrap.addEventListener('pointermove', alMover as EventListener);
  wrap.addEventListener('pointerleave', alSalir as EventListener);
  wrap.addEventListener('pointerdown', alPulsar as EventListener);
  wrap.addEventListener('pointerup', alSoltar);
  wrap.addEventListener('pointercancel', alSoltar);
  wrap.addEventListener('click', alClic, true);
  wrap.addEventListener('contextmenu', alMenu);
  return () => {
    cancelar();
    wrap.removeEventListener('pointermove', alMover as EventListener);
    wrap.removeEventListener('pointerleave', alSalir as EventListener);
    wrap.removeEventListener('pointerdown', alPulsar as EventListener);
    wrap.removeEventListener('pointerup', alSoltar);
    wrap.removeEventListener('pointercancel', alSoltar);
    wrap.removeEventListener('click', alClic, true);
    wrap.removeEventListener('contextmenu', alMenu);
  };
}

/** Primer elemento del camino cuyo `dataset` tenga alguna de las claves; devuelve clave e id. */
export function buscarEnCamino(camino: EventTarget[], claves: string[]): { clave: string; id: string; el: HTMLElement } | null {
  for (const n of camino) {
    const ds = (n as HTMLElement | undefined)?.dataset;
    if (!ds) continue;
    for (const k of claves) if (ds[k] != null) return { clave: k, id: ds[k]!, el: n as HTMLElement };
  }
  return null;
}

/** Texto plano de un `description`/`desc` de un objeto crudo del payload. */
export function descripcionDe(o: unknown): string | undefined {
  if (!o || typeof o !== 'object') return undefined;
  const r = o as Record<string, unknown>;
  const v = r.description ?? r.desc;
  return typeof v === 'string' && v.trim() ? v : undefined;
}

/** Desenvuelve el payload de un diagrama (`{ er: {...} }` → `{...}`) probando las claves dadas. */
export function cuerpoPayload(payload: unknown, claves: string[]): Record<string, unknown> {
  const p = (payload && typeof payload === 'object' ? payload : {}) as Record<string, unknown>;
  for (const k of claves) {
    const v = p[k];
    if (v && typeof v === 'object' && !Array.isArray(v)) return v as Record<string, unknown>;
  }
  return p;
}

/** Objetos del payload (a cualquier profundidad) con `id` string; el primero de cada id gana. */
export function indexarPorId(payload: unknown): Map<string, Record<string, unknown>> {
  const mapa = new Map<string, Record<string, unknown>>();
  const ir = (v: unknown, n: number): void => {
    if (n > 40 || !v || typeof v !== 'object') return;
    if (Array.isArray(v)) { for (const x of v) ir(x, n + 1); return; }
    const o = v as Record<string, unknown>;
    if (typeof o.id === 'string' && !mapa.has(o.id)) mapa.set(o.id, o);
    for (const x of Object.values(o)) ir(x, n + 1);
  };
  ir(payload, 0);
  return mapa;
}

/** Arista cruda del payload (en cualquier `edges`/`links`/`relations`) por sus extremos; sirve cuando no trae `id`. */
export function aristaCruda(payload: unknown, from: string, to: string): Record<string, unknown> | undefined {
  let hallada: Record<string, unknown> | undefined;
  const ir = (v: unknown, n: number): void => {
    if (hallada || n > 40 || !v || typeof v !== 'object') return;
    if (Array.isArray(v)) { for (const x of v) ir(x, n + 1); return; }
    const o = v as Record<string, unknown>;
    if (String(o.from ?? o.source ?? '') === from && String(o.to ?? o.target ?? '') === to && ('from' in o || 'source' in o)) { hallada = o; return; }
    for (const x of Object.values(o)) ir(x, n + 1);
  };
  ir(payload, 0);
  return hallada;
}
