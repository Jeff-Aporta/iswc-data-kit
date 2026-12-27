// @contexto INDICE.md
import('../../dist/cdn/js/diagrams/utils/diagram-url.min.mjs?v=xtq36d').then(async ({ bootVisorDiagrama }) => {
  await bootVisorDiagrama(document.getElementById('visor'));
  const L = globalThis.iswcLoader;
  if (L) { await L.cargarDeclarativos(); await L.observar(); }
  document.documentElement.setAttribute('data-app-ready', '');
});
