// @contexto INDICE.md
import { crearMotorNavegador } from '@der/navegador';

const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const L = globalThis.iswcLoader;
  await L.cargarDeclarativos();
  await L.load('iswc-trace-log');
  await L.observar();

  const EventoWebhook = {
    plural: 'eventos',
    singular: 'evento',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        proveedor: { type: 'string', length: 40 },
        etapa: { type: 'string', length: 40 },
        mensaje: { type: 'string', length: 120 },
        nivel: { type: 'string', length: 20 },
        tipo: { type: 'string', length: 20 },
        destino: { type: 'string', length: 160 },
        carga: { type: 'json' },
        estado: { type: 'int' },
        cuerpo: { type: 'json' },
        ms: { type: 'int' },
        creado: { type: 'int' },
      },
    },
  };

  const motor = crearMotorNavegador({ base: 'iswc-vista-trace-log', entidades: [EventoWebhook] });
  await motor.abrir();

  const FILAS = [
    {
      id: 'w-1',
      proveedor: 'Toteat',
      etapa: 'pedido',
      mensaje: 'Pedido enviado a la plataforma',
      nivel: 'info',
      tipo: 'webhook',
      destino: 'https://api.toteat.co/hooks/pedidos',
      carga: { pedido: 'A-1042', total: 42800, mesa: 'M-1' },
      estado: 200,
      cuerpo: { ok: true, id: 'evt_91' },
      ms: 180,
      creado: 0,
    },
    {
      id: 'w-2',
      proveedor: 'Toteat',
      etapa: 'pago',
      mensaje: 'El proveedor rechazó la llamada',
      nivel: 'warn',
      tipo: 'webhook',
      destino: 'https://api.toteat.co/hooks/pagos',
      carga: { pedido: 'A-1042', tarjeta: '**** 4242' },
      estado: 422,
      cuerpo: { error: 'total invalido', campo: 'total' },
      ms: 96,
      creado: 120,
    },
    {
      id: 'w-3',
      proveedor: 'Domicilios',
      etapa: 'envio',
      mensaje: 'Sin respuesta del proveedor',
      nivel: 'error',
      tipo: 'webhook',
      destino: 'https://api.domicilios.co/hooks/envios',
      carga: { pedido: 'A-1042', recador: 'R-7' },
      estado: 500,
      cuerpo: null,
      ms: 3000,
      creado: 260,
    },
    {
      id: 'p-1',
      proveedor: '—',
      etapa: 'cache',
      mensaje: 'Sin coincidencia en caché',
      nivel: 'debug',
      tipo: 'paso',
      destino: '',
      carga: null,
      estado: 0,
      cuerpo: null,
      ms: 12,
      creado: 380,
    },
  ];

  for (const f of FILAS) await motor.insertar('eventos', { ...f, creado: f.creado });

  const guardados = await motor.listar('eventos');
  const eventos = guardados
    .slice()
    .sort((a, b) => a.creado - b.creado)
    .map((f, i) => ({
      seq: i + 1,
      ts: new Date(Date.UTC(2026, 11, 11, 10, 0, 0, f.creado)).toISOString(),
      ms: f.creado,
      nivel: f.nivel,
      etapa: f.etapa,
      mensaje: f.mensaje,
      tipo: f.tipo,
      ...(f.destino ? { destino: f.destino } : {}),
      ...(f.carga ? { carga: f.carga } : {}),
      ...(f.estado ? { resultado: { estado: f.estado, ...(f.cuerpo ? { cuerpo: f.cuerpo } : {}), ms: f.ms } } : {}),
    }));

  const traza = document.getElementById('traza');
  traza.setAttribute('titulo', 'Webhooks de la integracion con Toteat');
  traza.props = { eventos, abierto: true };

  document.getElementById('info').textContent = guardados.length + ' eventos sembrados en el navegador (motor de DER)';
  listo();
} catch (e) {
  console.error('No se pudo sembrar la bitacora', e);
  document.getElementById('info').textContent = 'No se pudo sembrar: ' + e.message;
  listo();
} finally {
  clearTimeout(watchdog);
}
