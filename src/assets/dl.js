// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// src/assets/dl.js — íconos de la app: SOLO configuración de rutas (`deno task icons`, corre dentro de `build`).
// Baja a src/assets/iconify/<set>/<nombre>.svg los íconos que usa la app (sin mapa) y poda los que ya nadie usa.
// En ejecución <iswc-icon> busca: localStorage → <html data-icons> (la web PUBLICADA de la app: deno.json →
// iswc.host + src/assets/iconify/, lo declara el registrador) → API de Iconify. Si un ícono no estaba publicado,
// la consola dice `[iswc-icon] falta en local: <set>:<nombre>`: ese id va en `extra` y se corre `deno task icons`.
// Herramienta ONLINE del kit, siempre @main (la tarea `icons` lleva --reload del origen: Deno cachea los módulos remotos).
import { descargarIconos } from 'https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/14927953a864d44766bf4fea515043bdf9c05c34/dist/cdn/vendor-distributions/client/tools/download-iconify.mjs';

await descargarIconos({
  // La raíz del repo: el fichero vive en `src/assets/` (los assets van dentro de `src/`).
  raiz: new URL('../..', import.meta.url),
  // La salida (los SVG) es `src/assets/iconify/`: los assets viven dentro de `src/`.
  salida: 'src/assets',
  roots: ['index.html', 'src', 'view'],
  // Los que usa el kit de UI (iswc-ui-kit) en sus avisos: no aparecen en este repo, pero la demo los pinta.
  // Los que usa el plugin de UI (iswc-ui-kit) y el kit en sus avisos: no aparecen en este repo,
  // pero la demo y las vistas los pintan (sin ellos, el <iswc-icon> cae a la API de Iconify).
  extra: ['mdi:auto-fix', 'mdi:bank-outline', 'mdi:check-circle-outline', 'mdi:close-circle', 'mdi:counter', 'mdi:eyedropper', 'mdi:file-document-outline', 'mdi:inbox-outline', 'mdi:page-first', 'mdi:page-last', 'mdi:palette', 'mdi:store', 'mdi:weather-night', 'mdi:account-circle', 'mdi:alert-decagram-outline', 'mdi:alert-octagon-outline', 'mdi:android', 'mdi:arrow-expand-all', 'mdi:capsule', 'mdi:chat', 'mdi:cloud-off-outline', 'mdi:code-tags', 'mdi:code-tags-check', 'mdi:cogs', 'mdi:database-search', 'mdi:filter-off', 'mdi:home', 'mdi:lan-connect', 'mdi:lightbulb-on-outline', 'mdi:magnify-close', 'mdi:percent-outline', 'mdi:refresh', 'mdi:rocket-launch', 'mdi:rotate-right', 'mdi:rounded-corner', 'mdi:routes', 'mdi:square-outline', 'mdi:tag-outline', 'mdi:thumb-down', 'mdi:thumb-up', 'mdi:update', 'mdi:vector-intersection', 'mdi:view-dashboard-outline', 'mdi:view-grid-outline', 'mdi:weather-sunny', 'mdi:information', 'mdi:check-circle', 'mdi:alert-circle'],
});
