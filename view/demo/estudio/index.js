// @contexto INDICE.md
const L = globalThis.iswcLoader;
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 6000);
try {
  const { KIT_TAGS, VIEW_TAGS } = await import('../../../dist/cdn/js/kit-tags.min.mjs?v=65k30m');
  await L.cargarDeclarativos();
  await L.load(...KIT_TAGS, ...VIEW_TAGS.vistas, ...VIEW_TAGS.editores);
  await L.observar();
} finally {
  clearTimeout(watchdog);
  listo();
}
