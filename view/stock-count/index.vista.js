// @contexto INDICE.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<main>
  <h1>Prueba de iswc-stock-count</h1>
  <section>
    <h2>La toma de inventario y el ajuste</h2>
    <p class="nota">Los datos vienen del motor de navegador de DER (IndexedDB, con <code>localStorage</code> de respaldo): las existencias de la bodega y los conteos ya tomados. Se cuenta insumo por insumo (la diferencia es el conteo menos la existencia) y al generar el ajuste se escribe la toma y sus lineas en la base de datos.</p>
    <div id="c-toma"></div>
  </section>
  <section>
    <h2>Registro</h2>
    <div id="log"></div>
  </section>
</main>
`);
