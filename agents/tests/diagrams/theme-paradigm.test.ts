// @contexto INDICE.md · agents/tests/diagrams/README.md
/** Auto-check: tema paradigm (el de Visual Paradigm) = paleta der.svg / render-iswc.mjs */
import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import {
  resolveErTheme,
  json2css,
  entityPaint,
  clusterPalette,
  edgePaint,
  findOrphanEntityIds,
  themeToDiagramTheme,
} from '../../../src/js/diagrams/utils/core/theme.ts';
import { loadStylesDiagram, styleThemeFor } from '../../../src/js/diagrams/utils/core/diagram-styles.ts';
import { coleccionPruebas } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';
import { denoTestWith } from '../_shared/deno-test.ts';

const { test, lista } = coleccionPruebas({ categoria: 'what' });

const denoTest = denoTestWith(test);


// Los temas se cargan bajo demanda (diagram-style); el test carga el estilo paradigm.
await loadStylesDiagram('paradigm');

denoTest('estilo paradigm trae un tema por tipo, y el de clases sin naranja', () => {
  assertEquals(styleThemeFor('paradigm', 'er')?.id, 'paradigm');
  assertEquals(styleThemeFor('paradigm', 'component')?.id, 'paradigm-cd');
  const cls = styleThemeFor('paradigm', 'class');
  assertEquals(cls?.id, 'paradigm-class');
  assertEquals(Object.values(cls?.fills ?? {}).includes('#F4B67B'), false);
});

denoTest('paradigm theme resolves and matches der.svg palette', () => {
  const t = resolveErTheme('paradigm');
  assertEquals(t?.id, 'paradigm');
  assertEquals(entityPaint(t!, false).fill, '#F4B67B');
  assertEquals(entityPaint(t!, true).fill, '#BFFFC0');
  // La paleta del theme se renombró a nombres semánticos
  // (`primary` / `secondary` / `accent` / `neutral`); los `g_*` que
  // anteponían un prefijo de dominio se resuelven por `startsWith`.
  assertEquals(clusterPalette(t!, 'g_primary').fill, '#7ACFF4');
  assertEquals(clusterPalette(t!, 'g_secondary').fill, '#00C3C4');
  assertEquals(clusterPalette(t!, 'g_accent').fill, '#C0C000');
  assertEquals(clusterPalette(t!, 'g_neutral').fill, '#BFC0C1');
  assertEquals(edgePaint(t!).stroke, '#3D5A80');
  assertEquals(edgePaint(t!).hideLabels, true);
  assertEquals(themeToDiagramTheme(t!).text, '#0F172A');
});

denoTest('json2css emits Poppins + CSS vars', () => {
  const css = json2css(resolveErTheme('paradigm')!);
  assertEquals(css.includes('Poppins'), true);
  assertEquals(css.includes('--er-entity-fill: #F4B67B'), true);
  assertEquals(css.includes('@import url('), true);
});

denoTest('findOrphanEntityIds', () => {
  const orphans = findOrphanEntityIds(
    [{ id: 'a' }, { id: 'b' }, { id: 'c' }],
    [{ from: 'a', to: 'b' }],
  );
  assertEquals([...orphans], ['c']);
});

denoTest('payload theme resolution', () => {
  const t = resolveErTheme({ erDiagram: { theme: 'paradigm', entities: [] } });
  assertEquals(t?.id, 'paradigm');
});

denoTest('el nombre viejo sigue valiendo por alias (S-D7): iswc e insoft resuelven al tema paradigm', () => {
  // `iswc` fue el nombre interno del mismo estilo: resuelve en silencio.
  assertEquals(resolveErTheme('iswc')?.id, 'paradigm');
  assertEquals(resolveErTheme('iswc-cd')?.id, 'paradigm-cd');
  assertEquals(styleThemeFor('iswc', 'er')?.id, 'paradigm');
  // `insoft` es el nombre viejo de un consumidor: sigue valiendo, pero avisa.
  assertEquals(resolveErTheme('insoft')?.id, 'paradigm');
  assertEquals(styleThemeFor('insoft', 'er')?.id, 'paradigm');
});

export default lista();
