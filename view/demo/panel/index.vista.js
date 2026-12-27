// @contexto INDICE.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<section>
  <h2>Panel con la prop \`datos\`</h2>
  <iswdt-panel id="con-prop"></iswdt-panel>
</section>
<section>
  <h2>Panel con el JSON hijo</h2>
  <iswdt-panel id="con-json">
    <script type="application/json">
      {
        "titulo": "Panel de ventas · Q4",
        "kpis": [
          { "id": "ingresos", "label": "Ingresos", "value": "1.249.000", "helper": "vs. trimestre anterior", "trend": "+12,5 %", "trendDirection": "up" },
          { "id": "pedidos", "label": "Pedidos", "value": "3.842", "helper": "310 al dia", "trend": "+4,1 %", "trendDirection": "up" }
        ],
        "columnas": [
          { "field": "cliente", "headerName": "Cliente", "type": "string" },
          { "field": "importe", "headerName": "Importe", "type": "number", "align": "right" }
        ],
        "filas": [
          { "cliente": "Talleres Norte", "importe": 12400 },
          { "cliente": "Distribuciones Sur", "importe": 8650 }
        ],
        "meta": [
          { "title": "Informe", "rows": [{ "label": "Periodo", "value": "octubre - diciembre" }] }
        ]
      }
    </script>
  </iswdt-panel>
</section>
`);
