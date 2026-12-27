// @contexto INDICE.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<main>
  <section>
    <h2>Filtro por turno y por tipo de movimiento</h2>
    <p class="nota">Los datos vienen del motor de navegador de DER (IndexedDB, con <code>localStorage</code> de respaldo). Cada movimiento lleva su turno y su tipo; los desplegables de arriba filtran las dos listas.</p>
    <div id="c-filtros"></div>
  </section>
  <section class="dos">
    <div>
      <h2>Tope del destino y un item bloqueado</h2>
      <div id="c-tope"></div>
    </div>
    <div>
      <h2>Sin botones ni cabeceras</h2>
      <div id="c-simple"></div>
    </div>
  </section>
  <section>
    <h2>Traspaso entre locales</h2>
    <p class="nota">Cada existencia lleva su local. El panel de origen muestra las del local de origen y el de destino las que ya estan en el de destino: al mover una existencia, cambia de local y se puede enviar el traspaso.</p>
    <div id="c-locales"></div>
  </section>
  <section>
    <h2>Registro</h2>
    <div id="log"></div>
  </section>
</main>
`);
