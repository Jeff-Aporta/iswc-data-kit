// ENTIDADES de la demo «Pedidos»: los MISMOS schemas JSON de DER (los que usaría un API contra el servidor).
// El frente los guarda con el motor de navegador de DER (IndexedDB, con `localStorage` como respaldo):
// cambiar de motor (navegador ↔ servidor) es configuración, no código.

/** El pedido: lo que entra por la puerta (id, código del cliente, a domicilio, quién y dónde). */
export const Order = {
  plural: 'pedidos',
  singular: 'pedido',
  schema: {
    columns: {
      id: { type: 'string', pk: true, b36: true, length: 20 },
      codigo: { type: 'string', length: 8 },
      domicilio: { type: 'bool' },
      cliente: { type: 'string', length: 80 },
      destino: { type: 'json' },
      cancelados: { type: 'json' },
      creado: { type: 'int' },
    },
  },
};

/** Las tarjetas del tablero (un plato suelto o la unidad que agrupa el pedido). */
export const OrderCard = {
  plural: 'tarjetas',
  singular: 'tarjeta',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      nombre: { type: 'string', length: 80 },
      emoji: { type: 'string', length: 8 },
      precio: { type: 'decimal' },
      prep: { type: 'int' },
      nota: { type: 'string', length: 300 },
      stage: { type: 'string', length: 20 },
      track: { type: 'json' },
      notes: { type: 'json' },
      rejection: { type: 'string', length: 200 },
      unit: { type: 'bool' },
      members: { type: 'json' },
      creado: { type: 'int' },
    },
  },
};

/** Los eventos del tablero (el rastro de lo que pasó). */
export const OrderEvent = {
  plural: 'eventos',
  singular: 'evento',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      evento: { type: 'json' },
      creado: { type: 'int' },
    },
  },
};

/** Las entidades de la demo, en el orden que las espera el motor. */
export const ENTIDADES = [Order, OrderCard, OrderEvent];
