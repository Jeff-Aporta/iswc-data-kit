// @contexto INDICE.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<main>
  <section>
    <h2>La trazabilidad completa</h2>
    <p class="nota">Los seis movimientos sembrados por el motor de DER: quién los hizo, cuándo, qué cambió y desde qué local, con los filtros por local, por usuario y por acción.</p>
    <div id="c-completa"></div>
  </section>
  <section>
    <h2>Un solo local</h2>
    <p class="nota">El filtro por local viene puesto desde fuera: solo se ven los movimientos de ese local.</p>
    <div id="c-local"></div>
  </section>
  <section>
    <h2>Sin movimientos</h2>
    <p class="nota">La traza sin movimientos: avisa que no hay nada a la vista.</p>
    <div id="c-vacio"></div>
  </section>
  <section>
    <h2>Registro</h2>
    <div id="log"></div>
  </section>
</main>
`);
