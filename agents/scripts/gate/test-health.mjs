// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// test-health.mjs — pruebas de salud: TODO `agents/tests/` menos `agents/tests/e2e` (eso lo corre test:e2e).
// Sistema comun del kit: recorre la carpeta, toma solo los *.test.ts, importa la lista que cada uno
// exporta por defecto (`definirPruebas`) y corre las pruebas UNA POR UNA, con cooldown (x1440: un
// verde reciente no se repite; un rojo corre siempre). Un id repetido entre archivos aborta la corrida.
//   deno task test:health [--solo=a,b] [--categoria=what|how]
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { codigoSalida, correrCarpeta, opcionesDeArgv, resumirReporte } from '../../../src/vendor/iswc-base/tools/pruebas.ts';

// REGLA DURA: el cooldown no se salta jamás.
if (Deno.args.includes('--sin-cooldown') || Deno.env.get('TEST_COOLDOWN') === '0') {
  console.error('El cooldown no se salta jamás: lo que pasó en verde hace poco se pausa. Una prueba roja sí corre siempre.');
  Deno.exit(2);
}

const raiz = Deno.cwd();
// El CDN va DIRECTO: el proxy del entorno (HTTP_PROXY) no puede tunelizar el CDN del kit y las
// pruebas que lo consultan (las paletas del kit al pin) fallan con «unsuccessful tunnel».
// Con `no_proxy=*` el motor ignora el proxy del entorno (los hijos heredan la variable).
if (!Deno.env.get('no_proxy')?.includes('*')) Deno.env.set('no_proxy', '*');
if (!Deno.env.get('NO_PROXY')?.includes('*')) Deno.env.set('NO_PROXY', '*');
// Cada archivo en su proceso: varios instalan DOM, localStorage o fetch globales.
const reporte = await correrCarpeta({
  carpeta: join(raiz, 'agents', 'tests'),
  excluir: ['e2e'],
  raiz,
  aislar: { comando: [Deno.execPath(), 'run', '-A', '--no-check'] },
  ...opcionesDeArgv(),
});
console.log(resumirReporte(reporte));
mkdirSync(join(raiz, '.tmp'), { recursive: true });
writeFileSync(join(raiz, '.tmp', 'test-health.json'), JSON.stringify(reporte, null, 2));
Deno.exit(codigoSalida(reporte));
