// @contexto INDICE.md · agents/tests/diagrams/README.md
// agents/tests/diagrams/component-assembly-stacked.test.ts
//
// Guardián WHAT: en <iswd-component-diagram> ningún riel pasa por encima de una
// entidad y ninguna caja pisa a otra. Caso real (video DER, escena «lo que
// faltaba»): un ensamble -(O- con puertos left/right entre dos cajas APILADAS
// en la misma columna hacía que enforceAssemblyEntityMargins empujara la caja
// de arriba en horizontal hasta montarla sobre una tercera; el router se
// quedaba sin ruta y caía a una recta que cruzaba las entidades.

import { computeComponentLayout, resolveComponentSpec } from '../../../src/js/diagrams/utils/specs/component-spec.ts';
import { coleccionPruebas } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';
import type { BoxWithId, LayoutWithViolations } from "./schemas.ts";

const { test, lista } = coleccionPruebas({ categoria: 'what' });

const MARGEN = 2;
const solapan = (a: BoxWithId, b: BoxWithId): boolean =>
  a.x < b.x + b.w - MARGEN && b.x < a.x + a.w - MARGEN && a.y < b.y + b.h - MARGEN && b.y < a.y + a.h - MARGEN;

test('diagramas/component-ensamble-apilado: cajas sin solape y rieles fuera de las entidades', async () => {
  const url = new URL('../fixtures/diagram-component-assembly-stacked.job.json', import.meta.url);
  const job = JSON.parse(await Deno.readTextFile(url)) as { payload: unknown };
  const spec = resolveComponentSpec(job.payload, {});
  if (!spec) throw new Error('spec null');
  const crudo: unknown = computeComponentLayout(spec);
  if (!esLayoutConViolaciones(crudo)) throw new Error('layout sin components');
  const layout = crudo;
  const fallas: string[] = [];
  const cs = layout.components;
  for (let i = 0; i < cs.length; i++) for (let k = i + 1; k < cs.length; k++) {
    if (solapan(cs[i]!, cs[k]!)) fallas.push(`${cs[i]!.id} y ${cs[k]!.id} se solapan`);
  }
  for (const v of layout._routeViolations ?? []) {
    const graves = v.rules.filter((r) => r === 'sin-ruta' || r.startsWith('encima-entidad'));
    if (graves.length) fallas.push(`${v.id}: ${graves.join(', ')}`);
  }
  if (fallas.length) throw new Error(fallas.join('\n'));
});

export default lista();

/** ¿El valor es un layout de componentes con el campo interno `_routeViolations`? */
function esLayoutConViolaciones(valor: unknown): valor is LayoutWithViolations {
  return !!valor && typeof valor === 'object' && 'components' in valor && Array.isArray(valor.components);
}
