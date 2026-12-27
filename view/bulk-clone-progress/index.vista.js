// @contexto INDICE.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<main>
  <h1>Prueba de iswc-bulk-clone-progress</h1>
  <section>
    <h2>La clonación masiva entre locales</h2>
    <p class="nota">Los datos vienen del motor de navegador de DER (IndexedDB, con <code>localStorage</code> de respaldo): las clonaciones con su local de origen, su local de destino, su tipo de datos, su avance y su estado. El panel de arriba muestra la clonación en curso y el historial, todas con su estado. Al cancelar o reintentar, el estado cambia en la base de datos.</p>
    <div id="c-progreso"></div>
  </section>
  <section>
    <h2>Sin clonaciones</h2>
    <p class="nota">La variante vacía: sin clonaciones no se inventa ninguna cifra.</p>
    <div id="c-vacio"></div>
  </section>
  <section>
    <h2>Registro</h2>
    <div id="log"></div>
  </section>
</main>
`);
