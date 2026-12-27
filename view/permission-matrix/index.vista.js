// @contexto INDICE.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<main>
  <h1>Prueba de iswc-permission-matrix</h1>
  <section>
    <h2>La matriz editable</h2>
    <p class="nota">Los datos vienen del motor de navegador de DER (IndexedDB, con <code>localStorage</code> de respaldo): los roles, los permisos y las asignaciones. Al cambiar una celda se guarda la asignacion y se escribe la fila de auditoria (quien, cuando y que cambio).</p>
    <div id="c-matriz"></div>
  </section>
  <section>
    <h2>La misma matriz en solo lectura</h2>
    <p class="nota">Sin <code>editable</code> las celdas no se pueden cambiar.</p>
    <div id="c-solo-lectura"></div>
  </section>
  <section>
    <h2>La matriz sin datos</h2>
    <p class="nota">Sin roles ni permisos el componente lo dice (y no inventa celdas).</p>
    <div id="c-vacia"></div>
  </section>
  <section>
    <h2>Auditoria de los cambios</h2>
    <div id="auditoria"></div>
  </section>
  <section>
    <h2>Registro</h2>
    <div id="log"></div>
  </section>
</main>
`);
