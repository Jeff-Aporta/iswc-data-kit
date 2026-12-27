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
  console.warn('export-bar: el motor de DER no se pudo cargar', error);
}

const VENTAS = {
  plural: 'ventas',
  singular: 'venta',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      cliente: { type: 'string', length: 80 },
      canal: { type: 'string', length: 20 },
      total: { type: 'float' },
      fecha: { type: 'string', length: 20 },
    },
  },
};

const SEMILLA = [
  { id: 'v1', cliente: 'Ana Torres', canal: 'pos', total: 120.5, fecha: '2026-12-01' },
  { id: 'v2', cliente: 'Luis Bongarí', canal: 'web', total: 80, fecha: '2026-12-02' },
  { id: 'v3', cliente: 'Sara Ríos', canal: 'pos', total: 45.25, fecha: '2026-12-03' },
  { id: 'v4', cliente: 'Tito Vega', canal: 'web', total: 210, fecha: '2026-12-04' },
  { id: 'v5', cliente: 'Nina Paz', canal: 'pos', total: 99.9, fecha: '2026-12-05' },
];

const motor = crearMotorNavegador ? crearMotorNavegador({ base: 'iswc-prueba-export-bar', entidades: [VENTAS] }) : null;
if (motor) await motor.abrir();
const todas = [];
if (motor) {
  const guardadas = await motor.listar('ventas');
  if (!guardadas.length) for (const fila of SEMILLA) await motor.insertar('ventas', fila);
  todas.push(...(await motor.listar('ventas')));
}
const filtradas = motor ? await motor.consultar('ventas', { where: { canal: 'pos' } }) : [];
globalThis.pruebaExportBar = { motor, todas, filtradas, eventos: [] };

const barra = (id, filas, props) => {
  const el = document.createElement('iswc-export-bar');
  el.id = id;
  el.setAttribute('filas', JSON.stringify(filas));
  for (const [nombre, valor] of Object.entries(props)) el.setAttribute(nombre, valor);
  el.addEventListener('iswc-export-bar-estado', (ev) => {
    globalThis.pruebaExportBar.eventos.push({ id: el.id, tipo: 'estado', detalle: ev.detail });
    const registro = document.getElementById('log');
    if (registro) registro.textContent = `${el.id} estado ${JSON.stringify(ev.detail)}\n${registro.textContent}`.slice(0, 4000);
  });
  el.addEventListener('iswc-export-bar-export', (ev) => {
    globalThis.pruebaExportBar.eventos.push({ id: el.id, tipo: 'export', detalle: { formato: ev.detail.formato, filas: ev.detail.filas, columnas: ev.detail.columnas, nombre: ev.detail.nombre, tamano: ev.detail.tamano } });
    const registro = document.getElementById('log');
    if (registro) registro.textContent = `${el.id} export ${ev.detail.nombre} (${ev.detail.filas} filas)\n${registro.textContent}`.slice(0, 4000);
  });
  return el;
};

document.getElementById('c-filtrado').appendChild(
  barra('eb-filtrado', filtradas, { titulo: 'Ventas', nombre: 'ventas-pos', columnas: 'id,cliente,total', filtros: 'canal: punto de venta · últimos 30 días' }),
);

document.getElementById('c-completo').appendChild(
  barra('eb-completo', todas, { titulo: 'Ventas (todas)', nombre: 'ventas' }),
);

document.getElementById('c-vacio').appendChild(
  barra('eb-vacio', [], { titulo: 'Ventas (sin datos)', nombre: 'ventas-vacias' }),
);

clearTimeout(watchdog);
listo();
