#!/usr/bin/env node
/**
 * import-map.mjs — comprueba (y repara) el import map de una app ISWC para que `deno task check` vea los TIPOS del kit.
 *
 * QUE HACE:
 *   1. Si el repo tiene `agents/scripts/gen-import-map.mjs`, lo ejecuta (modo lectura) y cuenta las entradas.
 *   2. Comprueba que el `imports` de `deno.json` mapea los módulos del kit a sus fuentes `.ts` (no a los `.min.mjs`).
 *   3. Mide el typecheck: `deno task check` → nº de errores.
 *
 * USO:  node import-map.mjs --repo=<ruta-de-la-app> [--escribir] [--simular]
 * SALIDA: JSON por stdout. Codigos: 0 ok · 1 error · 2 datos invalidos.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const argv = process.argv.slice(2);
const arg = (n) => argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const repo = arg('repo');
const escribir = argv.includes('--escribir');
const simular = argv.includes('--simular');

if (!repo || !existsSync(repo)) {
  console.log(JSON.stringify({ ok: false, codigo: 2, motivo: 'repo no encontrado o sin --repo' }, null, 2));
  process.exit(2);
}

const denoJson = join(repo, 'deno.json');
const generador = join(repo, 'agents', 'scripts', 'gen-import-map.mjs');
const out = { ok: true, codigo: 0, repo, entradas: 0, mapea_a_ts: false, errores_check: 0, avisos: [] };

/** Corre un comando en el repo y devuelve su salida (o '' si falla). */
function correr(cmd, args, opts = {}) {
  try {
    return execFileSync(cmd, args, { cwd: repo, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], ...opts });
  } catch (e) {
    return `${e.stdout ?? ''}${e.stderr ?? ''}`;
  }
}

// 1. Generador del repo: si existe, se ejecuta (escritura opcional).
if (existsSync(generador)) {
  const salida = correr('deno', ['run', '-A', generador, ...(escribir ? ['--escribir'] : [])]);
  const m = salida.match(/(\d+) entradas/);
  if (m) out.entradas = Number(m[1]);
  if (simular) out.avisos.push('simular: no se ha escrito deno.json');
} else {
  out.avisos.push('el repo no tiene scripts/gen-import-map.mjs: el import map se revisa a mano');
}

// 2. El import map mapea el kit a fuentes .ts (con tipos), no a .min.mjs.
try {
  const cfg = JSON.parse(readFileSync(denoJson, 'utf8'));
  const claves = Object.keys(cfg.imports ?? {});
  const delKit = claves.filter((k) => k.startsWith('@jeff-aporta/iswc-base/') || k.includes('is-webcomponents@'));
  const aTs = delKit.filter((k) => String(cfg.imports[k]).endsWith('.ts'));
  out.entradas = out.entradas || claves.length;
  out.mapea_a_ts = aTs.length > 0;
  const aMin = delKit.filter((k) => String(cfg.imports[k]).includes('.min.mjs'));
  if (aMin.length) out.avisos.push(`${aMin.length} modulo(s) del kit apuntan a .min.mjs (sin tipos): revisa el generador`);
  if (!out.mapea_a_ts && delKit.length) out.avisos.push('ningun modulo del kit apunta a una fuente .ts: el typecheck vera el kit sin tipos');
} catch (e) {
  out.ok = false;
  out.codigo = 2;
  out.motivo = `deno.json no se puede leer: ${e.message}`;
  console.log(JSON.stringify(out, null, 2));
  process.exit(2);
}

// 3. Typecheck.
const check = correr('deno', ['task', 'check']);
const errores = (check.match(/Found (\d+) errors?/g) ?? []).map((s) => Number(s.replace(/\D/g, '')));
out.errores_check = errores.length ? Math.max(...errores) : (check.includes('error:') ? 1 : 0);
if (out.errores_check > 0) {
  out.ok = false;
  out.codigo = 1;
  out.motivo = `deno task check: ${out.errores_check} error(es)`;
}

console.log(JSON.stringify(out, null, 2));
process.exit(out.codigo);
