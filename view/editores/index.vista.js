// @contexto INDICE.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<main>
  <h1>Editores: los componentes que dejan editar</h1>
  <p class="sub">Un editor es un diagrama que además se puede modificar con el ratón. Recibe el mismo
  <code>payload</code> que el diagrama que monta y devuelve los cambios por eventos; el documento, quien lo
  monta decide dónde se guarda.</p>

  <h2>El editor de hoy</h2>
  <table>
    <thead>
      <tr><th>Tag</th><th>Qué hace</th><th>Doc</th><th>Ficha</th></tr>
    </thead>
    <tbody>
      <tr>
        <td><code>iswd-er-editor</code></td>
        <td>Editor visual del diagrama entidad-relación: monta <code>iswd-er-diagram</code> y añade
            selección, arrastre y conexión de entidades.</td>
        <td><a href="../../src/js/components/iswd/editores/iswd-er-editor.md">md</a></td>
        <td><a href="../../src/js/components/iswd/editores/iswd-er-editor.json">json</a></td>
      </tr>
    </tbody>
  </table>

  <h2>Dónde seguir</h2>
  <ul>
    <li><a href="../vistas/index.html">Vista <code>vistas</code></a>: los componentes que solo dibujan.</li>
    <li><a href="../estudio/index.html">Estudio</a>: el editor de ER dentro del editor de diagramas.</li>
    <li><a href="../demo/index.html">Galería de componentes</a>: el ejemplo vivo de cada componente.</li>
    <li><a href="../../docs/index.html">Documentación del repo</a>: el índice completo.</li>
  </ul>
  <p class="pie">El registro de estos tags vive en <code>VIEW_TAGS.editores</code> de
  <code>src/js/kit-tags.ts</code>.</p>
</main>
`);
