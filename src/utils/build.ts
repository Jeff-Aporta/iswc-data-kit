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
import { construirApp, vigilarApp } from 'https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@278a02dad912622126c7ba827e729719af52ca13/dist/cdn/build/construir-app.ts';
import { APP_TAGS, KIT_TAGS, LAYOUTS, mapaRutas, PREFIJO, RUTAS_PUBLICAS, SHELL_CRITICO, tagsArranque, VIEW_TAGS, VISTAS } from '../js/kit-tags.ts';

// La ruta publicada de un tag (en `RUTAS`) no lleva extensión: aquí se pasa a su fuente `.ts`.
const fuente = (rel: string) => `${rel.startsWith('js/') ? `src/${rel}` : rel}.ts`;
// El módulo que el HTML importa al arrancar (`import('./dist/cdn/js/kit-tags.min.mjs')`).
const MODULO_ARRANQUE = 'src/js/kit-tags.ts';
// Las páginas de la vista `panel` (la vista aislada y su playground): mismo arranque que la galería.
const PAGINAS_PANEL = { kit: [...SHELL_CRITICO], app: [...VIEW_TAGS.panel, MODULO_ARRANQUE] };
// Páginas «visor» y «editor» de diagramas por enlace (?kind=&json=) (absorbidas de iswc-diagrams): su cierre es el del estudio.
const PAGINAS_ESTUDIO = { kit: ['iswc-icon'], app: ['src/js/diagrams/utils/diagram-studio.ts'] };
// La vista de la comanda (QA del tablero con ítems y bloqueo por grupo): su cierre es el del tablero.
const PAGINAS_KANBAN = { kit: [...SHELL_CRITICO], app: ['iswc-kanban', 'iswc-kanban-card', 'iswc-kanban-column', MODULO_ARRANQUE] };
// La vista de la bitácora de webhooks (QA del log con la carga útil y su resultado): su cierre es el del log.
const PAGINAS_TRACE = { kit: [...SHELL_CRITICO], app: ['iswc-trace-log', MODULO_ARRANQUE] };
// El motor de navegador de DER (la base de datos de las vistas): por CDN, con el SHA pinado (nunca `@main`).
const IMPORT_MAP_DER = { '@der/navegador': 'https://cdn.jsdelivr.net/gh/Jeff-Aporta/DER@7f340386ca8403af57b48c5a9724cfc3f61a5b4f/src/02-controllers/navegador/navegador.js' };
// Registrador del plugin absorbido (iswc-diagrams → iswd): alias del loader único.
const ALIAS_LOADERS = ['iswdLoader'];
const raiz = join(import.meta.dirname!, '..', '..');
const version = (JSON.parse(Deno.readTextFileSync(join(raiz, 'deno.json'))) as { version?: string }).version ?? '0.1.0';

const opts = {
  raiz,
  prefijo: PREFIJO,
  planos: ['src/js/boot.ts'],
  tags: Object.fromEntries(Object.entries(mapaRutas()).map(([t, r]) => [t, fuente(r)])),
  // El motor de DER (la base de datos del navegador) lo piden las vistas: alias con SHA fijo.
  importMap: IMPORT_MAP_DER,
  html: [
    // El playground de TODO (componentes y vistas) vive en `demo/` (regla del autor, 10-dic-2026):
    // el shell compartido del kit (iswc-doc-demo + montarGaleria).
    { archivo: 'demo/index.html', kit: [...SHELL_CRITICO], app: [...tagsArranque(), MODULO_ARRANQUE] },
    // Las vistas propias de la LIB (estándar iswc-foundation): `view/<vista>/index.html` (la vista) y
    // `demo/<vista>/index.html` (su playground, en la galería).
    { archivo: 'view/panel/index.html', ...PAGINAS_PANEL },
    { archivo: 'demo/panel/index.html', ...PAGINAS_PANEL },
    // La vista de la comanda (QA del tablero con ítems y bloqueo por grupo).
    { archivo: 'view/kanban/index.html', ...PAGINAS_KANBAN },
    // El indice de prueba de la LIB y la pagina de prueba propia de `iswc-stat-group` (datos sembrados con DER navegador).
    { archivo: 'view/index.html', kit: [...SHELL_CRITICO] },
    { archivo: 'view/stat-group/index.html', kit: [...SHELL_CRITICO], app: ['iswc-stat-group', 'iswc-stat', MODULO_ARRANQUE] },
    // La vista de la bitácora de webhooks (QA del log con la carga útil y su resultado).
    { archivo: 'view/trace-log/index.html', ...PAGINAS_TRACE },
    // El playground de cada vista (la vista aislada, con sus datos de muestra).
    { archivo: 'demo/vistas/index.html', kit: [...SHELL_CRITICO], app: [...VIEW_TAGS.vistas, MODULO_ARRANQUE] },
    { archivo: 'demo/editores/index.html', kit: [...SHELL_CRITICO], app: [...VIEW_TAGS.editores, MODULO_ARRANQUE] },
    { archivo: 'demo/estudio/index.html', kit: [...SHELL_CRITICO], app: [...VIEW_TAGS.vistas, ...VIEW_TAGS.editores, MODULO_ARRANQUE] },
    // El estudio de diagramas: visor y editor por enlace.
    { archivo: 'demo/estudio/view.html', ...PAGINAS_ESTUDIO },
    { archivo: 'demo/estudio/edit.html', ...PAGINAS_ESTUDIO },
    // La pagina de prueba del componente (aislada, con sus datos sembrados por el motor de DER).
    { archivo: 'view/transfer/index.html', kit: [...SHELL_CRITICO], app: [...VIEW_TAGS.transfer, MODULO_ARRANQUE] },
    // La pagina de prueba de la barra de filtros (los locales, los canales, los usuarios y los turnos, por DER).
    { archivo: 'view/report-filters/index.html', kit: [...SHELL_CRITICO], app: ['iswc-report-filters', MODULO_ARRANQUE] },
    // La pagina de prueba de la barra de exportacion (las ventas del reporte, por DER).
    { archivo: 'view/export-bar/index.html', kit: [...SHELL_CRITICO], app: ['iswc-export-bar', MODULO_ARRANQUE] },
    // La pagina de prueba de la trazabilidad (los movimientos auditados, por DER).
    { archivo: 'view/audit-trail/index.html', kit: [...SHELL_CRITICO], app: ['iswc-audit-trail', MODULO_ARRANQUE] },
    // La pagina de prueba del nivel de stock (los niveles de los insumos, por DER).
    { archivo: 'view/stock-level/index.html', kit: [...SHELL_CRITICO], app: ['iswc-stock-level', MODULO_ARRANQUE] },
    // La pagina de prueba del tablero de indicadores (los KPIs y sus series, por DER).
    { archivo: 'view/kpi-dashboard/index.html', kit: [...SHELL_CRITICO], app: ['iswc-kpi-dashboard', 'iswc-stat', 'iswc-sparkline', MODULO_ARRANQUE] },
    // La pagina de prueba de la matriz de permisos (los roles, los permisos y las asignaciones, por DER).
    { archivo: 'view/permission-matrix/index.html', kit: [...SHELL_CRITICO], app: ['iswc-permission-matrix', MODULO_ARRANQUE] },
    { archivo: 'demo/transfer/index.html', kit: [...SHELL_CRITICO], app: [...VIEW_TAGS.transfer, MODULO_ARRANQUE] },
    // La pagina de prueba del convertidor de unidades (las unidades del insumo y el rendimiento de la receta).
    { archivo: 'view/unit-converter/index.html', kit: [...SHELL_CRITICO], app: ['iswc-unit-converter', MODULO_ARRANQUE] },
    // La pagina de prueba del arbol de bodegas (las bodegas, las existencias y el traspaso entre bodegas).
    { archivo: 'view/warehouse-tree/index.html', kit: [...SHELL_CRITICO], app: ['iswc-warehouse-tree', MODULO_ARRANQUE] },
    // La pagina de prueba de la orden de compra (los proveedores y las ordenes, por DER).
    { archivo: 'view/purchase-order/index.html', kit: [...SHELL_CRITICO], app: ['iswc-purchase-order', MODULO_ARRANQUE] },
    // La pagina de prueba del editor de recetas (el escandallo: los insumos, el rendimiento, el costo y el margen).
    { archivo: 'view/recipe-editor/index.html', kit: [...SHELL_CRITICO], app: ['iswc-recipe-editor', MODULO_ARRANQUE] },
    // La pagina de prueba de la toma de inventario (las existencias, los conteos y el ajuste, por DER).
    { archivo: 'view/stock-count/index.html', kit: [...SHELL_CRITICO], app: ['iswc-stock-count', MODULO_ARRANQUE] },
    // La pagina de prueba de la clonacion masiva (las clonaciones entre locales y su historial, por DER).
    { archivo: 'view/bulk-clone-progress/index.html', kit: [...SHELL_CRITICO], app: ['iswc-bulk-clone-progress', MODULO_ARRANQUE] },
    // La pagina de prueba del ingreso de mercaderia (las lineas de la factura, las bodegas y las existencias, por DER).
    { archivo: 'view/receiving-sheet/index.html', kit: [...SHELL_CRITICO], app: ['iswc-receiving-sheet', MODULO_ARRANQUE] },
  ],
  // El DER del navegador (IndexedDB/localStorage) entra por CDN con su SHA: las paginas que siembran datos
  // lo usan por el alias `@der/navegador`.
  importMap: {
    '@der/navegador': 'https://cdn.jsdelivr.net/gh/Jeff-Aporta/DER@7f340386ca8403af57b48c5a9724cfc3f61a5b4f/src/02-controllers/navegador/navegador.js',
  },
  externos: ['@der/navegador'],
  // `registra`: los tags que el plugin publica y que NO llevan su prefijo (`iswc-*` los del ecosistema: el kit
  // no renombra tags). Sin esta lista el build los rechaza; el registro del kit (`scripts/plugins.json`) tiene
  // que declarar LOS MISMOS tags.
  // El motor de navegador de DER (por CDN, con el SHA pinado): lo usan las paginas que siembran datos.
  importMap: {
    '@der/navegador': 'https://cdn.jsdelivr.net/gh/Jeff-Aporta/DER@7f340386ca8403af57b48c5a9724cfc3f61a5b4f/src/02-controllers/navegador/navegador.js',
  },
  plugin: {
    app: 'iswc-data-kit',
    repo: 'Jeff-Aporta/iswc-data-kit',
    titulo: 'Kit de datos ISWC',
    version,
    registra: [...APP_TAGS, ...Object.values(VIEW_TAGS).flat()],
    // Vistas, layouts y rutas: lo que hace que el plugin sea COMPLETO (el gateway enruta por ruta).
    vistas: VISTAS,
    layouts: LAYOUTS,
    rutas: RUTAS_PUBLICAS,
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
  // El manifiesto va también a `dist/cdn/`: sus rutas, relativas a `dist/cdn/demo/`, pierden el prefijo `src/`
  // (el módulo se publica en `js/components/…`, no en `src/js/components/…`).
  const manifiesto = join(raiz, 'demo/manifest.json');
  if (existsSync(manifiesto)) {
    mkdirSync(join(raiz, 'dist/cdn/demo'), { recursive: true });
    const publicado = (JSON.parse(readFileSync(manifiesto, 'utf8')) as { tag: string; file: string }[]).map((e) => ({
      ...e,
      file: e.file.replace(/(\.\.\/)src\//, '$1'),
    }));
    writeFileSync(join(raiz, 'dist/cdn/demo/manifest.json'), `${JSON.stringify(publicado, null, 2)}\n`);
  }
}

/**
 * Convención del kit «con `?v=` si el origen es mutable»: cada `file` de `demo/manifest.json` lleva el hash corto de su
 * contenido, así un JSON de vista cambiado nunca se sirve desde la caché del navegador.
 */
function sellarManifiesto(): void {
  const ruta = join(raiz, 'demo/manifest.json');
  if (!existsSync(ruta)) return;
  const lista = JSON.parse(readFileSync(ruta, 'utf8')) as { tag: string; file: string }[];
  for (const item of lista) {
    const limpio = item.file.replace(/\?v=.*$/, '');
    const destino = join(raiz, 'demo', limpio);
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

/**
 * El pie de tema y paleta: UNA plantilla (`src/partials/pie-tema.html`) inyectada en TODAS las
 * páginas de `view/` y `demo/`. Es el generador de las vistas: nadie escribe el pie a mano.
 *
 * La inyección es idempotente (el bloque va entre marcas) y no toca el bloque de precarga.
 */
function inyectarPieTema(): void {
  const plantilla = readFileSync(join(raiz, 'src', 'partials', 'pie-tema.html'), 'utf8').trim();
  const inicio = '<!-- pie-tema: inicio';
  const fin = '<!-- pie-tema: fin -->';
  const paginas: string[] = [];
  const recorrer = (dir: string): void => {
    if (!existsSync(dir)) return;
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) recorrer(p);
      else if (e.name.endsWith('.html')) paginas.push(p);
    }
  };
  recorrer(join(raiz, 'view'));
  recorrer(join(raiz, 'demo'));
  // El bloque del pie (de su marca de inicio a la de fin): se quitan TODOS y se pone uno solo.
  const bloque = new RegExp(`${inicio.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\s\\S]*?${fin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\n?`, 'g');
  let n = 0;
  for (const pagina of paginas) {
    const texto = readFileSync(pagina, 'utf8');
    const sinPie = texto.replace(bloque, '');
    const salida = sinPie.includes('</body>') ? sinPie.replace('</body>', `${plantilla}\n</body>`) : `${sinPie}\n${plantilla}\n`;
    if (salida === texto) continue;
    writeFileSync(pagina, salida);
    n++;
  }
  if (n) console.log(`[build] pie de tema inyectado en ${n} paginas`);
}

/** Alias del registrador del plugin absorbido: `iswdLoader.min.mjs` importa el loader único (`iswdtLoader.min.mjs`). */
function aliasLoaders(): void {
  for (const alias of ALIAS_LOADERS) writeFileSync(join(raiz, `dist/cdn/${alias}.min.mjs`), `import "./${PREFIJO}Loader.min.mjs";
`);
}

sellarManifiesto();
inyectarPieTema();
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
