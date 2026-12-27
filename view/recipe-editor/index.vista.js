// @contexto INDICE.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<main>
  <h1>Prueba de iswc-recipe-editor</h1>
  <section>
    <h2>El escandallo del pan</h2>
    <p class="nota">Los datos vienen del motor de navegador de DER (IndexedDB, con <code>localStorage</code> de respaldo): los insumos (con su costo unitario), las recetas (con su rendimiento y su precio de venta) y los items de cada receta. El componente suma el costo, lo reparte entre las 12 porciones y calcula el margen.</p>
    <div id="c-principal"></div>
  </section>
  <section class="dos">
    <div>
      <h2>Una receta sin precio de venta</h2>
      <p class="nota">El batido no tiene precio: el componente avisa de que no hay margen.</p>
      <div id="c-sin-precio"></div>
    </div>
    <div>
      <h2>Una receta que se vende por debajo del costo</h2>
      <p class="nota">El menu del dia cuesta 12 y se vende a 1,20: el margen es negativo (estado <code>negativo</code>).</p>
      <div id="c-negativo"></div>
    </div>
  </section>
  <section>
    <h2>Una receta sin insumos</h2>
    <p class="nota">El escandallo vacio avisa y esconde la tabla de costos (estado <code>empty</code>).</p>
    <div id="c-vacio"></div>
  </section>
  <section>
    <h2>Registro</h2>
    <div id="log"></div>
  </section>
</main>
`);
