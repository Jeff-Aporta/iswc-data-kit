// @contexto INDICE.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<main>
  <section>
    <h2>Los cinco niveles: bajo, en alerta, correcto, sin existencias y sin mínimo</h2>
    <p class="nota">Los datos vienen del motor de navegador de DER (IndexedDB, con <code>localStorage</code> de respaldo): los niveles de stock de los insumos. Cada cambio emite el nivel con su estado.</p>
    <div id="c-todos" class="dos"></div>
  </section>
  <section>
    <h2>Con decimales y sin marcas</h2>
    <p class="nota">El azúcar con un decimal y la canela sin mínimo ni aviso (la barra sin marcas).</p>
    <div id="c-sueltos" class="dos"></div>
  </section>
  <section>
    <h2>Registro</h2>
    <div id="log"></div>
  </section>
</main>
`);
