// @contexto INDICE.md
import { crearMotorNavegador } from '@der/navegador';

const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const L = globalThis.iswcLoader;
  await L.cargarDeclarativos();
  await L.load('iswc-kanban', 'iswc-kanban-card', 'iswc-kanban-column');
  await L.observar();

  const Comanda = {
    plural: 'comandas',
    singular: 'comanda',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        mesa: { type: 'string', length: 20 },
        grupo: { type: 'string', length: 20 },
        titulo: { type: 'string', length: 80 },
        items: { type: 'json' },
        stage: { type: 'string', length: 20 },
        creado: { type: 'int' },
      },
    },
  };

  const motor = crearMotorNavegador({ base: 'iswc-vista-kanban', entidades: [Comanda] });
  await motor.abrir();

  const MESA = 'M-1';
  const COMANDAS = [
    {
      id: 'c-entradas',
      mesa: MESA,
      grupo: MESA,
      titulo: 'Entradas',
      stage: 'cocina',
      items: [
        { nombre: 'Ensalada de tomate', cantidad: 2, nota: 'sin mayonesa y el pan aparte' },
        { nombre: 'Calamares a la romana', cantidad: 1, nota: 'ajo muyPicante: lo pide allergy' },
      ],
    },
    {
      id: 'c-principales',
      mesa: MESA,
      grupo: MESA,
      titulo: 'Principales',
      stage: 'cocina',
      items: [
        { nombre: 'Lubina al horno', cantidad: 1, nota: 'al punto, con la piel' },
        { nombre: 'Arroz criollo', cantidad: 1, hecho: true },
      ],
    },
    {
      id: 'c-postre',
      mesa: 'M-2',
      grupo: 'M-2',
      titulo: 'Postre de la casa',
      stage: 'cocina',
      items: [{ nombre: 'Tarta de limón', cantidad: 1, nota: 'sin gluten', hecho: true }],
    },
    {
      id: 'c-vinos',
      mesa: 'M-3',
      grupo: '',
      titulo: 'Vinos de la casa',
      stage: 'cocina',
      items: [],
    },
  ];

  const tablero = document.getElementById('tablero');
  const columnas = { cocina: tablero.querySelector('iswc-kanban-column[stage="cocina"]'), montaje: tablero.querySelector('iswc-kanban-column[stage="montaje"]') };

  for (const c of COMANDAS) {
    await motor.insertar('comandas', { ...c, creado: Date.now() });
    const card = document.createElement('iswc-kanban-card');
    card.setAttribute('heading', c.titulo);
    card.setAttribute('meta', 'Mesa ' + c.mesa);
    card.setAttribute('group', c.grupo);
    if (c.items.length) card.setAttribute('items', JSON.stringify(c.items));
    (columnas[c.stage] ?? columnas.cocina).append(card);
  }
  const guardadas = await motor.listar('comandas');
  document.getElementById('info').textContent = guardadas.length + ' comandas sembradas en el navegador (motor de DER)';
  listo();
} catch (e) {
  document.getElementById('info').textContent = 'No se pudo sembrar: ' + e.message;
  listo();
} finally {
  clearTimeout(watchdog);
}
