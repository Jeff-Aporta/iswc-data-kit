// @contexto INDICE.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);

const L = globalThis.iswcLoader;
const { KIT_TAGS, APP_TAGS } = await import('../../dist/cdn/js/kit-tags.min.mjs?v=bcetcl');
await L.cargarDeclarativos();
await L.load(...KIT_TAGS, ...APP_TAGS);
await L.observar();

let crearMotorNavegador = null;
try {
  ({ crearMotorNavegador } = await import('@der/navegador'));
} catch (error) {
  console.warn('audit-trail: el motor de DER no se pudo cargar', error);
}

const MOVIMIENTOS = {
  plural: 'movimientos',
  singular: 'movimiento',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      ts: { type: 'string', length: 30 },
      usuario: { type: 'string', length: 80 },
      accion: { type: 'string', length: 40 },
      entidad: { type: 'string', length: 80 },
      local: { type: 'string', length: 60 },
      cambios: { type: 'string', length: 400 },
    },
  },
};

const LOCALES = {
  plural: 'locales',
  singular: 'local',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      nombre: { type: 'string', length: 60 },
    },
  },
};

const SEMILLA = [
  { id: 'm1', ts: '2026-12-01T10:00:00.000Z', usuario: 'Ana Torres', accion: 'editó', entidad: 'Pedido A-1042', local: 'Local centro', cambios: JSON.stringify([{ campo: 'total', antes: '100', despues: '120' }, { campo: 'estado', antes: 'abierto', despues: 'cerrado' }]) },
  { id: 'm2', ts: '2026-12-01T12:30:00.000Z', usuario: 'Luis Bongarí', accion: 'creó', entidad: 'Producto Pan de queso', local: 'Local norte', cambios: JSON.stringify([{ campo: 'precio', antes: '', despues: '3200' }]) },
  { id: 'm3', ts: '2026-12-02T09:15:00.000Z', usuario: 'Ana Torres', accion: 'eliminó', entidad: 'Descuento Fin de semana', local: 'Local centro', cambios: '[]' },
  { id: 'm4', ts: '2026-12-02T11:45:00.000Z', usuario: 'Sara Ríos', accion: 'editó', entidad: 'Stock Harina', local: 'Local norte', cambios: JSON.stringify([{ campo: 'cantidad', antes: '20', despues: '18' }, { campo: 'motivo', antes: 'merma', despues: 'ajuste de inventario' }]) },
  { id: 'm5', ts: '2026-12-03T08:05:00.000Z', usuario: 'Luis Bongarí', accion: 'cerró', entidad: 'Caja del 3 de diciembre', local: 'Local centro', cambios: JSON.stringify([{ campo: 'total', antes: '0', despues: '184500' }]) },
  { id: 'm6', ts: '2026-12-03T16:20:00.000Z', usuario: 'Sara Ríos', accion: 'creó', entidad: 'Cliente Ana Torres', local: 'Local norte', cambios: JSON.stringify([{ campo: 'telefono', antes: '', despues: '3005551122' }]) },
];

const motor = crearMotorNavegador ? crearMotorNavegador({ base: 'iswc-prueba-audit-trail', entidades: [MOVIMIENTOS, LOCALES] }) : null;
if (motor) await motor.abrir();
const guardados = motor ? await motor.listar('movimientos') : [];
if (motor && !guardados.length) {
  for (const fila of SEMILLA) await motor.insertar('movimientos', fila);
  for (const local of ['Local centro', 'Local norte']) await motor.insertar('locales', { id: local, nombre: local });
}
const filas = motor ? await motor.listar('movimientos') : [];
const locales = motor ? (await motor.listar('locales')).map((l) => l.nombre) : [];

const movimientos = filas.map((fila) => {
  let cambios = [];
  try {
    cambios = JSON.parse(fila.cambios || '[]');
  } catch {
    cambios = [];
  }
  return { id: fila.id, ts: fila.ts, usuario: fila.usuario, accion: fila.accion, entidad: fila.entidad, local: fila.local, cambios };
});
globalThis.pruebaAuditTrail = { motor, filas, locales, movimientos, eventos: [] };

const traza = (id, lista, props) => {
  const el = document.createElement('iswc-audit-trail');
  el.id = id;
  el.setAttribute('movimientos', JSON.stringify(lista));
  for (const [nombre, valor] of Object.entries(props)) el.setAttribute(nombre, valor);
  el.addEventListener('iswc-audit-trail-filtro', (ev) => {
    globalThis.pruebaAuditTrail.eventos.push({ id: el.id, tipo: 'filtro', detalle: ev.detail });
    const registro = document.getElementById('log');
    if (registro) registro.textContent = `${el.id} filtro ${JSON.stringify(ev.detail)}\n${registro.textContent}`.slice(0, 4000);
  });
  el.addEventListener('iswc-audit-trail-movimiento', (ev) => {
    globalThis.pruebaAuditTrail.eventos.push({ id: el.id, tipo: 'movimiento', detalle: { id: ev.detail.id, abierto: ev.detail.abierto } });
    const registro = document.getElementById('log');
    if (registro) registro.textContent = `${el.id} movimiento ${ev.detail.id} ${ev.detail.abierto ? 'abierto' : 'cerrado'}\n${registro.textContent}`.slice(0, 4000);
  });
  return el;
};

document.getElementById('c-completa').appendChild(
  traza('at-completa', movimientos, { titulo: 'Auditoría', locales: JSON.stringify(locales) }),
);

document.getElementById('c-local').appendChild(
  traza('at-local', movimientos, { titulo: 'Auditoría · Local centro', 'filtro-local': 'Local centro' }),
);

document.getElementById('c-vacio').appendChild(
  traza('at-vacio', [], { titulo: 'Auditoría (sin datos)' }),
);

clearTimeout(watchdog);
listo();
