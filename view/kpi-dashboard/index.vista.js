// @contexto INDICE.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<main>
  <section>
    <h2>La fila de indicadores: la variación contra el periodo anterior y el gráfico de cada uno</h2>
    <p class="nota">Los datos vienen del motor de navegador de DER (IndexedDB, con <code>localStorage</code> de respaldo): los indicadores con su cifra, su periodo anterior y su serie.</p>
    <div id="c-completo"></div>
  </section>
  <section class="dos">
    <div>
      <h2>El gráfico de barras</h2>
      <p class="nota">El mismo tablero con el gráfico de cada indicador en barras.</p>
      <div id="c-barras"></div>
    </div>
    <div>
      <h2>Sin comparación</h2>
      <p class="nota">Con <code>comparacion="ninguna"</code> los indicadores salen sin variación.</p>
      <div id="c-sin-comparacion"></div>
    </div>
  </section>
  <section>
    <h2>Con el filtro activo</h2>
    <p class="nota">Solo se pintan los indicadores del filtro (los de «Centro»): los del norte quedan fuera.</p>
    <div id="c-filtro"></div>
  </section>
  <section>
    <h2>Los esqueletos mientras cargan</h2>
    <p class="nota">Con <code>items: null</code> el tablero pinta los esqueletos.</p>
    <div id="c-esqueletos"></div>
  </section>
  <section>
    <h2>Registro</h2>
    <div id="log"></div>
  </section>
</main>
`);
