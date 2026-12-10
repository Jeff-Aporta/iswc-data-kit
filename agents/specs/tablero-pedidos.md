# Tablero de flujo (iswc-kanban) y demo «Pedidos de restaurante»

> Alcance: lo que el tablero transversal ofrece para flujos con etapas, tiempos, notas, rechazos,
> agrupación y entrega; la demo de restaurante que lo ejercita con almacenamiento local de DER;
> los efectos de alerta del kit base y el modo mapa con ruta de iswc-maps. No cubre backend real.

## 1. Propósito (WHAT)

Un tablero de etapas que cualquier app adapta a su flujo (pedidos, tiquetes, producción) sin
reescribir UI: el consumidor define las etapas, sus tiempos y qué pasa al cambiar de etapa; el
tablero muestra tiempos, alertas, notas y métricas, y avisa por eventos todo lo que hay que guardar.

## 2. Requisitos WHAT

### Selección y arrastre
- [W-KB-01] La selección no se pierde al arrastrar tarjetas dentro del tablero ni al cambiar de pestaña o ventana; sí al hacer clic fuera, en el fondo, con Esc o al pasar el foco a otro control de la página.
- [W-KB-02] Al arrastrar una tarjeta seleccionada con otras seleccionadas, el fantasma muestra todo el lote junto, desvanecido arriba y abajo.

### Etapas y avance
- [W-KB-03] El tablero conoce el orden de etapas (mapa de ruta). Cada tarjeta puede mostrar un botón estándar «siguiente» (solo ícono) que la lleva a la etapa que sigue; la última etapa no lo muestra.
- [W-KB-04] Las tarjetas tienen zona de acciones vacía por defecto; el consumidor agrega botones propios.
- [W-KB-05] Antes de cambiar de etapa (botón o arrastre) el consumidor puede intervenir: confirmar, pedir un formulario, cancelar. Si cancela, la tarjeta no se mueve.
- [W-KB-06] Por defecto, cada avance abre un diálogo continuar/cancelar con nota opcional y adjuntos opcionales (elegir o pegar imágenes). La nota queda en la historia de esa unidad.
- [W-KB-07] Una etapa puede exigir que todas las unidades de un grupo estén en una etapa previa para entrar (p. ej. «esperando repartidor» solo cuando todos los platos están listos). Al entrar, el grupo pasa a ser una sola unidad; las notas siguen siendo por unidad.

### Tiempos y alertas
- [W-KB-08] Cada etapa tiene un tiempo de atención; cada tarjeta puede tener su propio estimado (p. ej. preparación por plato).
- [W-KB-09] La tarjeta muestra cronómetro, tiempo restante y una barra de progreso que se agota.
- [W-KB-10] Al vencerse, la tarjeta pasa a alerta clara: pulso que titila hacia rojo (sin radar); antes de vencer (umbral), aviso naranja. Las etapas con factores externos (reparto) muestran el tiempo pero no alertan. Mientras siga vencida, el aviso de retraso se repite (en la demo, cada 90 s en preparación).
- [W-KB-11] En la etapa inicial, si hay pendientes sin atender, el tablero emite un recordatorio periódico para que la app notifique a los administradores.
- [W-KB-12] Se registra por tarjeta el tiempo usado en cada etapa, el estimado total (suma de etapas) y el real; las métricas se pueden consultar.

### Notas y rechazos
- [W-KB-13] Una tarjeta con nota muestra una sola línea en marquesina; al hacer clic se abre el diálogo de detalle en la pestaña «Notas», con las notas de todas las tarjetas que tienen.
- [W-KB-14] Una tarjeta puede rechazarse (por el cliente o el administrador) con motivo y nota. Los rechazados se listan en una franja inferior en fila, con su motivo en marquesina; al abrirla, el diálogo de detalle abre en «Rechazos».
- [W-KB-15] El diálogo de detalle tiene pestañas: Notas, Rechazos y Métricas (evolución por tarjeta, eventos relevantes). Siempre abre en la pestaña del contexto desde el que se abrió.

### Entrega
- [W-KB-16] La etapa «entregando» muestra un mapa con el restaurante, el cliente, la ruta más corta por calles y el tiempo estimado; un ícono de moto recorre la ruta, girando según su rumbo.
- [W-KB-17] Para marcar entregado, el repartidor digita un código de 4 dígitos que solo conoce el cliente; si no coincide, no se entrega. Puede adjuntar foto de evidencia (opcional).

### Demo y almacenamiento
- [W-KB-18] La demo simula un pedido con hamburguesa, perro caliente y pizza: tiempos de preparación aleatorios de 10 s a 120 s y tiempos de etapa de 30 s o 1 min, en Armenia (Quindío).
- [W-KB-19] Todo lo de la demo se guarda en el navegador y caduca a los 15 minutos.
- [W-ST-01] DER ofrece almacenamiento de navegador (localStorage e IndexedDB) con la misma interfaz de tablas y consultas que sus otros motores, con caducidad por registro o por tabla y borrado automático.

### Efectos
- [W-FX-01] Cualquier componente o elemento puede titilar (pulso) o emitir un aura que crece y se desvanece (radar) hacia un color elegido o hacia gris, con presets: peligro (rojo), advertencia (naranja), éxito (verde), información (azul), apagado (gris).

## 3. Guía HOW WEAK
- Las etapas, tiempos y reglas son datos del consumidor; el tablero no sabe qué es un pedido.
- Las alertas usan los efectos generales del kit base, no CSS propio del tablero.
- La demo solo consume el tablero, el diálogo, las pestañas, el mapa y el almacenamiento por CDN.

## 4. Contratos HOW STRONG
- Efectos: clases `iswc-fx-pulse` y `iswc-fx-radar`, color por `--iswc-fx-color`, presets `iswc-fx-danger|warning|success|info|off`; mixins SCSS `fx-pulse` y `fx-radar` en `_mixins.scss` del kit base.
- iswc-kanban: atributo `flow` (ids de columnas en orden, o el orden del DOM); `iswc-kanban-column` con `stage`, `sla` (s), `warn` (fracción, default 0.75), `requires-group`; `iswc-kanban-card` con `stage-estimate` (s), `note`, `group`, `rejected`. Hook `board.beforeMove = async ({ cards, from, to, via }) => { note, files } | false`. Eventos `iswc-kanban-stage-change`, `iswc-kanban-overdue`, `iswc-kanban-reminder`, `iswc-kanban-reject`.
- iswc-maps `engine="leaflet"` (Leaflet + teselas OSM) con `route(from, to)` (OSRM público) y `travel(markerId, ruta, ms)`.
- DER: motores `localstorage` e `indexeddb` en el cliente, con `ttl` por tabla/registro.

## 5. Casos borde y errores
- Arrastrar a una etapa no contigua: pasa por `beforeMove` igual; el registro de tiempos cierra la etapa de origen y abre la de destino.
- Sin red para teselas o ruta: el mapa muestra los puntos y una línea recta con estimado por distancia.
- Código de entrega incorrecto tres veces: se avisa; el estado no cambia.
- Tarjeta rechazada: deja de contar tiempo y no puede avanzar.
- Datos caducados: al abrir la demo tras 15 min empieza un pedido nuevo.

## 6. Pruebas (WHAT / HOW WEAK)
- Selección persiste tras arrastre y blur de ventana; se pierde con clic fuera y Esc.
- Avance cancelado no mueve; avance confirmado guarda nota y adjunto.
- Una tarjeta con estimado de 10 s entra en alerta a los 10 s (y en advertencia antes).
- «Esperando repartidor» rechaza la entrada hasta que los tres platos están listos.
- Código errado no entrega; correcto entrega.
- Lo guardado desaparece tras su caducidad.

## 7. Notas
Pedido del autor del 10-dic-2026. Cumple el catálogo de variants (iswc-catalogo-variants) y las
reglas de medidas en em, SCSS anidado y reuso del kit.
