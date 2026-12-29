// @contexto INDICE.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);

const L = globalThis.iswcLoader;
const { KIT_TAGS } = await import('../../dist/cdn/js/kit-tags.min.mjs?v=65k30m');
await L.cargarDeclarativos();
await L.load(...KIT_TAGS, 'iswc-bulk-clone-progress');
await L.observar();

const registro = { clonaciones: [], eventos: [] };
globalThis.pruebaBulkClone = registro;

let motor = null;
try {
  const { crearMotorNavegador } = await import('@der/navegador');

  const CLONACIONES = {
    plural: 'clonaciones',
    singular: 'clonacion',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        origen: { type: 'string', length: 60 },
        destino: { type: 'string', length: 60 },
        tipo: { type: 'string', length: 20 },
        estado: { type: 'string', length: 20 },
        total: { type: 'int' },
        completados: { type: 'int' },
        errores: { type: 'int' },
        fecha: { type: 'string', length: 20 },
        mensaje: { type: 'string', length: 120 },
      },
    },
  };

  const SEMILLA = [
    { id: 'cl1', origen: 'Local Norte', destino: 'Local Sur', tipo: 'productos', estado: 'en-proceso', total: 120, completados: 78, errores: 2, fecha: '2026-12-11', mensaje: '' },
    { id: 'cl2', origen: 'Local Norte', destino: 'Local Centro', tipo: 'proveedores', estado: 'completada', total: 30, completados: 30, errores: 0, fecha: '2026-12-10', mensaje: '' },
    { id: 'cl3', origen: 'Local Sur', destino: 'Local Este', tipo: 'ingredientes', estado: 'error', total: 40, completados: 12, errores: 3, fecha: '2026-12-09', mensaje: 'El local destino no respondio' },
    { id: 'cl4', origen: 'Local Sur', destino: 'Local Oeste', tipo: 'productos', estado: 'pendiente', total: 10, completados: 0, errores: 0, fecha: '2026-12-12', mensaje: '' },
    { id: 'cl5', origen: 'Local Centro', destino: 'Local Oeste', tipo: 'proveedores', estado: 'cancelada', total: 25, completados: 9, errores: 0, fecha: '2026-12-08', mensaje: '' },
  ];

  motor = crearMotorNavegador({ base: 'iswc-prueba-bulk-clone', entidades: [CLONACIONES] });
  await motor.abrir();
  const guardadas = await motor.listar('clonaciones');
  if (!guardadas.length) {
    for (const fila of SEMILLA) await motor.insertar('clonaciones', fila);
  }
} catch (error) {
  registro.eventos.push(`la base de datos no se pudo abrir: ${String(error)}`);
}

const log = document.getElementById('log');
const anotar = (texto) => {
  log.textContent = `${texto}\n${log.textContent}`.slice(0, 4000);
};

const progreso = document.createElement('iswc-bulk-clone-progress');
progreso.id = 'progreso';

const pintar = async () => {
  if (!motor) return;
  const clonaciones = await motor.listar('clonaciones');
  registro.clonaciones = clonaciones;
  progreso.setAttribute('clonaciones', JSON.stringify(clonaciones.map((c) => ({
    id: c.id,
    origen: c.origen,
    destino: c.destino,
    tipo: c.tipo,
    estado: c.estado,
    total: Number(c.total) || 0,
    completados: Number(c.completados) || 0,
    errores: Number(c.errores) || 0,
    fecha: c.fecha,
    mensaje: c.mensaje,
  }))));
};

progreso.addEventListener('iswc-bulk-clone-progress-select', async (evento) => {
  const detalle = evento.detail;
  registro.eventos.push({ tipo: 'select', detalle });
  anotar(`iswc-bulk-clone-progress-select ${detalle.id}`);
  progreso.setAttribute('actual', detalle.id);
});

progreso.addEventListener('iswc-bulk-clone-progress-cancel', async (evento) => {
  const detalle = evento.detail;
  registro.eventos.push({ tipo: 'cancel', detalle });
  anotar(`iswc-bulk-clone-progress-cancel ${detalle.id}`);
  if (motor) {
    await motor.actualizar('clonaciones', detalle.id, { estado: 'cancelada' });
    await pintar();
  }
});

progreso.addEventListener('iswc-bulk-clone-progress-retry', async (evento) => {
  const detalle = evento.detail;
  registro.eventos.push({ tipo: 'retry', detalle });
  anotar(`iswc-bulk-clone-progress-retry ${detalle.id}`);
  if (motor) {
    await motor.actualizar('clonaciones', detalle.id, { estado: 'en-proceso', completados: 0, errores: 0 });
    await pintar();
  }
});

await pintar();
document.getElementById('c-progreso').appendChild(progreso);

const vacio = document.createElement('iswc-bulk-clone-progress');
vacio.id = 'vacio';
vacio.setAttribute('clonaciones', '[]');
document.getElementById('c-vacio').appendChild(vacio);

clearTimeout(watchdog);
listo();
