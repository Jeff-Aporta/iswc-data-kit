// @contexto INDICE.md · src/components/data/README.md
/**
 * ag-grid/plugins — Plugins que instala <iswc-ag-grid>. El orden importa: los
 * renderers de celdas pisan los base y filas monta sobre filtros y edicion.
 */
import { install as instalarCeldas } from '../cells/cells.js';
import { install as instalarEdicion } from '../editing/editing.js';
import { install as instalarFilas } from '../rows/rows.js';
import { install as instalarFiltros } from '../filters/filters.js';
import type { GridPlugin } from './contract.schemas.js';

export const PLUGINS: GridPlugin[] = [
  { nombre: 'celdas', install: instalarCeldas },
  { nombre: 'filtros', install: instalarFiltros },
  { nombre: 'edicion', install: instalarEdicion },
  { nombre: 'filas', install: instalarFilas },
];
