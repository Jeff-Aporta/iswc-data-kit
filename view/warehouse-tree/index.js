// @contexto INDICE.md
const L = globalThis.iswcLoader;
const { KIT_TAGS } = await import('../../dist/cdn/js/kit-tags.min.mjs?v=bcetcl');
await L.cargarDeclarativos();
await L.load(...KIT_TAGS, 'iswc-warehouse-tree');
await L.observar();

import { crearMotorNavegador } from '@der/navegador';

const BODEGAS = {
  plural: 'bodegas',
  singular: 'bodega',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      nombre: { type: 'string', length: 80 },
      padre: { type: 'string', length: 40 },
      orden: { type: 'int' },
      tipo: { type: 'string', length: 40 },
      activo: { type: 'bool' },
    },
  },
};

const STOCK = {
  plural: 'stock',
  singular: 'stock',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      bodega_id: { type: 'string', length: 40 },
      insumo_id: { type: 'string', length: 40 },
      insumo: { type: 'string', length: 80 },
      cantidad: { type: 'float' },
      unidad: { type: 'string', length: 20 },
      minimo: { type: 'float' },
    },
  },
};

const SEMILLA_BODEGAS = [
  { id: 'b1', nombre: 'Central', padre: '', orden: 1, tipo: 'central', activo: true },
  { id: 'b2', nombre: 'Sucursal norte', padre: 'b1', orden: 1, tipo: 'sucursal', activo: true },
  { id: 'b3', nombre: 'Bodega fria', padre: 'b1', orden: 2, tipo: 'fria', activo: true },
  { id: 'b4', nombre: 'Traslado', padre: '', orden: 2, tipo: 'transito', activo: true },
];

const SEMILLA_STOCK = [
  { id: 's1', bodega_id: 'b1', insumo_id: 'h', insumo: 'Harina', cantidad: 20, unidad: 'kg', minimo: 5 },
  { id: 's2', bodega_id: 'b1', insumo_id: 'm', insumo: 'Masa madre', cantidad: 2, unidad: 'kg', minimo: 8 },
  { id: 's3', bodega_id: 'b2', insumo_id: 'h', insumo: 'Harina', cantidad: 6, unidad: 'kg', minimo: 5 },
  { id: 's4', bodega_id: 'b3', insumo_id: 'l', insumo: 'Leche', cantidad: 12, unidad: 'L', minimo: 4 },
  { id: 's5', bodega_id: 'b4', insumo_id: 'a', insumo: 'Azucar', cantidad: 30, unidad: 'kg', minimo: 10 },
];

const motor = crearMotorNavegador({ base: 'iswc-prueba-warehouse-tree', entidades: [BODEGAS, STOCK] });
await motor.abrir();
const sembrar = async (tabla, filas) => {
  const guardadas = await motor.listar(tabla);
  if (guardadas.length) return;
  for (const fila of filas) await motor.insertar(tabla, fila);
};
await sembrar('bodegas', SEMILLA_BODEGAS);
await sembrar('stock', SEMILLA_STOCK);

const registro = { motor, bodegas: [], stock: [], traspasos: [], errores: [] };

const pintar = async () => {
  const bodegas = await motor.listar('bodegas');
  const stock = await motor.listar('stock');
  registro.bodegas = bodegas;
  registro.stock = stock;
  arbol.setAttribute('warehouses', JSON.stringify(bodegas));
  arbol.setAttribute('stock', JSON.stringify(stock));
};

const arbol = document.createElement('iswc-warehouse-tree');
arbol.id = 'arbol';

const log = document.getElementById('log');
const anotar = (texto) => {
  log.textContent = `${texto}\n${log.textContent}`.slice(0, 4000);
};

arbol.addEventListener('iswc-warehouse-select', (evento) => {
  anotar(`iswc-warehouse-select ${evento.detail.id} ${evento.detail.nombre}`);
});

arbol.addEventListener('iswc-warehouse-transfer', async (evento) => {
  const { origen, destino, insumo_id, cantidad } = evento.detail;
  registro.traspasos.push(evento.detail);
  const enOrigen = (await motor.listar('stock')).find((s) => s.bodega_id === origen && s.insumo_id === insumo_id);
  if (enOrigen) await motor.actualizar('stock', enOrigen.id, { cantidad: Number(enOrigen.cantidad) - Number(cantidad) });
  const enDestino = (await motor.listar('stock')).find((s) => s.bodega_id === destino && s.insumo_id === insumo_id);
  if (enDestino) await motor.actualizar('stock', enDestino.id, { cantidad: Number(enDestino.cantidad) + Number(cantidad) });
  else {
    const original = enOrigen ?? { insumo: insumo_id, unidad: '' };
    await motor.insertar('stock', {
      id: `s-${destino}-${insumo_id}`,
      bodega_id: destino,
      insumo_id,
      insumo: original.insumo,
      cantidad: Number(cantidad),
      unidad: original.unidad,
      minimo: 0,
    });
  }
  anotar(`iswc-warehouse-transfer ${JSON.stringify(evento.detail)}`);
  await pintar();
});

arbol.addEventListener('iswc-warehouse-error', (evento) => {
  registro.errores.push(evento.detail.motivo);
  anotar(`iswc-warehouse-error ${evento.detail.motivo}`);
});

await pintar();
arbol.setAttribute('seleccion', 'b1');
arbol.setAttribute('origen', 'b1');
arbol.setAttribute('destino', 'b2');

globalThis.pruebaWarehouseTree = registro;
document.getElementById('c-arbol').appendChild(arbol);

const listo = () => document.documentElement.setAttribute('data-app-ready', '');
setTimeout(listo, 6000);
listo();
