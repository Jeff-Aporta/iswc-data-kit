// @contexto INDICE.md · agents/tests/diagramas/README.md
/**
 * Guardián WHAT del PNG exportado (A8): la captura estática sale LIMPIA de pulsos. Los radares de
 * las ⦿ (fin, reunión de ramas), los de las O (`-(O-`, `-(O=`) y los puntos que recorren los rieles
 * solo se ven en el SVG vivo: el PNG de un diagrama con la animación de flujo activa es idéntico,
 * píxel a píxel, al del mismo diagrama con `flow-anim="off"`.
 *
 * Caja negra sobre el render real (`render-diagram.ts` + Edge, el navegador de pruebas del repo) con el bundle
 * de `dist/cdn` (requiere `deno task build`; sin build o sin Edge la prueba se SALTA con el motivo visible).
 */
import { assert, assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { IMPORT_MAP_HOST } from '../_shared/import-map.ts';
import { renderDiagramBatch } from '@jeff-aporta/iswc-base/vendor-distributions/client/tools/render-diagram.ts';
import type { RenderDiagramOptions } from '@jeff-aporta/iswc-base/vendor-distributions/shared/schemas.ts';
import { coleccionPruebas } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';
import { denoTestCon } from '../_shared/deno-test.ts';
import { hayNavegadorDePruebas, lanzarChromium, TIMEOUT_RENDER_NAVEGADOR } from '../_shared/navegador.ts';
import { diferenciaPng } from '../_shared/png.ts';

/** Diferencia por canal que se tolera como antialias (el ruido medido es Δ ≤ 2). */
const TOLERANCIA_AA = 8;

const { test, lista } = coleccionPruebas({ categoria: 'what' });

const denoTest = denoTestCon(test);


// Raíz del repo (antes './' = tests/diagramas/: no hallaba dist/ y el caso se saltaba en silencio).
const RAIZ = fileURLToPath(new URL('../../../', import.meta.url));
const BUNDLE = 'dist/cdn/js/components/iswd/vistas/iswd-flowchart.min.mjs';

/** Un fin ⦿, una reunión de ramas ⦿, un consumo `-(O-` de tabla y rieles continuos con puntos. */
const PAYLOAD = {
  style: 'iswc',
  lanes: [{ id: 'flujo', label: 'Flujo' }, { id: 'bd', label: 'BD' }],
  nodes: [
    { id: 'i', label: 'Inicio', shape: 'start', lane: 'flujo' },
    { id: 'a', label: 'Recibe la petición', lane: 'flujo' },
    { id: 'f', label: '', shape: 'bar', lane: 'flujo' },
    { id: 'x', label: 'Consulta la tabla', lane: 'flujo' },
    { id: 'y', label: 'Arma la respuesta', lane: 'flujo' },
    { id: 'u', label: '', shape: 'bar', lane: 'flujo' },
    { id: 'fin', label: 'Fin', shape: 'end', lane: 'flujo' },
    { id: 't', label: 'gen_tabla', kind: 'tableder', lane: 'bd', socket: true },
  ],
  edges: [
    { from: 'i', to: 'a' }, { from: 'a', to: 'f' },
    { from: 'f', to: 'x' }, { from: 'f', to: 'y' },
    { from: 'x', to: 'u' }, { from: 'y', to: 'u' },
    { from: 'u', to: 'fin' },
    { from: 'x', to: 't', label: 'SELECT', style: 'dashed' },
  ],
};

let chromium: RenderDiagramOptions['chromium'] | null = null;
try {
  // Chromium de Playwright o, si no está descargado, Chrome/Edge del sistema (agents/tests/_shared/navegador.ts).
  createRequire(import.meta.url)('playwright');
  const chromiumFalso: unknown = { launch: (o: Record<string, unknown>) => lanzarChromium(o) };
  if (!esChromiumDeRender(chromiumFalso)) throw new Error('chromium falso: falta launch');
  chromium = chromiumFalso;
} catch {
  chromium = null;
}
// Sin Edge en la maquina la caja negra no se puede hacer: la prueba se SALTA con aviso (no es un fallo del codigo).
const SIN_NAVEGADOR = !(await hayNavegadorDePruebas());

denoTest({
  name: 'png: A8 el PNG con animación de flujo es idéntico al PNG sin ella (sin radares ni puntos)',
  skip: SIN_NAVEGADOR ? 'sin Edge en esta maquina (caja negra de navegador)' : undefined,
  ignore: !chromium || !existsSync(`${RAIZ}${BUNDLE}`),
  timeout: TIMEOUT_RENDER_NAVEGADOR,
  sanitizeResources: false,
  sanitizeOps: false,
  async fn() {
    const job = (attrs: Record<string, string>) => ({ tag: 'iswd-flowchart', scriptUrl: BUNDLE, payload: PAYLOAD, attrs: { 'diagram-style': 'paradigm', ...attrs }, importMap: IMPORT_MAP_HOST });
    const r = await renderDiagramBatch(
      [{ id: 'vivo', job: job({}) }, { id: 'quieto', job: job({ 'flow-anim': 'off' }) }],
      { chromium: chromium!, serveRoot: RAIZ, png: true, settleMs: 200 },
    );
    const [vivo, quieto] = r;
    assert(vivo?.result?.png && quieto?.result?.png, `render: ${r.map((x) => x.error ?? 'ok').join(' | ')}`);
    // Precondición: el SVG vivo SÍ trae pulsos (si no, la prueba no prueba nada).
    assert(/iswc-flow__radar/.test(vivo.result.svg), 'el SVG vivo lleva radares');
    assert(/iswc-flow__dots/.test(vivo.result.svg), 'el SVG vivo lleva puntos de flujo');
    assert(!/iswc-flow__radar|iswc-flow__dots/.test(quieto.result.svg), 'con flow-anim="off" no hay pulsos');
    // Por píxel, no por bytes: Edge rasteriza el mismo SVG con ruido de antialias entre corridas (medido 6-nov-2026:
    // 22 píxeles con Δ ≤ 2, también quieto contra quieto). Un radar o los puntos son miles de píxeles con Δ ~100.
    const d = diferenciaPng(vivo.result.png, quieto.result.png, TOLERANCIA_AA);
    assertEquals(d.distintos, 0, `mismo PNG: ningún pulso queda en la captura (${d.distintos} píxeles con Δ > ${TOLERANCIA_AA}; máx ${d.maxima})`);
  },
});

export default lista();

/** ¿El valor cumple el contrato mínimo de `chromium` que pide el render? */
function esChromiumDeRender(valor: unknown): valor is NonNullable<RenderDiagramOptions['chromium']> {
  return !!valor && typeof valor === 'object' && 'launch' in valor && typeof valor.launch === 'function';
}
