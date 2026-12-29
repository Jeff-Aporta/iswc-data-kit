// @contexto INDICE.md
const L = globalThis.iswcLoader;
const { KIT_TAGS } = await import('../../dist/cdn/js/kit-tags.min.mjs?v=65k30m');
await L.cargarDeclarativos();
await L.load(...KIT_TAGS, 'iswc-purchase-order');
await L.observar();

import { crearMotorNavegador } from '@der/navegador';

const PROVEEDORES = {
  plural: 'proveedores',
  singular: 'proveedor',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      nombre: { type: 'string', length: 80 },
      contacto: { type: 'string', length: 80 },
      nit: { type: 'string', length: 40 },
    },
  },
};

const ORDENES_COMPRA = {
  plural: 'ordenes_compra',
  singular: 'orden_compra',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      proveedor_id: { type: 'string', length: 40 },
      proveedor: { type: 'string', length: 80 },
      fecha: { type: 'string', length: 20 },
      estado: { type: 'string', length: 20 },
      total: { type: 'float' },
    },
  },
};

const ITENS_ORDEN_COMPRA = {
  plural: 'items_orden_compra',
  singular: 'orden_compra_item',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      orden_id: { type: 'string', length: 40 },
      insumo: { type: 'string', length: 80 },
      cantidad: { type: 'float' },
      precio: { type: 'float' },
      unidad: { type: 'string', length: 20 },
      subtotal: { type: 'float' },
    },
  },
};

const SEMILLA_PROVEEDORES = [
  { id: 'pv1', nombre: 'Distribuidora del Norte', contacto: 'Ventas: 310 555 0101', nit: '900-1' },
  { id: 'pv2', nombre: 'Insumos del Sur', contacto: 'Ventas: 310 555 0202', nit: '900-2' },
  { id: 'pv3', nombre: 'Distribuidora Central', contacto: 'Ventas: 310 555 0303', nit: '900-3' },
];

const motor = crearMotorNavegador({ base: 'iswc-prueba-purchase-order', entidades: [PROVEEDORES, ORDENES_COMPRA, ITENS_ORDEN_COMPRA] });
await motor.abrir();
const sembrar = async (tabla, filas) => {
  const guardadas = await motor.listar(tabla);
  if (guardadas.length) return;
  for (const fila of filas) await motor.insertar(tabla, fila);
};
await sembrar('proveedores', SEMILLA_PROVEEDORES);

const registro = { motor, proveedores: [], ordenes: [], guardadas: [], errores: [] };

const ordenesConLineas = async () => {
  const ordenes = await motor.listar('ordenes_compra');
  const items = await motor.listar('items_orden_compra');
  return ordenes.map((orden) => ({
    ...orden,
    lineas: items.filter((item) => item.orden_id === orden.id).map((item) => ({
      id: item.id,
      insumo: item.insumo,
      cantidad: Number(item.cantidad) || 0,
      precio: Number(item.precio) || 0,
      unidad: item.unidad,
    })),
  }));
};

const pintar = async () => {
  const proveedores = await motor.listar('proveedores');
  const ordenes = await ordenesConLineas();
  registro.proveedores = proveedores;
  registro.ordenes = ordenes;
  orden.setAttribute('proveedores', JSON.stringify(proveedores));
  orden.setAttribute('ordenes', JSON.stringify(ordenes));
};

const orden = document.createElement('iswc-purchase-order');
orden.id = 'orden';

const log = document.getElementById('log');
const anotar = (texto) => {
  log.textContent = `${texto}\n${log.textContent}`.slice(0, 4000);
};

orden.addEventListener('iswc-purchase-order-save', async (evento) => {
  const { lineas, ...datos } = evento.detail;
  registro.guardadas.push(evento.detail);
  await motor.insertar('ordenes_compra', {
    id: datos.id,
    proveedor_id: datos.proveedor_id,
    proveedor: datos.proveedor,
    fecha: datos.fecha,
    estado: datos.estado,
    total: Number(datos.total) || 0,
  });
  for (const linea of lineas) {
    await motor.insertar('items_orden_compra', {
      id: `${datos.id}-${linea.id}`,
      orden_id: datos.id,
      insumo: linea.insumo,
      cantidad: Number(linea.cantidad) || 0,
      precio: Number(linea.precio) || 0,
      unidad: linea.unidad,
      subtotal: (Number(linea.cantidad) || 0) * (Number(linea.precio) || 0),
    });
  }
  anotar(`iswc-purchase-order-save ${JSON.stringify(evento.detail)}`);
  await pintar();
});

orden.addEventListener('iswc-purchase-order-error', (evento) => {
  registro.errores.push(evento.detail.motivo);
  anotar(`iswc-purchase-order-error ${evento.detail.motivo}`);
});

orden.addEventListener('iswc-purchase-order-select', (evento) => {
  anotar(`iswc-purchase-order-select ${evento.detail.id}`);
});

await pintar();
orden.setAttribute('proveedor', 'pv1');

globalThis.pruebaPurchaseOrder = registro;
document.getElementById('c-orden').appendChild(orden);

const listo = () => document.documentElement.setAttribute('data-app-ready', '');
setTimeout(listo, 6000);
listo();
