// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * build.ts — `deno task build` (después de `build:scss`): el conversor del kit `construirApp`, al MISMO SHA que el pin
 * (`deno task pin` mueve esta URL con el resto). `src/js/**` y `view/**` → `dist/cdn/*.min.mjs` con splitting, `boot.ts`
 * en IIFE, `?v=`, `deps.json`, registrador `iswdtLoader.min.mjs` y el manifiesto de plugin `plugin.json`
 * (contrato `iswc-plugin/v1` de `iswcLoader.loadPlugin`).
 * Guía: skills/iswc-foundation/references/02-deno-y-build.md del kit.
 */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, relative } from 'node:path';
import { stop } from 'esbuild';
import { construirApp, vigilarApp } from 'https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@692a88bd57aa8f83d3beccb83c7b74157e6f6cc3/dist/cdn/build/construir-app.ts';
import { APP_TAGS, KIT_TAGS, mapaRutas, PREFIJO, SHELL_CRITICO, tagsArranque, VIEW_TAGS } from '../js/kit-tags.ts';

// La ruta publicada de un tag (en `RUTAS`) no lleva extensión: aquí se pasa a su fuente `.ts`.
const fuente = (rel: string) => `${rel.startsWith('js/') ? `src/${rel}` : rel}.ts`;
// El módulo que el HTML importa al arrancar (`import('./dist/cdn/js/kit-tags.min.mjs')`).
const MODULO_ARRANQUE = 'src/js/kit-tags.ts';
// Las páginas de la vista `panel` (la vista aislada y su demo): mismo arranque que la raíz.
const PAGINAS_PANEL = { kit: [...SHELL_CRITICO], app: [...VIEW_TAGS.panel, MODULO_ARRANQUE] };
// Páginas «visor» y «editor» de diagramas por enlace (?kind=&json=) (absorbidas de iswc-diagrams): su cierre es el del estudio.
const PAGINAS_ESTUDIO = { kit: ['iswc-button', 'iswc-icon', 'iswc-theme-toggle'], app: ['src/js/diagrams/utils/diagram-studio.ts'] };
// Registrador del plugin absorbido (iswc-diagrams → iswd): alias del loader único.
const ALIAS_LOADERS = ['iswdLoader'];
const raiz = join(import.meta.dirname!, '..', '..');
const version = (JSON.parse(Deno.readTextFileSync(join(raiz, 'deno.json'))) as { version?: string }).version ?? '0.1.0';

const opts = {
  raiz,
  prefijo: PREFIJO,
  planos: ['src/js/boot.ts'],
  tags: Object.fromEntries(Object.entries(mapaRutas()).map(([t, r]) => [t, fuente(r)])),
  html: [
    // La demo del plugin es la raíz (index.html): el shell compartido del kit (iswc-doc-demo + montarGaleria).
    { archivo: 'index.html', kit: [...SHELL_CRITICO], app: [...tagsArranque(), MODULO_ARRANQUE] },
    // Las vistas propias de la LIB (estándar iswc-foundation): `view/<vista>/index.html` y su demo.
    { archivo: 'view/panel/index.html', ...PAGINAS_PANEL },
    { archivo: 'view/panel/demo/index.html', ...PAGINAS_PANEL },
    // El estudio de diagramas: visor y editor por enlace.
    { archivo: 'view/estudio/view.html', ...PAGINAS_ESTUDIO },
    { archivo: 'view/estudio/edit.html', ...PAGINAS_ESTUDIO },
  ],
  // `registra`: los tags que el plugin publica y que NO llevan su prefijo (`iswc-*` los del ecosistema: el kit
  // no renombra tags). Sin esta lista el build los rechaza; el registro del kit (`scripts/plugins.json`) tiene
  // que declarar LOS MISMOS tags.
  plugin: {
    app: 'iswc-data-kit',
    repo: 'Jeff-Aporta/iswc-data-kit',
    titulo: 'Kit de datos ISWC',
    version,
    registra: [...APP_TAGS, ...Object.values(VIEW_TAGS).flat()],
  },
};

/**
 * Recursos que `construirApp` no empaqueta: la ficha `iswc-preview/v1` de cada componente (junto a su módulo) y el
 * manifiesto de la galería (tag → ficha CON su `?v=`), que es de donde la demo saca la ruta y el sello de cada ficha.
 */
function recursos(): void {
  // Temas JSON de los diagramas (ex iswc-diagrams), junto a su módulo (`diagram-styles`).
  const temas = join(raiz, 'src/js/diagrams/utils/themes');
  if (existsSync(temas)) {
    const destino = join(raiz, 'dist/cdn/js/diagrams/utils/themes');
    mkdirSync(destino, { recursive: true });
    for (const f of readdirSync(temas).filter((n) => n.endsWith('.json'))) cpSync(join(temas, f), join(destino, f));
  }
  // Fichas `iswc-preview/v1` de las vistas: junto a su módulo (`view/<vista>/components/*.json`).
  const vistas = join(raiz, 'view');
  if (existsSync(vistas)) {
    for (const v of readdirSync(vistas, { withFileTypes: true })) {
      const origen = join(vistas, v.name, 'components');
      if (!v.isDirectory() || !existsSync(origen)) continue;
      const destino = join(raiz, 'dist/cdn/view', v.name, 'components');
      mkdirSync(destino, { recursive: true });
      for (const f of readdirSync(origen).filter((n) => n.endsWith('.json'))) cpSync(join(origen, f), join(destino, f));
    }
  }
  // Fichas de los componentes transversales (de todos los dominios y prefijos): van junto a su módulo.
  const componentes = join(raiz, 'src/js/components');
  if (existsSync(componentes)) {
    const copiar = (dir: string): void => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        const p = join(dir, e.name);
        if (e.isDirectory()) {
          copiar(p);
          continue;
        }
        if (!e.name.endsWith('.json')) continue;
        const destino = join(raiz, 'dist/cdn', relative(join(raiz, 'src'), p));
        mkdirSync(dirname(destino), { recursive: true });
        cpSync(p, destino);
      }
    };
    copiar(componentes);
  }
  // El manifiesto va también a `dist/cdn/`: sus rutas, relativas a `dist/cdn/view/demo/`, pierden el prefijo `src/`
  // (el módulo se publica en `js/components/…`, no en `src/js/components/…`).
  const manifiesto = join(raiz, 'view/demo/manifest.json');
  if (existsSync(manifiesto)) {
    mkdirSync(join(raiz, 'dist/cdn/view/demo'), { recursive: true });
    const publicado = (JSON.parse(readFileSync(manifiesto, 'utf8')) as { tag: string; file: string }[]).map((e) => ({
      ...e,
      file: e.file.replace(/(\.\.\/\.\.\/)src\//, '$1'),
    }));
    writeFileSync(join(raiz, 'dist/cdn/view/demo/manifest.json'), `${JSON.stringify(publicado, null, 2)}\n`);
  }
}

/**
 * Convención del kit «con `?v=` si el origen es mutable»: cada `file` de `view/demo/manifest.json` lleva el hash corto de su
 * contenido, así un JSON de vista cambiado nunca se sirve desde la caché del navegador.
 */
function sellarManifiesto(): void {
  const ruta = join(raiz, 'view/demo/manifest.json');
  if (!existsSync(ruta)) return;
  const lista = JSON.parse(readFileSync(ruta, 'utf8')) as { tag: string; file: string }[];
  for (const item of lista) {
    const limpio = item.file.replace(/\?v=.*$/, '');
    const destino = join(raiz, 'view/demo', limpio);
    if (!existsSync(destino)) continue;
    const hash = createHash('sha1').update(readFileSync(destino)).digest('hex').slice(0, 8);
    item.file = `${limpio}?v=${hash}`;
  }
  writeFileSync(ruta, JSON.stringify(lista, null, 2) + '\n');
}

/**
 * `zod` por URL absoluta en los modulos construidos: el navegador NO resuelve el specifier desnudo `zod` (lo resuelve
 * el import map de la pagina que carga el modulo). Se apunta al MISMO archivo del kit que usa el import map.
 */
function zodPorUrlAbsoluta(): void {
  const cfg = JSON.parse(readFileSync(join(raiz, 'deno.json'), 'utf8')) as { imports: Record<string, string> };
  const kit = cfg.imports['@jeff-aporta/iswc-base/'];
  if (!kit) throw new Error('build: deno.json no mapea @jeff-aporta/iswc-base/');
  const url = `${kit}lib/zod.min.mjs`;
  const modulosDe = (dir: string): string[] => {
    const out: string[] = [];
    const caminar = (d: string): void => {
      for (const e of readdirSync(d, { withFileTypes: true })) {
        const p = join(d, e.name);
        if (e.isDirectory()) caminar(p);
        else if (e.name.endsWith('.mjs')) out.push(p);
      }
    };
    if (existsSync(dir)) caminar(dir);
    return out;
  };
  let n = 0;
  for (const modulo of modulosDe(join(raiz, 'dist/cdn'))) {
    const antes = readFileSync(modulo, 'utf8');
    const despues = antes.replace(/(\bfrom|\bimport)(["'])zod\2/g, `$1$2${url}$2`);
    if (despues === antes) continue;
    writeFileSync(modulo, despues);
    n++;
  }
  if (n) console.log(`[build] zod por URL absoluta en ${n} modulos (${url})`);
}

/** Alias del registrador del plugin absorbido: `iswdLoader.min.mjs` importa el loader único (`iswdtLoader.min.mjs`). */
function aliasLoaders(): void {
  for (const alias of ALIAS_LOADERS) writeFileSync(join(raiz, `dist/cdn/${alias}.min.mjs`), `import "./${PREFIJO}Loader.min.mjs";
`);
}

sellarManifiesto();
await construirApp(opts);
recursos();
aliasLoaders();
zodPorUrlAbsoluta();
if (Deno.args.includes('--watch')) {
  await vigilarApp(opts, async () => {
    const r = await new Deno.Command(Deno.execPath(), { args: ['task', 'build:scss'], cwd: raiz }).output();
    recursos();
    aliasLoaders();
    zodPorUrlAbsoluta();
    return r;
  });
} else await stop();
