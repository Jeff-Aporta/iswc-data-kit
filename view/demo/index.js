// @contexto INDICE.md
const kit = 'https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@05eda8e3f00f94c94798c449da2f6b82c59a2c6b/dist/cdn/';
await import(kit + 'preview/doc-demo-host.min.mjs');
const { iswcLoader: L } = await import(kit + 'core/loader.min.mjs');
await import('../../dist/cdn/iswdtLoader.min.mjs?v=kvu7op');
const manifest = new URL('manifest.json', location.href);
fetch(manifest).then((r) => r.json()).then((m) => L.load(...m.map((x) => x.tag))).catch((e) => console.warn('iswdt:', e));
await customElements.whenDefined('iswc-doc-demo');
await document.querySelector('iswc-doc-demo').whenReady();
const { montarEstiloDiagramas } = await import('../../dist/cdn/js/demo/estilo-diagrama.min.mjs?v=gygk0a');
await montarEstiloDiagramas();
const { montarGaleria } = await import(kit + 'preview/doc-demo-galeria.min.mjs');
await montarGaleria({ manifest, categorias: { diagrams: 'Diagramas', editores: 'Editores', 'data-viz': 'Gráficos' } });
await L.observar();
