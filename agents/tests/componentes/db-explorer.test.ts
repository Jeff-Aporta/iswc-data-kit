// @contexto src/js/components/iswdt/data/db-explorer.md
// db-explorer.test.ts — el esquema de una base convertido en diagrama, sin navegador.
import { JSDOM } from 'jsdom';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { erPayload, fullValue, hubs, neighbours, readDatabases } from '../../../src/js/components/iswdt/data/utils/db-explorer.ts';

const dom = new JSDOM('<!doctype html><html lang="es"><body></body></html>', { pretendToBeVisual: true });
const globals = globalThis as unknown as Record<string, unknown>;
for (const key of ['window', 'document', 'HTMLElement', 'Element', 'Node', 'customElements', 'CustomEvent', 'Event', 'CSSStyleSheet', 'ShadowRoot', 'MutationObserver', 'requestAnimationFrame', 'getComputedStyle', 'navigator', 'DocumentFragment', 'HTMLTemplateElement', 'HTMLInputElement', 'Comment', 'Text', 'NodeFilter', 'cancelAnimationFrame']) {
  if (dom.window[key] !== undefined) globals[key] = dom.window[key];
}
await import('../../../src/js/components/iswdt/data/db-explorer.ts');

const col = (name: string, key = false) => ({ name, type: 'TEXT', key });
const to = (table: string, declared = true) => ({ column: `${table}_id`, table, targetColumn: 'id', declared });
const TABLES = readDatabases([{ name: 'x', tables: [
  { name: 'empresas', columns: [col('id', true)] },
  { name: 'clientes', columns: [col('id', true), col('nota'), col('empresas_id')], relations: [to('empresas')] },
  { name: 'pedidos', columns: [col('id', true), col('clientes_id')], relations: [to('clientes', false)] },
  ...Array.from({ length: 10 }, (_, i) => ({ name: `t${i}`, columns: [col('id', true), col('empresas_id')], relations: [to('empresas')] })),
] }])[0]!.tables;
type Payload = { erDiagram: { entities: { id: string; pos?: [number, number]; attributes: { name: string; key?: string }[] }[]; relations: { from: string; to: string; dashStyle: string }[] } };
const er = (...a: Parameters<typeof erPayload>) => (erPayload(...a) as Payload).erDiagram;

export default definirPruebas([
  {
    nombre: 'W-DBX-01 una tabla se dibuja con las que apunta y las que la apuntan',
    categoria: 'what',
    correr({ expect }) {
      const near = neighbours(TABLES, 'clientes').map((t) => t.name).join();
      expect('vecinas', near === 'clientes,empresas,pedidos', near);
      const d = er(neighbours(TABLES, 'clientes'), false, 'clientes');
      expect('todas sus columnas', d.entities.find((e) => e.id === 'clientes')?.attributes.length === 3);
      expect('punteada si la base no la hace cumplir', d.relations.find((r) => r.from === 'pedidos')?.dashStyle === 'dashed');
      expect('llaves', d.entities.find((e) => e.id === 'pedidos')?.attributes.map((a) => a.key).join() === 'PK,FK');
    },
  },
  {
    nombre: 'W-DBX-02 el mapa entero trae todas las tablas, sin encimarlas y sin las líneas que lo tapan',
    categoria: 'what',
    correr({ expect }) {
      expect('la que todas usan', hubs(TABLES).join() === 'empresas', hubs(TABLES).join());
      const d = er(TABLES, true);
      expect('están todas', d.entities.length === TABLES.length);
      expect('solo las llaves', d.entities.find((e) => e.id === 'clientes')?.attributes.length === 2);
      expect('sin líneas a la que todas usan', !d.relations.some((r) => r.to === 'empresas') && d.relations.length === 1);
      expect('cada una en su sitio', new Set(d.entities.map((e) => e.pos?.join())).size === TABLES.length);
    },
  },
  {
    nombre: 'W-DBX-03 el valor de una celda se lee entero',
    categoria: 'what',
    correr({ expect }) {
      expect('JSON con sangría', fullValue('{"a":1}') === '{\n  "a": 1\n}');
      expect('lo que parece JSON y no lo es, tal cual', fullValue('[hola') === '[hola');
      expect('vacío', fullValue(null) === 'null');
      expect('cero no es vacío', fullValue(0) === '0');
    },
  },
  {
    nombre: 'W-DBX-04 las filas que llegan antes que la rejilla no se pierden',
    categoria: 'what',
    async correr({ expect }) {
      const settle = () => new Promise((r) => setTimeout(r, 60));
      const x = dom.window.document.createElement('iswc-db-explorer') as unknown as HTMLElement & { databases: unknown[]; page: unknown };
      dom.window.document.body.append(x as never);
      x.databases = [{ name: 'x', tables: [{ name: 'a', rows: 1, columns: [col('id', true)] }] }];
      await settle(); // al abrir la primera tabla se piden sus filas
      x.page = { columns: ['id'], rows: [{ id: 1 }], total: 1 };
      await settle();
      const got: string[] = [];
      dom.window.customElements.define('iswc-data-grid', class extends dom.window.HTMLElement {
        set columns(v: { field: string }[]) { got.push(`columnas ${v.map((c) => c.field).join()}`); }
        set rows(v: unknown[]) { got.push(`filas ${v.length}`); }
      });
      await settle();
      expect('las recibe al cargar', got.join(' · ') === 'columnas id · filas 1', got.join(' · '));
    },
  },
]);
