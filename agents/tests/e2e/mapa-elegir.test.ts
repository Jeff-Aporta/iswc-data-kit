// @contexto INDICE.md · src/js/components/iswd/data-viz/maps.md
// mapa-elegir.test.ts — e2e de elegir un punto en `iswc-maps` (motor leaflet, atributo `pickable`).
//
//   W-E2E-MAPA-01  un clic pone el pin donde se pulso y avisa sus coordenadas; `pick` lo pone sin avisar.
import { fileURLToPath } from 'node:url';
import { serveDir } from '@std/http/file-server';
import type { Browser } from 'playwright';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { TIMEOUT_RENDER_NAVEGADOR, cerrarChromium, hayNavegadorDePruebas, lanzarChromium } from '../_shared/navegador.ts';

const raizRepo = fileURLToPath(new URL('../../../', import.meta.url));
const hayNavegador = await hayNavegadorDePruebas();

/** El navegador del archivo: lo cierra el hook `despues` (si la prueba muere antes de cerrarlo). */
let navegadorAbierto: Browser | null = null;

export default definirPruebas([
  {
    nombre: 'W-E2E-MAPA-01 un clic elige el punto y arrastrar el pin lo mueve',
    categoria: 'what',
    // La caja negra carga el motor de Leaflet desde el CDN y espera a las teselas: el plazo por defecto
    // (30 s) se queda corto con el equipo cargado (el pin tarda en aparecer).
    timeoutMs: TIMEOUT_RENDER_NAVEGADOR,
    async correr({ expect, saltar }) {
      if (!hayNavegador) return saltar('no hay navegador de pruebas');
      const ac = new AbortController();
      const srv = Deno.serve({ port: 0, hostname: '127.0.0.1', signal: ac.signal, onListen: () => {} }, (req) => serveDir(req, { fsRoot: raizRepo, quiet: true }));
      const navegador = await lanzarChromium();
      navegadorAbierto = navegador;
      try {
        const pagina = await navegador.newPage({ viewport: { width: 900, height: 700 } });
        await pagina.goto(`http://127.0.0.1:${(srv.addr as Deno.NetAddr).port}/view/stat-group/index.html`, { waitUntil: 'load' });
        await pagina.evaluate(async () => {
          await import(new URL('../../dist/cdn/js/components/iswd/data-viz/maps.min.mjs', location.href).href);
          const mapa = document.createElement('iswc-maps');
          mapa.setAttribute('engine', 'leaflet');
          mapa.setAttribute('pickable', '');
          mapa.setAttribute('center', '4.5339,-75.6811');
          mapa.style.cssText = 'position:fixed;inset:0;z-index:99999';
          const w = window as unknown as { puntos: { lat: number; lon: number }[] };
          w.puntos = [];
          mapa.addEventListener('iswc-pick', (e) => w.puntos.push((e as CustomEvent<{ lat: number; lon: number }>).detail));
          document.body.append(mapa);
          await (mapa as unknown as { pick(p: [number, number], z: number): Promise<void> }).pick([4.5339, -75.6811], 15);
        });
        const puntos = () => pagina.evaluate(() => (window as unknown as { puntos: { lat: number; lon: number }[] }).puntos);
        const pin = pagina.locator('iswc-maps .iswc-map-pin');
        await pin.waitFor({ timeout: 15_000 });
        expect('poner el punto por codigo no avisa', (await puntos()).length === 0);
        const caja = (await pagina.locator('iswc-maps .canvas').boundingBox())!;
        const x = caja.x + caja.width / 2 + 120;
        const y = caja.y + caja.height / 2 - 80;
        await pagina.mouse.click(x, y);
        await pagina.waitForTimeout(500);
        const [uno] = await puntos();
        expect('el clic avisa un punto al nororiente del centro', !!uno && uno.lat > 4.5339 && uno.lon > -75.6811, JSON.stringify(uno));
        const punta = (await pin.boundingBox())!;
        expect('la punta del pin queda donde se pulso', Math.abs(punta.x + punta.width / 2 - x) < 3 && Math.abs(punta.y + punta.height - y) < 4, JSON.stringify(punta));
        await pagina.mouse.move(punta.x + 15, punta.y + 15);
        await pagina.mouse.down();
        await pagina.mouse.move(punta.x - 100, punta.y + 90, { steps: 6 });
        await pagina.mouse.up();
        await pagina.waitForTimeout(300);
        const dos = (await puntos())[1];
        expect('arrastrar el pin avisa el punto nuevo', !!dos && dos.lat < uno!.lat && dos.lon < uno!.lon, JSON.stringify(dos));
        expect('hay un solo pin', await pin.count() === 1);
      } finally {
        await navegador.close().catch(() => {});
        navegadorAbierto = null;
        ac.abort();
        await srv.finished;
      }
    },
  },
], { despues: async () => { if (navegadorAbierto) await cerrarChromium(navegadorAbierto); } });
