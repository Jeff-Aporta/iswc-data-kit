// @contexto INDICE.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<main>
  <h1>Estudio de diagramas</h1>
  <p class="sub">El estudio abre cualquier diagrama por enlace: el tipo (<code>kind</code>) y el documento
  (<code>json</code>, en base64url) van en la dirección. Hay dos modos, y los dos comparten ese contrato.</p>

  <h2>Los dos modos</h2>
  <ul class="modos">
    <li>
      <strong><a href="../demo/estudio/view.html">Visor</a> (<code>view.html</code>)</strong>
      Abre el diagrama y no lo deja editar. Es lo que se comparte por enlace.
    </li>
    <li>
      <strong><a href="../demo/estudio/edit.html">Editor</a> (<code>edit.html</code>)</strong>
      Abre el diagrama, edita el JSON en vivo y comparte un enlace nuevo del resultado.
    </li>
  </ul>

  <h2>Los diecisiete diagramas</h2>
  <p class="pie">El <code>kind</code> es el valor de la primera columna; el tag es el componente que dibuja.</p>
  <table>
    <thead>
      <tr><th>Kind</th><th>Diagrama</th><th>Tag</th><th>Doc</th></tr>
    </thead>
    <tbody>
      <tr><td><code>flowchart</code></td><td>Flujo</td><td><code>iswd-flowchart</code></td><td><a href="../../src/js/components/iswd/vistas/iswd-flowchart.md">md</a></td></tr>
      <tr><td><code>sequence</code></td><td>Secuencia</td><td><code>iswd-sequence-diagram</code></td><td><a href="../../src/js/components/iswd/vistas/iswd-sequence-diagram.md">md</a></td></tr>
      <tr><td><code>class</code></td><td>Clases</td><td><code>iswd-class-diagram</code></td><td><a href="../../src/js/components/iswd/vistas/iswd-class-diagram.md">md</a></td></tr>
      <tr><td><code>state</code></td><td>Estados</td><td><code>iswd-state-diagram</code></td><td><a href="../../src/js/components/iswd/vistas/iswd-state-diagram.md">md</a></td></tr>
      <tr><td><code>er</code></td><td>Entidad-relación</td><td><code>iswd-er-diagram</code></td><td><a href="../../src/js/components/iswd/vistas/iswd-er-diagram.md">md</a></td></tr>
      <tr><td><code>block</code></td><td>Bloques</td><td><code>iswd-block-diagram</code></td><td><a href="../../src/js/components/iswd/vistas/iswd-block-diagram.md">md</a></td></tr>
      <tr><td><code>component</code></td><td>Componentes</td><td><code>iswd-component-diagram</code></td><td><a href="../../src/js/components/iswd/vistas/iswd-component-diagram.md">md</a></td></tr>
      <tr><td><code>mindmap</code></td><td>Mapa mental</td><td><code>iswd-mindmap</code></td><td><a href="../../src/js/components/iswd/vistas/iswd-mindmap.md">md</a></td></tr>
      <tr><td><code>gantt</code></td><td>Gantt</td><td><code>iswd-gantt</code></td><td><a href="../../src/js/components/iswd/vistas/iswd-gantt.md">md</a></td></tr>
      <tr><td><code>timeline</code></td><td>Línea de tiempo</td><td><code>iswd-timeline</code></td><td><a href="../../src/js/components/iswd/vistas/iswd-timeline.md">md</a></td></tr>
      <tr><td><code>org-chart</code></td><td>Organigrama</td><td><code>iswd-org-chart</code></td><td><a href="../../src/js/components/iswd/vistas/iswd-org-chart.md">md</a></td></tr>
      <tr><td><code>sankey</code></td><td>Sankey</td><td><code>iswd-sankey-diagram</code></td><td><a href="../../src/js/components/iswd/vistas/iswd-sankey-diagram.md">md</a></td></tr>
      <tr><td><code>quadrant</code></td><td>Cuadrantes</td><td><code>iswd-quadrant-chart</code></td><td><a href="../../src/js/components/iswd/vistas/iswd-quadrant-chart.md">md</a></td></tr>
      <tr><td><code>venn</code></td><td>Venn</td><td><code>iswd-venn-diagram</code></td><td><a href="../../src/js/components/iswd/vistas/iswd-venn-diagram.md">md</a></td></tr>
      <tr><td><code>usecase</code></td><td>Casos de uso</td><td><code>iswd-use-case-diagram</code></td><td><a href="../../src/js/components/iswd/vistas/iswd-use-case-diagram.md">md</a></td></tr>
      <tr><td><code>swimlane</code></td><td>Carriles</td><td><code>iswd-swimlane-diagram</code></td><td><a href="../../src/js/components/iswd/vistas/iswd-swimlane-diagram.md">md</a></td></tr>
      <tr><td><code>journey</code></td><td>Recorrido</td><td><code>iswd-journey-map</code></td><td><a href="../../src/js/components/iswd/vistas/iswd-journey-map.md">md</a></td></tr>
    </tbody>
  </table>

  <h2>Dónde seguir</h2>
  <ul>
    <li><a href="../demo/index.html">Galería de componentes</a>: el ejemplo vivo de cada diagrama.</li>
    <li><a href="../vistas/index.html">Vista <code>vistas</code></a>: los componentes que dibujan.</li>
    <li><a href="../editores/index.html">Vista <code>editores</code></a>: los que además dejan editar.</li>
    <li><a href="../../docs/index.html">Documentación del repo</a>: el índice completo.</li>
  </ul>
</main>
`);
