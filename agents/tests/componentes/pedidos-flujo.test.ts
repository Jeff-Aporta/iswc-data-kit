// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
// pedidos-flujo.test.ts — QUÉ del flujo de la demo de pedidos: el MODO del pedido (repartidor ↔ mesero),
// el criterio del diálogo de cada paso, la alerta de la tarjeta y el ancho fijo de las columnas.
//
// Las reglas de la casa viven en `view/demo/pedidos/reglas.js` (sin DOM: por eso se prueban aquí); el tablero
// (`iswc-kanban`) trae el mecanismo genérico: `group-policy`, `step-dialog`, el pulso de la tarjeta y el token
// de ancho de columna.
//
//   W-PED-07  en «domicilio» el pedido no pasa a reparto hasta que todos sus platos (no cancelados) están «Listo».
//   W-PED-08  en «mesa» cada plato avanza solo (nunca hay espera).
//   W-PED-09  los platos cancelados no cuentan para habilitar el avance.
//   W-PED-10  el criterio del diálogo de paso lo declara la columna (`step-dialog`) y no hay «nota del paso».
//   W-PED-11  la alerta la lleva la tarjeta: ni la columna ni el tablero titilan.
//   W-PED-12  todas las columnas tienen el mismo ancho fijo (token `--iswc-kanban-column-width`).
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { LIMITE_PREPARACION_MS, MODO_DOMICILIO, MODO_MESA, msEnEtapa, reglaAvance, reglaCancelacion } from '../../../view/demo/pedidos/reglas.js';
import { join } from 'node:path';
import { readPage } from '../read-page.ts';

const raiz = new URL('../../../', import.meta.url);
const leer = (ruta: string): Promise<string> => Deno.readTextFile(new URL(ruta, raiz));

export default definirPruebas([
  {
    nombre: 'W-PED-07 en domicilio el pedido espera a que todos los platos esten en Listo',
    categoria: 'what',
    async correr({ expect }) {
      const platos = [
        { nombre: 'Pizza', estado: 'listo' },
        { nombre: 'Hamburguesa', estado: 'preparacion' },
      ];
      const r = reglaAvance({ modo: MODO_DOMICILIO, platos });
      expect('no permitido', r.permitido === false, 'con un plato en preparacion no puede pasar a reparto');
      expect('motivo', /Listo/.test(r.motivo) && /Hamburguesa/.test(r.motivo), `el motivo dice qué falta: "${r.motivo}"`);
      const todos = reglaAvance({ modo: MODO_DOMICILIO, platos: [{ nombre: 'Pizza', estado: 'listo' }] });
      expect('permitido', todos.permitido === true, 'con todos los platos en Listo puede pasar a reparto');
      expect('sin motivo', todos.motivo === '', 'si puede, no hay motivo');
    },
  },
  {
    nombre: 'W-PED-08 en mesa cada plato avanza solo (no hay espera del grupo)',
    categoria: 'what',
    async correr({ expect }) {
      const r = reglaAvance({ modo: MODO_MESA, platos: [{ nombre: 'Pizza', estado: 'preparacion' }] });
      expect('permitido', r.permitido === true, 'en mesa el plato avanza solo');
      expect('sin motivo', r.motivo === '', 'en mesa no hay motivo que bloquee');
    },
  },
  {
    nombre: 'W-PED-09 los platos cancelados no cuentan para habilitar el avance',
    categoria: 'what',
    async correr({ expect }) {
      const platos = [
        { nombre: 'Pizza', estado: 'listo' },
        { nombre: 'Hamburguesa', estado: 'preparacion', cancelado: true },
      ];
      const r = reglaAvance({ modo: MODO_DOMICILIO, platos });
      expect('permitido', r.permitido === true, 'el plato cancelado no impide el avance');
      expect('sin motivo', r.motivo === '', 'no hay motivo: el cancelado no cuenta');
    },
  },
  {
    nombre: 'W-PED-10 el criterio del dialogo lo declara la columna y no hay nota del paso',
    categoria: 'what',
    async correr({ expect }) {
      const flujo = await leer('src/js/components/iswdt/data/utils/kanban-flujo.ts');
      expect('sin nota del paso', !flujo.includes('Nota del paso'), 'el campo «Nota del paso» no existe');
      expect('notas opcionales', flujo.includes('label="Notas (opcional)"'), 'el único campo de texto se llama «Notas» y es opcional');
      expect('criterio', flujo.includes("'confirm'") && flujo.includes("'evidence'"), 'el criterio del paso es confirm/evidence');
      const kanban = await leer('src/js/components/iswdt/data/kanban.ts');
      expect('step-dialog', kanban.includes("'step-dialog'") && kanban.includes('#modoPaso'), 'la columna declara el criterio del diálogo');
      expect('uso del criterio', kanban.includes('this.#modoPaso(etapa)') && kanban.includes('this.#modoPaso(a.to)'), 'el tablero usa el criterio de la columna');
      const demo = readPage(join(Deno.cwd(), 'view/demo/pedidos/index.html'));
      expect('demo declara el criterio', demo.includes('step-dialog="confirm"') && demo.includes('step-dialog="evidence"'), 'la demo declara el criterio de cada paso');
    },
  },
  {
    nombre: 'W-PED-11 la alerta la lleva la tarjeta: ni la columna ni el tablero titilan',
    categoria: 'what',
    async correr({ expect }) {
      const kanban = await leer('src/js/components/iswdt/data/kanban.ts');
      expect('pulso en la tarjeta', kanban.includes("c.classList.toggle('iswc-fx-pulse'"), 'el pulso va en la tarjeta');
      const columna = /col\.classList\.(add|toggle|remove)\([^)]*iswc-fx/.test(kanban);
      expect('sin pulso en la columna', !columna, 'la columna no puede titilar: la alerta es de la tarjeta');
      expect('recordatorio en la tarjeta', kanban.includes('#recordatorio.add(c)'), 'el recordatorio pulsa las tarjetas de la columna');
      expect('sin pulso en el tablero', !/\.board\.classList\.(add|toggle|remove)\([^)]*iswc-fx/.test(kanban), 'el tablero no titila');
    },
  },
  {
    nombre: 'W-PED-12 todas las columnas tienen el mismo ancho fijo',
    categoria: 'what',
    async correr({ expect }) {
      const scss = await leer('src/js/components/iswdt/data/kanban.scss');
      expect('token', scss.includes('--iswc-kanban-column-width'), 'el ancho de columna es un token');
      const usos = scss.match(/var\(--iswc-kanban-column-width\)/g) ?? [];
      expect('uso', usos.length >= 2, `el token se usa en todos los layouts (${usos.length})`);
      expect('sin ancho suelto', !/flex:\s*0\s*0\s*17\.5em/.test(scss), 'no hay anchos literales: solo el token');
      const md = await leer('src/js/components/iswdt/data/kanban.md');
      expect('documentado', md.includes('--iswc-kanban-column-width'), 'el token de ancho está documentado en el .md del componente');
    },
  },
  {
    nombre: 'W-PED-13 la demo cambia de modo con el interruptor sin cambiar de tablero',
    categoria: 'what',
    async correr({ expect }) {
      const demo = await leer('view/demo/pedidos/pedidos.js');
      expect('interruptor', demo.includes("getElementById('sw-domicilio').addEventListener('change'"), 'el interruptor «A domicilio» cambia el modo');
      expect('politica de grupo', demo.includes("setAttribute('group-policy'"), 'el modo fija la política de grupo del tablero');
      expect('mismo tablero', !demo.includes('createElement(\'iswc-kanban\''), 'la demo no crea otro tablero: es el mismo');
      expect('regla usada', demo.includes('reglaAvance('), 'la demo usa la regla del modo');
    },
  },
  {
    nombre: 'W-PED-14 la regla de cancelacion sigue viva (no atendido o menos de 2 minutos)',
    categoria: 'what',
    async correr({ expect, eq }) {
      eq('limite', LIMITE_PREPARACION_MS, 120_000);
      expect('sin atender', reglaCancelacion({ etapa: 'pendiente', atendido: false }).permitido === true, 'sin atender se puede cancelar');
      expect('en preparacion', reglaCancelacion({ etapa: 'preparacion', atendido: true, msEnEtapa: 30_000 }).permitido === true, 'con menos de 2 minutos se puede cancelar');
      expect('tarde', reglaCancelacion({ etapa: 'preparacion', atendido: true, msEnEtapa: 180_000 }).permitido === false, 'a los 3 minutos ya no se puede cancelar');
      eq('tiempo', msEnEtapa({ track: [{ stage: 'preparacion', enter: Date.now() - 1000 }] }) <= 2000, true);
    },
  },
]);
