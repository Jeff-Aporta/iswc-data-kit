// @contexto INDICE.md · agents/tests/diagramas/README.md
import assert from 'node:assert/strict';
import { cargarDocumento, validarEntrada } from '../../../src/js/diagrams/utils/diagram-src.ts';
import { coleccionPruebas } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';

const { test, lista } = coleccionPruebas({ categoria: 'what' });
const PAGINA = 'https://jeff-aporta.github.io/iswc-data-kit/view/demo/estudio/view.html';
const KINDS = ['flowchart', 'er'];
const q = (s: string) => new URLSearchParams(s);

test('sin src no hay entrada por URL (sigue el flujo json)', () => {
  assert.equal(validarEntrada(q('kind=er&json=abc'), PAGINA, KINDS), null);
});

test('un src del CDN o del mismo origen con tipo válido se acepta', () => {
  const a = validarEntrada(q('kind=ER&src=https://cdn.jsdelivr.net/gh/Jeff-Aporta/DER@x/d.json'), PAGINA, KINDS);
  assert.deepEqual(a, { ok: true, kind: 'er', src: 'https://cdn.jsdelivr.net/gh/Jeff-Aporta/DER@x/d.json' });
  const b = validarEntrada(q('kind=flowchart&src=../d.json'), PAGINA, KINDS);
  assert.equal(b?.ok, true);
});

test('tipo desconocido, origen ajeno, http remoto o esquema raro se rechazan con mensaje', () => {
  for (const s of [
    'kind=x&src=d.json',
    'src=d.json',
    'kind=er&src=https://example.com/d.json',
    'kind=er&src=http://cdn.jsdelivr.net/d.json',
    'kind=er&src=javascript:alert(1)',
  ]) {
    const r = validarEntrada(q(s), PAGINA, KINDS);
    assert.equal(r?.ok, false, s);
    assert.ok(r && !r.ok && r.error.length > 10, s);
  }
});

test('un src de un origen de desarrollo local se acepta y un origen ajeno se sigue rechazando', () => {
  for (const src of [
    'http://localhost:4419/diagramas/plugin.json',
    'http://127.0.0.1:4419/diagramas/plugin.json',
    'http://docs.localhost:4419/diagramas/plugin.json',
    'https://localhost:4419/diagramas/plugin.json',
  ]) {
    const r = validarEntrada(q(`kind=er&src=${src}`), PAGINA, KINDS);
    assert.equal(r?.ok, true, src);
  }
  const ajeno = validarEntrada(q('kind=er&src=https://example.com/d.json'), PAGINA, KINDS);
  assert.equal(ajeno?.ok, false);
  assert.ok(ajeno && !ajeno.ok && ajeno.error.includes('no está permitido para src'));
});

test('un src local con un esquema que no es http se rechaza', () => {
  const r = validarEntrada(q('kind=er&src=ftp://localhost:4419/d.json'), PAGINA, KINDS);
  assert.equal(r?.ok, false);
  assert.ok(r && !r.ok && r.error.length > 10);
});

test('cargarDocumento exige un objeto JSON y da errores legibles', async () => {
  const resp = (cuerpo: string, status = 200) => (() => Promise.resolve(new Response(cuerpo, { status }))) as unknown as typeof fetch;
  assert.deepEqual(await cargarDocumento('x', resp('{"a":1}')), { a: 1 });
  assert.deepEqual(await cargarDocumento('x', resp('[{"id":1}]')), [{ id: 1 }]);
  await assert.rejects(cargarDocumento('x', resp('5')), /objeto/);
  await assert.rejects(cargarDocumento('x', resp('{mal')), /JSON válido/);
  await assert.rejects(cargarDocumento('x', resp('', 404)), /404/);
  await assert.rejects(cargarDocumento('x', (() => Promise.reject(new Error('red'))) as unknown as typeof fetch), /descargar/);
});

export default lista();
