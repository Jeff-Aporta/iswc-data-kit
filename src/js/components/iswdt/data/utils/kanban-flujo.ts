// @contexto INDICE.md · src/js/components/iswdt/data/kanban.md
/**
 * Piezas del flujo de <iswc-kanban>: tipos de seguimiento, formato de tiempos y los tres diálogos
 * (avance —rutinario o con evidencia—, rechazo, detalle con pestañas Notas · Rechazos · Métricas).
 * Todo se arma con componentes del kit (iswc-dialog, iswc-tab-group, iswc-textarea, iswc-file-input,
 * iswc-select, iswc-input, iswc-progress-bar, iswc-button, iswc-icon); el tablero solo decide cuándo abrirlos.
 */
import { pedirTag } from '@jeff-aporta/iswc-base/core/pedir-tag.min.mjs';

void Promise.all(['iswc-dialog', 'iswc-tab-group', 'iswc-tab', 'iswc-tab-panel', 'iswc-textarea', 'iswc-file-input', 'iswc-select', 'iswc-option', 'iswc-input', 'iswc-progress-bar', 'iswc-button', 'iswc-icon'].map((t) => pedirTag(t)));

/** Archivo adjunto ya serializado (data URL) para poder guardarse con la tarjeta. */
export type Adjunto = { name: string; type: string; url: string };
/** Nota de un paso: quién la dejó, al pasar de qué etapa a cuál, texto y adjuntos. */
export type NotaPaso = { at: number; from: string; to: string; text: string; files: Adjunto[]; by?: string };
/**
 * Criterio del diálogo de un paso, declarado por la columna que lo recibe:
 * `confirm` (paso rutinario: solo confirmar «Continuar / Cancelar») o
 * `evidence` (paso con incidencia o evidencia útil: notas y adjuntos, siempre opcionales).
 */
export type ModoPaso = 'confirm' | 'evidence';
/** Tramo de tiempo en una etapa. `leave` vacío = etapa actual. `budget` en segundos. */
export type Tramo = { stage: string; enter: number; leave?: number; budget: number };
/** Evento de la bitácora del tablero. */
export type EventoTablero = { at: number; type: string; text: string; card?: string };
/** Resultado de un avance: nota y adjuntos (o false = cancelado). */
export type ResultadoAvance = { note?: string; files?: Adjunto[] } | false;
/** Motivo de rechazo. */
export type Rechazo = { by: 'cliente' | 'admin' | string; reason: string; note?: string; at: number };
/** Cancelación: quién la pide, por qué y cuándo. */
export type Cancelacion = { by: 'cliente' | 'admin' | string; reason?: string; at: number; note?: string; files?: Adjunto[] };
/** Dato muerto: lo que quedó cancelado y se muestra al pie de una tarjeta (gris y tachado). */
export type EntradaCancelada = { texto: string; by: string; reason?: string; at: number };

/** Segundos → «m:ss» (o «h:mm:ss»). Negativos con signo. */
export function reloj(seg: number): string {
  const s = Math.abs(Math.round(seg));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = String(s % 60).padStart(2, '0');
  const txt = h ? `${h}:${String(m).padStart(2, '0')}:${r}` : `${m}:${r}`;
  return seg < 0 ? '-' + txt : txt;
}

const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** File → Adjunto (data URL). */
function leer(f: File): Promise<Adjunto> {
  return new Promise((ok) => {
    const lr = new FileReader();
    lr.onload = () => ok({ name: f.name || 'pegado', type: f.type, url: String(lr.result) });
    lr.readAsDataURL(f);
  });
}

type Dlg = HTMLElement & { show(): void; hide(): void };

/** Crea un iswc-dialog en `host`, lo abre y lo destruye al cerrarse. */
function dialogo(host: ParentNode, label: string, cuerpo: string, pie: string): Dlg {
  const d = document.createElement('iswc-dialog') as Dlg;
  d.setAttribute('label', label);
  d.className = 'kb-dialogo';
  d.innerHTML = cuerpo + `<div slot="footer" class="kb-pie">${pie}</div>`;
  host.appendChild(d);
  d.addEventListener('iswc-after-hide', () => d.remove());
  requestAnimationFrame(() => d.show());
  return d;
}

/**
 * Diálogo de un paso.
 * `confirm`: paso rutinario → solo «Continuar / Cancelar» (sin notas ni archivos).
 * `evidence`: paso con incidencia o evidencia útil → «Notas» y «Adjuntos», siempre opcionales.
 */
export function dialogoAvance(host: ParentNode, titulo: string, resumen: string, modo: ModoPaso = 'confirm'): Promise<ResultadoAvance> {
  const cuerpo = modo === 'evidence'
    ? `<p class="kb-resumen">${esc(resumen)}</p>
       <iswc-textarea class="kb-nota" label="Notas (opcional)" rows="3" resize="auto" max-rows="8" placeholder="Qué pasó, quién lo atendió…"></iswc-textarea>
       <iswc-file-input class="kb-archivos" label="Adjuntos (opcional)" hint="Elige o pega imágenes (Ctrl+V)" multiple accept="image/*,application/pdf"></iswc-file-input>`
    : `<p class="kb-resumen">${esc(resumen)}</p>`;
  const d = dialogo(host, titulo, cuerpo,
    `<iswc-button class="kb-cancelar" variant="text" color="neutral">Cancelar</iswc-button><iswc-button class="kb-ok" color="brand">Continuar</iswc-button>`);
  const fi = d.querySelector('.kb-archivos') as HTMLElement & { files: File[] } | null;
  if (fi) {
    d.addEventListener('paste', (e: ClipboardEvent) => {
      const pegados = [...(e.clipboardData?.files ?? [])];
      if (pegados.length) fi.files = [...(fi.files ?? []), ...pegados];
    });
  }
  return new Promise((fin) => {
    let hecho = false;
    const cerrar = (v: ResultadoAvance) => { if (hecho) return; hecho = true; fin(v); d.hide(); };
    d.querySelector('.kb-cancelar')!.addEventListener('click', () => cerrar(false));
    d.addEventListener('iswc-after-hide', () => cerrar(false));
    d.querySelector('.kb-ok')!.addEventListener('click', async () => {
      const archivos = fi ? await Promise.all((fi.files ?? []).map(leer)) : [];
      const nota = d.querySelector('.kb-nota') as HTMLElement & { value: string } | null;
      cerrar({ note: nota?.value?.trim() || '', files: archivos });
    });
  });
}

/** Diálogo de rechazo: quién rechaza, motivo y nota. */
export function dialogoRechazo(host: ParentNode, titulo: string): Promise<Rechazo | null> {
  const d = dialogo(host, 'Rechazar · ' + titulo,
    `<iswc-select class="kb-por" label="Rechaza"><iswc-option value="admin" selected>Administración</iswc-option><iswc-option value="cliente">Cliente</iswc-option></iswc-select>
     <iswc-input class="kb-motivo" label="Motivo" placeholder="Ej.: no hay ingredientes" required></iswc-input>
     <iswc-textarea class="kb-nota" label="Nota (opcional)" rows="2" resize="auto"></iswc-textarea>`,
    `<iswc-button class="kb-cancelar" variant="text" color="neutral">Cancelar</iswc-button><iswc-button class="kb-ok" color="danger">Rechazar</iswc-button>`);
  return new Promise((fin) => {
    let hecho = false;
    const cerrar = (v: Rechazo | null) => { if (hecho) return; hecho = true; fin(v); d.hide(); };
    d.querySelector('.kb-cancelar')!.addEventListener('click', () => cerrar(null));
    d.addEventListener('iswc-after-hide', () => cerrar(null));
    d.querySelector('.kb-ok')!.addEventListener('click', () => {
      const v = (s: string) => (d.querySelector(s) as HTMLElement & { value: string }).value?.trim() || '';
      const reason = v('.kb-motivo');
      if (!reason) { d.querySelector('.kb-motivo')!.setAttribute('error', ''); return; }
      cerrar({ by: v('.kb-por') || 'admin', reason, note: v('.kb-nota'), at: Date.now() });
    });
  });
}

/** Diálogo de cancelación: confirmación de quién cancela y por qué (motivo, notas y adjuntos opcionales). */
export function dialogoCancelacion(host: ParentNode, titulo: string): Promise<Cancelacion | null> {
  const d = dialogo(host, 'Cancelar · ' + titulo,
    `<p class="kb-resumen">Sale del flujo y queda como dato muerto al pie de la tarjeta.</p>
     <iswc-select class="kb-por" label="Cancela"><iswc-option value="cliente" selected>Cliente</iswc-option><iswc-option value="admin">Administración</iswc-option></iswc-select>
     <iswc-input class="kb-motivo" label="Motivo (opcional)" placeholder="Ej.: el cliente cambió de opinión"></iswc-input>
     <iswc-textarea class="kb-nota" label="Notas (opcional)" rows="2" resize="auto"></iswc-textarea>
     <iswc-file-input class="kb-archivos" label="Adjuntos (opcional)" hint="Elige o pega imágenes (Ctrl+V)" multiple accept="image/*,application/pdf"></iswc-file-input>`,
    `<iswc-button class="kb-cancelar" variant="text" color="neutral">Volver</iswc-button><iswc-button class="kb-ok" color="danger">Cancelar</iswc-button>`);
  const fi = d.querySelector('.kb-archivos') as HTMLElement & { files: File[] };
  return new Promise((fin) => {
    let hecho = false;
    const cerrar = (v: Cancelacion | null) => { if (hecho) return; hecho = true; fin(v); d.hide(); };
    d.querySelector('.kb-cancelar')!.addEventListener('click', () => cerrar(null));
    d.addEventListener('iswc-after-hide', () => cerrar(null));
    d.querySelector('.kb-ok')!.addEventListener('click', async () => {
      const v = (s: string) => (d.querySelector(s) as HTMLElement & { value: string }).value?.trim() || '';
      const files = await Promise.all((fi.files ?? []).map(leer));
      cerrar({ by: v('.kb-por') || 'cliente', reason: v('.kb-motivo'), note: v('.kb-nota'), files, at: Date.now() });
    });
  });
}

/** Lo que el detalle necesita saber de cada tarjeta. */
export type FichaDetalle = {
  heading: string; stage: string; note: string; notes: NotaPaso[]; rechazo: Rechazo | null;
  tramos: Tramo[]; estimado: number; usado: number; restante: number | null;
};

const adjuntosHtml = (files: Adjunto[]) => files.length
  ? `<div class="kb-adj">${files.map((f) => f.type.startsWith('image/') ? `<a href="${f.url}" target="_blank" rel="noopener"><img src="${f.url}" alt="${esc(f.name)}"></a>` : `<a href="${f.url}" download="${esc(f.name)}">${esc(f.name)}</a>`).join('')}</div>` : '';

const hora = (t: number) => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

/** Diálogo de detalle con pestañas. `tab`: notas | rechazos | metricas. */
export function dialogoDetalle(host: ParentNode, fichas: FichaDetalle[], eventos: EventoTablero[], tab: string, nombreEtapa: (s: string) => string) {
  const conNota = fichas.filter((f) => f.note || f.notes.some((n) => n.text || n.files.length));
  const rechazadas = fichas.filter((f) => f.rechazo);
  const notas = conNota.map((f) => `
    <article class="kb-ficha"><header><strong>${esc(f.heading)}</strong><span class="kb-etapa">${esc(nombreEtapa(f.stage))}</span></header>
      ${f.note ? `<p class="kb-nota-cliente">${esc(f.note)}</p>` : ''}
      ${f.notes.filter((n) => n.text || n.files.length).map((n) => `<div class="kb-paso"><span class="kb-cuando">${hora(n.at)} · ${esc(nombreEtapa(n.from))} → ${esc(nombreEtapa(n.to))}</span>${n.text ? `<p>${esc(n.text)}</p>` : ''}${adjuntosHtml(n.files)}</div>`).join('')}
    </article>`).join('') || '<p class="kb-vacio">Ninguna tarjeta tiene notas.</p>';
  const rech = rechazadas.map((f) => `
    <article class="kb-ficha kb-rechazo"><header><strong>${esc(f.heading)}</strong><span class="kb-etapa">${f.rechazo!.by === 'cliente' ? 'Cliente' : 'Administración'} · ${hora(f.rechazo!.at)}</span></header>
      <p class="kb-motivo">${esc(f.rechazo!.reason)}</p>${f.rechazo!.note ? `<p>${esc(f.rechazo!.note)}</p>` : ''}
    </article>`).join('') || '<p class="kb-vacio">No hay rechazos.</p>';
  const met = fichas.map((f) => {
    const pct = f.estimado ? Math.min(100, Math.round((f.usado / f.estimado) * 100)) : 0;
    const color = f.rechazo ? 'neutral' : f.usado > f.estimado ? 'danger' : pct > 75 ? 'warning' : 'success';
    return `<article class="kb-ficha"><header><strong>${esc(f.heading)}</strong><span class="kb-etapa">${f.rechazo ? 'Rechazada' : esc(nombreEtapa(f.stage))}</span></header>
      <div class="kb-total"><span>Usado <b>${reloj(f.usado)}</b> de ${reloj(f.estimado)} estimados</span><iswc-progress-bar value="${pct}" color="${color}" label="Tiempo usado"></iswc-progress-bar></div>
      <table class="kb-tramos"><thead><tr><th>Etapa</th><th>Usado</th><th>Meta</th></tr></thead><tbody>${f.tramos.map((t) => {
        const u = ((t.leave ?? Date.now()) - t.enter) / 1000;
        return `<tr class="${u > t.budget ? 'kb-tarde' : ''}"><td>${esc(nombreEtapa(t.stage))}${t.leave ? '' : ' ●'}</td><td>${reloj(u)}</td><td>${t.budget ? reloj(t.budget) : '—'}</td></tr>`;
      }).join('')}</tbody></table></article>`;
  }).join('');
  const ev = eventos.slice(-80).reverse().map((e) => `<li data-type="${esc(e.type)}"><span class="kb-cuando">${hora(e.at)}</span> ${esc(e.text)}</li>`).join('');
  const d = dialogo(host, 'Detalle del tablero', `
    <iswc-tab-group class="kb-tabs" active="${tab}">
      <iswc-tab slot="nav" panel="notas">Notas (${conNota.length})</iswc-tab>
      <iswc-tab slot="nav" panel="rechazos">Rechazos (${rechazadas.length})</iswc-tab>
      <iswc-tab slot="nav" panel="metricas">Métricas</iswc-tab>
      <iswc-tab-panel name="notas"><div class="kb-lista">${notas}</div></iswc-tab-panel>
      <iswc-tab-panel name="rechazos"><div class="kb-lista">${rech}</div></iswc-tab-panel>
      <iswc-tab-panel name="metricas"><div class="kb-lista">${met}</div><h4 class="kb-sub">Eventos</h4><ol class="kb-eventos">${ev}</ol></iswc-tab-panel>
    </iswc-tab-group>`, `<iswc-button class="kb-cerrar" variant="text" color="neutral">Cerrar</iswc-button>`);
  d.classList.add('kb-detalle');
  d.querySelector('.kb-cerrar')!.addEventListener('click', () => d.hide());
  return d;
}
