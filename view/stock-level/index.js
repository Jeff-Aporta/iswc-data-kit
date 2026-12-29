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
  console.warn('stock-level: el motor de DER no se pudo cargar', error);
}

const STOCK = {
  plural: 'stock',
  singular: 'stock',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      insumo: { type: 'string', length: 80 },
      cantidad: { type: 'float' },
      minimo: { type: 'float' },
      alerta: { type: 'float' },
      unidad: { type: 'string', length: 20 },
      decimales: { type: 'int' },
    },
  },
};

const SEMILLA = [
  { id: 's1', insumo: 'Harina', cantidad: 3, minimo: 5, alerta: 10, unidad: 'kg', decimales: 0 },
  { id: 's2', insumo: 'Azúcar', cantidad: 12.5, minimo: 5, alerta: 20, unidad: 'kg', decimales: 1 },
  { id: 's3', insumo: 'Aceite', cantidad: 40, minimo: 10, alerta: 25, unidad: 'L', decimales: 0 },
  { id: 's4', insumo: 'Sal', cantidad: 0, minimo: 2, alerta: 5, unidad: 'kg', decimales: 0 },
  { id: 's5', insumo: 'Canela', cantidad: 8, minimo: 0, alerta: 0, unidad: 'kg', decimales: 0 },
];

const motor = crearMotorNavegador ? crearMotorNavegador({ base: 'iswc-prueba-stock-level', entidades: [STOCK] }) : null;
if (motor) await motor.abrir();
const filas = [];
if (motor) {
  const guardadas = await motor.listar('stock');
  if (!guardadas.length) for (const fila of SEMILLA) await motor.insertar('stock', fila);
  filas.push(...(await motor.listar('stock')));
}
globalThis.pruebaStockLevel = { motor, filas, cambios: [] };

const nivel = (fila) => {
  const el = document.createElement('iswc-stock-level');
  el.id = `sl-${fila.id}`;
  el.setAttribute('etiqueta', fila.insumo ?? '');
  el.setAttribute('cantidad', String(fila.cantidad ?? 0));
  el.setAttribute('minimo', String(fila.minimo ?? 0));
  el.setAttribute('alerta', String(fila.alerta ?? 0));
  el.setAttribute('unidad', fila.unidad ?? '');
  el.setAttribute('decimales', String(fila.decimales ?? 0));
  el.addEventListener('iswc-stock-level-change', (ev) => {
    globalThis.pruebaStockLevel.cambios.push({ id: el.id, detalle: ev.detail });
    const registro = document.getElementById('log');
    if (registro) registro.textContent = `${el.id} ${JSON.stringify(ev.detail)}\n${registro.textContent}`.slice(0, 4000);
  });
  return el;
};

const todos = document.getElementById('c-todos');
for (const fila of filas) todos.appendChild(nivel(fila));

const sueltos = document.getElementById('c-sueltos');
for (const id of ['s2', 's5']) {
  const fila = filas.find((f) => f.id === id);
  if (fila) sueltos.appendChild(nivel(fila));
}

clearTimeout(watchdog);
listo();
