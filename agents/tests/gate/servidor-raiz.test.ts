// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
/**
 * servidor-raiz.test.ts — el servidor de los e2e solo se reutiliza si es de ESTE checkout.
 *
 *   W-GATE-RAIZ-01  dos checkouts sirviendo a la vez no se mezclan: el puerto ajeno no se reusa
 *   W-GATE-RAIZ-02  el servidor de este checkout sí se reusa (mismo puerto) y no se apaga al final
 *   W-GATE-RAIZ-03  el servidor ajeno sigue vivo después (nunca se mata lo que no se encendió)
 */
import { definirPruebas } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';
import { RUTA_SELLO, asegurarServidor, conSello, leerSello, selloDe } from '@jeff-aporta/iswc-base/vendor-distributions/shared/tools/servidor-e2e.ts';

const RAIZ = Deno.cwd();
const TIMEOUT = 60_000;

/** Un puerto libre alto (los e2e usan 8850+; aquí, para no pisar a nadie). */
const puertoLibre = (): number => {
  const listener = Deno.listen({ port: 0, hostname: '127.0.0.1' });
  const puerto = (listener.addr as Deno.NetAddr).port;
  listener.close();
  return puerto;
};

/** Un servidor ajeno: sirve el sello de otra raíz (como si fuera otro checkout en la máquina). */
const servidorAjeno = async (puerto: number, raizAjena: string): Promise<() => Promise<void>> => {
  const sello = await selloDe(raizAjena);
  const ac = new AbortController();
  const srv = Deno.serve({ port: puerto, hostname: '127.0.0.1', signal: ac.signal, onListen: () => {} }, conSello(sello, () => new Response('ajeno', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })));
  return async () => { ac.abort(); await Promise.race([srv.finished, new Promise((resolver) => setTimeout(resolver, 2000))]); };
};

export default definirPruebas([
  {
    nombre: 'W-GATE-RAIZ-01 dos checkouts sirviendo a la vez no se mezclan',
    categoria: 'what',
    timeoutMs: TIMEOUT,
    async correr({ expect, eq, diag }) {
      const puertoAjeno = puertoLibre();
      const apagarAjeno = await servidorAjeno(puertoAjeno, '/tmp');
      Deno.env.delete('E2E_BASE_URL');
      Deno.env.set('E2E_PORT', String(puertoAjeno));
      const nuestro = await asegurarServidor(RAIZ);
      try {
        const puerto = Number(new URL(nuestro.base).port);
        expect('el puerto ajeno no se reusa', puerto !== puertoAjeno, `ajeno: ${puertoAjeno}, nuestro: ${puerto}`);
        eq('el puerto que se usa sirve el sello de ESTE checkout', await leerSello(puerto), await selloDe(RAIZ));
        diag(`ajeno ${puertoAjeno} · nuestro ${puerto}`);
      } finally {
        await nuestro.apagar();
        await apagarAjeno();
        Deno.env.delete('E2E_PORT');
      }
    },
  },
  {
    nombre: 'W-GATE-RAIZ-02 el servidor de este checkout se reusa y no se apaga al final',
    categoria: 'what',
    timeoutMs: TIMEOUT,
    async correr({ expect, eq }) {
      Deno.env.delete('E2E_BASE_URL');
      const primero = await asegurarServidor(RAIZ);
      const segundo = await asegurarServidor(RAIZ);
      try {
        eq('el segundo uso reutiliza el mismo puerto', segundo.base, primero.base);
        const puerto = Number(new URL(segundo.base).port);
        expect('el servidor reusado sigue respondiendo', await leerSello(puerto) !== null);
      } finally {
        await segundo.apagar();
        await primero.apagar();
      }
    },
  },
  {
    nombre: 'W-GATE-RAIZ-03 el servidor ajeno sigue vivo (nunca se mata lo ajeno)',
    categoria: 'what',
    timeoutMs: TIMEOUT,
    async correr({ expect }) {
      const puertoAjeno = puertoLibre();
      const apagarAjeno = await servidorAjeno(puertoAjeno, '/tmp');
      Deno.env.delete('E2E_BASE_URL');
      Deno.env.set('E2E_PORT', String(puertoAjeno));
      const nuestro = await asegurarServidor(RAIZ);
      try {
        expect('el servidor ajeno sigue en pie', await leerSello(puertoAjeno) !== null);
        await nuestro.apagar();
      } finally {
        await apagarAjeno();
        Deno.env.delete('E2E_PORT');
      }
    },
  },
]);
