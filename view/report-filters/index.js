// @contexto INDICE.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);

const L = globalThis.iswcLoader;
const { KIT_TAGS, APP_TAGS } = await import('../../dist/cdn/js/kit-tags.min.mjs?v=65k30m');
await L.cargarDeclarativos();
await L.load(...KIT_TAGS, ...APP_TAGS);
await L.observar();

let crearMotorNavegador = null;
try {
  ({ crearMotorNavegador } = await import('@der/navegador'));
} catch (error) {
  console.warn('report-filters: el motor de DER no se pudo cargar', error);
}

const tabla = (plural, singular, extra = {}) => ({
  plural,
  singular,
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      nombre: { type: 'string', length: 80 },
      ...extra,
    },
  },
});

const LOCALES = tabla('locales', 'local', { zona: { type: 'string', length: 40 } });
const CANALES = tabla('canales', 'canal');
const USUARIOS = tabla('usuarios', 'usuario', { rol: { type: 'string', length: 40 } });
const TURNOS = tabla('turnos', 'turno');

const SEMILLA = {
  locales: [
    { id: 'l1', nombre: 'Local Centro', zona: 'Zona norte' },
    { id: 'l2', nombre: 'Local Norte', zona: 'Zona norte' },
    { id: 'l3', nombre: 'Local Sur', zona: 'Zona sur' },
  ],
  canales: [
    { id: 'pos', nombre: 'Punto de venta' },
    { id: 'web', nombre: 'Web' },
    { id: 'delivery', nombre: 'Delivery' },
  ],
  usuarios: [
    { id: 'u1', nombre: 'Ana Torres', rol: 'Administradora' },
    { id: 'u2', nombre: 'Beto Ruiz', rol: 'Cajero' },
    { id: 'u3', nombre: 'Caro Díaz', rol: 'Supervisora' },
  ],
  turnos: [
    { id: 'manana', nombre: 'Mañana' },
    { id: 'tarde', nombre: 'Tarde' },
    { id: 'noche', nombre: 'Noche' },
  ],
};

const motor = crearMotorNavegador ? crearMotorNavegador({ base: 'iswc-prueba-report-filters', entidades: [LOCALES, CANALES, USUARIOS, TURNOS] }) : null;
if (motor) await motor.abrir();
const sembrado = {};
if (motor) {
  for (const [tablaNombre, filas] of Object.entries(SEMILLA)) {
    const guardadas = await motor.listar(tablaNombre);
    if (!guardadas.length) for (const fila of filas) await motor.insertar(tablaNombre, fila);
  }
  for (const tablaNombre of Object.keys(SEMILLA)) sembrado[tablaNombre] = await motor.listar(tablaNombre);
}
globalThis.pruebaReportFilters = { motor, sembrado, cambios: [] };

const pares = (filas) => ({
  ids: filas.map((f) => f.id).join(','),
  labels: filas.map((f) => f.nombre).join(','),
});

const DIMENSIONES = [
  { tabla: 'locales', atributo: 'locales', etiquetas: 'local-labels' },
  { tabla: 'canales', atributo: 'canales', etiquetas: 'canal-labels' },
  { tabla: 'usuarios', atributo: 'usuarios', etiquetas: 'usuario-labels' },
  { tabla: 'turnos', atributo: 'turnos', etiquetas: 'turno-labels' },
];

const barra = (id, { periodo = '30d', dimensiones = DIMENSIONES, valores = '', titulo = '' } = {}) => {
  const el = document.createElement('iswc-report-filters');
  el.id = id;
  el.setAttribute('periodo', periodo);
  if (titulo) el.setAttribute('titulo', titulo);
  if (valores) el.setAttribute('valores', valores);
  for (const dimension of dimensiones) {
    const { ids, labels } = pares(sembrado[dimension.tabla] ?? []);
    if (!ids) continue;
    el.setAttribute(dimension.atributo, ids);
    el.setAttribute(dimension.etiquetas, labels);
  }
  return el;
};

const principal = barra('rf-completa', { valores: 'canal=pos' });

const reducida = barra('rf-reducida', { periodo: 'hoy', dimensiones: DIMENSIONES.slice(0, 1), titulo: 'Filtros del cierre' });

const vacia = barra('rf-vacia', { periodo: '7d', dimensiones: [] });

const sinRango = barra('rf-sin-rango', { periodo: 'personal', dimensiones: [] });

document.getElementById('c-completa').appendChild(principal);
document.getElementById('c-reducida').appendChild(reducida);
document.getElementById('c-vacia').appendChild(vacia);
document.getElementById('c-sin-rango').appendChild(sinRango);

const log = document.getElementById('log');
const pintarLog = () => {
  const eventos = globalThis.pruebaReportFilters.cambios.map((c) => {
    const d = c.detalle;
    const registro = {
      id: c.id,
      periodo: d.periodo,
      rango: `${d.rango.desde}/${d.rango.hasta}`,
      local: d.local,
      canal: d.canal,
      usuario: d.usuario,
      turno: d.turno,
      aplicados: d.aplicados.map((a) => ({ clave: a.clave, valor: a.valor })),
    };
    const lineas = JSON.stringify(registro, null, 2).split('\n');
    return lineas.map((linea, i) => (i === 0 ? linea : `  ${linea}`)).join('\n');
  });
  log.setAttribute('value', `[\n${eventos.join(',\n')}\n]`);
};
for (const el of [principal, reducida, vacia, sinRango]) {
  el.addEventListener('iswc-report-filters-change', (ev) => {
    globalThis.pruebaReportFilters.cambios.push({ id: el.id, detalle: ev.detail });
    pintarLog();
  });
}
pintarLog();

clearTimeout(watchdog);
listo();
