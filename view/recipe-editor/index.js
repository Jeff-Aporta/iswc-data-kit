// @contexto INDICE.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
setTimeout(listo, 8000);

const L = globalThis.iswcLoader;
const { KIT_TAGS } = await import('../../dist/cdn/js/kit-tags.min.mjs?v=bcetcl');
await L.cargarDeclarativos();
await L.load(...KIT_TAGS, 'iswc-recipe-editor');
await L.observar();

const INSUMOS = {
  plural: 'insumos',
  singular: 'insumo',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      nombre: { type: 'string', length: 80 },
      unidad: { type: 'string', length: 20 },
      costo_unitario: { type: 'float' },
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
      precio_venta: { type: 'float' },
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
      costo_unitario: { type: 'float' },
    },
  },
};

const SEMILLA_INSUMOS = [
  { id: 'harina', nombre: 'Harina', unidad: 'g', costo_unitario: 0.004 },
  { id: 'sal', nombre: 'Sal', unidad: 'g', costo_unitario: 0.002 },
  { id: 'leche', nombre: 'Leche', unidad: 'ml', costo_unitario: 0.0035 },
  { id: 'huevos', nombre: 'Huevos', unidad: 'u', costo_unitario: 0.12 },
  { id: 'filete', nombre: 'Filete de pollo', unidad: 'u', costo_unitario: 12 },
];

const SEMILLA_RECETAS = [
  { id: 'pan', nombre: 'Pan', rendimiento: 12, precio_venta: 3.5 },
  { id: 'batido', nombre: 'Batido', rendimiento: 8, precio_venta: 2.5 },
  { id: 'menu', nombre: 'Menu del dia', rendimiento: 1, precio_venta: 1.2 },
  { id: 'vacia', nombre: 'Receta sin insumos', rendimiento: 6, precio_venta: 4 },
];

const SEMILLA_ITEMS = [
  { id: 'ri1', receta_id: 'pan', insumo_id: 'harina', unidad: 'g', cantidad: 500, costo_unitario: 0.004 },
  { id: 'ri2', receta_id: 'pan', insumo_id: 'sal', unidad: 'g', cantidad: 20, costo_unitario: 0.002 },
  { id: 'ri3', receta_id: 'batido', insumo_id: 'leche', unidad: 'ml', cantidad: 2500, costo_unitario: 0.0035 },
  { id: 'ri4', receta_id: 'batido', insumo_id: 'huevos', unidad: 'u', cantidad: 6, costo_unitario: 0.12 },
  { id: 'ri5', receta_id: 'menu', insumo_id: 'filete', unidad: 'u', cantidad: 1, costo_unitario: 12 },
];

let motor = null;
try {
  const { crearMotorNavegador } = await import('@der/navegador');
  motor = crearMotorNavegador({
    base: 'iswc-prueba-recipe-editor',
    entidades: [INSUMOS, RECETAS, RECETA_ITEMS],
  });
  await motor.abrir();
  const sembrar = async (tabla, filas) => {
    const guardadas = await motor.listar(tabla);
    if (guardadas.length) return;
    for (const fila of filas) await motor.insertar(tabla, fila);
  };
  await sembrar('insumos', SEMILLA_INSUMOS);
  await sembrar('recetas', SEMILLA_RECETAS);
  await sembrar('receta_items', SEMILLA_ITEMS);
} catch (error) {
  console.warn('[prueba] el motor de DER no esta disponible:', error);
}

const insumos = motor ? await motor.listar('insumos') : SEMILLA_INSUMOS;
const recetas = motor ? await motor.listar('recetas') : SEMILLA_RECETAS;
const items = motor ? await motor.listar('receta_items') : SEMILLA_ITEMS;

const registro = { cambios: [], guardados: [], errores: [] };
globalThis.pruebaRecipeEditor = { motor, insumos, recetas, items, ...registro };

const lineasDe = (recetaId) => items
  .filter((i) => i.receta_id === recetaId)
  .map((i) => ({
    id: i.id,
    insumo_id: i.insumo_id,
    nombre: insumos.find((ins) => ins.id === i.insumo_id)?.nombre ?? i.insumo_id,
    unidad: i.unidad,
    cantidad: i.cantidad,
    costo_unitario: i.costo_unitario,
  }));

const catalogo = () => insumos.map((ins) => ({
  id: ins.id,
  nombre: ins.nombre,
  unidad: ins.unidad,
  costo_unitario: ins.costo_unitario,
}));

const editor = (id, recetaId, atributos = {}) => {
  const receta = recetas.find((r) => r.id === recetaId) ?? null;
  const el = document.createElement('iswc-recipe-editor');
  el.id = id;
  el.setAttribute('items', JSON.stringify(lineasDe(recetaId)));
  el.setAttribute('insumos', JSON.stringify(catalogo()));
  el.setAttribute('rendimiento', String(receta?.rendimiento ?? 0));
  el.setAttribute('rendimiento-label', 'porciones');
  el.setAttribute('precio-venta', String(receta?.precio_venta ?? 0));
  for (const [nombre, valor] of Object.entries(atributos)) el.setAttribute(nombre, valor);
  el.addEventListener('iswc-recipe-change', (ev) => {
    registro.cambios.push({ id, receta: recetaId, ...ev.detail });
    log.textContent = `iswc-recipe-change ${id} costo ${ev.detail.costoTotal}\n${log.textContent}`.slice(0, 4000);
  });
  el.addEventListener('iswc-recipe-save', async (ev) => {
    registro.guardados.push({ id, receta: recetaId, ...ev.detail });
    if (!motor) return;
    try {
      await motor.actualizar('recetas', recetaId, {
        rendimiento: ev.detail.rendimiento,
        precio_venta: ev.detail.precioVenta,
      });
      for (const linea of ev.detail.lineas) {
        const item = items.find((i) => i.id === linea.id);
        if (item) await motor.actualizar('receta_items', linea.id, { cantidad: linea.cantidad, costo_unitario: linea.costo_unitario });
        else await motor.insertar('receta_items', {
          id: linea.id,
          receta_id: recetaId,
          insumo_id: linea.insumo_id,
          unidad: linea.unidad,
          cantidad: linea.cantidad,
          costo_unitario: linea.costo_unitario,
        });
      }
    } catch (error) {
      registro.errores.push(String(error));
    }
    log.textContent = `iswc-recipe-save ${id} (${recetaId})\n${log.textContent}`.slice(0, 4000);
  });
  return el;
};

const log = document.getElementById('log');

const principal = editor('re-principal', 'pan');

const sinPrecio = editor('re-sin-precio', 'batido', { 'precio-venta': '0' });

const negativo = editor('re-negativo', 'menu');

const vacio = editor('re-vacio', 'vacia');

document.getElementById('c-principal').appendChild(principal);
document.getElementById('c-sin-precio').appendChild(sinPrecio);
document.getElementById('c-negativo').appendChild(negativo);
document.getElementById('c-vacio').appendChild(vacio);

listo();
