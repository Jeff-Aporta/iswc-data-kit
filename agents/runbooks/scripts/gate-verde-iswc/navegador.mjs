#!/usr/bin/env node
/**
 * navegador.mjs — dice si esta máquina tiene el navegador de pruebas (Edge) y qué cajas negras se saltarian.
 *
 * QUE HACE:
 *   1. Busca Edge en las rutas del sistema (las del helper `agents/tests/_shared/navegador.ts`).
 *   2. Si no lo encuentra, se lo pregunta a Playwright (que lo busca tambien en su cache).
 *   3. Lista los ficheros de test que usan el navegador (cajas negras) y si consultan la disponibilidad
 *      (los que la consultan se saltan con motivo; los que no, fallan en rojo).
 *
 * USO:  node navegador.mjs --repo=<ruta-de-la-app> [--simular]
 * SALIDA: JSON por stdout. Codigos: 0 ok · 1 error (hay caja negra que NO se saltaria) · 2 datos invalidos.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const argv = process.argv.slice(2);
const arg = (n) => argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const repo = arg('repo');
const simular = argv.includes('--simular');

if (!repo || !existsSync(repo)) {
  console.log(JSON.stringify({ ok: false, codigo: 2, motivo: 'repo no encontrado o sin --repo' }, null, 2));
  process.exit(2);
}

// Rutas del Edge (las del helper del repo) + la que usa Playwright en Linux.
const RUTAS_EDGE = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/opt/microsoft/msedge/msedge',
  '/usr/bin/microsoft-edge',
  '/usr/bin/microsoft-edge-stable',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
];

const out = { ok: true, codigo: 0, repo, navegador: false, donde: null, cajas_negras: [], consultan_disponibilidad: false, avisos: [] };

// 1. Edge del sistema.
const delSistema = RUTAS_EDGE.find((r) => existsSync(r));
if (delSistema) {
  out.navegador = true;
  out.donde = delSistema;
}

// 2. Si no aparece, se lo pregunta a Playwright (su cache y sus rutas).
if (!out.navegador && !simular) {
  try {
    const pw = join(repo, 'node_modules', 'playwright');
    if (existsSync(pw)) {
      const r = execFileSync(process.execPath, ['-e', `
        const { chromium } = require(${JSON.stringify(pw)});
        const p = chromium.executablePath({ channel: 'msedge' });
        process.stdout.write(p);
      `], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
      if (r && existsSync(r.trim())) {
        out.navegador = true;
        out.donde = r.trim();
      }
    }
  } catch (e) {
    out.avisos.push(`no se pudo preguntar a Playwright: ${String(e.message).split('\n')[0]}`);
  }
}
if (!out.navegador) {
  out.avisos.push('sin Edge en esta maquina: las cajas negras se SALTAN con el motivo visible (no es un fallo del codigo)');
}

// 3. Las cajas negras del repo: los tests que usan el navegador.
function ficheros(dir, out2 = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', 'dist', '.git', '.tmp'].includes(e.name)) continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) ficheros(p, out2);
    else if (e.name.endsWith('.test.ts')) out2.push(p);
  }
  return out2;
}
const tests = ficheros(join(repo, 'agents', 'tests'));
for (const f of tests) {
  const t = readFileSync(f, 'utf8');
  if (!/lanzarChromium|chromium\.launch|renderDiagramBatch|renderizarLote/.test(t)) continue;
  const rel = relative(repo, f);
  const consulta = /hayNavegadorDePruebas|SIN_NAVEGADOR/.test(t);
  out.cajas_negras.push({ fichero: rel, consulta_disponibilidad: consulta });
  if (consulta) out.consultan_disponibilidad = true;
}

// 4. Sin Edge, las cajas negras que NO consultan la disponibilidad quedarian en rojo.
if (!out.navegador) {
  const sinConsultar = out.cajas_negras.filter((c) => !c.consulta_disponibilidad);
  if (sinConsultar.length) {
    out.ok = false;
    out.codigo = 1;
    out.motivo = `${sinConsultar.length} caja(s) negra(s) sin Edge y sin skip con motivo: ${sinConsultar.map((c) => c.fichero).join(', ')}`;
  }
}

console.log(JSON.stringify(out, null, 2));
process.exit(out.codigo);
