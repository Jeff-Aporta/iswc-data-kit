// @contexto INDICE.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
  <section>
    <h2>Diagramas (vista \`vistas\`)</h2>
    <p>Cada diagrama de la vista <code>vistas</code>, con su documento de ejemplo. La ficha completa de cada uno está en la <a href="../index.html">galería</a>.</p>
  </section>
  <section>
    <h3>&lt;iswd-flowchart&gt;</h3>
<iswd-flowchart open-on-click animation="flow">
            <script type="application/json">
              {
                "flowchart": {
                  "title": "Facturación electrónica",
                  "subtitle": "de la venta al acuse de la DIAN",
                  "direction": "TB",
                  "groups": [
                    { "id": "g-emision", "name": "Emisión", "hue": 239 },
                    { "id": "g-dian", "name": "DIAN", "hue": 199 },
                    { "id": "g-cierre", "name": "Cierre", "hue": 38 }
                  ],
                  "nodes": [
                    { "id": "a", "label": "Inicio", "shape": "stadium", "group": "g-emision" },
                    { "id": "b", "label": "Registrar venta", "group": "g-emision",
                      "desc": "Se arma el documento con el tercero y los ítems facturados." },
                    { "id": "c", "label": "¿Datos completos?", "shape": "diamond", "group": "g-emision" },
                    { "id": "d", "label": "Corregir datos", "group": "g-emision" },
                    { "id": "e", "label": "Generar XML y firmar", "group": "g-dian",
                      "desc": "Se construye el **XML UBL** y se aplica la firma digital del emisor." },
                    { "id": "f", "label": "Enviar a la DIAN", "group": "g-dian" },
                    { "id": "g", "label": "Almacenar CUFE", "shape": "cylinder", "group": "g-cierre" },
                    { "id": "h", "label": "Fin", "shape": "stadium", "group": "g-cierre" }
                  ],
                  "edges": [
                    { "from": "a", "to": "b" },
                    { "from": "b", "to": "c" },
                    { "from": "c", "to": "d", "label": "no" },
                    { "from": "d", "to": "b", "kind": "dashed" },
                    { "from": "c", "to": "e", "label": "sí" },
                    { "from": "e", "to": "f" },
                    { "from": "f", "to": "g" },
                    { "from": "g", "to": "h" }
                  ]
                }
              }
            </script>
          </iswd-flowchart>
  </section>
  <section>
    <h3>&lt;iswd-sequence-diagram&gt;</h3>
<iswd-sequence-diagram open-on-click>
            <script type="application/json">
              { "preset": "tk1437191" }
            </script>
          </iswd-sequence-diagram>
  </section>
  <section>
    <h3>&lt;iswd-diagram-lightbox&gt;</h3>
<div class="demo-bar">
            <span class="pill" aria-hidden="true">Demo</span>
            <iswc-select id="preset" label="Preset" value="tk1437191">
              <iswc-option value="tk1437191" label="Facturación electrónica"></iswc-option>
              <iswc-option value="tk1431662" label="Onboarding de cliente"></iswc-option>
            </iswc-select>
            <iswc-button id="openViewer" color="brand" variant="filled">
              Abrir el visor
              <iswc-icon slot="end" icon="mdi:arrow-right"></iswc-icon>
            </iswc-button>
          </div>
          <iswd-diagram-lightbox id="lb" kind="sequence"></iswd-diagram-lightbox>
  </section>
  <section>
    <h3>&lt;iswd-class-diagram&gt;</h3>
<iswd-class-diagram open-on-click>
            <script type="application/json">
              {
                "classDiagram": {
                  "title": "Dominio de facturación",
                  "direction": "TB",
                  "groups": [
                    { "id": "g-dominio", "name": "Dominio", "hue": 239 },
                    { "id": "g-terceros", "name": "Terceros", "hue": 199 }
                  ],
                  "classes": [
                    { "id": "Factura", "name": "Factura", "stereotype": "<<entity>>", "group": "g-dominio",
                      "attributes": ["+numero: string", "-total: number", "-fecha: date", "-cufe: string"],
                      "methods": ["+anular(): void", "+totalizar(): number"] },
                    { "id": "Item", "name": "ItemFactura", "group": "g-dominio",
                      "attributes": ["+cantidad: number", "-precio: number"],
                      "methods": ["+subtotal(): number"] },
                    { "id": "Pago", "name": "Pago", "group": "g-dominio",
                      "attributes": ["-valor: number"],
                      "methods": ["+registrar(): void"] },
                    { "id": "Cliente", "name": "Cliente", "stereotype": "<<entity>>", "group": "g-terceros",
                      "attributes": ["+nit: string", "+razonSocial: string"] },
                    { "id": "Tercero", "name": "Tercero", "group": "g-terceros",
                      "attributes": ["#id: string"] }
                  ],
                  "relations": [
                    { "from": "Factura", "to": "Item", "kind": "composition", "label": "1..*" },
                    { "from": "Factura", "to": "Cliente", "kind": "association", "label": "1" },
                    { "from": "Factura", "to": "Pago", "kind": "dependency" },
                    { "from": "Cliente", "to": "Tercero", "kind": "inheritance" }
                  ]
                }
              }
            </script>
          </iswd-class-diagram>
  </section>
  <section>
    <h3>&lt;iswd-state-diagram&gt;</h3>
<iswd-state-diagram open-on-click>
            <script type="application/json">
              {
                "stateDiagram": {
                  "title": "Ciclo de vida de la factura",
                  "direction": "TB",
                  "groups": [
                    { "id": "g-flujo", "name": "Flujo", "hue": 239 },
                    { "id": "g-cierre", "name": "Cierre", "hue": 38 }
                  ],
                  "states": [
                    { "id": "inicio", "kind": "start", "group": "g-flujo" },
                    { "id": "borrador", "label": "Borrador", "group": "g-flujo",
                      "desc": "Editable por el usuario; sin CUFE asignado." },
                    { "id": "decision", "label": "¿Datos válidos?", "kind": "choice", "group": "g-flujo" },
                    { "id": "emitida", "label": "Emitida", "group": "g-cierre",
                      "desc": "Enviada y aceptada por la **DIAN**." },
                    { "id": "anulada", "label": "Anulada", "group": "g-cierre" },
                    { "id": "fin", "kind": "end", "group": "g-cierre" }
                  ],
                  "transitions": [
                    { "from": "inicio", "to": "borrador" },
                    { "from": "borrador", "to": "decision", "label": "validar" },
                    { "from": "decision", "to": "borrador", "label": "no" },
                    { "from": "decision", "to": "emitida", "label": "sí" },
                    { "from": "emitida", "to": "anulada", "label": "anular" },
                    { "from": "anulada", "to": "fin" },
                    { "from": "emitida", "to": "fin" }
                  ]
                }
              }
            </script>
          </iswd-state-diagram>
  </section>
  <section>
    <h3>&lt;iswd-er-diagram&gt;</h3>
<iswd-er-diagram open-on-click>
            <script type="application/json">
              {
                "erDiagram": {
                  "title": "Facturación electrónica",
                  "direction": "LR",
                  "groups": [
                    { "id": "g1", "name": "Facturación", "hue": 199 },
                    { "id": "g2", "name": "Terceros", "hue": 239 }
                  ],
                  "entities": [
                    { "id": "FACTURA", "name": "FACTURA", "group": "g1",
                      "attributes": [
                        { "name": "id", "type": "int", "key": "PK" },
                        { "name": "cliente_id", "type": "int", "key": "FK" },
                        { "name": "fecha", "type": "date" },
                        { "name": "total", "type": "decimal" }
                      ] },
                    { "id": "ITEM", "name": "ITEM_FACTURA", "group": "g1",
                      "attributes": [
                        { "name": "id", "type": "int", "key": "PK" },
                        { "name": "factura_id", "type": "int", "key": "FK" },
                        { "name": "producto_id", "type": "int", "key": "FK" },
                        { "name": "cantidad", "type": "decimal" }
                      ] },
                    { "id": "CLIENTE", "name": "CLIENTE", "group": "g2",
                      "attributes": [
                        { "name": "id", "type": "int", "key": "PK" },
                        { "name": "nombre", "type": "varchar" }
                      ] },
                    { "id": "PRODUCTO", "name": "PRODUCTO", "group": "g2",
                      "attributes": [
                        { "name": "id", "type": "int", "key": "PK" },
                        { "name": "nombre", "type": "varchar" },
                        { "name": "precio", "type": "decimal" }
                      ] }
                  ],
                  "relations": [
                    { "from": "FACTURA", "to": "CLIENTE", "label": "pertenece a", "fromCard": "many", "toCard": "one", "identifying": true },
                    { "from": "FACTURA", "to": "ITEM", "label": "contiene", "fromCard": "one", "toCard": "many", "identifying": true },
                    { "from": "ITEM", "to": "PRODUCTO", "label": "referencia", "fromCard": "zeroOrOne", "toCard": "zeroOrMany", "identifying": false }
                  ]
                }
              }
            </script>
          </iswd-er-diagram>
  </section>
  <section>
    <h3>&lt;iswd-block-diagram&gt;</h3>
<iswd-block-diagram open-on-click>
            <script type="application/json">
              {
                "blockDiagram": {
                  "title": "Arquitectura de la plataforma",
                  "subtitle": "Tres capas: presentación, integración y persistencia",
                  "columns": 3,
                  "groups": [
                    { "id": "g1", "name": "Frontend", "hue": 239 },
                    { "id": "g2", "name": "Backend", "hue": 199 },
                    { "id": "g3", "name": "Datos", "hue": 160 }
                  ],
                  "blocks": [
                    { "id": "ui", "label": "Portal web", "group": "g1", "span": 2, "icon": "mdi:monitor" },
                    { "id": "app", "label": "App móvil", "group": "g1", "icon": "mdi:cellphone" },
                    { "id": "api", "label": "API", "group": "g2", "span": 3, "shape": "round", "icon": "mdi:api" },
                    { "id": "db", "label": "Base de datos", "group": "g3", "icon": "mdi:database" },
                    { "id": "cache", "label": "Caché", "group": "g3", "icon": "mdi:memory" },
                    { "id": "cola", "label": "Cola de eventos", "group": "g3", "icon": "mdi:tray-full" }
                  ],
                  "edges": [
                    { "from": "ui", "to": "api", "label": "HTTPS" },
                    { "from": "app", "to": "api", "label": "HTTPS" },
                    { "from": "api", "to": "db" },
                    { "from": "api", "to": "cache" },
                    { "from": "api", "to": "cola" }
                  ]
                }
              }
            </script>
          </iswd-block-diagram>
  </section>
  <section>
    <h3>&lt;iswd-component-diagram&gt;</h3>
<iswd-component-diagram min-gap="64" open-on-click>
  <script type="application/json">
    {
      "componentDiagram": {
        "title": "Servicio de voz",
        "packages": [
          { "id": "pkg-api", "label": "API", "hue": 210, "x": 36, "y": 56, "w": 540, "h": 220 }
        ],
        "components": [
          { "id": "gw", "label": "Gateway", "stereotype": "worker", "hue": 210, "x": 56, "y": 100, "w": 140, "h": 56 },
          { "id": "sess", "label": "Sesion", "stereotype": "module", "hue": 210, "x": 300, "y": 100, "w": 140, "h": 56 },
          { "id": "db", "label": "D1", "stereotype": "db", "hue": 150, "x": 300, "y": 188, "w": 140, "h": 50 }
        ],
        "links": [
          { "from": "gw", "to": "sess" },
          { "from": "sess", "to": "db" }
        ]
      }
    }
  </script>
</iswd-component-diagram>
  </section>
  <section>
    <h3>&lt;iswd-mindmap&gt;</h3>
<iswd-mindmap open-on-click>
            <script type="application/json">
              {
                "mindmap": {
                  "title": "Acme",
                  "layout": "radial",
                  "nodes": [
                    { "id": "root", "label": "Acme", "icon": "mdi:star", "hue": 210 },
                    { "id": "a", "parent": "root", "label": "Contabilidad", "hue": 239 },
                    { "id": "a1", "parent": "a", "label": "Plan de cuentas" },
                    { "id": "a2", "parent": "a", "label": "Comprobantes" },
                    { "id": "a3", "parent": "a", "label": "Estados financieros" },
                    { "id": "b", "parent": "root", "label": "Facturación", "hue": 199 },
                    { "id": "b1", "parent": "b", "label": "Electrónica DIAN" },
                    { "id": "b2", "parent": "b", "label": "Recurrente" },
                    { "id": "c", "parent": "root", "label": "Inventario", "hue": 38 },
                    { "id": "c1", "parent": "c", "label": "Bodegas" },
                    { "id": "c2", "parent": "c", "label": "Kardex" },
                    { "id": "d", "parent": "root", "label": "Nómina", "hue": 280 },
                    { "id": "d1", "parent": "d", "label": "Liquidación" },
                    { "id": "d2", "parent": "d", "label": "Seguridad social" }
                  ]
                }
              }
            </script>
          </iswd-mindmap>
  </section>
  <section>
    <h3>&lt;iswd-gantt&gt;</h3>
<iswd-gantt open-on-click>
            <script type="application/json">
              {
                "gantt": {
                  "title": "Cierre contable",
                  "groups": [
                    { "id": "g1", "name": "Preparación", "hue": 239 },
                    { "id": "g2", "name": "Revisión", "hue": 199 }
                  ],
                  "tasks": [
                    { "id": "t1", "label": "Conciliar bancos", "start": "2026-01-05", "duration": "3d", "group": "g1", "progress": 100 },
                    { "id": "t2", "label": "Depreciaciones", "start": "2026-01-08", "end": "2026-01-12", "group": "g1", "after": ["t1"], "progress": 60 },
                    { "id": "t3", "label": "Provisiones", "start": "2026-01-08", "duration": "5d", "group": "g1", "after": ["t1"] },
                    { "id": "t4", "label": "Revisión contador", "start": "2026-01-13", "duration": "4d", "group": "g2", "after": ["t2", "t3"] },
                    { "id": "m1", "label": "Cierre", "start": "2026-01-20", "milestone": true, "after": ["t4"] }
                  ]
                }
              }
            </script>
          </iswd-gantt>
  </section>
  <section>
    <h3>&lt;iswd-timeline&gt;</h3>
<iswd-timeline open-on-click>
            <script type="application/json">
              {
                "timeline": {
                  "title": "Hitos 2026",
                  "orientation": "horizontal",
                  "groups": [
                    { "id": "g1", "name": "Producto", "hue": 199 },
                    { "id": "g2", "name": "Cumplimiento", "hue": 38 }
                  ],
                  "events": [
                    { "id": "e1", "date": "2026-01-15", "label": "Kickoff", "group": "g1" },
                    { "id": "e2", "date": "2026-03-01", "label": "Lanzamiento beta", "group": "g1", "desc": "Primera versión abierta a un grupo piloto de contadores." },
                    { "id": "e3", "date": "2026-03-04", "label": "Hotfix", "group": "g1" },
                    { "id": "e4", "date": "2026-06-01", "label": "Cierre fiscal", "group": "g2" },
                    { "id": "e5", "date": "2026-09-15", "label": "Renovación DIAN", "group": "g2" }
                  ]
                }
              }
            </script>
          </iswd-timeline>
  </section>
  <section>
    <h3>&lt;iswd-org-chart&gt;</h3>
<iswd-org-chart id="buendia" open-on-click node-width="188">
            <script type="application/json">
              [
                { "id": "jab", "name": "José Arcadio Buendía", "title": "Fundador de Macondo", "parent": null, "detail": "Patriarca visionario, obsesionado con la alquimia y los inventos. Esposo de Úrsula Iguarán." },
                { "id": "jose-arcadio", "name": "José Arcadio", "title": "Primogénito", "parent": "jab", "detail": "Fuerza descomunal; parte con los gitanos y regresa tatuado. Esposo de Rebeca." },
                { "id": "coronel", "name": "Aureliano Buendía", "title": "Coronel · guerrero", "parent": "jab", "detail": "Lideró 32 alzamientos armados y los perdió todos. Engendró 17 hijos de guerra, todos llamados Aureliano." },
                { "id": "amaranta", "name": "Amaranta", "title": "Hija menor", "parent": "jab", "detail": "Teje su propia mortaja; nunca se casa. Arrastra el amor no correspondido de Pietro Crespi." },
                { "id": "arcadio", "name": "Arcadio", "title": "Hijo de José Arcadio y Pilar Ternera", "parent": "jose-arcadio", "detail": "Criado como hijo de la casa; gobierna Macondo con mano dura durante la guerra." },
                { "id": "aureliano-jose", "name": "Aureliano José", "title": "Hijo de guerra", "parent": "coronel", "detail": "Uno de los 17 Aurelianos; enamorado en secreto de su tía Amaranta." },
                { "id": "aureliano-triste", "name": "Aureliano Triste", "title": "Hijo de guerra", "parent": "coronel", "detail": "Funda la primera fábrica de hielo de Macondo." },
                { "id": "aureliano-centeno", "name": "Aureliano Centeno", "title": "Hijo de guerra", "parent": "coronel" },
                { "id": "aureliano-segundo", "name": "Aureliano Segundo", "title": "Gemelo · bonachón y fiestero", "parent": "arcadio", "detail": "Se casa con Fernanda del Carpio; ama en secreto a Petra Cotes." },
                { "id": "jose-arcadio-segundo", "name": "José Arcadio Segundo", "title": "Gemelo · introvertido", "parent": "arcadio", "detail": "Testigo de la masacre de las bananeras; se refugia leyendo los pergaminos de Melquíades." },
                { "id": "remedios-bella", "name": "Remedios, la bella", "title": "La más bella del mundo", "parent": "arcadio", "detail": "Su belleza es letal para quienes la aman; asciende al cielo envuelta en unas sábanas." },
                { "id": "meme", "name": "Renata Remedios «Meme»", "title": "Hija mayor", "parent": "aureliano-segundo", "detail": "Enviada a un convento tras enamorarse del mecánico Mauricio Babilonia." },
                { "id": "jose-arcadio-ultimo", "name": "José Arcadio", "title": "Hijo · educado en Roma", "parent": "aureliano-segundo", "detail": "Formado para ser Papa; regresa a Macondo sin vocación religiosa." },
                { "id": "amaranta-ursula", "name": "Amaranta Úrsula", "title": "Hija menor", "parent": "aureliano-segundo", "detail": "Vuelve de Bruselas con ideas modernas; se casa con Gastón." },
                { "id": "aureliano-babilonia", "name": "Aureliano Babilonia", "title": "El último Aureliano", "parent": "meme", "detail": "Descifra los pergaminos de Melquíades y descubre la profecía final de Macondo." },
                { "id": "final", "name": "El niño de la profecía", "title": "Cierra el linaje", "parent": "amaranta-ursula", "detail": "Nace con cola de cerdo; con su muerte se cumple la profecía de Melquíades y Macondo desaparece." }
              ]
            </script>
          </iswd-org-chart>
  </section>
  <section>
    <h3>&lt;iswd-sankey-diagram&gt;</h3>
<iswd-sankey-diagram open-on-click>
  <script type="application/json">
    {
      "sankey": {
        "title": "Reparto del esfuerzo del tiquete",
        "unit": "min",
        "groups": [
          { "id": "g-analisis", "name": "Análisis", "hue": 210 },
          { "id": "g-entrega", "name": "Entrega", "hue": 160 }
        ],
        "nodes": [
          { "id": "total", "label": "Tiquete", "hue": 210 },
          { "id": "redaccion", "label": "Redacción", "group": "g-analisis", "hue": 239 },
          { "id": "codigo", "label": "Código", "group": "g-entrega", "hue": 160 },
          { "id": "pruebas", "label": "Pruebas", "group": "g-entrega", "hue": 38 },
          { "id": "cierre", "label": "Cierre y evidencia", "hue": 280 }
        ],
        "links": [
          { "from": "total", "to": "redaccion", "value": 38 },
          { "from": "total", "to": "codigo", "value": 25 },
          { "from": "total", "to": "pruebas", "value": 20 },
          { "from": "redaccion", "to": "cierre", "value": 10 },
          { "from": "codigo", "to": "cierre", "value": 8 }
        ]
      }
    }
  </script>
</iswd-sankey-diagram>
  </section>
  <section>
    <h3>&lt;iswd-quadrant-chart&gt;</h3>
<iswd-quadrant-chart open-on-click>
  <script type="application/json">
    {
      "quadrant": {
        "title": "Modelos por etapa",
        "xAxis": { "left": "Menor costo", "right": "Mayor costo" },
        "yAxis": { "bottom": "Menor calidad", "top": "Mayor calidad" },
        "quadrants": {
          "topLeft": "Elegir",
          "topRight": "Justificar",
          "bottomLeft": "Descartar",
          "bottomRight": "Evitar"
        },
        "groups": [
          { "id": "g-chat", "name": "Conversación", "hue": 210 },
          { "id": "g-ops", "name": "Operativo", "hue": 160 }
        ],
        "points": [
          { "id": "p1", "label": "Modelo rápido", "x": 0.24, "y": 0.72, "group": "g-ops" },
          { "id": "p2", "label": "Modelo razonador", "x": 0.78, "y": 0.86, "group": "g-chat" },
          { "id": "p3", "label": "Modelo mínimo", "x": 0.18, "y": 0.3, "group": "g-ops" },
          { "id": "p4", "label": "Modelo heredado", "x": 0.66, "y": 0.28, "group": "g-chat" }
        ]
      }
    }
  </script>
</iswd-quadrant-chart>
  </section>
  <section>
    <h3>&lt;iswd-venn-diagram&gt;</h3>
<iswd-venn-diagram open-on-click>
  <script type="application/json">
    {
      "venn": {
        "title": "Alcance del tiquete",
        "sets": [
          { "id": "pedido", "label": "Lo pedido", "hue": 210 },
          { "id": "entregado", "label": "Lo entregado", "hue": 160 }
        ],
        "regions": [
          { "sets": ["pedido"], "label": "Pendiente", "value": 2 },
          { "sets": ["entregado"], "label": "Extra", "value": 1 },
          { "sets": ["pedido", "entregado"], "label": "Cumplido", "value": 7 }
        ]
      }
    }
  </script>
</iswd-venn-diagram>
  </section>
  <section>
    <h3>&lt;iswd-use-case-diagram&gt;</h3>
<iswd-use-case-diagram open-on-click>
  <script type="application/json">
    {
      "useCase": {
        "title": "Alcance del especialista de QA",
        "system": { "name": "Portal de pruebas" },
        "actors": [
          { "id": "qa", "label": "Especialista QA", "side": "left", "hue": 210 },
          { "id": "admin", "label": "Ingeniería", "side": "right", "hue": 160 },
          { "id": "ia", "label": "Proveedor IA", "side": "right", "external": true }
        ],
        "cases": [
          { "id": "chat", "label": "Conversar con el asistente" },
          { "id": "calificar", "label": "Calificar respuesta" },
          { "id": "prompts", "label": "Editar prompts", "hue": 160 }
        ],
        "links": [
          { "from": "qa", "to": "chat" },
          { "from": "qa", "to": "calificar" },
          { "from": "calificar", "to": "chat", "kind": "extend" },
          { "from": "chat", "to": "ia", "kind": "include", "label": "consulta" },
          { "from": "admin", "to": "prompts" }
        ]
      }
    }
  </script>
</iswd-use-case-diagram>
  </section>
  <section>
    <h3>&lt;iswd-swimlane-diagram&gt;</h3>
<iswd-swimlane-diagram open-on-click>
  <script type="application/json">
    {
      "swimlane": {
        "title": "Publicación de instrucciones",
        "lanes": [
          { "id": "negocio", "name": "Área solicitante", "hue": 210 },
          { "id": "ing", "name": "Ingeniería", "hue": 160 },
          { "id": "bd", "name": "Base de datos", "hue": 38 }
        ],
        "steps": [
          { "id": "pide", "lane": "negocio", "label": "Solicita ajuste", "kind": "start" },
          { "id": "redacta", "lane": "ing", "label": "Redacta catálogo" },
          { "id": "revisa", "lane": "negocio", "label": "¿Aprueba?", "kind": "decision" },
          { "id": "merge", "lane": "bd", "label": "MERGE idempotente" },
          { "id": "verifica", "lane": "ing", "label": "Verifica conteo" },
          { "id": "cierra", "lane": "negocio", "label": "Cierra tiquete", "kind": "end" }
        ],
        "links": [
          { "from": "pide", "to": "redacta" },
          { "from": "redacta", "to": "revisa" },
          { "from": "revisa", "to": "merge", "label": "sí" },
          { "from": "revisa", "to": "redacta", "label": "ajustes" },
          { "from": "merge", "to": "verifica" },
          { "from": "verifica", "to": "cierra" }
        ]
      }
    }
  </script>
</iswd-swimlane-diagram>
  </section>
  <section>
    <h3>&lt;iswd-journey-map&gt;</h3>
<iswd-journey-map open-on-click>
  <script type="application/json">
    {
      "journey": {
        "title": "Recorrido de una nota de voz",
        "phases": [
          { "id": "entrada", "name": "Entrada", "hue": 210 },
          { "id": "proceso", "name": "Proceso", "hue": 160 },
          { "id": "salida", "name": "Salida", "hue": 38 }
        ],
        "steps": [
          { "id": "graba", "phase": "entrada", "label": "Graba la nota", "score": 5, "actor": "Usuario" },
          { "id": "sube", "phase": "entrada", "label": "Sube el audio", "score": 4, "actor": "App" },
          { "id": "transcribe", "phase": "proceso", "label": "Transcribe", "score": 3, "actor": "Servicio" },
          { "id": "clasifica", "phase": "proceso", "label": "Clasifica", "score": 2, "actor": "Servicio" },
          { "id": "responde", "phase": "salida", "label": "Responde", "score": 4, "actor": "Asistente" }
        ]
      }
    }
  </script>
</iswd-journey-map>
  </section>
`);
