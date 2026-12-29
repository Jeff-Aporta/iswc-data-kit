// @contexto INDICE.md
const L = globalThis.iswcLoader;
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);

const PERIODO_ACTUAL = '2026-12';
const PERIODO_ANTERIOR = '2026-11';
const LOCALES = [
  { id: 'centro', nombre: 'Centro' },
  { id: 'norte', nombre: 'Norte' },
];
const METRICAS = [
  { id: 'bruta', nombre: 'Ventas brutas', color: 'success' },
  { id: 'descuentos', nombre: 'Descuentos', color: 'warning' },
  { id: 'iva', nombre: 'IVA', color: 'brand' },
  { id: 'margen', nombre: 'Margen', color: 'neutral' },
];
const SEMILLA = [
  { local_id: 'centro', metrica: 'bruta', fecha: '2026-12-01', valor: 31780000 },
  { local_id: 'centro', metrica: 'bruta', fecha: '2026-11-01', valor: 28000000 },
  { local_id: 'centro', metrica: 'descuentos', fecha: '2026-12-01', valor: 1270000 },
  { local_id: 'centro', metrica: 'descuentos', fecha: '2026-11-01', valor: 1500000 },
  { local_id: 'centro', metrica: 'iva', fecha: '2026-12-01', valor: 5710000 },
  { local_id: 'centro', metrica: 'iva', fecha: '2026-11-01', valor: 5710000 },
  { local_id: 'centro', metrica: 'margen', fecha: '2026-12-01', valor: 32.4 },
  { local_id: 'centro', metrica: 'margen', fecha: '2026-11-01', valor: 30.1 },
  { local_id: 'norte', metrica: 'bruta', fecha: '2026-12-01', valor: 12100000 },
  { local_id: 'norte', metrica: 'bruta', fecha: '2026-11-01', valor: 11000000 },
  { local_id: 'norte', metrica: 'descuentos', fecha: '2026-12-01', valor: 610000 },
  { local_id: 'norte', metrica: 'descuentos', fecha: '2026-11-01', valor: 540000 },
  { local_id: 'norte', metrica: 'iva', fecha: '2026-12-01', valor: 2178000 },
  { local_id: 'norte', metrica: 'iva', fecha: '2026-11-01', valor: 1980000 },
  { local_id: 'norte', metrica: 'margen', fecha: '2026-12-01', valor: 29.8 },
  { local_id: 'norte', metrica: 'margen', fecha: '2026-11-01', valor: 31.2 },
];

const dinero = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
const numero = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 1 });

let motor = null;

const sembrar = async () => {
  if (!motor) return;
  await motor.abrir();
  const existentes = await motor.listar('metrica_diaria');
  if (existentes.length === SEMILLA.length) return;
  for (const [i, fila] of SEMILLA.entries()) {
    await motor.insertar('metrica_diaria', { id: `m${i + 1}`, ...fila });
  }
};

const indicadores = async (localId) => {
  if (!motor) return [];
  const filas = await motor.consultar('metrica_diaria', { where: { local_id: localId } });
  const suma = (metrica, periodo) => filas
    .filter((f) => f.metrica === metrica && String(f.fecha).startsWith(periodo))
    .reduce((suma, f) => suma + Number(f.valor), 0);
  return METRICAS.map((m) => {
    const actual = suma(m.id, PERIODO_ACTUAL);
    const anterior = suma(m.id, PERIODO_ANTERIOR);
    const texto = (v) => (m.id === 'margen' ? `${numero.format(v)} %` : dinero.format(v));
    return {
      id: `${localId}-${m.id}`,
      label: m.nombre,
      value: texto(actual),
      actual,
      previous: anterior,
      previousValue: texto(anterior),
      color: m.color,
      filtroId: localId,
    };
  });
};

const grupo = document.querySelector('#grupo');
const cargando = document.querySelector('#cargando');
const sinc = document.querySelector('#sinc');
const selector = document.querySelector('#filtro');

const pintar = async (localId) => {
  const items = await indicadores(localId);
  const periodo = { actual: 'diciembre 2026', anterior: 'noviembre 2026' };
  const filtro = { id: localId, etiqueta: 'Local', valor: LOCALES.find((l) => l.id === localId)?.nombre ?? localId };
  grupo.props = { titulo: 'Ventas del mes', items, periodo, filtro, comparacion: 'auto' };
  sinc.props = { titulo: 'Ventas del mes (sin comparación)', items, periodo, filtro, comparacion: 'ninguna' };
};

try {
  const { crearMotorNavegador } = await import('@der/navegador');
  motor = crearMotorNavegador({
    base: 'iswc-data-kit-pruebas',
    entidades: [
      {
        plural: 'metrica_diaria',
        singular: 'metrica_diaria',
        schema: {
          columns: {
            id: { type: 'string', pk: true },
            local_id: { type: 'string' },
            fecha: { type: 'string' },
            metrica: { type: 'string' },
            valor: { type: 'float' },
          },
          primaryKey: ['id'],
        },
      },
    ],
  });
  await sembrar();
  const { KIT_TAGS } = await import('../../dist/cdn/js/kit-tags.min.mjs?v=65k30m');
  await L.cargarDeclarativos();
  await L.load(...KIT_TAGS, 'iswc-stat-group', 'iswc-stat');
  await L.observar();
  cargando.props = { items: null, esqueletos: 4 };
  await pintar('centro');
  selector.addEventListener('change', async () => {
    const localId = selector.value;
    const items = await indicadores(localId);
    grupo.props = { items };
    document.dispatchEvent(new CustomEvent('iswc-filtro-cambio', {
      detail: { id: localId, etiqueta: 'Local', valor: LOCALES.find((l) => l.id === localId)?.nombre ?? localId },
    }));
  });
} catch (error) {
  console.warn('la página no pudo sembrar sus datos:', error);
} finally {
  clearTimeout(watchdog);
  listo();
}
