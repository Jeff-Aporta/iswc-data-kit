// @contexto INDICE.md · agents/scripts/README.md
/**
 * auditoria-tema.mjs — auditoría local de tema y paleta de las páginas de una app ISWC.
 *
 * Por cada página de `view/` (las vistas y el playground de `view/demo/`):
 *   - ¿hay pie con selector de paleta y conmutador de modo? (`iswc-palette-selector` / `iswc-theme-toggle`)
 *   - ¿cada componente `iswc-*` cambia de color al cambiar `data-palette` y `data-theme`?
 *   - ¿algún tag `iswc-*` queda sin definir?
 *   - ¿la página da errores de consola?
 *
 * El kit, el plugin de UI y el motor de DER llegan por CDN: sin red se sirven desde los clones
 * locales, en el SHA pineado (el mismo truco que las cajas negras de `agents/tests/e2e`).
 *
 * USO: deno run -A agents/scripts/auditoria-tema.mjs [raizRepo] [salida.json]
 */
import { existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { chromium } from 'npm:playwright@^1.62.1';

const RAIZ = process.argv[2] ?? new URL('../../', import.meta.url).pathname;
const SALIDA = process.argv[3] ?? join(RAIZ, '.tmp', 'auditoria-tema.json');
// El puerto: 0 = uno libre (el 4399 es el de la cola de agentes: nunca se ocupa).
const PUERTO = Number(Deno.env.get('AUDITORIA_TEMA_PUERTO') ?? 0);
const CLONES = [
  '/root/work/transversales/iswc-full/base/',
  '/root/work/transversales/',
  '/root/esclavos/wt/',
];
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
};

/** Primer clon local que existe (kit, plugin de UI o motor de DER). */
function clon(sufijo) {
  for (const raiz of CLONES) {
    const dir = join(raiz, sufijo);
    if (existsSync(dir)) return dir;
  }
  return null;
}

const CLON_KIT = clon('is-webcomponents');
const CLON_UI = clon('iswc-ui-kit');
const CLON_DER = clon('der');

/** El contenido de un fichero en el SHA pineado, servido desde el clon local (sin red). */
const CACHE = new Map();
async function gitShow(repo, sha, ruta) {
  if (!repo || !sha) return null;
  const clave = `${repo}@${sha}:${ruta}`;
  if (CACHE.has(clave)) return CACHE.get(clave);
  const cmd = new Deno.Command('git', { args: ['-C', repo, 'show', `${sha}:${ruta}`], stdout: 'piped', stderr: 'null' });
  const salida = await cmd.output();
  const cuerpo = salida.success ? new TextDecoder().decode(salida.stdout) : null;
  CACHE.set(clave, cuerpo);
  return cuerpo;
}

/** Los SHA pineados: el del kit y el de DER, del `deno.json`; el del plugin de UI, del registro del kit. */
async function pines() {
  const deno = JSON.parse(await Deno.readTextFile(join(RAIZ, 'deno.json')));
  const base = String(deno.imports['@jeff-aporta/iswc-base/'] ?? '');
  const kit = base.match(/is-webcomponents@([0-9a-f]{40})/)?.[1] ?? '';
  const der = String(deno.imports['@der/navegador'] ?? '').match(/DER@([0-9a-f]{40})/)?.[1] ?? '';
  const registro = await gitShow(CLON_KIT, kit, 'dist/cdn/plugins.json');
  let ui = '';
  try {
    const lista = JSON.parse(registro ?? '{}');
    ui = lista.plugins?.find((p) => p.app === 'iswc-ui-kit')?.sha ?? '';
  } catch { /* el registro no se pudo leer: el plugin de UI no se sirve */ }
  return { kit, der, ui };
}

const PINES = await pines();

/** Las páginas de `view/` (las vistas y el playground de `view/demo/`): las que audita la app. */
function paginas() {
  const lista = [];
  const caminar = (dir) => {
    if (!existsSync(dir)) return;
    for (const e of Deno.readDirSync(dir)) {
      const p = join(dir, e.name);
      if (e.isDirectory) caminar(p);
      else if (e.name.endsWith('.html')) lista.push(relative(RAIZ, p).replaceAll('\\', '/'));
    }
  };
  caminar(join(RAIZ, 'view'));
  return lista.sort();
}

/** Servidor estático del repo (para abrir las páginas en `127.0.0.1`). */
function servir() {
  const servidor = Deno.serve({ port: PUERTO, hostname: '127.0.0.1', onListen: () => {} }, (req) => {
    const url = new URL(req.url);
    const ruta = decodeURIComponent(url.pathname);
    let fichero = join(RAIZ, ruta);
    if (existsSync(fichero) && Deno.statSync(fichero).isDirectory) fichero = join(fichero, 'index.html');
    if (!existsSync(fichero)) return new Response('no', { status: 404 });
    const cuerpo = Deno.readFileSync(fichero);
    const tipo = MIME[fichero.slice(fichero.lastIndexOf('.'))] ?? 'application/octet-stream';
    return new Response(cuerpo, { headers: { 'content-type': tipo } });
  });
  return servidor;
}

/** La sonda: la firma de color de cada componente `iswc-*` (host + sombra). */
const SONDA = () => {
  const props = ['color', 'background-color', 'border-top-color', 'fill', 'stroke', 'outline-color', 'box-shadow'];
  const salida = {};
  const visitar = (raiz) => {
    for (const el of raiz.querySelectorAll('*')) {
      if (!el.localName.startsWith('iswc-')) continue;
      const firma = [];
      const mirar = (n) => {
        const c = getComputedStyle(n);
        firma.push(props.map((p) => c.getPropertyValue(p)).join('|'));
      };
      mirar(el);
      if (el.shadowRoot) el.shadowRoot.querySelectorAll('*').forEach((n, i) => { if (i < 120) mirar(n); });
      (salida[el.localName] ??= []).push(firma.join('#'));
      if (el.shadowRoot) visitar(el.shadowRoot);
    }
  };
  visitar(document);
  return salida;
};

const servidor = servir();
// El puerto real (con 0 el sistema da uno libre): la URL se arma con el.
const BASE = `http://127.0.0.1:${servidor.addr.port}/`;

/** El CDN se sirve desde los clones locales, en el SHA pineado (sin red). */
const enrutar = async (pg) => {
  await pg.route('https://**/*', async (ruta) => {
    const url = ruta.request().url();
    if (!/cdn\.jsdelivr\.net|raw\.githack\.com/.test(url)) { await ruta.continue(); return; };
    // Cada URL trae su propio SHA: se sirve desde el clon local, en ese SHA (el espejo local).
    const casa = (patron, repo) => {
      const hallada = url.match(patron);
      const sha = hallada?.[1] ?? '';
      const limpio = hallada?.[2]?.split(/[?#]/)[0] ?? '';
      return hallada && limpio ? { repo, sha, ruta: limpio } : null;
    };
    const hallada =
      casa(/\/is-webcomponents@([0-9a-f]{40})\/(.*)$/, CLON_KIT) ??
      casa(/\/iswc-ui-kit@([0-9a-f]{40})\/(.*)$/, CLON_UI) ??
      casa(/\/DER@([0-9a-f]{40})\/(.*)$/, CLON_DER);
    const icono = url.match(/api\.iconify\.design\/(.*)$/);
    if (icono) {
      const local = join(RAIZ, 'src', 'assets', 'iconify', icono[1]);
      if (existsSync(local)) { await ruta.fulfill({ body: Deno.readFileSync(local), contentType: 'image/svg+xml' }); return; };
      await ruta.abort();
      return;
    }
    if (!hallada) { await ruta.abort(); return; };
    const cuerpo = await gitShow(hallada.repo, hallada.sha, hallada.ruta);
    if (cuerpo === null) { await ruta.abort(); return; };
    const tipo = hallada.ruta.endsWith('.css') ? 'text/css' : hallada.ruta.endsWith('.json') ? 'application/json' : 'text/javascript';
    await ruta.fulfill({ body: cuerpo, contentType: tipo });
  });
};

let navegador = await chromium.launch({ headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const informe = [];

for (const p of paginas()) {
  const r = { pagina: p, errores: [] };
  let ctx = null;
  try {
    if (!navegador.isConnected()) navegador = await chromium.launch({ headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
    ctx = await navegador.newContext({ viewport: { width: 1280, height: 900 } });
    const pg = await ctx.newPage();
    await enrutar(pg);
    pg.on('pageerror', (e) => r.errores.push(String(e.message).slice(0, 160)));
    pg.on('console', (m) => { if (m.type() === 'error') r.errores.push(m.text().slice(0, 160)); });
    await pg.goto(`${BASE}${p}`, { waitUntil: 'commit', timeout: 25000 });
    await pg.waitForTimeout(4000);
    r.footer = await pg.evaluate(() => ({
      palette: !!document.querySelector('iswc-palette-selector'),
      mode: !!document.querySelector('iswc-theme-toggle'),
    }));
    const poner = (t, pal) => pg.evaluate(([t, pal]) => {
      document.documentElement.dataset.theme = t;
      document.documentElement.dataset.palette = pal;
    }, [t, pal]);
    await poner('light', 'delfin');
    await pg.waitForTimeout(400);
    const a = await pg.evaluate(SONDA);
    await poner('light', 'cardenal');
    await pg.waitForTimeout(400);
    const b = await pg.evaluate(SONDA);
    await poner('dark', 'delfin');
    await pg.waitForTimeout(400);
    const c = await pg.evaluate(SONDA);
    r.sinPalette = [];
    r.sinModo = [];
    r.sinDefinir = [];
    for (const tag of Object.keys(a)) {
      if (!(await pg.evaluate((t) => !!customElements.get(t), tag))) { r.sinDefinir.push(tag); continue; }
      if (JSON.stringify(a[tag]) === JSON.stringify(b[tag])) r.sinPalette.push(tag);
      if (JSON.stringify(a[tag]) === JSON.stringify(c[tag])) r.sinModo.push(tag);
    }
  } catch (e) {
    r.errores.push('carga: ' + String(e.message).slice(0, 140));
  } finally {
    if (ctx) await ctx.close().catch(() => {});
  }
  informe.push(r);
  process.stdout.write('.');
}

await Deno.mkdir(join(RAIZ, '.tmp'), { recursive: true });
await Deno.writeTextFile(SALIDA, JSON.stringify(informe, null, 1));
await navegador.close().catch(() => {});
await servidor.shutdown();

const sinFooter = informe.filter((r) => r.footer && !(r.footer.palette && r.footer.mode));
const todos = (k) => [...new Set(informe.flatMap((r) => r[k] ?? []))].sort();
console.log(`\npáginas ${informe.length} · sin pie completo ${sinFooter.length}`);
for (const r of sinFooter) console.log(`  sin pie: ${r.pagina}`);
console.log('no reaccionan a palette:', todos('sinPalette').join(' '));
console.log('no reaccionan a modo:', todos('sinModo').join(' '));
console.log('sin definir:', todos('sinDefinir').join(' '));
console.log('con errores:', informe.filter((r) => r.errores.length).map((r) => r.pagina).join(' '));
