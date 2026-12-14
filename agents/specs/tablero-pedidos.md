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
- [W-KB-06] El diálogo de un paso lo declara la columna que lo recibe (`step-dialog`): `confirm` (paso rutinario: solo «Continuar / Cancelar», sin notas ni archivos) o `evidence` (paso con incidencia o evidencia útil: «Notas» y «Adjuntos», siempre opcionales). No existe el campo «nota del paso».
- [W-KB-07] Una etapa puede exigir que todas las unidades de un grupo estén en una etapa previa para entrar (p. ej. «esperando repartidor» solo cuando todos los platos están listos). Al entrar, el grupo pasa a ser una sola unidad; las notas siguen siendo por unidad.
- [W-KB-24] Mientras la etapa siguiente exija el grupo entero, el botón «siguiente» de la tarjeta queda deshabilitado y el motivo sale en su tooltip (`Faltan 2 por pasar a «Listo»»); las tarjetas canceladas no cuentan.
- [W-KB-25] La política de grupo del tablero (`group-policy="together"|"individual"`) decide si la etapa que exige el grupo lo bloquea y lo agrupa (together, por defecto) o cada tarjeta avanza sola (individual).

### Tiempos y alertas
- [W-KB-08] Cada etapa tiene un tiempo de atención; cada tarjeta puede tener su propio estimado (p. ej. preparación por plato).
- [W-KB-09] La tarjeta muestra cronómetro, tiempo restante y una barra de progreso que se agota.
- [W-KB-10] Al vencerse, la tarjeta pasa a alerta clara: pulso que titila hacia rojo (sin radar); antes de vencer (umbral), aviso naranja. Las etapas con factores externos (reparto) muestran el tiempo pero no alertan. Mientras siga vencida, el aviso de retraso se repite (en la demo, cada 90 s en preparación).
- [W-KB-11] En la etapa inicial, si hay pendientes sin atender, el tablero emite un recordatorio periódico para que la app notifique a los administradores.
- [W-KB-12] Se registra por tarjeta el tiempo usado en cada etapa, el estimado total (suma de etapas) y el real; las métricas se pueden consultar.
- [W-KB-26] La alerta es de la TARJETA: la tarjeta afectada titila (pulso). Ni la columna ni el tablero titilan nunca (el recordatorio pulsa las tarjetas de la columna, no la columna).
- [W-KB-27] Todas las columnas del tablero tienen EXACTAMENTE el mismo ancho fijo (token `--iswc-kanban-column-width`), tengan o no tarjetas y sea cual sea su contenido.

### Notas y rechazos
- [W-KB-13] Una tarjeta con nota muestra una sola línea en marquesina; al hacer clic se abre el diálogo de detalle en la pestaña «Notas», con las notas de todas las tarjetas que tienen.
- [W-KB-14] Una tarjeta puede rechazarse (por el cliente o el administrador) con motivo y nota. Los rechazados se listan en una franja inferior en fila, con su motivo en marquesina; al abrirla, el diálogo de detalle abre en «Rechazos».
- [W-KB-15] El diálogo de detalle tiene pestañas: Notas, Rechazos y Métricas (evolución por tarjeta, eventos relevantes). Siempre abre en la pestaña del contexto desde el que se abrió.

### Entrega
- [W-KB-16] La etapa «entregando» muestra un mapa con el restaurante, el cliente, la ruta más corta por calles y el tiempo estimado; un ícono de moto recorre la ruta, girando según su rumbo.
- [W-KB-17] Para marcar entregado, el repartidor digita un código de 4 dígitos que solo conoce el cliente; si no coincide, no se entrega. Puede adjuntar foto de evidencia (opcional).

### Cancelación (el dato muerto)
- [W-KB-19] El tablero puede ofrecer cancelar una tarjeta (atributo `cancelable`); la regla de qué se puede cancelar es de la app (`canCancel`): si no se puede, el botón queda deshabilitado y el motivo se ve en su tooltip.
- [W-KB-20] Cancelar pide confirmación (quién cancela y el motivo) antes de hacer nada.
- [W-KB-21] La tarjeta cancelada sale del flujo: deja de contar tiempo, no avanza y se ve gris y tachada; queda como dato muerto en una franja al pie de la tarjeta que la hospeda (la unidad que la agrupa o la primera del mismo grupo).
- [W-KB-22] La app puede impedir una cancelación: el evento de cancelación es cancelable (`preventDefault()`) y, si ocurre, se avisa con otro evento.

### La ficha del marcador (mapa reutilizable)
- [W-KB-23] Al pulsar un marcador del mapa, sale su ficha con el rol del punto («Repartidor», «Restaurante», «Cliente»…) y cuándo se actualizó («actualizado hace X»); con un botón de info que abre un menú de acciones.
- [W-KB-24] Las acciones del marcador abren enlaces externos (por defecto, Google Maps con la posición); el enlace es configurable y el destino, la pestaña nueva y `noopener` los pone el kit.
- [W-KB-25] El mapa es un componente del kit: cada app decide sus marcadores y sus acciones (repartidor, restaurante o cliente) sin tocar el componente.

### Demo y almacenamiento
- [W-ST-02] La demo simula un pedido con hamburguesa, perro caliente y pizza: tiempos de preparación aleatorios de 10 s a 120 s y tiempos de etapa de 30 s o 1 min, en Armenia (Quindío).
- [W-ST-03] Todo lo de la demo se guarda con el motor de navegador de DER (IndexedDB, con `localStorage` como respaldo) y caduca a los 15 minutos: guardar no renueva la vida.
- [W-ST-05] Los pedidos, sus tarjetas y sus eventos son entidades DER con los MISMOS schemas JSON que usaría un API contra el servidor (columnas, pk y tipos): cambiar de motor (navegador ↔ servidor) es configuración, no código.
- [W-ST-01] DER ofrece almacenamiento de navegador (localStorage e IndexedDB) con la misma interfaz de tablas y consultas que sus otros motores, con caducidad por registro o por tabla y borrado automático.
- [W-ST-04] En la demo se puede cancelar un plato mientras **no fue atendido** o si lleva **menos de 2 minutos en preparación**; después, el botón sale deshabilitado con el motivo. Las cancelaciones se guardan con el pedido y se vuelven a aplicar al recargar.
- [W-ST-06] El interruptor «A domicilio» de la demo cambia el MODO del pedido (repartidor ↔ mesero) sin cambiar de tablero ni de tarjeta: es el mismo kanban y la misma tarjeta.
- [W-ST-07] En modo «domicilio» el pedido pasa a «Esperando repartidor» solo cuando TODOS sus platos (los no cancelados) están en «Listo»; en modo «mesa» cada plato avanza solo y se llevan a la mesa uno a uno.
- [W-ST-08] Un plato cancelado sale del flujo, no cuenta para habilitar el «siguiente» y queda en la franja gris del pie de la tarjeta que lo hospeda (en fila y tachado).

### Efectos
- [W-FX-01] Cualquier componente o elemento puede titilar (pulso) o emitir un aura que crece y se desvanece (radar) hacia un color elegido o hacia gris, con presets: peligro (rojo), advertencia (naranja), éxito (verde), información (azul), apagado (gris).

## 3. Guía HOW WEAK
- Las etapas, tiempos y reglas son datos del consumidor; el tablero no sabe qué es un pedido.
- Las alertas usan los efectos generales del kit base, no CSS propio del tablero.
- La demo solo consume el tablero, el diálogo, las pestañas, el mapa y el motor de navegador de DER por CDN (con el SHA pinado en el import map): no hay vendor ni copias.

## 4. Contratos HOW STRONG
- Efectos: clases `iswc-fx-pulse` y `iswc-fx-radar`, color por `--iswc-fx-color`, presets `iswc-fx-danger|warning|success|info|off`; mixins SCSS `fx-pulse` y `fx-radar` en `_mixins.scss` del kit base.
- iswc-kanban: atributo `flow` (ids de columnas en orden, o el orden del DOM) y `group-policy` (`together` por defecto | `individual`); `iswc-kanban-column` con `stage`, `sla` (s), `warn` (fracción, default 0.75), `requires-group`, `next-label` y `step-dialog` (`confirm` por defecto | `evidence`); `iswc-kanban-card` con `stage-estimate` (s), `note`, `group`, `rejected`, `cancelled`. Hook `board.beforeMove = async ({ cards, from, to, via }) => { note, files } | false`. Hook `board.canCancel = (card) => ({ permitido, motivo })`. Métodos `cancel(card, { by, reason })` y `cancelOwner(card)`. Token de ancho de columna `--iswc-kanban-column-width` (17.5em). Eventos `iswc-kanban-stage-change`, `iswc-kanban-overdue`, `iswc-kanban-reminder`, `iswc-kanban-reject`, `iswc-kanban-cancel` (cancelable) e `iswc-kanban-cancelled`.
- iswc-maps `engine="leaflet"` (Leaflet + teselas OSM) con `route(from, to)` (OSRM público) y `travel(markerId, ruta, ms)`. Ficha del marcador: `addMarker(id, [lat, lon], { html, label, size, role, updatedAt, tooltip, actions, link })`, `updateMarker(id, opciones)` y `actualizar(id, opciones)`; acción `{ label, icon?, point?, href?, target?, rel?, onSelect? }`; evento `iswc-marker-action` `{ id, label, url, point }`.
- DER: motores `localstorage` e `indexeddb` en el cliente, con `ttl` por tabla/registro. La demo los usa con el bundle ESM de `src/02-controllers/navegador/navegador.js` (import map `@der/navegador`, CDN con el SHA de DER pinado): `crearMotorNavegador({ base, entidades, caducidad })` y `motor.abrir()`.

## 5. Casos borde y errores
- Arrastrar a una etapa no contigua: pasa por `beforeMove` igual; el registro de tiempos cierra la etapa de origen y abre la de destino.
- Sin red para teselas o ruta: el mapa muestra los puntos y una línea recta con estimado por distancia.
- Código de entrega incorrecto tres veces: se avisa; el estado no cambia.
- Tarjeta rechazada: deja de contar tiempo y no puede avanzar.
- Tarjeta cancelada: deja de contar tiempo, no puede avanzar y no se puede volver a cancelar; su dato queda en la franja gris del pie de la tarjeta que la hospeda.
- Cancelación impedida por la app (evento cancelable): la tarjeta sigue en su etapa y no aparece cancelada.
- Datos caducados: al abrir la demo tras 15 min empieza un pedido nuevo.

## 6. Pruebas (WHAT / HOW WEAK)
- Selección persiste tras arrastre y blur de ventana; se pierde con clic fuera y Esc.
- Avance cancelado no mueve; avance confirmado guarda nota y adjunto.
- Una tarjeta con estimado de 10 s entra en alerta a los 10 s (y en advertencia antes).
- «Esperando repartidor» rechaza la entrada hasta que los tres platos están listos.
- Código errado no entrega; correcto entrega.
- Lo guardado desaparece tras su caducidad.
- E2E del tablero (`agents/tests/e2e/pedidos-der.test.ts`): el pedido entra con el id que da el motor de DER, cambia de etapa, queda guardado en la base del navegador y, tras recargar, sigue en su etapa.
- Cancelación: se puede sin atender y con menos de 2 minutos en preparación; a los 3 minutos, el botón queda deshabilitado con el motivo; el cancelado sale del flujo, queda tachado en la franja gris y se guarda.
- Modo del pedido: en «domicilio» el botón «siguiente» de «Listo» está deshabilitado con el motivo mientras falten platos por llegar a «Listo»; en «mesa» cada plato avanza solo.
- Cancelados: un plato cancelado no cuenta para habilitar el «siguiente».
- Modales de paso: el paso rutinario solo pide «Continuar / Cancelar» (sin notas ni archivos); el de entrega pide notas y adjuntos opcionales.
- Columnas: todas miden lo mismo (token `--iswc-kanban-column-width`).
- Ficha del repartidor: «actualizado hace X», el menú con los dos enlaces de Google Maps y el enlace abierto en pestaña nueva con `noopener`.

## 7. Notas
Pedido del autor del 10-dic-2026. Cumple el catálogo de variants (iswc-catalogo-variants) y las
reglas de medidas en em, SCSS anidado y reuso del kit.
