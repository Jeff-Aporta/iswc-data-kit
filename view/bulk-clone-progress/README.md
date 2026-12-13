# `bulk-clone-progress` — la página de prueba del componente

## Qué se ve

- El panel de la clonación en curso: la ruta (del local de origen al de destino), el tipo de datos que se
  clona, la barra de progreso con su porcentaje, las cifras (cuanto va, lo que falta y los errores) y su
  estado.
- El historial: una fila por clonación con su fecha, su ruta, su tipo, su avance, su estado y sus acciones
  (ver, cancelar o reintentar, según el estado).
- El registro de los eventos que avisa el componente.

## Los datos

Vienen del motor de navegador de DER (IndexedDB, con `localStorage` de respaldo), por CDN con el SHA
pineado (el alias `@der/navegador` lo pone el import map del build).

La entidad es `clonaciones` (`id`, `origen`, `destino`, `tipo`, `estado`, `total`, `completados`, `errores`,
`fecha`, `mensaje`). Se siembran cinco clonaciones: una en curso, una completada, una con error, una
pendiente y una cancelada.

El componente NO guarda nada: la pagina escucha `iswc-bulk-clone-progress-cancel` y
`iswc-bulk-clone-progress-retry` y cambia el estado en la base de datos.

## Como se prueba

- `agents/tests/componentes/bulk-clone-progress.test.ts` (jsdom): lo QUE se ve y lo que avisa.
- `agents/tests/e2e/bulk-clone-progress.test.ts` (Chromium headless): la pagina completa, con sus datos
  sembrados por DER.
