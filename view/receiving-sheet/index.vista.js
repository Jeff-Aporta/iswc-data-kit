// @contexto INDICE.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<main>
  <section>
    <h1>Ingreso de mercadería · <code>iswc-receiving-sheet</code></h1>
    <p class="nota">Los datos vienen del motor de navegador de DER (IndexedDB, con <code>localStorage</code> de respaldo): las líneas de la factura, las bodegas y las existencias. Elige la bodega de cada línea, escribe la cantidad y pulsa <strong>Asignar</strong>; al registrar el ingreso, el stock de cada bodega se guarda en la base de datos.</p>
  </section>
  <section>
    <h2>El ingreso</h2>
    <div id="c-ingreso"></div>
  </section>
  <section>
    <h2>Factura sin líneas</h2>
    <p class="nota">El estado vacío: la factura no trae líneas y el componente lo dice.</p>
    <div id="c-vacio"></div>
  </section>
  <section>
    <h2>Registro</h2>
    <div id="log"></div>
  </section>
</main>
`);
