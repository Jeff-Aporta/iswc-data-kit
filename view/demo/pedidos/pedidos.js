// Demo «Pedidos de restaurante» sobre el tablero de flujo iswc-kanban.
// Todo lo del restaurante vive aquí; el tablero solo sabe de etapas, tiempos, notas y rechazos.

import { LIMITE_PREPARACION_MS, MODO_DOMICILIO, MODO_MESA, msEnEtapa, reglaAvance, reglaCancelacion } from './reglas.js';

// La base de datos es el motor de navegador de DER (por CDN, con el SHA pinado): las mismas entidades
// y los mismos schemas JSON que usaría un API contra el servidor.
import { crearMotorNavegador } from '@der/navegador';
import { ENTIDADES } from './entidades.js';

// ── Kits por CDN con SHA fijo; en local (servidor del monorepo) se usan los dist recién compilados. ──
// Los componentes de ESTE repo (iswdt-*, iswd-*) salen SIEMPRE de su propio `dist/cdn` (el que acaba
// de compilar): un SHA del propio repo en el CDN se queda viejo y rompe la demo. El CDN con SHA es
// para los kits AJENOS (base, ui y el motor de DER).
// Los pines: el del kit es el canónico del repo (`src/js/iswc.ts`) y el del plugin de UI es el que
// declara el registro del kit (`plugins.json`) para ese SHA del kit. `deno task pin` los audita.
const SHA = { base: '98749424976db2982553b4ffde37e7f9519c5d9b', ui: '5b0ea1dfdde9b81fbf4ea58bd3c04c956581f0da' };
const local = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
/** ¿Existe esa URL? (para elegir entre el monorepo local y el CDN con SHA fijo). */
const existe = async (url) => {
  try {
    const r = await fetch(url, { method: 'HEAD' });
    return r.ok;
  } catch {
    return false;
  }
};
const CDN = {
  base: `https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@${SHA.base}/dist/cdn/`,
  ui: `https://cdn.jsdelivr.net/gh/Jeff-Aporta/iswc-ui-kit@${SHA.ui}/dist/cdn/js/components/iswu/`,
};
const MONOREPO = {
  base: new URL('../../../../is-webcomponents/dist/cdn/', location.href).href,
  ui: new URL('../../../../iswc-ui-kit/dist/cdn/js/components/iswu/', location.href).href,
};
// El repo servido suelto no tiene el monorepo al lado: entonces el kit viene del CDN (SHA fijo).
const hayMonorepo = local && await existe(MONOREPO.base + 'is-base.min.css');
const RAIZ = { base: hayMonorepo ? MONOREPO.base : CDN.base, ui: hayMonorepo ? MONOREPO.ui : CDN.ui };
// Los componentes propios, del dist de este repo (relativo: funciona servido suelto o en el monorepo).
const RAIZ_DATOS = new URL('../../../dist/cdn/js/components/', location.href).href;
const v = hayMonorepo ? '?v=' + Date.now() : '';
const vDatos = local ? '?v=' + Date.now() : '';
document.getElementById('hoja-base').href = RAIZ.base + 'is-base.min.css' + v;
document.getElementById('hoja-paletas').href = RAIZ.base + 'palettes.min.css' + v;
if (local) document.getElementById('hoja-demo').href = 'pedidos.css' + v;
// Íconos locales (src/assets/iconify): sin red, la demo se ve igual.
const iconosLocales = new URL('../../../src/assets/iconify/', location.href).href;
if (await existe(iconosLocales + 'mdi/plus.svg')) document.documentElement.dataset.icons = iconosLocales;
await import(RAIZ.base + 'media/icon.min.mjs' + v);
const { notificar, pedirPermisoNotificaciones, permisoNotificaciones } = await import(RAIZ.base + 'core/notificar.min.mjs' + v);
const ui = ['actions/button', 'actions/dropdown', 'actions/dropdown-item', 'forms/switch', 'forms/input', 'forms/select', 'forms/option', 'forms/textarea', 'forms/file-input', 'forms/pin-input', 'layout/dialog', 'navigation/tab-group', 'feedback/progress-bar', 'feedback/toast', 'feedback/tooltip', 'feedback/palette-selector', 'feedback/theme-toggle'];
await Promise.all(ui.map((c) => import(RAIZ.ui + c + '.min.mjs' + v)));
await Promise.all(['iswdt/data/kanban', 'iswd/data-viz/maps'].map((c) => import(RAIZ_DATOS + c + '.min.mjs' + vDatos)));

// ── Almacenamiento: el motor de navegador de DER (IndexedDB, con `localStorage` como respaldo) ──
// Las entidades son las MISMAS de un API contra el servidor (los schemas JSON de `entidades.js`).
const VIDA = 15 * 60 * 1000;
const motor = crearMotorNavegador({
  base: 'iswc-demo-pedidos',
  entidades: ENTIDADES,
  // la fila caduca 15 minutos después de que se creó el pedido (guardar no renueva la vida)
  caducidad: { porFila: (_tabla, fila) => (typeof fila.creado === 'number' ? fila.creado + VIDA : null) },
});
await motor.abrir();

// La misma interfaz que usaba el guardado propio, pero con el motor de DER detrás.
const almacen = {
  async leer(t) { return await motor.listar(t); },
  async escribir(t, filas) { await motor.limpiar(t); for (const f of filas) await motor.insertar(t, f); },
  async borrar(t) { await motor.limpiar(t); },
  async purgar() { await motor.purgar(); },
};
setInterval(() => { almacen.purgar(); }, 30000);

// ── Datos de la demo ──
const PLATOS = [
  { nombre: 'Hamburguesa', emoji: '🍔', precio: 24000 },
  { nombre: 'Perro caliente', emoji: '🌭', precio: 16000 },
  { nombre: 'Pizza', emoji: '🍕', precio: 32000 },
];
const NOTAS = ['Sin salsa', 'Sin cebolla, por favor; el cliente es alérgico y pidió que se cambie la tabla de cortar antes de prepararla.', '', 'Bien asada', '', 'Extra queso y sin piña'];
const CLIENTES = ['Ana Gómez', 'Luis Pérez', 'Marta Ríos', 'Carlos Ruiz'];
// Armenia (Quindío): restaurante en el centro y clientes en distintos barrios.
const RESTAURANTE = [4.5339, -75.6757];
const DESTINOS = [[4.5530, -75.6596], [4.5452, -75.6612], [4.5168, -75.6905], [4.5402, -75.6895]];
const azar = (a, b) => Math.round(a + Math.random() * (b - a));
const elegir = (l) => l[Math.floor(Math.random() * l.length)];

const tablero = document.getElementById('tablero');
const toaster = document.createElement('iswc-toast');
document.body.appendChild(toaster);
const avisar = (msg, variant = 'neutral', duration = 5000) => toaster.create?.(msg, { variant, duration });

let pedido = null;
const recorridos = new Map();

// ── Crear o restaurar el pedido ──
async function nuevoPedido() {
  for (const r of recorridos.values()) r.stop();
  recorridos.clear();
  for (const c of tablero.querySelectorAll('iswc-kanban-card')) c.remove();
  tablero.clearHistory();
  const domicilio = document.getElementById('sw-domicilio').checked;
  // el motor genera el id del pedido (base 36, como el servidor)
  const alta = await motor.insertar('pedidos', {
    codigo: String(azar(0, 9999)).padStart(4, '0'),
    domicilio,
    cliente: elegir(CLIENTES),
    destino: elegir(DESTINOS),
    creado: Date.now(),
    cancelados: [],
  });
  pedido = { ...alta };
  const id = pedido.id;
  const n = azar(3, 5);
  for (let i = 0; i < n; i++) {
    const p = i < 3 ? PLATOS[i] : elegir(PLATOS);
    crearPlato({ id: id + '-' + i, nombre: p.nombre, emoji: p.emoji, precio: p.precio, nota: elegir(NOTAS), prep: azar(10, 120), stage: 'pendiente', track: [], notes: [] });
  }
  // En Pendiente el pedido es una sola unidad: un único «Atendido» lo abre en platos para preparación.
  const platos = [...tablero.querySelectorAll('iswc-kanban-card')];
  const [u] = tablero.unite(platos);
  const notas = platos.filter((p) => p.getAttribute('note')).map((p) => p.getAttribute('heading') + ': ' + p.getAttribute('note'));
  if (u && notas.length) u.setAttribute('note', notas.join(' · '));
  aplicarModo();
  pintarPedido();
  await encolarGuardado();
  avisar(`Entró el pedido #${id} de ${pedido.cliente}`, 'info');
}

/** Los datos del plato que lleva la tarjeta (id, nombre, precio…). */
const datosDe = (c) => { try { return JSON.parse(c?.dataset?.datos || '{}'); } catch { return {}; } };

function crearPlato(d) {
  const c = document.createElement('iswc-kanban-card');
  c.id = 'plato-' + d.id;
  c.setAttribute('heading', `${d.emoji} ${d.nombre}`);
  c.setAttribute('meta', `Pedido #${pedido.id} · prep. ${d.prep} s`);
  c.setAttribute('tag', '$ ' + d.precio.toLocaleString('es-CO'));
  c.setAttribute('group', pedido.id);
  c.setAttribute('group-label', `🧾 Pedido #${pedido.id} · ${pedido.cliente}`);
  if (d.nota) c.setAttribute('note', d.nota);
  c.estimates = { preparacion: d.prep };
  c.dataset.datos = JSON.stringify({ id: d.id, nombre: d.nombre, emoji: d.emoji, precio: d.precio, prep: d.prep, nota: d.nota });
  c.track = d.track || [];
  c.notes = d.notes || [];
  if (d.rejection) {
    c.rejection = d.rejection;
    c.setAttribute('rejected', '');
    c.slot = 'rejected';
    tablero.appendChild(c);
  } else if (d.stage) {
    tablero.columnOf(d.stage)?.appendChild(c);
  }
  return c;
}

function aplicarModo() {
  // Un solo tablero y una sola tarjeta para los dos oficios: lo que cambia es el MODO del pedido.
  //  · domicilio (repartidor): el pedido entero avanza junto (política de grupo «together»);
  //  · mesa (mesero): cada plato avanza solo (política «individual»).
  const reparto = pedido.domicilio;
  const etapas = reparto ? 'pendiente,preparacion,listo,esperando,entregando,entregado' : 'pendiente,preparacion,listo,entregado';
  tablero.setAttribute('flow', etapas);
  tablero.setAttribute('group-policy', reparto ? 'together' : 'individual');
  // Sin reparto no hay columnas de reparto: el mesero lleva los platos a la mesa.
  for (const s of ['esperando', 'entregando']) tablero.columnOf(s).hidden = !reparto;
  tablero.columnOf('listo').setAttribute('next-label', reparto ? 'Al repartidor' : 'Servido');
  tablero.columnOf('entregado').setAttribute('title', reparto ? 'Entregado' : 'Servido en mesa');
  // El criterio del modal de paso también depende del oficio: entregar al cliente pide evidencia;
  // servir un plato en la mesa es un paso rutinario.
  tablero.columnOf('entregado').setAttribute('step-dialog', reparto ? 'evidence' : 'confirm');
}

/** Los platos del pedido con su etapa (los cancelados salen del flujo: no cuentan). */
function platos() {
  return [...tablero.querySelectorAll('iswc-kanban-card[id^="plato-"]')].map((c) => ({
    id: c.id.replace(/^plato-/, ''),
    nombre: (c.getAttribute('heading') || '').replace(/^\S+\s/, ''),
    estado: tablero.stageOf(c.parentElement),
    cancelado: c.hasAttribute('cancelled'),
  }));
}

function pintarPedido() {
  const resta = Math.max(0, VIDA - (Date.now() - pedido.creado));
  document.getElementById('info-pedido').innerHTML = `
    <strong>Pedido #${pedido.id}</strong><span>${pedido.cliente}</span>
    <span>${pedido.domicilio ? '🛵 A domicilio (repartidor)' : '🍽️ En mesa (mesero)'}</span>
    ${pedido.domicilio ? `<span title="Lo tiene el cliente; el repartidor lo pide al entregar">Código del cliente <span class="codigo">${pedido.codigo}</span></span>` : ''}
    <span class="vence">se borra en ${Math.ceil(resta / 60000)} min</span>`;
}

// ── Guardar y restaurar (el motor de DER detrás, con caducidad) ──
function serializar(c, stage) {
  return { ...JSON.parse(c.dataset.datos || '{}'), stage, track: c.track, notes: c.notes, rejection: c.rejection, unit: c.hasAttribute('unit') };
}
async function guardar() {
  if (!pedido) return;
  const tarjetas = [];
  for (const c of tablero.querySelectorAll('iswc-kanban-card')) {
    const stage = c.hasAttribute('rejected') ? '' : tablero.stageOf(c.parentElement);
    if (c.hasAttribute('unit')) tarjetas.push({ id: c.id || 'unidad-' + pedido.id, unit: true, stage, track: c.track, notes: c.notes, members: c.members.map((m) => serializar(m, '')), creado: pedido.creado });
    else tarjetas.push({ ...serializar(c, stage), creado: pedido.creado });
  }
  await almacen.escribir('pedidos', [{ ...pedido }]);
  await almacen.escribir('tarjetas', tarjetas);
  await almacen.escribir('eventos', tablero.log.map((e, i) => ({ id: 'ev-' + pedido.id + '-' + i, evento: { ...e }, creado: pedido.creado })));
}
// Los guardados se encolan: el motor borra y reescribe, así que dos guardados a la vez se pisarían.
let colaGuardado = Promise.resolve();
function encolarGuardado() {
  colaGuardado = colaGuardado.then(() => guardar()).catch(() => undefined);
  return colaGuardado;
}
async function restaurar() {
  const [p] = await almacen.leer('pedidos');
  const guardadas = await almacen.leer('tarjetas');
  if (!p || !guardadas.length) return false;
  pedido = p;
  document.getElementById('sw-domicilio').checked = !!pedido.domicilio;
  for (const t of guardadas) {
    if (t.unit) {
      const miembros = t.members.map((m) => crearPlato({ ...m, stage: '' }));
      const u = document.createElement('iswc-kanban-card');
      u.id = t.id || 'unidad-' + pedido.id;
      u.setAttribute('unit', '');
      u.setAttribute('group', pedido.id);
      u.setAttribute('heading', `🧾 Pedido #${pedido.id} · ${pedido.cliente}`);
      u.setAttribute('meta', miembros.length + ' en una sola unidad');
      u.innerHTML = '<ul class="iswc-kanban-unidad">' + miembros.map((m) => '<li>' + m.getAttribute('heading') + '</li>').join('') + '</ul>';
      u.members = miembros;
      u.track = t.track;
      u.notes = t.notes;
      tablero.columnOf(t.stage).appendChild(u);
      if (t.stage === 'entregando') queueMicrotask(() => iniciarEntrega(u));
    } else crearPlato(t);
  }
  aplicarModo();
  pintarPedido();
  reaplicarCancelaciones();
  return true;
}

/** Vuelve a cancelar los platos que estaban cancelados (vuelven a la franja gris, fuera del flujo). */
function reaplicarCancelaciones() {
  const cancelados = pedido.cancelados || [];
  if (!cancelados.length) return;
  restaurando = true;
  for (const c of cancelados) {
    const card = tarjetaDe(c.id);
    if (card) {
      tablero.cancel(card, { by: c.by, reason: c.reason, at: c.at });
      continue;
    }
    // El plato ya no está (era parte de la unidad): el dato muerto queda al pie de la tarjeta del pedido.
    const anfitrion = tablero.querySelector(`iswc-kanban-card[group="${pedido.id}"]`);
    if (anfitrion) anfitrion.addCancelado({ texto: c.texto, by: c.by, reason: c.reason, at: c.at });
  }
  restaurando = false;
}

/** La tarjeta de un plato (esté en una columna o dentro de una unidad). */
function tarjetaDe(id) {
  const enColumna = tablero.querySelector(`iswc-kanban-card[id="plato-${id}"]`);
  if (enColumna) return enColumna;
  for (const u of tablero.querySelectorAll('iswc-kanban-card[unit]')) {
    const m = (u.members || []).find((x) => x.id === 'plato-' + id);
    if (m) return m;
  }
  return null;
}

// ── Reglas del restaurante sobre el tablero ──
tablero.beforeMove = async (a) => {
  if (a.to === 'entregado' && a.from === 'entregando') return dialogoEntrega(a.cards[0]);
  return tablero.promptMove(a);
};

/**
 * Regla de cancelación de la casa: el plato (o la unidad del pedido) se puede cancelar si aún no fue
 * atendido o si lleva menos de 2 minutos en preparación. Si no, el botón sale deshabilitado y el
 * motivo se muestra en su tooltip (lo pone el tablero con esta respuesta).
 */
tablero.canCancel = (card) => {
  const etapa = tablero.stageOf(card.parentElement);
  const atendido = etapa !== 'pendiente';
  return reglaCancelacion({ etapa, atendido, msEnEtapa: msEnEtapa(card), limite: LIMITE_PREPARACION_MS });
};

tablero.addEventListener('iswc-kanban-stage-change', async (e) => {
  const { cards, to } = e.detail;
  if (to === 'entregando') for (const u of cards) iniciarEntrega(u);
  if (to === 'entregado') {
    for (const u of cards) { recorridos.get(u)?.stop(); recorridos.delete(u); }
    avisar(`Pedido #${pedido.id} entregado. ¡Listo!`, 'success');
  }
  await encolarGuardado();
});
// Recordatorios y vencimientos: notificación del sistema si hay permiso (el tag evita apilarlos); si no, toast.
tablero.addEventListener('iswc-kanban-reminder', (e) => notificar('Pedidos sin confirmar', { body: `${e.detail.cards.length} en ${tablero.stageName(e.detail.stage)}`, tag: 'pendientes', tono: 'warning' }));
tablero.addEventListener('iswc-kanban-overdue', (e) => notificar(e.detail.repeat ? 'Retraso en cocina' : 'Tiempo superado', { body: `${e.detail.card.getAttribute('heading')} en ${tablero.stageName(e.detail.stage)}` + (e.detail.repeat ? ` · ${Math.round(e.detail.late / 60)} min tarde` : ''), tag: 'vencida-' + e.detail.card.id, tono: 'danger' }));
tablero.addEventListener('iswc-kanban-blocked', (e) => {
  // La regla del modo (la casa): en domicilio el pedido espera a que todos los platos estén «Listo».
  const r = reglaAvance({ modo: pedido.domicilio ? MODO_DOMICILIO : MODO_MESA, platos: platos() });
  const detalle = r.permitido ? 'faltan ' + e.detail.missing.map((c) => c.getAttribute('heading')).join(', ') : r.motivo;
  avisar('Aún no: ' + detalle, 'warning');
});
tablero.addEventListener('iswc-kanban-group', (e) => e.detail.stage !== 'pendiente' && avisar('Todos los platos listos: el pedido pasa como una sola unidad', 'info'));
tablero.addEventListener('iswc-kanban-reject', async (e) => { avisar(`${e.detail.card.getAttribute('heading')} rechazada: ${e.detail.reason}`, 'danger'); await encolarGuardado(); });
// Cancelación: el tablero ya dejó el plato fuera del flujo y lo pintó en la franja gris; aquí se guarda.
let restaurando = false;
tablero.addEventListener('iswc-kanban-cancelled', (e) => {
  if (restaurando) return;
  const card = e.detail.card;
  const datos = datosDe(card);
  const item = { id: datos.id || card.id, texto: card.getAttribute('heading') || '', by: e.detail.by, reason: e.detail.reason, at: e.detail.at };
  pedido.cancelados = [...(pedido.cancelados || []), item];
  avisar(`${item.texto} cancelada por ${item.by === 'cliente' ? 'el cliente' : 'la administración'}`, 'warning');
  encolarGuardado();
});
tablero.addEventListener('iswc-kanban-save', async () => { await encolarGuardado(); avisar('Pedido guardado', 'success', 2000); });

// ── Ayudas de la demo (las usa la vista y las pruebas e2e) ──
/**
 * Abre el pedido: la unidad de «Pendiente» se convierte en los platos sueltos de «En preparación».
 * Salta el diálogo de cada etapa (aquí solo interesa llegar).
 */
async function abrirPedido() {
  const antes = tablero.beforeMove;
  tablero.beforeMove = async () => true;
  try {
    const unidad = tablero.columnOf('pendiente').querySelector('iswc-kanban-card');
    if (unidad) await tablero.next(unidad);
  } finally {
    tablero.beforeMove = antes;
  }
  return [...tablero.columnOf('preparacion').querySelectorAll('iswc-kanban-card')];
}
/** Mete el pedido en reparto: en «Entregando» aparece el mapa con la ruta y el repartidor. */
async function prepararEntrega() {
  const antes = tablero.beforeMove;
  tablero.beforeMove = async () => true;
  try {
    const platos = await abrirPedido();
    for (const c of platos) await tablero.next(c);
    const listos = [...tablero.columnOf('listo').querySelectorAll('iswc-kanban-card')];
    if (listos.length) await tablero.move(listos, 'esperando', { via: 'api' });
    const enEspera = tablero.columnOf('esperando').querySelector('iswc-kanban-card');
    if (enEspera) await tablero.next(enEspera);
  } finally {
    tablero.beforeMove = antes;
  }
  return tablero.columnOf('entregando').querySelector('iswc-kanban-card');
}

// ── Entrega: mapa con ruta y moto ──
async function iniciarEntrega(u) {
  if (recorridos.has(u)) return;
  const caja = document.createElement('div');
  caja.className = 'entrega';
  caja.innerHTML = `<iswc-maps engine="leaflet" center="${RESTAURANTE.join(',')}" zoom="14"></iswc-maps>
    <div class="giro">Calculando la ruta…</div>
    <div class="eta"><span class="eta-real"></span><span class="eta-sim"></span></div>`;
  u.appendChild(caja);
  const mapa = caja.querySelector('iswc-maps');
  await customElements.whenDefined('iswc-maps');
  // Cada marcador lleva su rol y su ficha: al pulsarlo, el tooltip del kit dice «actualizado hace X»
  // y el botón de info abre el mapa en Google Maps (el repartidor y el destino).
  await mapa.addMarker('restaurante', RESTAURANTE, { html: '🏪', label: 'Restaurante', role: 'Restaurante', size: 32, actions: [{ label: 'Abrir restaurante en Google Maps' }] });
  await mapa.addMarker('cliente', pedido.destino, { html: '🏠', label: pedido.cliente, role: 'Cliente', size: 32, actions: [{ label: 'Abrir destino en Google Maps' }] });
  await mapa.addMarker('moto', RESTAURANTE, {
    html: '🛵', label: 'Moto de reparto', role: 'Repartidor', size: 38, updatedAt: Date.now(),
    actions: [{ label: 'Abrir repartidor en Google Maps' }, { label: 'Abrir destino en Google Maps', point: pedido.destino }],
  });
  const ruta = await mapa.route(RESTAURANTE, pedido.destino, '#6366f1');
  // Estimado real de la ruta (como un navegador de tráfico) y viaje simulado acelerado para la prueba.
  const simulado = 45;
  caja.querySelector('.eta-real').textContent = `Ruta ${(ruta.distance / 1000).toFixed(1)} km · ETA real ${Math.round(ruta.duration / 60)} min${ruta.exacta ? '' : ' (sin servicio de rutas: línea recta)'}`;
  caja.querySelector('.eta-sim').textContent = `simulación ${simulado} s`;
  u.setAttribute('meta', `Entrega a ${pedido.cliente} · ${(ruta.distance / 1000).toFixed(1)} km`);
  const giro = caja.querySelector('.giro');
  let ultimoAviso = 0;
  const r = mapa.travel('moto', ruta, simulado * 1000, (p) => { giro.textContent = '↪ ' + p.text; }, (f) => {
    if (f >= 1) giro.textContent = '📍 El repartidor llegó: pide el código al cliente';
    // La ficha del repartidor dice «actualizado hace X»: se refresca con la última posición.
    const ahora = Date.now();
    if (ahora - ultimoAviso > 4000) { ultimoAviso = ahora; mapa.actualizar('moto', { updatedAt: ahora }); }
  });
  recorridos.set(u, r);
}

/** Doble clic en un pedido en reparto: el mismo mapa (con su moto en marcha) pasa a un modal grande y vuelve al cerrar. */
tablero.addEventListener('iswc-kanban-card-open', (e) => {
  const caja = e.detail.card.querySelector('.entrega');
  if (!caja) return;
  e.preventDefault();
  const dlg = document.createElement('iswc-dialog');
  dlg.className = 'dlg-mapa';
  dlg.setAttribute('label', e.detail.card.getAttribute('heading') || 'Entrega');
  document.body.appendChild(dlg);
  dlg.appendChild(caja);
  dlg.addEventListener('iswc-after-show', () => caja.querySelector('iswc-maps').fit(60));
  dlg.addEventListener('iswc-after-hide', () => { e.detail.card.appendChild(caja); dlg.remove(); requestAnimationFrame(() => caja.querySelector('iswc-maps').fit(30)); });
  dlg.show?.() ?? dlg.setAttribute('open', '');
});

/** Entregar: código de 4 dígitos del cliente, nota y foto opcional. */
function dialogoEntrega(u) {
  return new Promise((fin) => {
    const d = document.createElement('iswc-dialog');
    d.setAttribute('label', 'Confirmar entrega');
    d.className = 'dlg-entrega';
    d.innerHTML = `
      <p class="pista">Pide al cliente su código de 4 dígitos. Sin el código correcto no se marca entregado.</p>
      <iswc-pin-input class="codigo" length="4" label="Código del cliente" type="number"></iswc-pin-input>
      <iswc-textarea class="nota" label="Notas (opcional)" rows="2" resize="auto"></iswc-textarea>
      <iswc-file-input class="foto" label="Foto de evidencia (opcional)" accept="image/*" capture="environment"></iswc-file-input>
      <div slot="footer" class="pie"><iswc-button class="cancelar" variant="text" color="neutral">Cancelar</iswc-button><iswc-button class="ok" color="success">Entregar</iswc-button></div>`;
    document.body.appendChild(d);
    let intentos = 0;
    let hecho = false;
    const cerrar = (vv) => { if (hecho) return; hecho = true; fin(vv); d.hide(); };
    d.addEventListener('iswc-after-hide', () => { cerrar(false); d.remove(); });
    d.querySelector('.cancelar').addEventListener('click', () => cerrar(false));
    d.querySelector('.ok').addEventListener('click', async () => {
      const pin = d.querySelector('.codigo');
      if (pin.value !== pedido.codigo) {
        intentos++;
        pin.setAttribute('invalid', '');
        avisar(intentos >= 3 ? 'Tres intentos fallidos: verifica con el cliente o con el restaurante' : 'El código no coincide', intentos >= 3 ? 'danger' : 'warning');
        return;
      }
      const archivos = d.querySelector('.foto').files || [];
      const files = await Promise.all(archivos.map((f) => new Promise((ok) => { const lr = new FileReader(); lr.onload = () => ok({ name: f.name, type: f.type, url: String(lr.result) }); lr.readAsDataURL(f); })));
      cerrar({ note: d.querySelector('.nota').value?.trim() || 'Entregado con código', files });
    });
    requestAnimationFrame(() => d.show());
  });
}

// ── Controles ──
// El interruptor «A domicilio» cambia el MODO del pedido (repartidor ↔ mesero): mismo tablero, misma tarjeta.
document.getElementById('sw-domicilio').addEventListener('change', (e) => cambiarModo(e.target.checked ? MODO_DOMICILIO : MODO_MESA));

/** Cambia el modo del pedido: las etapas de reparto devuelven sus tarjetas a «Listo». */
async function cambiarModo(modo) {
  if (!pedido) return;
  pedido.domicilio = modo === MODO_DOMICILIO;
  const fuera = [...tablero.querySelectorAll('iswc-kanban-column[stage="esperando"] > iswc-kanban-card, iswc-kanban-column[stage="entregando"] > iswc-kanban-card')];
  if (fuera.length) {
    const antes = tablero.beforeMove;
    tablero.beforeMove = async () => true;
    try {
      await tablero.move(fuera, 'listo', { via: 'api' });
    } finally {
      tablero.beforeMove = antes;
    }
  }
  aplicarModo();
  pintarPedido();
  await encolarGuardado();
  avisar(pedido.domicilio ? 'Modo a domicilio: el pedido pasa a reparto cuando todos los platos estén «Listo»' : 'Modo en mesa: cada plato se lleva a la mesa por su cuenta', 'info');
}

document.getElementById('btn-nuevo').addEventListener('click', nuevoPedido);
const bAvisos = document.getElementById('btn-avisos');
const pintarAvisos = () => { const p = permisoNotificaciones(); bAvisos.hidden = p !== 'default'; };
bAvisos.addEventListener('click', async () => { await pedirPermisoNotificaciones(); pintarAvisos(); });
pintarAvisos();
document.getElementById('btn-detalle').addEventListener('click', () => tablero.openDetail('metricas'));
setInterval(() => { if (pedido) { pintarPedido(); encolarGuardado(); if (Date.now() - pedido.creado > VIDA) nuevoPedido(); } }, 5000);

// Arranque: se restaura el pedido guardado (o entra uno nuevo) y la app queda lista.
const watchdog = setTimeout(() => { document.documentElement.setAttribute('data-app-ready', ''); }, 6000);
if (!(await restaurar())) await nuevoPedido();
clearTimeout(watchdog);
document.documentElement.setAttribute('data-app-ready', '');
window.demoPedidos = { tablero, get pedido() { return pedido; }, almacen, motor, nuevoPedido, abrirPedido, prepararEntrega };
