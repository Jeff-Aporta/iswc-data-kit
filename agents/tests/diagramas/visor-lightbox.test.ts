// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
/**
 * visor-lightbox.test.ts — el visor ampliado es UNA pieza: el `<iswc-lightbox>` del núcleo.
 *
 *   W-VIS-01  el visor de diagramas es un USO del genérico: hereda su clase y no reimplementa el visor.
 *   W-VIS-02  el repo no guarda copias del skin ni de los contratos del visor genérico.
 *   W-VIS-03  el zoom y el desplazamiento son los del genérico (el visor no los reimplementa).
 *   W-VIS-04  el visor de diagramas usa los slots públicos del genérico (no sus internos de la barra).
 *   W-VIS-05  el componente conserva sus cuatro ficheros (ts, scss, md, json) y su demo.
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { coleccionPruebas } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';

const { test, lista } = coleccionPruebas({ categoria: 'what' });

const RAIZ = fileURLToPath(new URL('../../../', import.meta.url));
const VISOR = join(RAIZ, 'src/js/components/iswd/vistas/iswd-diagram-lightbox.ts');

/** Source del visor de diagramas. */
const fuente = (): string => readFileSync(VISOR, 'utf8');

test('W-VIS-01 el visor de diagramas hereda del visor genérico del núcleo', () => {
  const src = fuente();
  assert.match(src, /from '@jeff-aporta\/iswc-base\/helpers\/lightbox\.min\.mjs'/);
  assert.match(src, /class IswdDiagramLightbox extends LightboxBase/);
});

test('W-VIS-02 el repo no guarda copias del skin ni de los contratos del visor genérico', () => {
  const copias = [
    'src/js/lightbox.scss',
    'src/js/diagrams/utils/lightbox.preview.ts',
  ];
  for (const c of copias) assert.equal(existsSync(join(RAIZ, c)), false, `copia redundante: ${c}`);
  // los contratos del visor generico se piden al kit, no se redeclaran en el schemas.ts consolidado
  const schemas = readFileSync(join(RAIZ, 'src/js/consts/schemas.ts'), 'utf8');
  for (const contrato of ['LightboxSchema', 'PanZoomSchema']) {
    assert.doesNotMatch(schemas, new RegExp(`\\b${contrato}\\b`), `contrato local duplicado: ${contrato}`);
  }
});

test('W-VIS-03 el zoom y el desplazamiento son los del genérico', () => {
  const src = fuente();
  assert.doesNotMatch(src, /createPanZoom/);
  assert.doesNotMatch(src, /zoomIn\(|zoomOut\(|resetView\(|recenter\(/);
  // El contrato de pan/zoom se pide al kit, no a una copia local.
  const vista = readFileSync(join(RAIZ, 'src/js/diagrams/utils/diagram-view.ts'), 'utf8');
  assert.match(vista, /from '@jeff-aporta\/iswc-base\/core\/schemas\/pan-zoom\.schemas\.js'/);
});

test('W-VIS-04 el visor usa los slots públicos del genérico y no sus internos de la barra', () => {
  const src = fuente();
  assert.match(src, /setAttribute\('slot', 'toolbar-lead'\)/);
  assert.match(src, /setAttribute\('slot', 'code-panel'\)/);
  assert.doesNotMatch(src, /\.lb-bar__lead/);
  assert.doesNotMatch(src, /\.lb-bar__trail/);
});

test('W-VIS-05 el visor conserva sus cuatro ficheros y su ficha de demo', () => {
  const base = 'src/js/components/iswd/vistas/iswd-diagram-lightbox';
  for (const ext of ['.ts', '.scss', '.md', '.json']) {
    assert.equal(existsSync(join(RAIZ, `${base}${ext}`)), true, `falta ${base}${ext}`);
  }
  const ficha = JSON.parse(readFileSync(join(RAIZ, `${base}.json`), 'utf8')) as { tag?: string; hasBehavior?: boolean };
  assert.equal(ficha.tag, 'iswd-diagram-lightbox');
});

export default lista();
