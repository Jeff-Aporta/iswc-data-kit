// @contexto INDICE.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header class="cabecera">
  <div class="marca">
    <span class="logo" aria-hidden="true">🍽️</span>
    <div>
      <h1>Pedidos</h1>
      <p class="sub">Tablero de flujo · la demo guarda todo en este navegador por 15 minutos (con el motor de DER)</p>
    </div>
  </div>
  <div class="pedido" id="info-pedido"></div>
  <div class="controles">
    <label class="domicilio"><iswc-switch id="sw-domicilio" checked size="small"></iswc-switch><span>A domicilio</span></label>
    <iswc-button id="btn-avisos" variant="soft" color="warning" size="small" title="Recibir avisos del sistema aunque la pestaña no esté a la vista"><iswc-icon slot="start" name="mdi:bell-ring-outline"></iswc-icon>Activar avisos</iswc-button>
    <iswc-button id="btn-detalle" variant="outlined" color="neutral" size="small"><iswc-icon slot="start" name="mdi:chart-timeline-variant"></iswc-icon>Detalle</iswc-button>
    <iswc-button id="btn-nuevo" color="brand" size="small"><iswc-icon slot="start" name="mdi:plus"></iswc-icon>Nuevo pedido</iswc-button>
  </div>
</header>

<main>
  <iswc-kanban id="tablero" toolbar next-button rejectable cancelable variant="accent" layout="row" select-all-key="a">
    <iswc-kanban-column stage="pendiente" title="Pendiente" accent="#3b82f6" sla="30" reminder="12" next-label="Atendido" step-dialog="confirm"></iswc-kanban-column>
    <iswc-kanban-column stage="preparacion" title="En preparación" ungroup accent="#f59e0b" sla="60" warn="0.7" overdue-repeat="90" next-label="Listo" step-dialog="confirm"></iswc-kanban-column>
    <iswc-kanban-column stage="listo" title="Listo" accent="#14b8a6" sla="30" next-label="Al repartidor" step-dialog="confirm"></iswc-kanban-column>
    <iswc-kanban-column stage="esperando" title="Esperando repartidor" accent="#a855f7" sla="60" requires-group next-label="Recogido" step-dialog="confirm"></iswc-kanban-column>
    <iswc-kanban-column stage="entregando" title="Entregando" accent="#6366f1" sla="60" no-alerts next-label="Entregado" step-dialog="confirm"></iswc-kanban-column>
    <iswc-kanban-column stage="entregado" title="Entregado" accent="#22c55e" step-dialog="evidence"></iswc-kanban-column>
  </iswc-kanban>
</main>
`);
