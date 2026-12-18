// @contexto INDICE.md · agents/skills/iswc-foundation/SKILL.md
// color-estandar.test.ts — el color de la LIB es UN CONTRATO, no una costumbre de cada componente.
//
//   D-COLOR-01  el catálogo de color es el del NÚCLEO (core/attrs.ts): ninguna hoja trae su propia lista
//   D-COLOR-02  cada componente con color publica los tokens estándar (el mixin `variantes` del núcleo)
//   D-COLOR-03  el color por defecto sale del catálogo (brand), nunca de un literal
//   D-COLOR-04  el mixin que se usa es del núcleo y al MISMO pin que el kit
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';

const RAIZ = Deno.cwd();
const leer = (rel: string) => readFileSync(join(RAIZ, rel), 'utf8');

/** Las familias del catálogo del núcleo: una lista viva, no una copia. */
const FAMILIAS = ['brand', 'neutral', 'text', 'success', 'warning', 'danger', 'info', 'error'];

/** Ficheros que declaran una prop `color`: la familia sale del catálogo. */
const CON_COLOR: [string, string][] = [
  ['iswc-stat', 'src/js/components/iswdt/data/schemas/stat.schemas.ts'],
  ['iswc-stat-group', 'src/js/components/iswdt/data/schemas/stat-group.schemas.ts'],
  ['iswc-kpi-dashboard', 'src/js/components/iswdt/data/schemas/kpi-dashboard.schemas.ts'],
];

/** Componentes con atributo `color` en el host: su hoja publica los tokens estándar. */
const VISUALES: [string, string][] = [
  ['iswc-stat', 'src/js/components/iswdt/data/stat'],
];

/** Ficheros de código de la LIB (para barrer listas de familias propias). */
function ficherosDe(carpeta: string): string[] {
  const salida: string[] = [];
  const visitar = (dir: string): void => {
    let entradas: Deno.DirEntry[] = [];
    try {
      entradas = [...Deno.readDirSync(dir)];
    } catch {
      return;
    }
    for (const entrada of entradas) {
      const ruta = join(dir, entrada.name);
      if (entrada.isDirectory) {
        if (!/^(node_modules|dist|\.cache|coverage|\.git)$/.test(entrada.name)) visitar(ruta);
      } else if (/\.(ts|scss)$/.test(entrada.name)) salida.push(ruta);
    }
  };
  visitar(join(RAIZ, carpeta));
  return salida;
}

/**
 * Una lista de familias propia: un array cuyos literales son TODAS familias del catálogo (dos o más).
 * Las listas de niveles (severidades, tipos de celda) llevan literales que no son familias y no cuentan:
 * el contrato habla de FAMILIAS, no de cualquier lista de cadenas.
 */
function listasDeFamilias(texto: string): string[] {
  const encontradas: string[] = [];
  for (let i = 0; i < texto.length; i++) {
    if (texto[i] !== '[') continue;
    let profundidad = 0;
    let fin = -1;
    for (let j = i; j < texto.length; j++) {
      const c = texto[j];
      if (c === '[' || c === '{') profundidad++;
      else if (c === ']' || c === '}') {
        profundidad--;
        if (profundidad === 0) {
          fin = j;
          break;
        }
      } else if (c === "'" || c === '"' || c === '`') {
        const comilla = c;
        j++;
        while (j < texto.length && texto[j] !== comilla) {
          if (texto[j] === '\\') j++;
          j++;
        }
      }
    }
    if (fin < 0) continue;
    const trozo = texto.slice(i, fin + 1);
    const literales = [...trozo.matchAll(/['"`]([a-z-]+)['"`]/g)].map((m) => m[1] ?? '');
    const familias = literales.filter((l) => FAMILIAS.includes(l));
    if (familias.length >= 2 && familias.length === literales.length) {
      encontradas.push(trozo.slice(0, 80).replace(/\s+/g, ' '));
    }
    i = fin;
  }
  return encontradas;
}

/** El pin del núcleo que usa la LIB (el sha del import map de deno.json). */
function pinDelNucleo(): string | null {
  try {
    const deno = JSON.parse(leer('deno.json')) as { imports?: Record<string, string> };
    const url = deno.imports?.['@jeff-aporta/iswc-base/'] ?? '';
    return /is-webcomponents@([0-9a-f]{40})/.exec(url)?.[1] ?? null;
  } catch {
    return null;
  }
}

export default definirPruebas([
  {
    nombre: 'D-COLOR-01 el color tiene una sola fuente: el catalogo del nucleo',
    categoria: 'what',
    correr({ expect }) {
      const sinCatalogo: string[] = [];
      for (const [tag, rel] of CON_COLOR) {
        const ts = leer(rel);
        const usaCatalogo = /core\/attrs\.min\.mjs/.test(ts) && /\bINTENT_VALUES\b/.test(ts);
        if (!usaCatalogo) sinCatalogo.push(`${tag} (${rel} no usa INTENT_VALUES del nucleo)`);
      }
      expect('todo schema con color usa el catalogo del nucleo', sinCatalogo.length === 0, sinCatalogo.join('; '));

      const propias: string[] = [];
      for (const f of ficherosDe('src/js')) {
        const s = readFileSync(f, 'utf8');
        for (const lista of listasDeFamilias(s)) propias.push(`${f.slice(RAIZ.length + 1)} (${lista})`);
      }
      expect('ninguna hoja trae su propia lista de familias', propias.length === 0, propias.join('; '));

      const tokens = leer('src/js/components/iswdt/data/utils/_tokens.scss');
      const definiciones = [...tokens.matchAll(/--(brand|success|warning|danger)\s*:\s*([^;]+);/g)];
      const inventadas = definiciones.filter((d) => !/var\(--iswc-/.test(d[2] ?? '')).map((d) => `--${d[1]}: ${d[2]}`);
      expect('las familias del partial salen de los tokens del nucleo', inventadas.length === 0, inventadas.join('; '));
    },
  },
  {
    nombre: 'D-COLOR-02 cada componente con color publica los tokens estandar',
    categoria: 'what',
    correr({ expect }) {
      const sinTokens: string[] = [];
      for (const [tag, rel] of VISUALES) {
        const scss = leer(`${rel}.scss`);
        if (!/@use\s+'mixins'\s+as\s+\*/.test(scss)) sinTokens.push(`${tag} (falta @use 'mixins')`);
        else if (!scss.includes(`@include variantes(${tag});`)) sinTokens.push(`${tag} (falta @include variantes)`);
        const ts = leer(`${rel}.ts`);
        if (!/core\/attrs\.min\.mjs/.test(ts)) sinTokens.push(`${tag} (el .ts no usa el catalogo del nucleo)`);
      }
      expect('todo componente visual publica --iswc-<tag>-color/-color-text/-color-soft', sinTokens.length === 0, sinTokens.join('; '));
    },
  },
  {
    nombre: 'D-COLOR-03 el color por defecto sale del catalogo (brand)',
    categoria: 'what',
    correr({ expect }) {
      const literales: string[] = [];
      for (const [tag, rel] of VISUALES) {
        const ts = leer(`${rel}.ts`);
        if (!/color:\s*DEFAULT_INTENT/.test(ts)) literales.push(`${tag} (el color inicial no es DEFAULT_INTENT)`);
        if (/color:\s*['"]brand['"]/.test(ts)) literales.push(`${tag} (el color inicial es el literal 'brand')`);
      }
      for (const [tag, rel] of CON_COLOR) {
        const ts = leer(rel);
        if (!/default\(DEFAULT_INTENT\)/.test(ts)) literales.push(`${tag} (el schema no usa .default(DEFAULT_INTENT))`);
      }
      expect('el default del color es DEFAULT_INTENT del catalogo', literales.length === 0, literales.join('; '));
    },
  },
  {
    nombre: 'D-COLOR-04 el mixin que se usa es del nucleo y al mismo pin',
    categoria: 'what',
    correr({ expect }) {
      const cache = join(RAIZ, '.cache', 'iswc-base', 'scss', 'mixins.scss');
      expect('el mixin vendorizado esta en disco', existsSync(cache), 'falta .cache/iswc-base/scss/mixins.scss (deno task vendor:scss)');
      if (!existsSync(cache)) return;
      const scss = readFileSync(cache, 'utf8');
      expect('el mixin vendorizado trae el mixin `variantes` del nucleo', /@mixin\s+variantes/.test(scss), 'el parcial vendorizado no trae @mixin variantes');
      const pin = pinDelNucleo();
      const delParcial = /is-webcomponents@([0-9a-f]{40})/.exec(scss.split('\n').slice(0, 3).join('\n'))?.[1] ?? '';
      expect('el parcial vendorizado es del nucleo al pin del kit', !!pin && delParcial === pin, `parcial=${delParcial || '?'} pin=${pin || '?'}`);
    },
  },
]);
