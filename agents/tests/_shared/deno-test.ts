// @contexto INDICE.md · tests/_shared/README.md
// deno-test.ts — adapta la forma `Deno.test(...)` al registrador común (`coleccionPruebas`).
//
//   const { test, lista } = coleccionPruebas({ categoria: 'what' });
//   const denoTest = denoTestCon(test);
//   denoTest({ name: 'x', ignore: !chromium, fn() { … } });
//   export default lista();
//
// Un salto es ROJO (PROFUNDA.md §7, encargo rescate-iswc): `skip` o `ignore` registran una prueba que FALLA con
// el motivo, para que el gate nunca cuente una prueba saltada como verde. La única excepción es la lista blanca
// de ENTORNO de abajo (`MOTIVOS_DE_ENTORNO`): motivos que dependen de la máquina y no del código. Añadir un motivo
// a la lista exige documentarlo aquí y en el AGENTS.md del repo.
//
// category: "how"
import type { CuerpoT } from '@jeff-aporta/iswc-base/vendor-distributions/shared/schemas.ts';
import type { Registrar, DenoDef } from "./schemas.ts";

/**
 * Lista blanca de entorno: el salto con un motivo que empieza así se reporta como saltado (no rojo).
 * - «sin Edge en esta maquina»: la caja negra de navegador de los diagramas pide Edge (`msedge`); una
 *   máquina sin Edge no puede correrla. Con Edge instalado la prueba corre siempre.
 */
export const MOTIVOS_DE_ENTORNO: readonly string[] = ['sin Edge en esta maquina'];

/** El motivo del salto pedido (null si la prueba corre). */
function motivoDeSalto(skip?: string, ignore?: boolean): string | null {
  if (skip) return skip;
  if (ignore) return 'ignore';
  return null;
}

/** Registra la prueba saltada: con motivo de entorno se salta; con cualquier otro motivo es roja. */
function registrarSalto(test: Registrar, nombre: string, motivo: string, fn: CuerpoT): void {
  if (MOTIVOS_DE_ENTORNO.some((m) => motivo.startsWith(m))) {
    test(nombre, { skip: motivo }, fn);
    return;
  }
  test(nombre, () => {
    throw new Error(`prueba saltada (un salto es rojo): ${motivo}`);
  });
}

export function denoTestCon(test: Registrar) {
  return (a: string | DenoDef, b?: CuerpoT | { ignore?: boolean; skip?: string }, c?: CuerpoT): void => {
    if (typeof a !== 'string') {
      const motivo = motivoDeSalto(a.skip, a.ignore);
      if (motivo) registrarSalto(test, a.name, motivo, a.fn);
      else test(a.name, a.timeout ? { timeout: a.timeout } : {}, a.fn);
      return;
    }
    if (typeof b === 'function') {
      test(a, b);
      return;
    }
    const motivo = motivoDeSalto(b?.skip, b?.ignore);
    if (motivo) registrarSalto(test, a, motivo, c!);
    else test(a, c);
  };
}
