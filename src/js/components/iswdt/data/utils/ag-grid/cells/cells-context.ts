// @contexto INDICE.md · src/components/data/README.md
/**
 * ag-grid/celdas-contexto — Arma el contexto de una celda fuera del ciclo de
 * render (tooltips, clics, flash) y aplica el renderer de una columna.
 */
import type { RenderersRegistry, Selection, Fn } from './cells-context.schemas.js';
import type { ColDefAg, CellContext, GridHost, CellRenderer, RendererMontable } from '../core/contract.schemas.js';
import type { ColumnState, RowNode } from '../../../schemas/datagrid-types.schemas.ts';
import { cellParams } from './cells-values.js';

export function cellContext(grid: GridHost, col: ColumnState, node: RowNode, rowIndex: number): CellContext {
  return { grid, col, def: grid.defDe(col), node, data: node.data ?? null, value: grid.valor(col, node), texto: grid.textoCelda(col, node), rowIndex, params: {} };
}

function paramsDeRenderer(def: ColDefAg, ctx: CellContext): Record<string, unknown> {
  const propios = def['cellRendererParams'];
  if (typeof propios === 'function') return ((propios as Fn)(cellParams(ctx)) ?? {}) as Record<string, unknown>;
  return (propios ?? {}) as Record<string, unknown>;
}

function html(r: CellRenderer | RendererMontable): CellRenderer {
  return typeof r === 'function' ? r : r.html;
}

/**
 * Renderer efectivo de la celda: `cellRendererSelector` gana sobre `cellRenderer`
 * y sus `params` se suman a `cellRendererParams`. Devuelve el contexto con esos
 * params ya fusionados, o null si la columna pinta texto plano.
 */
export function resolveRenderer(def: ColDefAg, ctx: CellContext, registro: RenderersRegistry): { renderer: CellRenderer | RendererMontable; ctx: CellContext } | null {
  const selector = def['cellRendererSelector'];
  const elegido: Selection = typeof selector === 'function' ? ((selector as Fn)(cellParams(ctx)) as Selection) : null;
  const candidato = elegido?.component ?? def['cellRenderer'];
  if (candidato == null) return null;
  const renderer = typeof candidato === 'string' ? registro(candidato) : (candidato as CellRenderer | RendererMontable);
  if (!renderer) return null;
  const params = { ...paramsDeRenderer(def, ctx), ...elegido?.params };
  return { renderer, ctx: { ...ctx, params: { ...ctx.params, ...params } } };
}

/** HTML de la celda, tolerando un renderer de usuario que devuelva null o un Element. */
export function paintCell(r: CellRenderer | RendererMontable, ctx: CellContext): string {
  const salida: unknown = html(r)(ctx);
  if (salida == null) return '';
  if (typeof salida === 'string') return salida;
  return (salida as Element).outerHTML ?? String(salida);
}
