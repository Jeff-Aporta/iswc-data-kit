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
  console.warn('kpi-dashboard: el motor de DER no se pudo cargar', error);
}

const KPIS = {
  plural: 'kpis',
  singular: 'kpi',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      label: { type: 'string', length: 80 },
      value: { type: 'string', length: 40 },
      actual: { type: 'float' },
      previous: { type: 'float' },
      previous_value: { type: 'string', length: 40 },
      helper: { type: 'string', length: 80 },
      color: { type: 'string', length: 20 },
      filtro_id: { type: 'string', length: 40 },
      serie: { type: 'string', length: 200 },
    },
  },
};

const SEMILLA = [
  { id: 'ing', label: 'Ventas brutas', value: '$ 31.780.000', actual: 31780000, previous: 28000000, previous_value: '$ 28.000.000', helper: 'vs. mes anterior', color: 'success', filtro_id: 'centro', serie: '[22,24,23,27,31]' },
  { id: 'gas', label: 'Gastos', value: '$ 17.347.000', actual: 17347000, previous: 19000000, previous_value: '$ 19.000.000', helper: 'vs. mes anterior', color: 'warning', filtro_id: 'centro', serie: '[20,19,18,19,17]' },
  { id: 'iva', label: 'IVA', value: '$ 5.710.000', actual: 5710000, previous: 5710000, previous_value: '$ 5.710.000', helper: 'vs. mes anterior', color: 'brand', filtro_id: 'centro', serie: '[5,5,6,6,6]' },
  { id: 'margen', label: 'Margen', value: '32,4 %', actual: 32.4, previous: 30.1, previous_value: '30,1 %', helper: 'vs. mes anterior', color: 'brand', filtro_id: 'centro', serie: '[29,30,31,31,32]' },
  { id: 'ing-norte', label: 'Ventas brutas', value: '$ 12.100.000', actual: 12100000, previous: 11000000, previous_value: '$ 11.000.000', helper: 'vs. mes anterior', color: 'success', filtro_id: 'norte', serie: '[9,10,11,11,12]' },
];

const motor = crearMotorNavegador ? crearMotorNavegador({ base: 'iswc-prueba-kpi-dashboard', entidades: [KPIS] }) : null;
if (motor) await motor.abrir();
let filas = [];
if (motor) {
  const guardadas = await motor.listar('kpis');
  if (!guardadas.length) for (const fila of SEMILLA) await motor.insertar('kpis', fila);
  filas = await motor.listar('kpis');
}
if (!filas.length) filas = SEMILLA;
globalThis.pruebaKpiDashboard = { motor, filas, cambios: [] };

const indicadores = (lista) => lista.map((f) => ({
  id: f.id,
  label: f.label,
  value: f.value,
  actual: f.actual,
  previous: f.previous,
  previousValue: f.previous_value ?? '',
  helper: f.helper ?? '',
  color: f.color ?? 'brand',
  filtroId: f.filtro_id ?? '',
  serie: JSON.parse(f.serie ?? '[]'),
}));

const PERIODO = { actual: 'diciembre 2026', anterior: 'noviembre 2026' };

const tablero = (id, props = {}) => {
  const el = document.createElement('iswc-kpi-dashboard');
  el.id = id;
  el.props = { items: indicadores(filas), periodo: PERIODO, ...props };
  return el;
};

const principal = tablero('kd-completo', { titulo: 'Ventas de diciembre' });

const barras = tablero('kd-barras', { grafico: 'bar', titulo: 'Con barras' });
const sinComparacion = tablero('kd-sin-comparacion', { comparacion: 'ninguna', titulo: 'Sin comparación' });

const conFiltro = tablero('kd-filtro', { titulo: 'Local Centro', filtro: { id: 'centro', etiqueta: 'Local', valor: 'Centro' } });

const esqueletos = document.createElement('iswc-kpi-dashboard');
esqueletos.id = 'kd-esqueletos';
esqueletos.props = { items: null, esqueletos: 4, titulo: 'Cargando' };

document.getElementById('c-completo').appendChild(principal);
document.getElementById('c-barras').appendChild(barras);
document.getElementById('c-sin-comparacion').appendChild(sinComparacion);
document.getElementById('c-filtro').appendChild(conFiltro);
document.getElementById('c-esqueletos').appendChild(esqueletos);

const log = document.getElementById('log');
for (const el of [principal, barras, sinComparacion, conFiltro, esqueletos]) {
  el.addEventListener('iswc-kpi-dashboard-cambio', (ev) => {
    globalThis.pruebaKpiDashboard.cambios.push({ id: el.id, detalle: ev.detail });
    log.textContent = `${el.id} ${JSON.stringify(ev.detail)}\n${log.textContent}`.slice(0, 4000);
  });
}

clearTimeout(watchdog);
listo();
