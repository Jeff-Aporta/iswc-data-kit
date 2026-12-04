// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * muestra.ts — los datos de ejemplo de la vista `panel` (la pagina de la vista y su demo aislada).
 *
 * Son datos de MUESTRA, no datos reales: la vista sirve para auditar visual y funcionalmente los
 * componentes de la LIB (KPIs, tabla y metadatos) juntos.
 */
import type { PanelDatosCrudos } from '../../../src/js/consts/schemas/panel.schemas.js';

export const MUESTRA: PanelDatosCrudos = {
  titulo: 'Panel de ventas · Q4',
  kpis: [
    { id: 'ingresos', label: 'Ingresos', value: '1.249.000', helper: 'vs. trimestre anterior', trend: '+12,5 %', trendDirection: 'up', color: 'brand' },
    { id: 'pedidos', label: 'Pedidos', value: '3.842', helper: '310 al dia', trend: '+4,1 %', trendDirection: 'up', color: 'neutral' },
    { id: 'ticket', label: 'Ticket medio', value: '325', helper: 'por pedido', trend: '-1,8 %', trendDirection: 'down', color: 'warning' },
    { id: 'devoluciones', label: 'Devoluciones', value: '1,2 %', helper: 'del total', trend: '0,0 %', trendDirection: 'flat', color: 'success' },
  ],
  columnas: [
    { field: 'cliente', headerName: 'Cliente', type: 'string' },
    { field: 'pedido', headerName: 'Pedido', type: 'string' },
    { field: 'importe', headerName: 'Importe', type: 'number', align: 'right' },
    { field: 'estado', headerName: 'Estado', type: 'string' },
  ],
  filas: [
    { cliente: 'Talleres Norte', pedido: 'P-1042', importe: 12400, estado: 'Entregado' },
    { cliente: 'Distribuciones Sur', pedido: 'P-1043', importe: 8650, estado: 'En camino' },
    { cliente: 'Cooperativa Vega', pedido: 'P-1044', importe: 23100, estado: 'Pendiente' },
    { cliente: 'Almacén Duero', pedido: 'P-1045', importe: 4720, estado: 'Entregado' },
    { cliente: 'Industrias Ebro', pedido: 'P-1046', importe: 15980, estado: 'Revisión' },
  ],
  meta: [
    {
      title: 'Informe',
      rows: [
        { label: 'Periodo', value: 'octubre - diciembre' },
        { label: 'Moneda', value: 'EUR', mono: true },
        { label: 'Actualizado', value: 'hace 2 h' },
      ],
    },
    {
      title: 'Origen',
      rows: [
        { label: 'Fuente', value: 'erp-sqlite', mono: true },
        { label: 'Filas', value: '5' },
        { label: 'Estado', tags: ['verificado'] },
      ],
    },
  ],
};
