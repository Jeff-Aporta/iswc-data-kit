---
tag: iswc-warehouse-tree
tags:
  - iswc-warehouse-tree
category: data
status: public
source: ./warehouse-tree.ts
style: ./warehouse-tree.scss
preview: ./warehouse-tree.json
---
# `<iswc-warehouse-tree>`

Arbol de bodegas con las existencias de cada una y el traspaso entre bodegas, en un Web Component vanilla con Shadow DOM.

## Propósito

Mostrar las bodegas con su jerarquia (cada bodega dice quien es su `padre`), lo que hay en cada una (las existencias, con el aviso de las que estan por debajo del minimo) y pedir el traspaso de un insumo de una bodega a otra.

El componente NO guarda nada: pide el traspaso con el evento `iswc-warehouse-transfer` y quien lo escucha lo guarda en la base de datos (el motor de navegador de DER).

## Cuándo usarlo

- Cuando hay un almacen con varias bodegas y una jerarquia entre ellas (la central, la sucursal, la bodega fria...).
- Cuando hay que saber que hay en cada bodega y mover existencias entre ellas.

## Cuándo no usarlo

- Cuando las bodegas no tienen jerarquia: alcanza con una tabla (el `iswc-data-grid`).
- Cuando lo que se mueve son personas o recursos, no existencias: el `iswc-transfer` mueve elementos de una lista a otra.
- Cuando el arbol se construye con contenido en el DOM y no con datos: entonces va el `iswc-tree` del kit.

## Importación

```js
import './warehouse-tree.js';
```

El componente pide por tag al loader los controles del kit que usa (`iswc-input`, `iswc-select`, `iswc-option`, `iswc-button`, `iswc-badge`, `iswc-icon`).

## Ejemplo mínimo

```html
<iswc-warehouse-tree
  warehouses='[{"id":"b1","nombre":"Central","padre":"","orden":1},{"id":"b2","nombre":"Fria","padre":"b1","orden":2}]'
  stock='[{"id":"s1","bodega_id":"b1","insumo_id":"h","insumo":"Harina","cantidad":20,"unidad":"kg","minimo":5}]'>
</iswc-warehouse-tree>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `warehouses` | string | Las bodegas (JSON: `id`, `nombre`, `padre`, `orden`, `tipo`, `activo`). |
| `stock` | string | Las existencias (JSON: `id`, `bodega_id`, `insumo_id`, `insumo`, `cantidad`, `unidad`, `minimo`). |
| `seleccion` | string | El id de la bodega elegida (se refleja). |
| `origen` | string | El id de la bodega de origen del traspaso (se refleja). |
| `destino` | string | El id de la bodega de destino del traspaso (se refleja). |
| `expanded` | string | Los ids de las bodegas desplegadas (JSON). Vacio = las del primer nivel. |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `bodegas` | solo lectura | Las bodegas ya parseadas (`Bodega[]`). |
| `existencias` | solo lectura | Las existencias de todas las bodegas (`Stock[]`). |
| `nodos` | solo lectura | Los nodos visibles del arbol (con su nivel, sus hermanos y su posicion). |
| `existenciasDe(bodegaId)` | metodo | Las existencias de una bodega. |
| `totalDe(bodegaId)` | metodo | La suma de las existencias de una bodega. |
| `cortosDe(bodegaId)` | metodo | Cuantas existencias estan por debajo del minimo. |

El shadow se lee tras `await el.actualizacionCompleta` (el pintado es por microtarea).

### Slots

No usa slots: todo el contenido sale de los atributos.

### Eventos

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-warehouse-select` | `{ id: string; nombre: string; bodega: Bodega }` | no |
| `iswc-warehouse-transfer` | `{ origen: string; destino: string; insumo_id: string; insumo: string; cantidad: number; unidad: string }` | no |
| `iswc-warehouse-error` | `{ motivo: string }` | no |

Todos burbujean y son `composed`.

### CSS parts

| Part | Uso |
| --- | --- |
| `base` | La raiz de las tres zonas. |
| `arbol` / `arbol-lista` | La zona del arbol y su lista. |
| `nodo` / `nombre` / `desplegar` / `resumen-nodo` | Cada bodega del arbol. |
| `detalle` / `seleccion` / `resumen` | La zona de las existencias de la bodega elegida. |
| `existencias` / `existencia` / `insumo` / `cantidad` / `corto-insumo` | La lista de existencias y sus filas. |
| `traspaso` / `campo` / `enviar` / `error` | La zona del traspaso. |
| `titulo` / `vacio` / `corto` | Los titulos y los avisos. |
| `anuncio` | La zona viva para los lectores de pantalla. |

### Custom states

No expone custom states.

### CSS custom properties

| Propiedad | Uso |
| --- | --- |
| `--iswc-warehouse-tree-radius` | El radio de las filas del arbol (hereda `--iswc-radius-sm`). |

## Comportamiento

- El arbol sale de los datos: cada bodega con `padre` es hija de esa bodega. Las huerfanas (o las que apuntan a una bodega que no existe) son raices.
- El orden de cada nivel es por `orden` y, a igualdad, por nombre.
- Las raices empiezan desplegadas; `expanded` guarda el estado cuando el usuario despliega o pliega una.
- Eligiendo una bodega se ve lo que hay en ella (las existencias con su unidad y el aviso de las que estan bajo el minimo) y se avisa con `iswc-warehouse-select`.
- El traspaso pide la bodega de origen, la de destino (no puede ser la misma), el insumo (los que hay en la bodega de origen) y la cantidad. Si algo falta, se dice por que (y se avisa con `iswc-warehouse-error`); si esta todo, se avisa con `iswc-warehouse-transfer` y el componente NO guarda nada.

### Teclado

- `ArrowDown` / `ArrowUp`: el nodo siguiente o el anterior (de los visibles).
- `ArrowRight`: despliega la bodega; si ya esta desplegada, pasa al primer hijo.
- `ArrowLeft`: pliega la bodega; si ya esta plegada, pasa a la bodega madre.
- `Home` / `End`: el primer nodo o el ultimo.
- `Enter` / `Space`: elige la bodega del nodo.

El recorrido de tab es de un solo nodo (el que tiene el foco): las flechas mueven el foco dentro del arbol.

## Dependencias y componentes relacionados

- `iswc-select` e `iswc-option`: los desplegables del traspaso.
- `iswc-input`: la cantidad a traspasar.
- `iswc-button`: el boton de transferir.
- `iswc-badge`: el aviso de existencia baja.
- `iswc-tree` del kit: el arbol cuando la jerarquia viene en el DOM y no en datos.
- `iswc-transfer` del kit: mover elementos entre listas (no existencias entre bodegas).

## Accesibilidad

- El arbol es un `role="tree"` con un `role="treeitem"` por bodega: lleva `aria-level`, `aria-posinset`, `aria-setsize`, `aria-selected` y `aria-expanded` (solo en las que tienen hijas).
- El foco es de un solo nodo (`tabindex` 0 en el que lo tiene y -1 en los demas) y se mueve con las flechas, el inicio y el fin.
- Cada boton deplegable lleva `aria-hidden` (la expansion la anuncia el `aria-expanded` del nodo).
- El traspaso avisa por una zona viva (`aria-live="polite"`) lo que se traspasa; el error se ve y se anuncia.
- El componente se enfoca con `delegatesFocus`: el foco entra al primer control del shadow.

## Ejemplo avanzado

```html
<iswc-warehouse-tree id="arbol"></iswc-warehouse-tree>
<script type="module">
  const { crearMotorNavegador } = await import('@der/navegador');
  const motor = crearMotorNavegador({ base: 'mi-app', entidades: [BODEGAS, STOCK] });
  await motor.abrir();
  const el = document.getElementById('arbol');
  const pintar = async () => {
    el.setAttribute('warehouses', JSON.stringify(await motor.listar('bodegas')));
    el.setAttribute('stock', JSON.stringify(await motor.listar('stock')));
  };
  await pintar();
  el.addEventListener('iswc-warehouse-transfer', async (evento) => {
    const { origen, destino, insumo_id, cantidad } = evento.detail;
    // aqui se mueven las existencias en la base de datos y se vuelve a pintar.
    await pintar();
  });
</script>
```

## Errores comunes

- Poner el `padre` de una bodega con el id de una que no existe: esa bodega queda como raiz (no se pierde).
- Esperar que el componente guarde el traspaso: no lo hace; hay que escuchar `iswc-warehouse-transfer`.
- Poner `bodegas` o `stock` como objeto y no como JSON en el atributo: no se parsea y el arbol queda vacio.
- `origen` y `destino` no pueden ser la misma bodega: el componente lo dice y avisa con `iswc-warehouse-error`.

## Reglas para LLM

- Los datos viajan en JSON dentro de `warehouses` y `stock`; no inventes otro formato.
- `bodega_id` es el id de la bodega y `insumo_id` el del insumo: son los que se usan para guardar.
- El componente no guarda nada: todo traspaso pasa por el evento `iswc-warehouse-transfer`.
- El estado del arbol (`expanded`) es un JSON con los ids desplegados: vacio = raices desplegadas.
- No pongas `attr="false"`: los booleanos se activan por presencia.
- Si necesitas un arbol con contenido en el DOM, usa `iswc-tree` del kit.

## Fuentes

- [Los componentes y las vistas de una app ISWC](../../../../../agents/specs/foundation/20-componentes-y-vistas.md)
- [El catalogo del kit](../../../../../agents/specs/iswc/kit/catalog.md)
- [La guia de como se construye un componente del kit](../../../../../agents/specs/iswc/nuevo-componente.md)
