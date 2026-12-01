// @contexto INDICE.md · tests/_shared/README.md
// deno-test.ts — adapta la forma `Deno.test(...)` al registrador común (`coleccionPruebas`).
//
//   const { test, lista } = coleccionPruebas({ categoria: 'what' });
//   const denoTest = denoTestCon(test);
//   denoTest({ name: 'x', ignore: !chromium, fn() { … } });
//   export default lista();
//
// `skip` (motivo) es lo que ve el reporte: la prueba se SALTA con ese motivo (verde, no rojo). `ignore` es su
// forma corta: `ignore: true` → `skip: 'ignore'`.
//
// category: "how"
import type { CuerpoT, OpcionesT } from '@jeff-aporta/iswc-base/vendor-distributions/shared/schemas.ts';

type Registrar = (nombre: string, a?: OpcionesT | CuerpoT, b?: CuerpoT) => void;
/** `timeout` (ms) es propio del registrador común (no de Deno.test): el de la prueba, en vez del del archivo. */
type DenoDef = { name: string; fn: CuerpoT; ignore?: boolean; skip?: string; timeout?: number; sanitizeOps?: boolean; sanitizeResources?: boolean; sanitizeExit?: boolean };

export function denoTestCon(test: Registrar) {
  return (a: string | DenoDef, b?: CuerpoT | { ignore?: boolean; skip?: string }, c?: CuerpoT): void => {
    if (typeof a !== 'string') {
      if (a.skip) test(a.name, { skip: a.skip }, a.fn);
      else if (a.ignore) test(a.name, { skip: 'ignore' }, a.fn);
      else test(a.name, a.timeout ? { timeout: a.timeout } : {}, a.fn);
      return;
    }
    if (typeof b === 'function') {
      test(a, b);
      return;
    }
    if (b?.skip) test(a, { skip: b.skip }, c);
    else if (b?.ignore) test(a, { skip: 'ignore' }, c);
    else test(a, c);
  };
}
