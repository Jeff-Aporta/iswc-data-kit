// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// graficos-estilos.test.ts — guardián de estilo de los GRÁFICOS que publica esta LIB.
//
// Los gráficos vinieron de `iswc-base` (protocolo 17). En el kit el guardián de esto era
// `tests/gobernanza/chart-tokens.test.ts`; aquí se queda la parte que es de los gráficos: que sus hojas y sus
// módulos NO lleven colores fijos, sino tokens (`--iswc-chart-N`) o las referencias del kit.
//
// Permitido: comentarios y previews. Un color explícito lo pone quien consume la API (`backgroundColor`).
import { definirPruebas } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';

const raiz = new URL('../../../', import.meta.url);

const COLOR_FIJO = /(?<![\w.$&])#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})\b(?!\s*[(:=])|\b(?:rgba?|hsla?)\(\s*\d/i;

/** Los ficheros de los gráficos: sus hojas (.scss) y sus módulos (.ts), sin los de schemas.ts y utils/. */
async function ficherosDeGraficos(): Promise<string[]> {
  const salida: string[] = [];
  for (const dominio of ['charts', 'data-viz']) {
    const dir = new URL(`src/js/components/iswd/${dominio}/`, raiz);
    for await (const entrada of Deno.readDir(dir)) {
      if (!entrada.isFile) continue;
      if (!/\.(ts|scss)$/.test(entrada.name) || /\.preview\.ts$/.test(entrada.name)) continue;
      salida.push(`src/js/components/iswd/${dominio}/${entrada.name}`);
    }
  }
  return salida;
}

export default definirPruebas([
  {
    nombre: 'W-ESTILO-01 las hojas y los modulos de los graficos no llevan colores fijos',
    categoria: 'what',
    async correr({ expect }) {
      const fallos: string[] = [];
      for (const rel of await ficherosDeGraficos()) {
        const texto = (await Deno.readTextFile(new URL(rel, raiz))).replace(/\r\n/g, '\n');
        const sinComentarios = texto.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
        sinComentarios.split('\n').forEach((linea, i) => {
          const codigo = linea.replace(/(^|\s)\/\/.*$/, '');
          if (COLOR_FIJO.test(codigo)) fallos.push(`${rel}:${i + 1}: ${codigo.trim().slice(0, 90)}`);
        });
      }
      expect('colores fijos', fallos.length === 0, fallos.slice(0, 10).join(' | '));
    },
  },
]);
