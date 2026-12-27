// @contexto INDICE.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<main>
  <section>
    <h2>El conjunto filtrado</h2>
    <p class="nota">Las ventas del punto de venta (la consulta la hace el motor de DER): la barra las exporta a CSV y a Excel, con el filtro a la vista.</p>
    <div id="c-filtrado"></div>
  </section>
  <section>
    <h2>El conjunto completo</h2>
    <p class="nota">Las cinco ventas y todas sus columnas (sin filtro): el nombre del archivo es el de la barra.</p>
    <div id="c-completo"></div>
  </section>
  <section>
    <h2>Sin filas</h2>
    <p class="nota">La barra sin conjunto filtrado: avisa que no hay nada que exportar y no baja ningún archivo.</p>
    <div id="c-vacio"></div>
  </section>
  <section>
    <h2>Registro</h2>
    <div id="log"></div>
  </section>
</main>
`);
