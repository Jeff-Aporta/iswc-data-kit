---
tag: iswc-audit-trail
tags:
  - iswc-audit-trail
category: data
status: public
source: ./audit-trail.ts
style: ./audit-trail.scss
preview: ./audit-trail.json
---
# `<iswc-audit-trail>`

## Propósito

La trazabilidad de los movimientos: quién los hizo, cuándo, qué cambió y desde qué local. Es un Web Component vanilla con Shadow DOM.

## Cuándo usarlo

- La pantalla de auditoría de un local (o de una cadena): los movimientos de los usuarios sobre los datos.
- Cuando hay que saber qué cambió en un registro y quién lo tocó (un precio, un stock, un pedido).
- Cuando el filtro por local, por usuario o por acción es parte de la respuesta.

## Cuándo no usarlo

- El log técnico de un proceso (los pasos, sus tiempos y su resultado): `iswc-trace-log`.
- La tabla de datos con su paginación: `iswc-data-grid`.
- Los filtros del reporte (el filtro es de otro componente): `iswc-report-filters`.
- La bitácora de webhooks (la carga útil y el estado HTTP): `iswc-trace-log`.

## Importación

```js
import './audit-trail.js';
```

## Ejemplo mínimo

```html
<iswc-audit-trail movimientos='[{"id":"m1","ts":"2026-12-01T10:00:00.000Z","usuario":"Ana Torres","accion":"editó","entidad":"Pedido A-1042","local":"Local centro","cambios":[{"campo":"total","antes":"100","despues":"120"}]}]'></iswc-audit-trail>
```

## API

### Atributos y propiedades

Los datos van por atributos o por `el.props = { … }` (se mezcla con lo anterior y solo repinta si algo cambió).

| Atributo / prop | Tipo | Default | Notas |
| --- | --- | --- | --- |
| `titulo` | string | `Auditoría` | El rótulo de la traza (y su `aria-label`). |
| `movimientos` | array | `[]` | Los movimientos auditados (los lee la app del DER del navegador y los pasa aquí). |
| `locales` | array | `[]` | Los locales por los que se puede filtrar (si no, los que traen los movimientos). |
| `filtro-local` | string | `''` | El local del filtro (vacío: todos). |
| `filtro-usuario` | string | `''` | El usuario del filtro (vacío: todos). |
| `filtro-accion` | string | `''` | La acción del filtro (vacío: todas). |

Cada movimiento es un objeto: `id` (su identificador), `ts` (la fecha y la hora en ISO), `usuario` (quién), `accion` (qué hizo), `entidad` (sobre qué), `local` (desde qué local) y `cambios` (la lista de campos que cambiaron: `campo`, `antes` y `despues`).

El componente no guarda nada: los movimientos los lee la app del DER del navegador y los pasa en `movimientos`.

### Slots

No usa slots.

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-audit-trail-filtro` | `{ local, usuario, accion, visibles }` | no |
| `iswc-audit-trail-movimiento` | `{ id, movimiento, abierto }` | no |

<!-- /eventos -->

`iswc-audit-trail-filtro` se emite en cada cambio de filtro (por local, por usuario o por acción) y lleva cuántos movimientos quedan a la vista. `iswc-audit-trail-movimiento` se emite cuando un movimiento se abre o se cierra, con el movimiento entero.

### Métodos y propiedades públicas

`visibles` (solo lectura): los movimientos que pasan los filtros (los que se ven).

`movimientoAbierto` (solo lectura): el id del movimiento que está desplegado (vacío: ninguno).

`props` (lectura y escritura): los datos del componente (los mismos que los atributos).

### CSS parts

| Part | Elemento |
| --- | --- |
| `base` | La traza entera. |
| `cabecera` | La cabecera con el rótulo y la cuenta. |
| `titulo` | El rótulo de la traza. |
| `cuenta` | La cuenta de movimientos. |
| `filtros` | La fila con los filtros. |
| `grupo` | Cada grupo de filtros (local, usuario y acción). |
| `ficha` | Cada ficha de filtro. |
| `lista` | La lista de movimientos. |
| `movimiento` | Cada movimiento de la lista. |
| `boton` | El botón de cada movimiento (lo abre y lo cierra). |
| `actor` | Quién hizo el movimiento. |
| `accion` | Qué hizo. |
| `entidad` | Sobre qué lo hizo. |
| `fecha` | Cuándo (con su `datetime` en ISO). |
| `local` | Desde qué local. |
| `cambios` | El bloque con los cambios del movimiento desplegado. |
| `cambio` | Cada cambio de campo. |
| `campo` | El nombre del campo que cambió. |
| `antes` | El valor anterior. |
| `despues` | El valor nuevo. |
| `vacio` | El aviso de que no hay movimientos a la vista. |

### Custom states

| Estado | Uso |
| --- | --- |
| `vacio` | No hay movimientos a la vista (`:state(vacio)`). |
| `filtrado` | Hay un filtro activo (`:state(filtrado)`). |

### CSS custom properties

| Propiedad | Default | Para qué |
| --- | --- | --- |
| `--iswc-audit-trail-radius` | `0.75em` | Radio de la traza. |
| `--iswc-audit-trail-border` | `var(--iswc-border)` | Borde de la traza. |
| `--iswc-audit-trail-gap` | `0.5em` | Separación entre los pedazos de la traza. |

### Integración con formularios

No participa en formularios.

## Anatomía

```html
<section part="base" aria-label="Auditoría">
  <header part="cabecera">
    <h3 part="titulo">Auditoría</h3>
    <span part="cuenta">6 movimientos</span>
  </header>
  <div part="filtros">
    <div part="grupo" role="group" aria-label="Filtrar por local">
      <span class="grupo-titulo">Filtrar por local</span>
      <button part="ficha" aria-pressed="true">Todos</button>
      <button part="ficha" aria-pressed="false">Local centro</button>
    </div>
  </div>
  <ol part="lista" aria-label="Movimientos auditados">
    <li part="movimiento" data-id="m1">
      <button part="boton" aria-expanded="true">
        <span part="actor">Ana Torres</span>
        <span part="accion">editó</span>
        <span part="entidad">Pedido A-1042</span>
        <time part="fecha" datetime="2026-12-01T10:00:00.000Z">1 dic 2026, 10:00</time>
        <span part="local">Local centro</span>
      </button>
      <div part="cambios">
        <span class="cambios-titulo">Cambios</span>
        <ul class="cambio-lista">
          <li part="cambio">
            <span part="campo">total</span>
            <span part="antes">100</span>
            <span part="despues">120</span>
          </li>
        </ul>
      </div>
    </li>
  </ol>
</section>
```

## Comportamiento

- Cada movimiento se ve con su actor (quién), su fecha y hora (cuándo), su acción y su entidad (qué) y su local (desde dónde).
- Al desplegar un movimiento se ven los cambios de cada campo: el nombre, el valor anterior y el valor nuevo.
- Solo un movimiento está desplegado a la vez (al abrir otro, el anterior se cierra).
- Los filtros son por local, por usuario y por acción: cada grupo lleva su ficha de «Todos» y una ficha por valor; la ficha activa se marca con `aria-pressed`.
- Cuando hay un filtro activo, la cuenta pasa a decir cuántos movimientos quedan a la vista de cuántos hay, y aparece el botón de limpiar.
- Sin movimientos (o con un filtro que no deja ninguno), se avisa de que no hay nada a la vista.
- El filtro se puede dejar puesto desde fuera (`filtro-local`, `filtro-usuario`, `filtro-accion`): el componente lo respeta al pintar.

## Dependencias y componentes relacionados

No usa widgets del kit (el texto, las fichas y la lista son suyos). Relacionado: `iswc-trace-log` (el log técnico de un proceso), `iswc-report-filters` (los filtros del reporte), `iswc-data-grid` (la tabla de datos).

## Accesibilidad

La traza es una `section` con su `aria-label` (el rótulo). Los filtros son grupos con `role="group"` y su nombre (por local, por usuario y por acción); cada ficha es un botón con `aria-pressed` (se ven activadas, no solo por color). La lista es un `ol` con su `aria-label` y cada movimiento se abre con un botón que lleva `aria-expanded` y un `aria-label` con el actor, la acción, la entidad, la fecha y el local. La fecha es un `time` con su `datetime` en ISO. Al repintar, el foco se queda en la ficha o en el movimiento que se acaba de pulsar.

## Ejemplo avanzado

```html
<iswc-audit-trail id="t" titulo="Auditoría del local" locales='["Local centro","Local norte"]'></iswc-audit-trail>
<script type="module">
  const traza = document.querySelector('#t');
  traza.addEventListener('iswc-audit-trail-filtro', (ev) => console.log(ev.detail.visibles, 'movimientos a la vista'));
  traza.addEventListener('iswc-audit-trail-movimiento', (ev) => console.log(ev.detail.id, ev.detail.abierto));
</script>
```

## Errores comunes

- Esperar que el componente lea los movimientos: no lo hace; llegan en `movimientos` (los lee la app del DER del navegador).
- Poner la fecha sin ISO: el texto sale en crudo (el `datetime` necesita una fecha ISO).
- Filtrar por un local que no está en `locales`: la ficha no aparece (los locales del filtro son los de `locales` o los que traen los movimientos).
- Esperar varios movimientos desplegados a la vez: solo uno está abierto.

## Reglas para LLM

- Los movimientos van en `movimientos` (una lista de objetos); el componente no guarda nada.
- Los filtros se controlan por `filtro-local`, `filtro-usuario` y `filtro-accion` (vacío: todos).
- Cada cambio de filtro se avisa con `iswc-audit-trail-filtro`; cada movimiento que se abre o se cierra, con `iswc-audit-trail-movimiento`.
- Los estados se leen del custom state del host (`vacio`, `filtrado`) o de `visibles` y `movimientoAbierto`.
- Los textos del componente salen de `t()`: no se escriben a pelo en el render.

## Fuentes

- [audit-trail.ts](./audit-trail.ts) · [audit-trail.scss](./audit-trail.scss) · [audit-trail.json](./audit-trail.json)
