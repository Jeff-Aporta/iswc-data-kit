// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
// pedidos-cancelacion.test.ts — QUÉ de la cancelación de platos (demo de pedidos).
//
// Las reglas de la casa viven en `view/demo/pedidos/reglas.js` (sin DOM: por eso se prueban aquí) y el tablero
// (`iswc-kanban`) trae el mecanismo: botón de cancelar, motivo en el tooltip cuando no se puede, franja gris
// de datos muertos al pie de la tarjeta y el evento cancelable `iswc-kanban-cancel`.
//
//   W-PED-01  un plato que AÚN NO fue atendido se puede cancelar.
//   W-PED-02  un plato en «En preparación» se puede cancelar si lleva MENOS de 2 minutos.
//   W-PED-03  un plato en «En preparación» con más de 2 minutos NO se puede cancelar (y dice por qué).
//   W-PED-04  un plato en otra etapa (listo, reparto) NO se puede cancelar.
//   W-PED-05  la ventana de cortesía son 2 minutos y el tiempo se mide en la etapa actual.
//   W-PED-06  el tablero expone la regla, el evento cancelable y la franja gris de datos muertos.
import { definirPruebas } from '@jeff-aporta/iswc-base/vendor-distributions/shared/testing/pruebas.ts';
import { LIMITE_PREPARACION_MS, msEnEtapa, reglaCancelacion } from '../../../view/demo/pedidos/reglas.js';

const raiz = new URL('../../../', import.meta.url);
const leer = (ruta: string): Promise<string> => Deno.readTextFile(new URL(ruta, raiz));

export default definirPruebas([
  {
    nombre: 'W-PED-01 un plato que aun no fue atendido se puede cancelar',
    categoria: 'what',
    async correr({ expect }) {
      const r = reglaCancelacion({ etapa: 'pendiente', atendido: false, msEnEtapa: 60_000 });
      expect('permitido', r.permitido === true, 'un plato sin atender se puede cancelar siempre');
      expect('motivo', r.motivo === '', 'no hay motivo si se puede');
    },
  },
  {
    nombre: 'W-PED-02 en preparacion se puede cancelar con menos de 2 minutos',
    categoria: 'what',
    async correr({ expect }) {
      const r = reglaCancelacion({ etapa: 'preparacion', atendido: true, msEnEtapa: 30_000 });
      expect('permitido', r.permitido === true, 'con 30 s en preparacion todavia se puede cancelar');
    },
  },
  {
    nombre: 'W-PED-03 en preparacion con mas de 2 minutos no se puede cancelar y dice el motivo',
    categoria: 'what',
    async correr({ expect }) {
      const r = reglaCancelacion({ etapa: 'preparacion', atendido: true, msEnEtapa: 3 * 60_000 });
      expect('permitido', r.permitido === false, 'a los 3 minutos ya no se puede cancelar');
      expect('motivo', /2 minutos/.test(r.motivo), `el motivo debe decir los 2 minutos: "${r.motivo}"`);
    },
  },
  {
    nombre: 'W-PED-04 en otra etapa no se puede cancelar',
    categoria: 'what',
    async correr({ expect }) {
      for (const etapa of ['listo', 'esperando', 'entregando', 'entregado']) {
        const r = reglaCancelacion({ etapa, atendido: true, msEnEtapa: 1000 });
        expect('permitido ' + etapa, r.permitido === false, `en ${etapa} no se puede cancelar`);
        expect('motivo ' + etapa, r.motivo.length > 0, 'el motivo va en el tooltip del boton');
      }
    },
  },
  {
    nombre: 'W-PED-05 la ventana de cortesia son 2 minutos y el tiempo se mide en la etapa actual',
    categoria: 'what',
    async correr({ expect, eq }) {
      eq('limite', LIMITE_PREPARACION_MS, 120_000);
      const ahora = Date.now();
      const enCurso = msEnEtapa({ track: [{ stage: 'preparacion', enter: ahora - 5_000 }] });
      expect('en curso', enCurso >= 4_500 && enCurso <= 6_000, `debe medir el tiempo en la etapa: ${enCurso}`);
      const cerrado = msEnEtapa({ track: [{ stage: 'preparacion', enter: ahora - 5_000, leave: ahora }] });
      eq('cerrado', cerrado, 0);
      eq('sin tramo', msEnEtapa({}), 0);
    },
  },
  {
    nombre: 'W-PED-06 el tablero expone la regla, el evento cancelable y la franja gris',
    categoria: 'what',
    async correr({ expect }) {
      const kanban = await leer('src/js/components/iswdt/data/kanban.ts');
      expect('canCancel', /canCancel\??\s*[:(]/.test(kanban), 'el tablero debe exponer la regla de la app');
      expect('cancelOwner', kanban.includes('cancelOwner'), 'el tablero debe saber que tarjeta hospeda el dato muerto');
      expect('cancel()', /\bcancel\(card: HTMLElement/.test(kanban), 'el tablero debe tener cancel()');
      expect('evento cancelable', kanban.includes("'iswc-kanban-cancel'") && kanban.includes('cancelable: true'), 'el evento de cancelacion debe ser cancelable');
      expect('franja gris', kanban.includes('addCancelado') && kanban.includes('cancelados'), 'la tarjeta debe pintar la franja de datos muertos');
      const scss = await leer('src/js/components/iswdt/data/kanban.scss');
      expect('estilo de la franja', scss.includes('.cancelados') && scss.includes('line-through'), 'la franja va en gris y tachada');
    },
  },
]);
