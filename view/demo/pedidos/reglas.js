// reglas.js — reglas de la casa de pedidos (sin DOM: así las prueba el test WHAT).
//
// Cancelar un plato (o la unidad del pedido) es posible si:
//   · todavía no fue atendido (sigue en «Pendiente»), o
//   · lleva MENOS de 2 minutos en «En preparación».
// Si no se puede, la acción aparece deshabilitada y el motivo se muestra en el tooltip del botón.
//
// El MODO del pedido decide cómo avanza:
//   · «domicilio» (repartidor): el pedido solo pasa a «Esperando repartidor» cuando TODOS sus platos
//     (los no cancelados) están en «Listo»; el pedido entero pasa como una sola unidad.
//   · «mesa» (mesero): cada plato avanza solo; se pueden ir llevando a la mesa uno a uno.

/** Ventana de cortesía en preparación: 2 minutos. */
export const LIMITE_PREPARACION_MS = 2 * 60 * 1000;

/** Modos del pedido. */
export const MODO_DOMICILIO = 'domicilio';
export const MODO_MESA = 'mesa';

/**
 * Regla de cancelación de un plato (o de la unidad que lo agrupa).
 *
 * @param {{ etapa?: string; atendido?: boolean; msEnEtapa?: number; limite?: number }} datos
 *   etapa      etapa donde está la tarjeta ('pendiente', 'preparacion'…).
 *   atendido   si el plato ya fue atendido (dejó «Pendiente»).
 *   msEnEtapa  cuánto lleva en la etapa actual (ms).
 * @returns {{ permitido: boolean; motivo: string }} `motivo` vacío si se puede.
 */
export function reglaCancelacion({ etapa = '', atendido = false, msEnEtapa = 0, limite = LIMITE_PREPARACION_MS } = {}) {
  if (!atendido) return { permitido: true, motivo: '' };
  if (etapa === 'preparacion' && msEnEtapa < limite) return { permitido: true, motivo: '' };
  if (etapa === 'preparacion') {
    const min = Math.max(1, Math.round(limite / 60000));
    return { permitido: false, motivo: `Ya lleva más de ${min} minutos en preparación: ya no se puede cancelar` };
  }
  return { permitido: false, motivo: 'Ya no se puede cancelar en esta etapa' };
}

/**
 * Momento en que la tarjeta entró en su etapa actual (ms). Null si no hay tramo abierto.
 * @param {{ track?: { stage: string; enter: number; leave?: number }[] }} tarjeta
 */
export function msEnEtapa(tarjeta) {
  const t = tarjeta?.track?.at(-1);
  if (!t || t.leave) return 0;
  return Math.max(0, Date.now() - t.enter);
}

/**
 * Regla de avance del pedido, según su modo.
 *
 * En «domicilio» el pedido pasa a reparto solo cuando todos sus platos (los no cancelados) están
 * en «Listo»; en «mesa» cada plato avanza solo y no hay espera.
 *
 * @param {{ modo?: string; platos?: { nombre?: string; estado?: string; cancelado?: boolean }[] }} datos
 *   modo     modo del pedido (`domicilio` o `mesa`).
 *   platos  platos vivos con su etapa (`listo`, `preparacion`…).
 * @returns {{ permitido: boolean; motivo: string }} `motivo` vacío si puede pasar.
 */
export function reglaAvance({ modo = MODO_DOMICILIO, platos = [] } = {}) {
  if (modo !== MODO_DOMICILIO) return { permitido: true, motivo: '' };
  const vivos = platos.filter((p) => !p.cancelado);
  const faltan = vivos.filter((p) => p.estado !== 'listo');
  if (!faltan.length) return { permitido: true, motivo: '' };
  const n = faltan.length;
  const nombres = faltan.map((p) => p.nombre || '').filter(Boolean).join(', ');
  return { permitido: false, motivo: `Faltan ${n} plato${n === 1 ? '' : 's'} por estar en «Listo»${nombres ? ': ' + nombres : ''}` };
}
