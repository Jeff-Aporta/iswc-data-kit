// @contexto INDICE.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<main>
  <h1>Prueba de iswc-purchase-order</h1>
  <section>
    <h2>La orden de compra y la lista de las ordenes guardadas</h2>
    <p class="nota">Los datos vienen del motor de navegador de DER (IndexedDB, con <code>localStorage</code> de respaldo): los proveedores, las ordenes y sus lineas. Se arma la orden (el proveedor, las lineas con sus cantidades y el total) y al guardar se escribe en la base de datos y vuelve a pintar la lista.</p>
    <div id="c-orden"></div>
  </section>
  <section>
    <h2>Registro</h2>
    <div id="log"></div>
  </section>
</main>
`);
