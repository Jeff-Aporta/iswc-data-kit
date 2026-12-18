// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * run.ts — runner e2e (`deno task test:e2e`): asegura el servidor, fija `E2E_BASE_URL` y corre
 * `tests/e2e/*.test.ts` con el sistema común de pruebas del kit (una por una, cooldown, cada archivo
 * en su proceso: comparten navegador y almacenamiento, en paralelo se pisan).
 *   E2E_FILES=a,b      solo los archivos cuyo nombre contenga alguna subcadena
 *   E2E_HEADLESS=false navegador visible
 * Sin archivos e2e todavía: verde con total 0 (la app recién creada no trae pruebas).
 */
import { join } from 'node:path';
import { archivosDePrueba, codigoSalida, correrPruebas, opcionesDeArgv, resumirReporte } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';
import { asegurarServidor } from '@jeff-aporta/iswc-base/vendor-distributions/shared/tools/servidor-e2e.ts';

/**
 * El proxy de la máquina se traga la conexión CDP del navegador (que va a 127.0.0.1): Playwright no
 * encuentra el navegador y el arranque se agota (60 s) con un error que no menciona el proxy. Se mete el
 * localhost en la excepción del proxy (`NO_PROXY`): los procesos hijos (uno por archivo de pruebas) la
 * leen al arrancar y así hablan con el navegador por CDP. El resto de la red sigue yendo por el proxy.
 */
for (const clave of ['NO_PROXY', 'no_proxy']) {
  const actual = (Deno.env.get(clave) ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  Deno.env.set(clave, [...new Set([...actual, '127.0.0.1', 'localhost'])].join(','));
}

const raiz = Deno.cwd();
const filtro = (Deno.env.get('E2E_FILES') ?? '').split(',').map((s) => s.trim()).filter(Boolean);
const archivos = archivosDePrueba(join(raiz, 'agents', 'tests', 'e2e')).filter((f) => !filtro.length || filtro.some((s) => f.includes(s)));

const servidor = await asegurarServidor(raiz);
Deno.env.set('E2E_BASE_URL', servidor.base);
let codigo = 1;
try {
  // El hijo hereda el mapa de imports del proceso (`--config deno.json`): sin el, el modulo remoto del kit
  // (`@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts`) no resuelve `zod`.
  const reporte = await correrPruebas({ archivos, raiz, aislar: { comando: [Deno.execPath(), 'run', '-A', '--no-check', '--config', join(raiz, 'deno.json')] }, ...opcionesDeArgv() });
  console.log(resumirReporte(reporte));
  codigo = codigoSalida(reporte);
} finally {
  await servidor.apagar();
}
Deno.exit(codigo);
