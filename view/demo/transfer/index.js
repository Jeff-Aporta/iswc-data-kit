// @contexto INDICE.md
const L = globalThis.iswcLoader;
const { KIT_TAGS, VIEW_TAGS } = await import('../../../dist/cdn/js/kit-tags.min.mjs?v=65k30m');
await L.cargarDeclarativos();
await L.load(...KIT_TAGS, ...VIEW_TAGS.transfer);
await L.observar();

import { crearMotorNavegador } from '@der/navegador';

const MOVIMIENTOS = {
  plural: 'movimientos',
  singular: 'movimiento',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      nombre: { type: 'string', length: 80 },
      turno: { type: 'string', length: 20 },
      tipo: { type: 'string', length: 20 },
      monto: { type: 'int' },
    },
  },
};

const SEMILLA = [
  { id: 'm1', nombre: 'Pago deProps', turno: 'Mañana', tipo: 'Egreso', monto: 120000 },
  { id: 'm2', nombre: 'Venta del turno', turno: 'Mañana', tipo: 'Ingreso', monto: 940000 },
  { id: 'm3', nombre: 'Compra de insumos', turno: 'Tarde', tipo: 'Egreso', monto: 310000 },
  { id: 'm4', nombre: 'Venta del turno 2', turno: 'Tarde', tipo: 'Ingreso', monto: 1200000 },
  { id: 'm5', nombre: 'Caja inicial', turno: 'Tarde', tipo: 'Egreso', monto: 500000 },
  { id: 'm6', nombre: 'Retiro a bóveda', turno: 'Noche', tipo: 'Egreso', monto: 80000 },
];

const LOCALES = {
  plural: 'locales',
  singular: 'local',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      nombre: { type: 'string', length: 80 },
      zona: { type: 'string', length: 40 },
    },
  },
};

const EXISTENCIAS = {
  plural: 'existencias',
  singular: 'existencia',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      nombre: { type: 'string', length: 80 },
      local: { type: 'string', length: 40 },
      cantidad: { type: 'int' },
    },
  },
};

const SEMILLA_LOCALES = [
  { id: 'l1', nombre: 'Local Centro', zona: 'Zona norte' },
  { id: 'l2', nombre: 'Local Norte', zona: 'Zona norte' },
  { id: 'l3', nombre: 'Local Sur', zona: 'Zona sur' },
];

const SEMILLA_EXISTENCIAS = [
  { id: 'e1', nombre: 'Harina', local: 'l1', cantidad: 40 },
  { id: 'e2', nombre: 'Azucar', local: 'l1', cantidad: 12 },
  { id: 'e3', nombre: 'Aceite', local: 'l2', cantidad: 8 },
  { id: 'e4', nombre: 'Sal', local: 'l3', cantidad: 25 },
];

const motor = crearMotorNavegador({ base: 'iswc-prueba-transfer', entidades: [MOVIMIENTOS, LOCALES, EXISTENCIAS] });
await motor.abrir();
const guardados = await motor.listar('movimientos');
if (!guardados.length) for (const fila of SEMILLA) await motor.insertar('movimientos', fila);
const filas = await motor.listar('movimientos');
const guardadosLocales = await motor.listar('locales');
if (!guardadosLocales.length) for (const fila of SEMILLA_LOCALES) await motor.insertar('locales', fila);
const filasLocales = await motor.listar('locales');
const guardadasExistencias = await motor.listar('existencias');
if (!guardadasExistencias.length) for (const fila of SEMILLA_EXISTENCIAS) await motor.insertar('existencias', fila);
const filasExistencias = await motor.listar('existencias');
globalThis.pruebaTransfer = { motor, filas, filasLocales, filasExistencias, envios: [] };

const item = (fila, seleccionado) => {
  const el = document.createElement('iswc-transfer-item');
  el.setAttribute('value', fila.id);
  el.setAttribute('turno', fila.turno);
  el.setAttribute('tipo', fila.tipo);
  el.textContent = `${fila.nombre} · ${fila.monto}`;
  if (seleccionado) el.setAttribute('selected', '');
  return el;
};

const traspaso = (id, atributos, items) => {
  const el = document.createElement('iswc-transfer');
  el.id = id;
  for (const [nombre, valor] of Object.entries(atributos)) el.setAttribute(nombre, valor);
  for (const it of items) el.appendChild(it);
  return el;
};

const principal = traspaso('tr-filtros', {
  'source-title': 'Movimientos de caja',
  'target-title': 'Turno cerrado',
  'filter-attributes': 'turno,tipo',
  'filter-labels': 'Turno,Tipo de movimiento',
  searchable: '',
}, filas.map((f) => item(f, f.id === 'm5')));

const tope = traspaso('tr-tope', {
  'source-title': 'Por revisar',
  'target-title': 'Turno (máx 2)',
  'max-target': '2',
  searchable: '',
}, filas.slice(0, 4).map((f, i) => {
  const el = item(f, i < 1);
  if (i === 2) el.setAttribute('disabled', '');
  return el;
}));

const simple = traspaso('tr-simple', {
  'without-buttons': '',
  'without-headings': '',
  variant: 'plain',
}, filas.slice(0, 3).map((f, i) => item(f, i === 0)));

const itemExistencia = (fila, asignado) => {
  const el = document.createElement('iswc-transfer-item');
  el.setAttribute('value', fila.id);
  el.setAttribute('local', fila.local);
  el.textContent = `${fila.nombre} · ${fila.cantidad}`;
  if (asignado) el.setAttribute('selected', '');
  return el;
};

const entreLocales = traspaso('tr-locales', {
  'source-title': 'Existencias en el origen',
  'target-title': 'Existencias en el destino',
  locales: 'l1,l2,l3',
  'local-labels': 'Local Centro,Local Norte,Local Sur',
  'source-local': 'l1',
  'target-local': 'l2',
  searchable: '',
}, filasExistencias.map((f) => itemExistencia(f, f.local !== 'l1')));

document.getElementById('c-filtros').appendChild(principal);
document.getElementById('c-tope').appendChild(tope);
document.getElementById('c-simple').appendChild(simple);
document.getElementById('c-locales').appendChild(entreLocales);

const log = document.getElementById('log');
for (const el of [principal, tope, simple, entreLocales]) {
  el.addEventListener('iswc-transfer-change', (ev) => {
    log.textContent = `iswc-transfer-change ${el.id} ${JSON.stringify(ev.detail)}\n${log.textContent}`.slice(0, 4000);
  });
  el.addEventListener('iswc-transfer-filter', (ev) => {
    log.textContent = `iswc-transfer-filter ${el.id} ${JSON.stringify(ev.detail)}\n${log.textContent}`.slice(0, 4000);
  });
  el.addEventListener('iswc-transfer-local-change', (ev) => {
    log.textContent = `iswc-transfer-local-change ${el.id} ${JSON.stringify(ev.detail)}\n${log.textContent}`.slice(0, 4000);
  });
  el.addEventListener('iswc-transfer-send', (ev) => {
    globalThis.pruebaTransfer.envios.push(ev.detail);
    log.textContent = `iswc-transfer-send ${el.id} ${JSON.stringify(ev.detail)}\n${log.textContent}`.slice(0, 4000);
  });
}

const listo = () => document.documentElement.setAttribute('data-app-ready', '');
setTimeout(listo, 6000);
listo();
