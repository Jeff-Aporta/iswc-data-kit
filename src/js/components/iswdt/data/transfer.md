---
tag: iswc-transfer
tags:
  - iswc-transfer
  - iswc-transfer-item
category: data
status: public
source: ./transfer.ts
style: ./transfer.scss
preview: ./transfer.json
---
# `<iswc-transfer>` / `<iswc-transfer-item>`

## Propósito

Doble lista de selección tipo Material/Ant. Mueve elementos entre
origen y destino con botones, click individual, filtro de búsqueda y
límite máximo configurable. Además, puede filtrar las dos listas por
cualquier atributo del item (un turno, un tipo de movimiento…).

Este módulo registra `<iswc-transfer>`, `<iswc-transfer-item>`.

## Cuándo usarlo

Presentación, comparación, movimiento u organización de datos estructurados.

## Cuándo no usarlo

No reemplazar HTML semántico cuando contenido es estático y simple.

## Importación

```js
import './transfer.js';
```

## Ejemplo mínimo

```html
<iswc-transfer searchable>
<iswc-transfer-item value="a">Alpha</iswc-transfer-item>
<iswc-transfer-item value="b" selected>Beta</iswc-transfer-item>
<iswc-transfer-item value="c">Gamma</iswc-transfer-item>
…
</iswc-transfer>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `source-title` | string | Título de la lista de origen. |
| `target-title` | string | Título de la lista de destino. |
| `searchable` | boolean | Fuente define default/restricción. |
| `without-buttons` | boolean | Fuente define default/restricción. |
| `without-headings` | boolean | Fuente define default/restricción. |
| `max-target` | number | Máximo de elementos en destino. |
| `filter-attributes` | string | Atributos del item que filtran (separados por comas): `turno,tipo`. |
| `filter-labels` | string | Etiqueta visible de cada filtro (en el mismo orden). |
| `filter-values` | string | Valor inicial de cada filtro: `turno=t1,tipo=egreso`. |
| `locales` | string | Locales disponibles (ids separados por comas): `l1,l2,l3`. |
| `local-labels` | string | Nombre visible de cada local (en el mismo orden). |
| `source-local` | string | Local del panel de origen (por defecto, el primero de `locales`). |
| `target-local` | string | Local del panel de destino (por defecto, el segundo de `locales`). |
| `without-local-selectors` | boolean | Fuente define default/restricción. |
| `without-send` | boolean | Fuente define default/restricción. |
| `value` | string | Valor de `<iswc-transfer-item>`. |
| `selected` | boolean | Fuente define default/restricción. |
| `disabled` | boolean | Fuente define default/restricción. |
| `local` | string | Local al que pertenece `<iswc-transfer-item>`. |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `values` | solo lectura | Los valores del panel de destino. |
| `filters` | lectura y escritura | Filtros activos: atributo → valor (vacío = todos). |
| `sourceLocal` | lectura y escritura | Local del panel de origen. |
| `targetLocal` | lectura y escritura | Local del panel de destino. |

### Métodos

| Método | Qué hace |
| --- | --- |
| `filterBy(atributo, valor)` | Aplica un filtro (valor vacío = todos) y repinta. |

### Slots

| Slot | Uso |
| --- | --- |
| `default` | Contenido proyectado. |

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-transfer-change` | `{ source: number; target: number; values: string[]; item?: HTMLElement; filters: TransferFilters; sourceLocal: string; targetLocal: string }` | no |
| `iswc-transfer-filter` | `{ attributes: string[]; filters: TransferFilters; visible: number }` | no |
| `iswc-transfer-local-change` | `{ source: string; target: string; panel: 'source' \| 'target' }` | no |
| `iswc-transfer-send` | `{ origen: string; destino: string; items: string[] }` | no |

<!-- /eventos -->


| Evento | Descripción |
| --- | --- |
| `iswc-transfer-change` | Cambia la selección: llega al panel de destino o vuelve al de origen. |
| `iswc-transfer-filter` | Cambia un filtro. |
| `iswc-transfer-local-change` | Cambia el local de un panel. |
| `iswc-transfer-send` | Envía el traspaso entre locales (origen y destino distintos). |


<details>
<summary>Ejemplo en vivo</summary>

```js
const el = document.querySelector('iswc-transfer');
el.addEventListener('iswc-transfer-change', (e) => {
  console.log('iswc-transfer-change', e.detail);
});
```

</details>

### Métodos y propiedades públicas

No expone.

Propiedades públicas aparecen en tabla anterior; APIs heredadas se verifican en dependencia base.

### CSS parts

| Part | Uso |
| --- | --- |
| `base` | Personalizable con `::part(base)`. |
| `filters` | Barra de filtros (un desplegable por atributo). |
| `pane` | Personalizable con `::part(pane)`. |
| `pane-head` | Personalizable con `::part(pane-head)`. |
| `title` | Personalizable con `::part(title)`. |
| `count` | Personalizable con `::part(count)`. |
| `search` | Personalizable con `::part(search)`. |
| `list` | Personalizable con `::part(list)`. |
| `locals` | La fila del desplegable de local de cada panel. |
| `controls` | Personalizable con `::part(controls)`. |
| `item` | Personalizable con `::part(item)`. |
| `sr-status` | Region `aria-live` para anuncios a lectores de pantalla (oculta visualmente). |

### Custom states

No expone.

### CSS custom properties

| Token | Uso |
| --- | --- |
| `--bg` | Token leído o definido por componente. |
| `--iswc-bg-2` | Token leído o definido por componente. |
| `--fg` | Token leído o definido por componente. |
| `--iswc-text` | Token leído o definido por componente. |
| `--muted` | Token leído o definido por componente. |
| `--border` | Token leído o definido por componente. |
| `--iswc-border` | Token leído o definido por componente. |
| `--brand` | Token leído o definido por componente. |
| `--iswc-brand` | Token leído o definido por componente. |
| `--row-h` | Token leído o definido por componente. |
| `--iswc-bg` | Token leído o definido por componente. |

### Integración con formularios

No declara integración form-associated propia en este módulo.

## Variantes

`variant`: `filled` (default, superficie sólida) · `plain` (transparente) · `outlined` (marco, sin fondo) · `soft` (teñido suave del tono) · `filled-outlined` (teñido + borde) · `accent` (barra del tono). Catálogo común con iswc-card, iswc-callout, iswc-kanban e iswc-data-grid.

## Comportamiento

Documentación de cabecera preservada desde fuente:

> <iswc-transfer> — Doble lista de selección (vanilla, zero dependencies).
> Mueve elementos entre una lista de origen y una lista de destino.
>   <iswc-transfer id="t1">
>     <iswc-transfer-item value="a">Alpha</iswc-transfer-item>
>     <iswc-transfer-item value="b" selected>Beta</iswc-transfer-item>
>   </iswc-transfer>
> Atributos <iswc-transfer>
>   source-title       string
>   target-title       string
>   searchable         boolean
>   without-buttons    boolean  — sin botones prev/next
>   without-headings   boolean
>   max-target         number   — máximo de items en target.
>   filter-attributes  string   — atributos del item que filtran (separados por comas).
>   filter-labels      string   — etiqueta de cada filtro (mismo orden).
>   filter-values      string   — valor inicial de cada filtro ("turno=t1,tipo=egreso").
> Atributos <iswc-transfer-item>
>   value        string
>   disabled     boolean
> Slots
>   <iswc-transfer-item>
>     (default)   label.
> Eventos
>   iswc-transfer-change  detail: { item, source, target, values, filters }
>   iswc-transfer-filter  detail: { attributes, filters, visible }

## Dependencias y componentes relacionados

- [`../_shared/adopt-css.js`](../_shared/adopt-css.js)

Tags del módulo: `<iswc-transfer>`, `<iswc-transfer-item>`.

## Filtros (turno, tipo de movimiento…)

`filter-attributes` declara qué atributos del `<iswc-transfer-item>` filtran las dos listas. Por cada
atributo aparece un desplegable (`<iswc-select>`) con los valores distintos que tienen los items y la
opción «Todos». Elegir un valor deja visibles solo los items que lo llevan; el texto de búsqueda se
aplica encima. Los botones centrales mueven **solo los items que pasan los filtros**.

```html
<iswc-transfer filter-attributes="turno,tipo" filter-labels="Turno,Tipo de movimiento" searchable>
  <iswc-transfer-item value="m1" turno="t1" tipo="egreso">Pago deProps</iswc-transfer-item>
  <iswc-transfer-item value="m2" turno="t1" tipo="ingreso">Venta del turno</iswc-transfer-item>
  <iswc-transfer-item value="m3" turno="t2" tipo="egreso">Compra de insumos</iswc-transfer-item>
</iswc-transfer>
```

- `filter-values="turno=t1"` fija el valor inicial de un filtro.
- La propiedad `filters` (lectura y escritura) expone los filtros activos.
- El evento `iswc-transfer-filter` avisa de cada cambio de filtro.

## Traspaso entre locales

Con `locales` el traspaso trabaja por locales: cada panel es un local y cada item lleva el suyo (el atributo
`local`). El panel de origen muestra los items del local de origen, el de destino los del local de destino; al
mover un item, este cambia de local. Los items de un tercer local no se ven hasta que se elige ese local.

```html
<iswc-transfer locales="l1,l2,l3" local-labels="Centro,Norte,Sur" source-local="l1" target-local="l2" searchable>
  <iswc-transfer-item value="e1" local="l1">Harina</iswc-transfer-item>
  <iswc-transfer-item value="e3" local="l2">Aceite</iswc-transfer-item>
  <iswc-transfer-item value="e4" local="l3">Sal</iswc-transfer-item>
</iswc-transfer>
```

- `source-local` y `target-local` son los locales de cada panel (por defecto, el primero y el segundo de `locales`).
- Cada panel pinta su desplegable de local (con el nombre de `local-labels`); `without-local-selectors` lo esconde.
- Mover un item le pone el local del panel al que pasa (y marca `selected`).
- Con origen y destino en locales distintos aparece el botón de enviar: avisa con `iswc-transfer-send`
  (`origen`, `destino` e `items`); `without-send` lo esconde.
- Sin `locales` el componente se comporta como siempre: las dos listas las parte `selected`.

## Accesibilidad

Cada elemento se enfoca con Tab y pasa a la otra lista con Enter o Espacio; el foco lo acompaña. Un elemento `disabled` no se mueve ni recibe foco. Con `max-target` alcanzado, el paso a destino se bloquea y se anuncia. Los botones centrales mueven **todos** los elementos habilitados (los que pasan los filtros, si hay filtros). Cada desplegable de filtro lleva su etiqueta visible; el cambio de filtro se anuncia por la región `aria-live`. Cada desplegable de local lleva su etiqueta visible («Local de origen» / «Local de destino»); el cambio de local y el envío del traspaso también se anuncian por la región `aria-live`. El botón de enviar se desactiva cuando el destino está vacío. ARIA detectado: `aria-label`, `aria-multiselectable`, `aria-hidden`, `aria-disabled`.

## Ejemplo avanzado

```html
<iswc-transfer searchable>
<iswc-transfer-item value="a">Alpha</iswc-transfer-item>
<iswc-transfer-item value="b" selected>Beta</iswc-transfer-item>
<iswc-transfer-item value="c">Gamma</iswc-transfer-item>
…
</iswc-transfer>
```

## Errores comunes

- Usar tag sin importar módulo primero.
- Inventar API por similitud con otro componente.
- Pasar objeto complejo por atributo cuando API exige propiedad/payload.
- Copiar preview contra fuente actual; JS/CSS prevalecen.
- Crear size color; usar font-size contextual y em.

## Reglas para LLM

- Reusar componente y dependencias antes de implementación paralela.
- Mantener nombres exactos de tags y API.
- Booleano se activa por presencia; no usar `attr="false"` salvo contrato explícito.
- Leer callers/shared antes de cambiar; corregir raíz común.
- No modificar API basándose solo en preview.
- Con `locales`, el local manda: el item cambia de local al moverse (no pongas `selected` a mano para moverlo).
- Sin `locales`, el comportamiento es el de siempre (las dos listas las parte `selected`): no lo cambies.

## Fuentes

- [JavaScript](./transfer.ts)
- [CSS](./transfer.scss)
- [Índice de categoría](../../../agents/specs/componentes.md)
- [Preview](./transfer.json)
