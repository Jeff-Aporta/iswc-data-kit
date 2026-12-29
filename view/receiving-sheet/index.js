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
  console.warn('receiving-sheet: el motor de DER no se pudo cargar', error);
}

const FACTURA_LINEA = {
  plural: 'factura_lineas',
  singular: 'factura_linea',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      insumo_id: { type: 'string', length: 40 },
      insumo: { type: 'string', length: 80 },
      cantidad: { type: 'float' },
      unidad: { type: 'string', length: 20 },
      precio: { type: 'float' },
    },
  },
};

const BODEGA = {
  plural: 'bodegas',
  singular: 'bodega',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      nombre: { type: 'string', length: 80 },
      padre: { type: 'string', length: 40 },
      tipo: { type: 'string', length: 40 },
    },
  },
};

const EXISTENCIA = {
  plural: 'existencias',
  singular: 'existencia',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 60 },
      bodega_id: { type: 'string', length: 40 },
      insumo_id: { type: 'string', length: 40 },
      insumo: { type: 'string', length: 80 },
      cantidad: { type: 'float' },
      unidad: { type: 'string', length: 20 },
      minimo: { type: 'float' },
    },
  },
};

const RECEPCION = {
  plural: 'recepciones',
  singular: 'recepcion',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      proveedor: { type: 'string', length: 80 },
      numero: { type: 'string', length: 40 },
      fecha: { type: 'string', length: 20 },
      total: { type: 'float' },
    },
  },
};

const RECEPCION_ITEM = {
  plural: 'items_recepcion',
  singular: 'recepcion_item',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 60 },
      recepcion_id: { type: 'string', length: 40 },
      bodega_id: { type: 'string', length: 40 },
      bodega: { type: 'string', length: 80 },
      insumo_id: { type: 'string', length: 40 },
      insumo: { type: 'string', length: 80 },
      cantidad: { type: 'float' },
      unidad: { type: 'string', length: 20 },
    },
  },
};

const SEMILLA_LINEAS = [
  { id: 'l1', insumo_id: 'h', insumo: 'Harina', cantidad: 20, unidad: 'kg', precio: 3500 },
  { id: 'l2', insumo_id: 'a', insumo: 'Azúcar', cantidad: 10, unidad: 'kg', precio: 4000 },
  { id: 'l3', insumo_id: 'ace', insumo: 'Aceite', cantidad: 12, unidad: 'L', precio: 9500 },
];

const SEMILLA_BODEGAS = [
  { id: 'b1', nombre: 'Bodega central', padre: '', tipo: 'bodega' },
  { id: 'b2', nombre: 'Nevera', padre: 'b1', tipo: 'nevera' },
  { id: 'b3', nombre: 'Mostrador', padre: '', tipo: 'mostrador' },
];

const SEMILLA_EXISTENCIAS = [
  { id: 'e1', bodega_id: 'b1', insumo_id: 'h', insumo: 'Harina', cantidad: 10, unidad: 'kg', minimo: 5 },
  { id: 'e2', bodega_id: 'b2', insumo_id: 'ace', insumo: 'Aceite', cantidad: 6, unidad: 'L', minimo: 3 },
];

const motor = crearMotorNavegador
  ? crearMotorNavegador({ base: 'iswc-prueba-receiving-sheet', entidades: [FACTURA_LINEA, BODEGA, EXISTENCIA, RECEPCION, RECEPCION_ITEM] })
  : null;
if (motor) await motor.abrir();
const sembrar = async (tabla, filas) => {
  if (!motor) return;
  const guardadas = await motor.listar(tabla);
  if (guardadas.length) return;
  for (const fila of filas) await motor.insertar(tabla, fila);
};
await sembrar('factura_lineas', SEMILLA_LINEAS);
await sembrar('bodegas', SEMILLA_BODEGAS);
await sembrar('existencias', SEMILLA_EXISTENCIAS);

const registro = { motor, ingresos: [], errores: [], existencias: [] };

const ingreso = document.createElement('iswc-receiving-sheet');
ingreso.id = 'ingreso';
ingreso.setAttribute('proveedor', 'Distribuidora del Norte');
ingreso.setAttribute('numero', 'F-001');
ingreso.setAttribute('fecha', '2026-12-11');

const pintar = async () => {
  if (!motor) return;
  const lineas = await motor.listar('factura_lineas');
  const bodegas = await motor.listar('bodegas');
  const existencias = await motor.listar('existencias');
  registro.existencias = existencias;
  ingreso.setAttribute('lineas', JSON.stringify(lineas.map((f) => ({
    id: f.id,
    insumo_id: f.insumo_id,
    insumo: f.insumo,
    cantidad: Number(f.cantidad) || 0,
    unidad: f.unidad,
    precio: Number(f.precio) || 0,
  }))));
  ingreso.setAttribute('bodegas', JSON.stringify(bodegas.map((b) => ({
    id: b.id,
    nombre: b.nombre,
    padre: b.padre ?? '',
    tipo: b.tipo ?? '',
  }))));
  ingreso.setAttribute('stock', JSON.stringify(existencias.map((f) => ({
    id: f.id,
    bodega_id: f.bodega_id,
    insumo_id: f.insumo_id,
    insumo: f.insumo,
    cantidad: Number(f.cantidad) || 0,
    unidad: f.unidad,
    minimo: Number(f.minimo) || 0,
  }))));
};

const log = document.getElementById('log');
const anotar = (texto) => {
  log.textContent = `${texto}\n${log.textContent}`.slice(0, 4000);
};

ingreso.addEventListener('iswc-receiving-sheet-receive', async (evento) => {
  const { reparto, stock, ...datos } = evento.detail;
  const id = `r-${Date.now().toString(36)}`;
  if (motor) {
    await motor.insertar('recepciones', {
      id,
      proveedor: datos.proveedor,
      numero: datos.numero,
      fecha: datos.fecha,
      total: Number(datos.total) || 0,
    });
    for (const parte of reparto) {
      await motor.insertar('items_recepcion', {
        id: `${id}-${parte.linea_id}-${parte.bodega_id}`,
        recepcion_id: id,
        bodega_id: parte.bodega_id,
        bodega: parte.bodega,
        insumo_id: parte.insumo_id,
        insumo: parte.insumo,
        cantidad: Number(parte.cantidad) || 0,
        unidad: parte.unidad,
      });
    }
    for (const fila of stock) {
      if (fila.ingreso <= 0) continue;
      const existente = await motor.obtener('existencias', fila.id);
      if (existente) {
        await motor.actualizar('existencias', fila.id, { cantidad: Number(fila.cantidad) || 0 });
      } else {
        await motor.insertar('existencias', {
          id: fila.id,
          bodega_id: fila.bodega_id,
          insumo_id: fila.insumo_id,
          insumo: fila.insumo,
          cantidad: Number(fila.cantidad) || 0,
          unidad: fila.unidad,
          minimo: Number(fila.minimo) || 0,
        });
      }
    }
  }
  registro.ingresos.push(evento.detail);
  anotar(`iswc-receiving-sheet-receive ${JSON.stringify({ total: datos.total, reparto: reparto.length, stock: stock.length })}`);
  await pintar();
});

ingreso.addEventListener('iswc-receiving-sheet-error', (evento) => {
  registro.errores.push(evento.detail.motivo);
  anotar(`iswc-receiving-sheet-error ${evento.detail.motivo}`);
});

await pintar();

document.getElementById('c-ingreso').appendChild(ingreso);

const vacio = document.createElement('iswc-receiving-sheet');
vacio.id = 'vacio';
vacio.setAttribute('lineas', '[]');
vacio.setAttribute('bodegas', '[]');
vacio.setAttribute('stock', '[]');
document.getElementById('c-vacio').appendChild(vacio);

globalThis.pruebaReceivingSheet = registro;

clearTimeout(watchdog);
listo();
