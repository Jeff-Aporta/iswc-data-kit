// @contexto INDICE.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<main>
  <section>
    <h2>La barra completa: rango, local, canal, usuario y turno</h2>
    <p class="nota">Los datos vienen del motor de navegador de DER (IndexedDB, con <code>localStorage</code> de respaldo): los locales, los canales, los usuarios y los turnos. Cada cambio emite el conjunto de filtros aplicados.</p>
    <div id="c-completa"></div>
  </section>
  <section class="dos">
    <div>
      <h2>Solo el rango y el local</h2>
      <p class="nota">Una dimensión sin opciones no se pinta (aquí no hay usuarios ni turnos).</p>
      <div id="c-reducida"></div>
    </div>
    <div>
      <h2>Solo el rango</h2>
      <p class="nota">Sin dimensiones: la barra queda con el periodo y el rango.</p>
      <div id="c-vacia"></div>
    </div>
  </section>
  <section>
    <h2>Solo el rango y sin valor</h2>
    <p class="nota">Con el periodo «Personalizado» y sin fechas, el disparador del rango se ve como un placeholder (gris); en cuanto hay rango, el valor va con el color de texto normal.</p>
    <div id="c-sin-rango"></div>
  </section>
  <section>
    <h2>Registro</h2>
    <iswc-code id="log" lang="json" wrap></iswc-code>
  </section>
</main>
`);
