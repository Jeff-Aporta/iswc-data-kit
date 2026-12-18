// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// formato-codigo.test.ts — las TRES reglas de formato del autor (11-dic-2026) en TODO el repo:
//   1) una sentencia por línea · 2) un type por línea · 3) `type` en vez de `interface`.
// El detector vive EN el repo (agents/scripts/check-formato.mjs): si alguien vuelve a romper
// una de las tres reglas, esta prueba sale en ROJO sola.
import { definirPruebas } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';
import { analizarRepo } from '../../scripts/check-formato.mjs';

const RAIZ = Deno.cwd();

export default definirPruebas([
  {
    nombre: 'formato: el repo no rompe las tres reglas de formato del autor',
    categoria: 'how',
    // Enfriamiento corto: la regla tiene que saltar rápido si alguien la rompe.
    factorCooldown: 0.1,
    correr({ expect }) {
      const r = analizarRepo(RAIZ);
      const detalle = r.violaciones
        .slice(0, 20)
        .map((v) => `${v.archivo}:${v.linea} [${v.regla}] ${v.detalle}`)
        .join(' | ');
      expect('el repo no tiene violaciones de formato', r.violaciones.length === 0, detalle);
    },
  },
]);
