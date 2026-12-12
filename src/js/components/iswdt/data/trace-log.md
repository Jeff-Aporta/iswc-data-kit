---
tag: iswc-trace-log
tags:
  - iswc-trace-log
category: data
status: public
source: ./trace-log.ts
style: ./trace-log.scss
preview: ./trace-log.json
---
# `<iswc-trace-log>`

## Propósito

Log de un proceso: cabecera plegable con el resumen y, desplegada, cada paso con su tiempo, nivel, etapa, mensaje, duración y datos. Sirve para ver qué hizo, cuánto tardó y dónde falló. Los pasos de tipo `webhook` añaden la carga útil que se envió y el resultado que volvió.

## Cuándo usarlo

- Depuración y QA de un proceso, en vivo o al terminar.
- Bitácora de webhooks: qué se envió a cada integración y qué respondió.

## Cuándo no usarlo

- Historial para el usuario final: `iswc-timeline`.
- Tablas de registros: `iswc-data-grid`.

## Importación

```js
import './trace-log.js';
```

## Ejemplo mínimo

```html
<iswc-trace-log id="t" titulo="Traza del pedido"></iswc-trace-log>
<script type="module">
  document.querySelector('#t').props = { eventos };
</script>
```

## API

### Atributos y propiedades

Los datos van por atributos o por `el.props = { … }` (se mezcla con lo anterior y solo repinta si algo cambió). Un arreglo o un objeto va como JSON en el atributo; las funciones, solo por `props`.

| Atributo / prop | Tipo | Default | Notas |
| --- | --- | --- | --- |
| `eventos` | `TraceEvento[]` | `[]` | `{ seq, ts, ms, nivel, etapa, mensaje, dur?, datos?, tipo?, destino?, carga?, resultado? }`. |
| `titulo` | string | `Traza` | Título de la cabecera. |
| `filtro` | `todo` \| `info` \| `warn` \| `error` | `todo` | Filtro inicial. |
| `abierto` | boolean | `false` | Nace desplegada. |
| `en-vivo` | boolean | `false` | Sigue en curso (`enVivo` en `props`). |
| `textos` | `Partial<TraceTextos>` | `{}` | Reemplaza los textos visibles (`carga`, `resultado` y `webhook` son los del bloque del webhook). |

### Slots

No tiene slots.

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-trace-copy` | `{ json: string }` | no |

<!-- /eventos -->

| Evento | Detalle | Cuándo |
| --- | --- | --- |
| `iswc-trace-copy` | `{ json }` | Al copiar la traza. |

### Métodos y propiedades públicas

`abierta` (solo lectura): si está desplegada.

### CSS parts

| Part | Elemento |
| --- | --- |
| `traza` | Contenedor. |
| `cabecera` | El botón plegable. |
| `barra` | Filtros y copiar. |
| `eventos` | La lista. |
| `webhook` | El bloque del webhook (la carga útil y su resultado). |
| `estado` | La insignia del estado HTTP de la respuesta. |

### Custom states

No expone custom states.

### CSS custom properties

No define custom properties propias: toma los tokens del tema.

### Integración con formularios

No participa en formularios.

## Anatomía

```html
<section part="traza">
  <button part="cabecera">…</button><div part="barra">…</div><ol part="eventos"><li>…</li></ol>
</section>
```

## La bitácora de webhooks

Un evento con `tipo: 'webhook'` es una llamada saliente: la fila muestra el estado HTTP de la respuesta y,
desplegada, la **carga útil** que se envió y el **resultado** que volvió.

```js
const eventos = [
  { seq: 1, ts: '2026-12-11T10:00:00.000Z', ms: 0, nivel: 'info', etapa: 'webhook', mensaje: 'Pedido enviado a la plataforma',
    tipo: 'webhook', destino: 'https://api.toteat.co/hooks/pedidos',
    carga: { pedido: 'A-1042', total: 42800 },
    resultado: { estado: 200, ms: 180, cuerpo: { ok: true, id: 'evt_91' } } },
];
```

| Campo | Tipo | Qué es |
| --- | --- | --- |
| `tipo` | `'paso'` \| `'webhook'` | `'webhook'` marca el evento como una llamada saliente (por defecto, `'paso'`). |
| `destino` | string | A dónde va la llamada (URL o nombre de la integración). |
| `carga` | JSON | La carga útil que se envió. |
| `resultado.estado` | number | El estado HTTP de la respuesta. |
| `resultado.cuerpo` | JSON | Lo que devolvió la respuesta (si devolvió algo). |
| `resultado.ms` | number | Cuánto tardó la respuesta. |

## Comportamiento

- El filtro `warn` incluye errores; `info` excluye `debug`.
- Un webhook lleva su estado HTTP en una insignia (2xx en verde, 4xx en aviso, 5xx en error) y su carga útil y su resultado en un bloque desplegable.
- `en-vivo` despliega la traza y marca el último paso.
- Con movimiento reducido, «en vivo» late más lento.

## Dependencias y componentes relacionados

Usa `iswc-badge` e `iswc-icon`. Relacionado: `iswc-status-pill`.

## Accesibilidad

La cabecera es un botón con `aria-expanded`; los filtros usan `aria-pressed`.

## Ejemplo avanzado

```html
<iswc-trace-log id="t" titulo="Traza del pedido"></iswc-trace-log>
<script type="module">
  document.querySelector('#t').props = { eventos };
</script>
```

## Errores comunes

- Pasar eventos sin `seq`, `ms` o `etapa`: `props` los rechaza y avisa.
- Confundir `carga` (lo que se envía) con `resultado` (lo que vuelve): la carga va en `carga` y la respuesta en `resultado`.

## Reglas para LLM

- El contrato de `eventos` se valida con Zod: adapta tus datos, no el tag.

## Fuentes

- [trace-log.ts](./trace-log.ts) · [trace-log.scss](./trace-log.scss) · [trace-log.json](./trace-log.json)
