// @contexto INDICE.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<main>
  <h1>Vistas: los componentes que dibujan</h1>
  <p class="sub">Cada diagrama es un tag <code>iswd-*</code> que recibe el diagrama como <code>payload</code>
  (el JSON) y pinta un SVG. Estos dieciocho componentes se publican en
  <code>dist/cdn/js/components/iswd/vistas/</code> y los carga cualquier app con el plugin.</p>

  <h2>Los diecisiete diagramas</h2>
  <table>
    <thead>
      <tr><th>Tag</th><th>Qué dibuja</th><th>Doc</th><th>Ficha</th></tr>
    </thead>
    <tbody>
      <tr><td><code>iswd-flowchart</code></td><td>Flujo</td><td><a href="../../src/js/components/iswd/vistas/iswd-flowchart.md">md</a></td><td><a href="../../src/js/components/iswd/vistas/iswd-flowchart.json">json</a></td></tr>
      <tr><td><code>iswd-sequence-diagram</code></td><td>Secuencia</td><td><a href="../../src/js/components/iswd/vistas/iswd-sequence-diagram.md">md</a></td><td><a href="../../src/js/components/iswd/vistas/iswd-sequence-diagram.json">json</a></td></tr>
      <tr><td><code>iswd-class-diagram</code></td><td>Clases UML</td><td><a href="../../src/js/components/iswd/vistas/iswd-class-diagram.md">md</a></td><td><a href="../../src/js/components/iswd/vistas/iswd-class-diagram.json">json</a></td></tr>
      <tr><td><code>iswd-state-diagram</code></td><td>Estados</td><td><a href="../../src/js/components/iswd/vistas/iswd-state-diagram.md">md</a></td><td><a href="../../src/js/components/iswd/vistas/iswd-state-diagram.json">json</a></td></tr>
      <tr><td><code>iswd-er-diagram</code></td><td>Entidad-relación</td><td><a href="../../src/js/components/iswd/vistas/iswd-er-diagram.md">md</a></td><td><a href="../../src/js/components/iswd/vistas/iswd-er-diagram.json">json</a></td></tr>
      <tr><td><code>iswd-block-diagram</code></td><td>Bloques</td><td><a href="../../src/js/components/iswd/vistas/iswd-block-diagram.md">md</a></td><td><a href="../../src/js/components/iswd/vistas/iswd-block-diagram.json">json</a></td></tr>
      <tr><td><code>iswd-component-diagram</code></td><td>Componentes UML</td><td><a href="../../src/js/components/iswd/vistas/iswd-component-diagram.md">md</a></td><td><a href="../../src/js/components/iswd/vistas/iswd-component-diagram.json">json</a></td></tr>
      <tr><td><code>iswd-mindmap</code></td><td>Mapa mental</td><td><a href="../../src/js/components/iswd/vistas/iswd-mindmap.md">md</a></td><td><a href="../../src/js/components/iswd/vistas/iswd-mindmap.json">json</a></td></tr>
      <tr><td><code>iswd-gantt</code></td><td>Gantt</td><td><a href="../../src/js/components/iswd/vistas/iswd-gantt.md">md</a></td><td><a href="../../src/js/components/iswd/vistas/iswd-gantt.json">json</a></td></tr>
      <tr><td><code>iswd-timeline</code></td><td>Línea de tiempo</td><td><a href="../../src/js/components/iswd/vistas/iswd-timeline.md">md</a></td><td><a href="../../src/js/components/iswd/vistas/iswd-timeline.json">json</a></td></tr>
      <tr><td><code>iswd-org-chart</code></td><td>Organigrama</td><td><a href="../../src/js/components/iswd/vistas/iswd-org-chart.md">md</a></td><td><a href="../../src/js/components/iswd/vistas/iswd-org-chart.json">json</a></td></tr>
      <tr><td><code>iswd-sankey-diagram</code></td><td>Sankey</td><td><a href="../../src/js/components/iswd/vistas/iswd-sankey-diagram.md">md</a></td><td><a href="../../src/js/components/iswd/vistas/iswd-sankey-diagram.json">json</a></td></tr>
      <tr><td><code>iswd-quadrant-chart</code></td><td>Cuadrantes (2×2)</td><td><a href="../../src/js/components/iswd/vistas/iswd-quadrant-chart.md">md</a></td><td><a href="../../src/js/components/iswd/vistas/iswd-quadrant-chart.json">json</a></td></tr>
      <tr><td><code>iswd-venn-diagram</code></td><td>Venn</td><td><a href="../../src/js/components/iswd/vistas/iswd-venn-diagram.md">md</a></td><td><a href="../../src/js/components/iswd/vistas/iswd-venn-diagram.json">json</a></td></tr>
      <tr><td><code>iswd-use-case-diagram</code></td><td>Casos de uso UML</td><td><a href="../../src/js/components/iswd/vistas/iswd-use-case-diagram.md">md</a></td><td><a href="../../src/js/components/iswd/vistas/iswd-use-case-diagram.json">json</a></td></tr>
      <tr><td><code>iswd-swimlane-diagram</code></td><td>Carriles</td><td><a href="../../src/js/components/iswd/vistas/iswd-swimlane-diagram.md">md</a></td><td><a href="../../src/js/components/iswd/vistas/iswd-swimlane-diagram.json">json</a></td></tr>
      <tr><td><code>iswd-journey-map</code></td><td>Mapa de recorrido</td><td><a href="../../src/js/components/iswd/vistas/iswd-journey-map.md">md</a></td><td><a href="../../src/js/components/iswd/vistas/iswd-journey-map.json">json</a></td></tr>
    </tbody>
  </table>

  <h2>El visor</h2>
  <p><code>iswd-diagram-lightbox</code> abre un diagrama a pantalla completa: es el único componente de esta
  vista que no dibuja un diagrama propio.
  <a href="../../src/js/components/iswd/vistas/iswd-diagram-lightbox.md">md</a> ·
  <a href="../../src/js/components/iswd/vistas/iswd-diagram-lightbox.json">json</a></p>

  <h2>Dónde seguir</h2>
  <ul>
    <li><a href="../demo/index.html">Galería de componentes</a>: el ejemplo vivo de cada diagrama.</li>
    <li><a href="../estudio/index.html">Estudio</a>: abrir un diagrama por enlace.</li>
    <li><a href="../editores/index.html">Editores</a>: los componentes que además dejan editar.</li>
    <li><a href="../../docs/index.html">Documentación del repo</a>: el índice completo.</li>
  </ul>
  <p class="pie">El registro de estos tags vive en <code>VIEW_TAGS.vistas</code> de
  <code>src/js/kit-tags.ts</code>; los contratos, en <code>src/js/consts/schemas/</code>.</p>
</main>
`);
