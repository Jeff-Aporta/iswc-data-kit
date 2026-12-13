# Vista `kpi-dashboard` — el tablero de indicadores

Página de prueba de `<iswc-kpi-dashboard>`: la fila de indicadores con la variación contra el periodo anterior y el gráfico de cada uno.

## Qué se ve

| Caso | Qué muestra |
|---|---|
| `kd-completo` | Los cuatro indicadores del local Centro con su variación y su gráfico (línea). |
| `kd-barras` | El mismo tablero con el gráfico de cada indicador en barras. |
| `kd-sin-comparacion` | El tablero con `comparacion="ninguna"`: los indicadores salen sin variación. |
| `kd-filtro` | Con el filtro activo (Local Centro): solo se pintan los indicadores de ese filtro. |
| `kd-esqueletos` | Con `items: null`: los esqueletos mientras cargan los datos. |

## De dónde salen los datos

Del motor de navegador de DER (IndexedDB, con `localStorage` de respaldo), importado por CDN con el SHA pinado (`@der/navegador`): la tabla `kpis` con la cifra, el periodo anterior y la serie de cada indicador.
