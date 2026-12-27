// @contexto INDICE.md
const L = globalThis.iswcLoader;
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 6000);
try {
  const { KIT_TAGS, VIEW_TAGS } = await import('../../../dist/cdn/js/kit-tags.min.mjs?v=bcetcl');
  await L.cargarDeclarativos();
  await L.load(...KIT_TAGS, ...VIEW_TAGS.panel);
  await L.observar();
  const { MUESTRA } = await import('../../../dist/cdn/js/components/iswdt/panel/muestras.min.mjs?v=7i1iup');
  document.querySelector('#con-prop').props = { datos: MUESTRA };
} finally {
  clearTimeout(watchdog);
  listo();
}
