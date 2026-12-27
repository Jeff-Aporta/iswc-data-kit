// @contexto INDICE.md
import('../../dist/cdn/js/diagrams/utils/diagram-url.min.mjs?v=6ods5v').then(async ({ bootVisorDiagrama }) => {
  await bootVisorDiagrama(document.getElementById('visor'));
  const L = globalThis.iswcLoader;
  if (L) { await L.cargarDeclarativos(); await L.observar(); }
  document.documentElement.setAttribute('data-app-ready', '');
});
