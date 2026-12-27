// @contexto INDICE.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);

const L = globalThis.iswcLoader;
const { KIT_TAGS } = await import('../../dist/cdn/js/kit-tags.min.mjs?v=bcetcl');
await L.cargarDeclarativos();
await L.load(...KIT_TAGS, 'iswc-stock-count');
await L.observar();

const registro = { conteos: [], ajustes: [], errores: [], existencias: [] };
globalThis.pruebaStockCount = registro;

let motor = null;
const TOMA_ACTUAL = 'ti-actual';
try {
  const { crearMotorNavegador } = await import('@der/navegador');

  const STOCK = {
    plural: 'stock',
    singular: 'stock',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        nombre: { type: 'string', length: 80 },
        unidad: { type: 'string', length: 20 },
        cantidad: { type: 'float' },
        bodega: { type: 'string', length: 60 },
      },
    },
  };

  const TOMAS_INVENTARIO = {
    plural: 'tomas_inventario',
    singular: 'toma_inventario',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        fecha: { type: 'string', length: 20 },
        bodega: { type: 'string', length: 60 },
        total_lineas: { type: 'int' },
      },
    },
  };

  const TOMAS_INVENTARIO_LINEA = {
    plural: 'tomas_inventario_linea',
    singular: 'toma_inventario_linea',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        toma_id: { type: 'string', length: 40 },
        insumo_id: { type: 'string', length: 40 },
        insumo: { type: 'string', length: 80 },
        unidad: { type: 'string', length: 20 },
        existencia: { type: 'float' },
        conteo: { type: 'float' },
        diferencia: { type: 'float' },
      },
    },
  };

  const SEMILLA_STOCK = [
    { id: 'in1', nombre: 'Harina', unidad: 'kg', cantidad: 20, bodega: 'Bodega central' },
    { id: 'in2', nombre: 'Azucar', unidad: 'kg', cantidad: 8, bodega: 'Bodega central' },
    { id: 'in3', nombre: 'Aceite', unidad: 'L', cantidad: 12, bodega: 'Bodega central' },
    { id: 'in4', nombre: 'Sal', unidad: 'kg', cantidad: 3, bodega: 'Bodega central' },
    { id: 'in5', nombre: 'Arroz', unidad: 'kg', cantidad: 25, bodega: 'Bodega central' },
  ];

  const SEMILLA_LINEAS = [
    { id: `${TOMA_ACTUAL}-in2`, toma_id: TOMA_ACTUAL, insumo_id: 'in2', insumo: 'Azucar', unidad: 'kg', existencia: 8, conteo: 8, diferencia: 0 },
    { id: `${TOMA_ACTUAL}-in4`, toma_id: TOMA_ACTUAL, insumo_id: 'in4', insumo: 'Sal', unidad: 'kg', existencia: 3, conteo: 1, diferencia: -2 },
    { id: `${TOMA_ACTUAL}-in5`, toma_id: TOMA_ACTUAL, insumo_id: 'in5', insumo: 'Arroz', unidad: 'kg', existencia: 25, conteo: 30, diferencia: 5 },
  ];

  motor = crearMotorNavegador({ base: 'iswc-prueba-stock-count', entidades: [STOCK, TOMAS_INVENTARIO, TOMAS_INVENTARIO_LINEA] });
  await motor.abrir();
  const sembrar = async (tabla, filas) => {
    const guardadas = await motor.listar(tabla);
    if (guardadas.length) return;
    for (const fila of filas) await motor.insertar(tabla, fila);
  };
  await sembrar('stock', SEMILLA_STOCK);
  await sembrar('tomas_inventario_linea', SEMILLA_LINEAS);
} catch (error) {
  registro.errores.push(`la base de datos no se pudo abrir: ${String(error)}`);
}

const log = document.getElementById('log');
const anotar = (texto) => {
  log.textContent = `${texto}\n${log.textContent}`.slice(0, 4000);
};

const toma = document.createElement('iswc-stock-count');
toma.id = 'toma';

const pintar = async () => {
  if (!motor) return;
  const existencias = await motor.listar('stock');
  const lineas = await motor.listar('tomas_inventario_linea');
  registro.existencias = existencias;
  toma.setAttribute('existencias', JSON.stringify(existencias.map((e) => ({ id: e.id, nombre: e.nombre, unidad: e.unidad, cantidad: Number(e.cantidad) || 0 }))));
  toma.setAttribute('conteos', JSON.stringify(lineas.filter((l) => l.toma_id === TOMA_ACTUAL).map((l) => ({ id: l.insumo_id, conteo: Number(l.conteo) || 0 }))));
  toma.setAttribute('bodega', 'Bodega central');
  toma.setAttribute('fecha', '2026-12-11');
};

toma.addEventListener('iswc-stock-count-count', async (evento) => {
  const detalle = evento.detail;
  registro.conteos.push(detalle);
  anotar(`iswc-stock-count-count ${JSON.stringify(detalle)}`);
  if (motor) {
    const existentes = await motor.listar('stock');
    const existencia = existentes.find((e) => e.id === detalle.insumo_id);
    await motor.insertar('tomas_inventario_linea', {
      id: `${TOMA_ACTUAL}-${detalle.insumo_id}`,
      toma_id: TOMA_ACTUAL,
      insumo_id: detalle.insumo_id,
      insumo: detalle.insumo,
      unidad: existencia?.unidad ?? '',
      existencia: Number(existencia?.cantidad) || 0,
      conteo: Number(detalle.conteo) || 0,
      diferencia: Number(detalle.diferencia) || 0,
    });
    await pintar();
  }
});

toma.addEventListener('iswc-stock-count-adjust', async (evento) => {
  const detalle = evento.detail;
  registro.ajustes.push(detalle);
  anotar(`iswc-stock-count-adjust ${detalle.id} · ${detalle.total_lineas} lineas`);
  if (motor) {
    await motor.insertar('tomas_inventario', {
      id: detalle.id,
      fecha: detalle.fecha,
      bodega: detalle.bodega,
      total_lineas: detalle.total_lineas,
    });
    for (const linea of detalle.lineas) {
      await motor.insertar('tomas_inventario_linea', {
        id: `${detalle.id}-${linea.id}`,
        toma_id: detalle.id,
        insumo_id: linea.id,
        insumo: linea.nombre,
        unidad: linea.unidad,
        existencia: linea.existencia,
        conteo: linea.conteo,
        diferencia: linea.diferencia,
      });
    }
  }
});

toma.addEventListener('iswc-stock-count-error', (evento) => {
  registro.errores.push(evento.detail.motivo);
  anotar(`iswc-stock-count-error ${evento.detail.motivo}`);
});

await pintar();
document.getElementById('c-toma').appendChild(toma);

clearTimeout(watchdog);
listo();
