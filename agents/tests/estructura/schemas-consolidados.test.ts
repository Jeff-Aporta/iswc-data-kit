// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
/**
 * schemas-consolidados.test.ts — los schemas viven en UN solo fichero por carpeta (decision del autor, 11-dic-2026).
 *
 *   W-SCH-01  no queda ninguna carpeta `schemas/` en `src/js/`: los tipos van en un `schemas.ts` por carpeta.
 *   W-SCH-02  los cuatro `schemas.ts` consolidados existen (consts, data, charts, data-viz).
 *   W-SCH-03  ningun modulo local apunta a una ruta vieja (`…/schemas/x.schemas.ts`): solo a `…/schemas.ts`.
 *
 * Las rutas del kit (`@jeff-aporta/iswc-base/…/schemas/x.schemas.ts`) NO se miran aqui: las publica el kit
 * (su propia ola de consolidacion); el pin de esta LIB sigue en el SHA que las tiene.
 */
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { coleccionPruebas } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';

const { test, lista } = coleccionPruebas({ categoria: 'how' });

const RAIZ = fileURLToPath(new URL('../../../', import.meta.url));

/** Carpetas donde viven los schemas de esta LIB. */
const CARPETAS = [
  'src/js/consts',
  'src/js/components/iswdt/data',
  'src/js/components/iswd/charts',
  'src/js/components/iswd/data-viz',
];

/** Modulos que se recorren buscando rutas viejas (los del kit no se tocan). */
const MODULOS = ['src/js', 'view', 'agents'];

/** Todos los ficheros de un arbol (sin los directorios que no son codigo). */
function ficheros(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.git', 'dist', 'vendor', '.tmp-scss', '.tmp'].includes(e.name)) continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) ficheros(p, out);
    else if (/\.(ts|tsx|mjs|js|md)$/.test(e.name)) out.push(p);
  }
  return out;
}

test('W-SCH-01 no queda ninguna carpeta schemas/ en src/js', () => {
  const encontradas: string[] = [];
  const caminar = (dir: string): void => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (['node_modules', '.git', 'dist', 'vendor'].includes(e.name)) continue;
      const p = join(dir, e.name);
      if (!e.isDirectory()) continue;
      if (e.name === 'schemas') encontradas.push(relative(RAIZ, p));
      caminar(p);
    }
  };
  caminar(join(RAIZ, 'src/js'));
  assert.deepEqual(encontradas, [], `carpetas schemas/ sin eliminar: ${encontradas.join(', ')}`);
});

test('W-SCH-02 los schemas de cada carpeta viven en un solo schemas.ts', () => {
  for (const carpeta of CARPETAS) {
    const consolidado = join(RAIZ, carpeta, 'schemas.ts');
    assert.equal(existsSync(consolidado), true, `falta el schemas.ts de ${carpeta}`);
    assert.equal(statSync(consolidado).isFile(), true, `${carpeta}/schemas.ts no es un fichero`);
  }
});

test('W-SCH-03 ningun modulo local apunta a una ruta vieja de schemas', () => {
  const viejas: string[] = [];
  const patron = /(?:from|import)\s*\(?\s*['"]([^'"]*\/schemas\/[^'"]+\.schemas\.(?:ts|js|mjs))['"]/g;
  for (const mod of MODULOS) {
    const raizMod = join(RAIZ, mod);
    if (!existsSync(raizMod)) continue;
    for (const f of ficheros(raizMod)) {
      const texto = readFileSync(f, 'utf8');
      for (const m of texto.matchAll(patron)) {
        const esp = m[1] ?? '';
        // las rutas del kit las publica el kit: no son de esta LIB
        if (esp.includes('@jeff-aporta/iswc-base/')) continue;
        viejas.push(`${relative(RAIZ, f)} -> ${esp}`);
      }
    }
  }
  assert.deepEqual(viejas, [], `rutas viejas de schemas: ${viejas.join(', ')}`);
});

export default lista();
