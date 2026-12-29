// @contexto INDICE.md
const L = globalThis.iswcLoader;
const { KIT_TAGS } = await import('../../dist/cdn/js/kit-tags.min.mjs?v=65k30m');
await L.cargarDeclarativos();
await L.load(...KIT_TAGS, 'iswc-unit-converter');
await L.observar();

import { crearMotorNavegador } from '@der/navegador';

const UNIDADES = {
  plural: 'unidades',
  singular: 'unidad',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      nombre: { type: 'string', length: 80 },
      abreviatura: { type: 'string', length: 20 },
      factor: { type: 'float' },
      insumo_id: { type: 'string', length: 40 },
    },
  },
};

const INSUMOS = {
  plural: 'insumos',
  singular: 'insumo',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      nombre: { type: 'string', length: 80 },
    },
  },
};

const RECETAS = {
  plural: 'recetas',
  singular: 'receta',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      nombre: { type: 'string', length: 80 },
      rendimiento: { type: 'int' },
    },
  },
};

const RECETA_ITEMS = {
  plural: 'receta_items',
  singular: 'receta_item',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      receta_id: { type: 'string', length: 40 },
      insumo_id: { type: 'string', length: 40 },
      unidad: { type: 'string', length: 20 },
      cantidad: { type: 'float' },
    },
  },
};

const SEMILLA_UNIDADES = [
  { id: 'g', nombre: 'Gramo', abreviatura: 'g', factor: 1, insumo_id: 'harina' },
  { id: 'kg', nombre: 'Kilogramo', abreviatura: 'kg', factor: 1000, insumo_id: 'harina' },
  { id: 'lb', nombre: 'Libra', abreviatura: 'lb', factor: 453.592, insumo_id: 'harina' },
  { id: 'ml', nombre: 'Mililitro', abreviatura: 'ml', factor: 1, insumo_id: 'leche' },
  { id: 'l', nombre: 'Litro', abreviatura: 'L', factor: 1000, insumo_id: 'leche' },
  { id: 'u', nombre: 'Unidad', abreviatura: 'u', factor: 1, insumo_id: 'huevos' },
  { id: 'caja', nombre: 'Caja', abreviatura: 'cj', factor: 24, insumo_id: 'huevos' },
];

const SEMILLA_INSUMOS = [
  { id: 'harina', nombre: 'Harina' },
  { id: 'leche', nombre: 'Leche' },
  { id: 'huevos', nombre: 'Huevos' },
  { id: 'sal', nombre: 'Sal (sin unidad)' },
];

const SEMILLA_RECETAS = [
  { id: 'pan', nombre: 'Pan', rendimiento: 12 },
  { id: 'batido', nombre: 'Batido', rendimiento: 8 },
];

const SEMILLA_ITEMS = [
  { id: 'ri1', receta_id: 'pan', insumo_id: 'harina', unidad: 'g', cantidad: 500 },
  { id: 'ri2', receta_id: 'pan', insumo_id: 'sal', unidad: 'g', cantidad: 20 },
  { id: 'ri3', receta_id: 'batido', insumo_id: 'leche', unidad: 'ml', cantidad: 2500 },
  { id: 'ri4', receta_id: 'batido', insumo_id: 'huevos', unidad: 'u', cantidad: 6 },
];

const motor = crearMotorNavegador({
  base: 'iswc-prueba-unit-converter',
  entidades: [UNIDADES, INSUMOS, RECETAS, RECETA_ITEMS],
});
await motor.abrir();
const sembrar = async (tabla, filas) => {
  const guardadas = await motor.listar(tabla);
  if (guardadas.length) return;
  for (const fila of filas) await motor.insertar(tabla, fila);
};
await sembrar('unidades', SEMILLA_UNIDADES);
await sembrar('insumos', SEMILLA_INSUMOS);
await sembrar('recetas', SEMILLA_RECETAS);
await sembrar('receta_items', SEMILLA_ITEMS);

const unidades = await motor.listar('unidades');
const insumos = await motor.listar('insumos');
const recetas = await motor.listar('recetas');
const items = await motor.listar('receta_items');
globalThis.pruebaUnitConverter = { motor, unidades, insumos, recetas, items, conversiones: [] };

const unidadesDe = (insumoId) => JSON.stringify(
  unidades
    .filter((u) => u.insumo_id === insumoId)
    .map((u) => ({ id: u.id, nombre: u.nombre, abreviatura: u.abreviatura, factor: u.factor })),
);

const itemDe = (recetaId, insumoId) => items.find((i) => i.receta_id === recetaId && i.insumo_id === insumoId) ?? null;

const recetaDe = (recetaId) => recetas.find((r) => r.id === recetaId) ?? null;

const conversor = (id, atributos) => {
  const el = document.createElement('iswc-unit-converter');
  el.id = id;
  for (const [nombre, valor] of Object.entries(atributos)) el.setAttribute(nombre, valor);
  return el;
};

const itemHarina = itemDe('pan', 'harina');
const recetaPan = recetaDe('pan');
const principal = conversor('uc-principal', {
  units: unidadesDe('harina'),
  value: String(itemHarina?.cantidad ?? 500),
  from: itemHarina?.unidad ?? 'g',
  to: 'kg',
  rendimiento: String(recetaPan?.rendimiento ?? 12),
  'rendimiento-label': 'porciones',
});

const itemLeche = itemDe('batido', 'leche');
const recetaBatido = recetaDe('batido');
const liquido = conversor('uc-liquido', {
  units: unidadesDe('leche'),
  value: String(itemLeche?.cantidad ?? 2500),
  from: itemLeche?.unidad ?? 'ml',
  to: 'l',
  rendimiento: String(recetaBatido?.rendimiento ?? 8),
  'rendimiento-label': 'servicios',
});

const itemHuevos = itemDe('batido', 'huevos');
const cajas = conversor('uc-cajas', {
  units: unidadesDe('huevos'),
  value: String(itemHuevos?.cantidad ?? 6),
  from: itemHuevos?.unidad ?? 'u',
  to: 'caja',
});

const sinUnidades = conversor('uc-sin-unidades', {
  units: unidadesDe('sal'),
  value: '20',
  from: 'g',
  to: 'kg',
});

const log = document.getElementById('log');
for (const el of [principal, liquido, cajas, sinUnidades]) {
  el.addEventListener('iswc-unit-convert', (ev) => {
    globalThis.pruebaUnitConverter.conversiones.push({ id: el.id, ...ev.detail });
    log.textContent = `iswc-unit-convert ${el.id} ${JSON.stringify(ev.detail)}\n${log.textContent}`.slice(0, 4000);
  });
}

document.getElementById('c-principal').appendChild(principal);
document.getElementById('c-liquido').appendChild(liquido);
document.getElementById('c-cajas').appendChild(cajas);
document.getElementById('c-sin-unidades').appendChild(sinUnidades);

const listo = () => document.documentElement.setAttribute('data-app-ready', '');
setTimeout(listo, 6000);
listo();
