// @contexto INDICE.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<main>
  <h1>Prueba de iswc-unit-converter</h1>
  <section>
    <h2>El escandallo: la harina de la receta del pan</h2>
    <p class="nota">Los datos vienen del motor de navegador de DER (IndexedDB, con <code>localStorage</code> de respaldo): las unidades de medida de cada insumo (con su factor), los insumos, las recetas (con su rendimiento) y los items de cada receta. El componente convierte los 500 g de harina a kilos y dice cuanto lleva cada porcion (12).</p>
    <div id="c-principal"></div>
  </section>
  <section class="dos">
    <div>
      <h2>Un insumo liquido</h2>
      <p class="nota">Los 2500 ml de leche del batido, convertidos a litros, con el rendimiento de la receta (8 servicios).</p>
      <div id="c-liquido"></div>
    </div>
    <div>
      <h2>Sin receta (sin rendimiento)</h2>
      <p class="nota">Los 6 huevos del batido, convertidos a cajas: el componente solo convierte.</p>
      <div id="c-cajas"></div>
    </div>
  </section>
  <section>
    <h2>Un insumo sin unidades</h2>
    <p class="nota">La sal no tiene unidad de medida: el componente avisa (estado <code>invalid</code>) y no convierte.</p>
    <div id="c-sin-unidades"></div>
  </section>
  <section>
    <h2>Registro</h2>
    <div id="log"></div>
  </section>
</main>
`);
