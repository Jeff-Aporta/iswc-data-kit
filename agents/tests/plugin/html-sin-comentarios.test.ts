// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
/**
 * html-sin-comentarios.test.ts — (salvo las anclas `<!-- iswc:precarga|pie|pie:estilo:inicio|fin -->` que lee el construirApp del pin del kit hasta repinear a un kit con `<template data-iswc>`)
 * regla del autor (2026-12-22): ningún HTML FUENTE del repo lleva `<!-- -->` ni
 * comentarios CSS en su <style> inline. La documentación va en un .md o en comentarios del .ts/.scss; las anclas
 * del build son elementos (`<template data-iswc="…">`), no comentarios. Se ignoran los HTML generados
 * (dist/, vendor/, node_modules/).
 *
 *   W-HSC-01  ningún .html fuente tiene `<!--` ni comentarios CSS en su <style>
 */
import { join, relative, sep } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';

const RAIZ = Deno.cwd();
const SALTAR = new Set(['node_modules', 'dist', 'vendor', '.git', '.worktrees', 'wt']);

function htmls(dir: string, out: string[] = []): string[] {
  for (const e of Deno.readDirSync(dir)) {
    const p = join(dir, e.name);
    if (e.isDirectory) {
      if (!SALTAR.has(e.name) && !e.name.startsWith('.tmp')) htmls(p, out);
      continue;
    }
    if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

export default definirPruebas([
  {
    nombre: 'W-HSC-01 ningun HTML fuente lleva comentarios (ni <!-- --> ni en su <style>)',
    categoria: 'what',
    async correr({ expect }) {
      const sucios: string[] = [];
      for (const f of htmls(RAIZ)) {
        const t = Deno.readTextFileSync(f).replace(/<!-- iswc:(precarga|pie|pie:estilo):(inicio|fin) -->/g, "");
        const estilos = [...t.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join('\n');
        if (t.includes('<!--') || estilos.includes('/*')) sucios.push(relative(RAIZ, f).split(sep).join('/'));
      }
      expect('0 HTML con comentarios (muevelos a un .md o a comentarios del .ts/.scss)', sucios.length === 0, sucios.slice(0, 10).join(', '));
    },
  },
]);
