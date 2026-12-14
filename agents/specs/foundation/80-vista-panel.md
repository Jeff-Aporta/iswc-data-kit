# 80 — Vista `panel`

> Alcance: la vista propia de la LIB `iswc-datos`: qué se ve en ella, qué datos acepta y qué no
> hace. Fuera: el comportamiento de cada componente de datos (son del kit y tienen su propia ficha) y
> el catálogo de la galería (spec `20`).

## 1. Propósito (WHAT)

La LIB `iswc-datos` publica componentes de datos sueltos (indicadores, tabla, kanban, hoja de
cálculo, transferencia, traza…). La vista `panel` es la página donde se ven **juntos**: un panel que
muestra una fila de indicadores, una tabla y una lista de metadatos, con los datos de ejemplo.

Es la vista de QA del plugin: si los tres se ven bien a la vez, la LIB está bien.

## 2. Requisitos WHAT

- [W-PANEL-01] La vista se abre sola (`view/panel/index.html`) y muestra el panel con los datos de
  ejemplo, sin pedir nada a nadie.
- [W-PANEL-02] El panel muestra tres cosas, en este orden: la fila de indicadores, la tabla y los
  metadatos. Cada una aparece solo si hay datos para ella.
- [W-PANEL-03] Los datos se pueden dar de dos maneras: la prop `datos` o un
  `<script type="application/json">` hijo. Las dos dan lo mismo.
- [W-PANEL-04] Datos que no encajan en el schema (un indicador sin `id`, una fila que no es un mapa,
  un tipo que no existe) se descartan: el panel no inventa ni rellena nada.
- [W-PANEL-05] El título sale del atributo `titulo`; si no viene, del `titulo` de los datos; si no
  hay ninguno, no hay cabecera.
- [W-PANEL-06] El panel no interactúa: no tiene botones ni campos propios. Lo que se puede hacer
  con la tabla es de la tabla (ordenar, filtrar, elegir), y esos avisos suben desde ella.
- [W-PANEL-07] Con «reducir movimiento» nada anima, y en claro y en oscuro se ve igual (los colores
  salen de los tokens del kit).

## 3. Guía HOW WEAK

- [HW-PANEL-01] El shell es un componente más de la vista (`view/<vista>/components/`), con sus
  cuatro archivos y su demo en la galería.
- [HW-PANEL-02] Los schemas de los datos se importan de los componentes que se pintan; no se
  re-declaran.
- [HW-PANEL-03] El dominio sin DOM de la vista vive en `view/<vista>/utils/` (los datos de ejemplo); los
  schemas, en `src/js/consts/schemas/` (regla del repo).

## 4. Contratos HOW STRONG

- [HS-PANEL-01] Los datos tienen esta forma: `{ titulo, kpis, columnas, filas, meta }`, donde `kpis`
  son indicadores (`id`, `label`, `value`), `columnas` y `filas` son los del data grid, y `meta` son
  grupos de clave → valor.
- [HS-PANEL-02] La vista está registrada en `src/js/kit-tags.ts` (`VIEW_TAGS.panel`) y sus dos
  páginas (`view/panel/index.html` —la vista— y `view/demo/panel/index.html` —su playground—) en el build.
- [HS-PANEL-03] El shell tiene los cuatro archivos (`iswdt-panel.ts`, `.scss`, `.md`, `.json`) y su
  línea en `view/demo/manifest.json`.

## 5. Casos borde y errores

- [W-PANEL-08] Sin datos, el panel se ve vacío pero no roto: no aparece ni la tabla ni los
  metadatos, y no hay error en consola.
- [W-PANEL-09] Un JSON hijo que no es JSON válido se ignora (el panel sigue vivo, sin datos).
- [W-PANEL-10] Un refresco con los mismos datos no cambia lo que se ve (no parpadea ni pierde el
  foco).

## 6. Pruebas (WHAT / HOW WEAK)

- [W-PANEL-11] El shell de la vista tiene sus cuatro archivos, su ficha con las seis secciones y su
  demo con playground en la galería (`agents/tests/vistas/contrato-componentes.test.ts`).
- [W-PANEL-12] El catálogo de la galería cubre el shell de la vista (`agents/tests/vistas/demo-compartida.test.ts`).
- [W-PANEL-13] La vista abre sola, pinta los tres bloques con la muestra y se ve igual en claro y en
  oscuro (`agents/tests/e2e/panel.test.ts`).

## 7. Notas

- [W-PANEL-13] (la vista en el navegador) **queda declarada y pendiente**: esta LIB no tiene `agents/tests/e2e/`
  todavia, asi que la vista no se abre todavia en un navegador de pruebas. Lo que la cubre hoy son los
  guardianes genericos (`agents/tests/vistas/contrato-componentes.test.ts`: los cuatro archivos y la ficha del
  shell; `agents/tests/vistas/demo-compartida.test.ts`: su linea en la galeria) y el typecheck de `view/`.
  Cuando la LIB tenga e2e, se siembra el caso minimo que abre `view/panel/index.html` y comprueba que
  pintan los tres bloques.
