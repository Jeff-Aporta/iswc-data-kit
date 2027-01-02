// @contexto INDICE.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<main>
  <h1>iswc-stat-group · comparación contra el periodo anterior y filtro activo</h1>

  <section>
    <h2>Con filtro y con periodo anterior</h2>
    <div class="controles">
      <label for="filtro">Filtro activo</label>
      <select id="filtro">
        <option value="centro">Local: Centro</option>
        <option value="norte">Local: Norte</option>
      </select>
    </div>
    <iswc-stat-group id="grupo"></iswc-stat-group>
  </section>

  <section>
    <h2>Esqueletos (los datos aún no llegan)</h2>
    <iswc-stat-group id="cargando"></iswc-stat-group>
  </section>

  <section>
    <h2>Sin comparación</h2>
    <iswc-stat-group id="sinc"></iswc-stat-group>
  </section>

  <section>
    <h2>iswc-stat · variantes</h2>
    <div class="fila">
      <iswc-stat label="Ventas brutas" value="$ 31.780.000" previous-value="$ 28.000.000" previous-label="noviembre 2026" trend="+13,5 %" icon="mdi:trending-up" color="success"></iswc-stat>
      <iswc-stat label="Descuentos" value="$ 1.270.000" previous-value="$ 1.500.000" previous-label="noviembre 2026" trend="-15,3 %" icon="mdi:percent" color="warning"></iswc-stat>
      <iswc-stat label="Margen" value="32,4 %" previous-value="30,1 %" previous-label="noviembre 2026" trend="+7,6 %" color="brand"></iswc-stat>
      <iswc-stat label="Sin periodo anterior" value="$ 4.120.000" helper="dato suelto" color="neutral"></iswc-stat>
      <iswc-stat label="Con slot"><span slot="value">$ 9.900.000</span></iswc-stat>
    </div>
  </section>
</main>
<script type="application/json" data-iswc-plugin>
  [
    {"usuario":"Jeff-Aporta","repo":"iswc-ui-kit","sha":"8cdf3a5a3a478d5156c5b2e26bdea8d8c4b8ad71","tipo":"componentes","tags":["iswc-palette-selector","iswc-progress-bar","iswc-theme-toggle"]}
  ]
</script>
`);
