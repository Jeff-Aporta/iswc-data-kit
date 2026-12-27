// @contexto INDICE.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<main>
  <h1>Prueba de iswc-warehouse-tree</h1>
  <section>
    <h2>Las bodegas con su jerarquia, las existencias y el traspaso</h2>
    <p class="nota">Los datos vienen del motor de navegador de DER (IndexedDB, con <code>localStorage</code> de respaldo): las bodegas (cada una con su <code>padre</code>) y las existencias de cada insumo (con su unidad y su minimo). Eligiendo una bodega se ve lo que hay en ella; el traspaso mueve las existencias en la base de datos y vuelve a pintar el arbol.</p>
    <div id="c-arbol"></div>
  </section>
  <section>
    <h2>Registro</h2>
    <div id="log"></div>
  </section>
</main>
`);
