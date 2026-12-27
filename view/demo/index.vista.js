// @contexto INDICE.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<iswc-doc-demo
  brand="Kit de datos ISWC"
  brand-icon="mdi:package-variant-closed"
  brand-href="../../"
  sheets-cache="iswdt-gallery-sheets"
  storage-key-nav="iswdt-gallery-nav"
></iswc-doc-demo>

<section id="vistas" aria-labelledby="vistas-titulo">
  <h2 id="vistas-titulo">Vistas</h2>
  <ul>
    <li data-vista="panel">
      <a href="panel/index.html">Panel</a>
      <span> — la vista en <code>view/panel/</code>, su playground en <code>view/demo/panel/</code></span>
    </li>
    <li data-vista="vistas">
      <a href="vistas/index.html">Vistas</a>
      <span> — la vista en <code>view/vistas/</code>, su playground en <code>view/demo/vistas/</code></span>
    </li>
    <li data-vista="editores">
      <a href="editores/index.html">Editores</a>
      <span> — la vista en <code>view/editores/</code>, su playground en <code>view/demo/editores/</code></span>
    </li>
    <li data-vista="estudio">
      <a href="estudio/index.html">Estudio de diagramas</a>
      <span> — la vista en <code>view/estudio/</code>, su playground en <code>view/demo/estudio/</code></span>
    </li>
    <li data-vista="transfer">
      <a href="transfer/index.html">Transfer</a>
      <span> — la vista en <code>view/transfer/</code>, su playground en <code>view/demo/transfer/</code></span>
    </li>
  </ul>
</section>
`);
