// @contexto INDICE.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<main>
  <h1>Pruebas de los componentes · iswc-data-kit</h1>
  <ul>
    <li>
      <a href="stat-group/index.html"><code>iswc-stat-group</code> + <code>iswc-stat</code></a>
      <p>El grupo con filtro activo y comparación contra el periodo anterior, los esqueletos mientras carga, la variante sin comparación y las variantes del indicador.</p>
    </li>
    <li>
      <a href="transfer/index.html"><code>iswc-transfer</code> + <code>iswc-transfer-item</code></a>
      <p>El traspaso con los filtros por turno y por tipo de movimiento, y el traspaso entre locales (origen y destino en locales distintos).</p>
    </li>
    <li>
      <a href="kanban/index.html"><code>iswc-kanban</code> + <code>iswc-kanban-card</code></a>
      <p>La comanda del tablero: los ítems con su nota de cocción y el bloqueo por grupo.</p>
    </li>
    <li>
      <a href="recipe-editor/index.html"><code>iswc-recipe-editor</code></a>
      <p>El escandallo de la receta: los insumos, el rendimiento, el costo y el margen del plato.</p>
    </li>
    <li>
      <a href="unit-converter/index.html"><code>iswc-unit-converter</code></a>
      <p>El convertidor de unidades: el escandallo de la receta con su rendimiento, un insumo liquido, la conversión sin receta y el insumo sin unidades.</p>
      <a href="purchase-order/index.html"><code>iswc-purchase-order</code></a>
      <p>La orden de compra: el proveedor, las lineas con sus cantidades, el total y la lista de las ordenes guardadas.</p>
      <a href="warehouse-tree/index.html"><code>iswc-warehouse-tree</code></a>
      <p>El arbol de bodegas: la jerarquia, las existencias de cada bodega y el traspaso entre bodegas.</p>
    </li>
    <li>
      <a href="trace-log/index.html"><code>iswc-trace-log</code></a>
      <p>La bitácora de webhooks: el estado HTTP de cada llamada, su carga útil y su resultado.</p>
    </li>
    <li>
      <a href="report-filters/index.html"><code>iswc-report-filters</code></a>
      <p>La barra de filtros de los reportes: el rango, el local, el canal, el usuario y el turno, y el conjunto de filtros aplicados.</p>
    </li>
    <li>
      <a href="export-bar/index.html"><code>iswc-export-bar</code></a>
      <p>La barra que exporta el conjunto filtrado a CSV y a Excel, con el estado de la descarga.</p>
    </li>
    <li>
      <a href="bulk-clone-progress/index.html"><code>iswc-bulk-clone-progress</code></a>
      <p>El progreso de la clonación masiva entre locales: la clonación en curso con su avance y el historial con su estado.</p>
    </li>
    <li>

      <a href="stock-count/index.html"><code>iswc-stock-count</code></a>
      <p>La toma de inventario: el conteo por insumo, la diferencia con la existencia y el ajuste que la corrige.</p>
    </li>
    <li>
      <a href="audit-trail/index.html"><code>iswc-audit-trail</code></a>
      <p>La trazabilidad de los movimientos: quién los hizo, cuándo, qué cambió y desde qué local, con los filtros por local, por usuario y por acción.</p>
    </li>
    <li>
      <a href="stock-level/index.html"><code>iswc-stock-level</code></a>
      <p>El nivel de stock de un insumo: la cantidad, el mínimo, el aviso y la unidad de medida, con su estado (bajo, en alerta o correcto).</p>

      <a href="kpi-dashboard/index.html"><code>iswc-kpi-dashboard</code></a>
      <p>El tablero de indicadores: la variación contra el periodo anterior y el gráfico de cada indicador, con el filtro activo y los esqueletos.</p>

      <a href="permission-matrix/index.html"><code>iswc-permission-matrix</code></a>
      <p>La matriz de roles por permiso: la celda editable, el cambio guardado en la base de datos del navegador y la fila de auditoria.</p>
    </li>
    <li>
      <a href="receiving-sheet/index.html"><code>iswc-receiving-sheet</code></a>
      <p>El ingreso de mercadería: el reparto de las líneas de la factura entre bodegas y el stock que queda en cada una.</p>
    </li>
  </ul>
</main>
<script type="application/json" data-iswc-plugin>
  [
    {"usuario":"Jeff-Aporta","repo":"iswc-ui-kit","sha":"8cdf3a5a3a478d5156c5b2e26bdea8d8c4b8ad71","tipo":"componentes","tags":["iswc-palette-selector","iswc-theme-toggle"]}
  ]
</script>
`);
