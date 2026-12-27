// @contexto INDICE.md
/**
 * read-page.ts — lee una página con todo lo que es suyo: el HTML y los archivos de al lado que carga
 * (`./index.vista.js` el marcado, `./index.js` los datos, `./index.css` los estilos). Lo que no es de la página
 * (el `dist/`, el CDN) no entra.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

/** El texto completo de la página, o cadena vacía si no existe. */
export function readPage(path: string): string {
  if (!existsSync(path)) return '';
  const html = readFileSync(path, 'utf8');
  const own = [...html.matchAll(/(?:src|href)="\.\/([\w.-]+\.(?:js|css))(?:\?[^"]*)?"/g)].map((m) => join(dirname(path), m[1]!));
  return [html, ...own.map((file) => readFileSync(file, 'utf8'))].join('\n');
}
