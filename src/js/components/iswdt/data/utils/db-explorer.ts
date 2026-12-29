// @contexto INDICE.md · src/js/components/iswdt/data/db-explorer.md
/** db-explorer.ts — leer el esquema de una base y convertirlo en diagrama. Sin DOM. */
import type { Database, DbTable } from '../schemas/db-explorer.schemas.js';

const rec = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' ? v as Record<string, unknown> : {});
const list = (v: unknown): Record<string, unknown>[] => (Array.isArray(v) ? v.map(rec) : []);
const num = (v: unknown): number => (Number(v) > 0 ? Number(v) : 0);

export function readDatabases(raw: unknown): Database[] {
  return list(raw).filter((d) => d['name']).map((d) => ({
    name: String(d['name']), bytes: num(d['bytes']),
    tables: list(d['tables']).filter((t) => t['name']).map((t) => ({
      name: String(t['name']), rows: num(t['rows']), bytes: num(t['bytes']),
      columns: list(t['columns']).map((c) => ({ name: String(c['name'] ?? ''), type: String(c['type'] ?? ''), key: c['key'] === true, nullable: c['nullable'] === true, secret: c['secret'] === true })),
      relations: list(t['relations']).map((r) => ({ column: String(r['column'] ?? ''), table: String(r['table'] ?? ''), targetColumn: String(r['targetColumn'] ?? ''), declared: r['declared'] === true })),
    })).sort((a, b) => a.name.localeCompare(b.name)),
  }));
}

/** La tabla con sus vecinas directas: las que apunta y las que la apuntan. */
export function neighbours(tables: readonly DbTable[], name: string): DbTable[] {
  const own = tables.find((t) => t.name === name);
  const near = new Set([name, ...(own?.relations.map((r) => r.table) ?? []), ...tables.filter((t) => t.relations.some((r) => r.table === name)).map((t) => t.name)]);
  return tables.filter((t) => near.has(t.name));
}

/** Las tablas a las que apunta casi toda la base (la empresa, el usuario…): en el mapa entero sus líneas taparían las demás. */
export function hubs(tables: readonly DbTable[]): string[] {
  const into = new Map<string, number>();
  for (const t of tables) for (const name of new Set(t.relations.map((r) => r.table))) if (name !== t.name) into.set(name, (into.get(name) ?? 0) + 1);
  const many = Math.max(8, tables.length / 6);
  return [...into].filter(([, n]) => n > many).sort((a, b) => b[1] - a[1]).map(([name]) => name);
}

/** La familia de una tabla: lo que va antes del segundo `_` (`crm_tiquetes_notas` → `crm_tiquetes`). */
const family = (name: string): string => name.split('_').slice(0, 2).join('_');

/** Medidas del mapa entero: el ancho de una columna y el aire entre cajas. */
const MAP = { column: 270, gap: 46, head: 30, row: 18 };

/**
 * El sitio de cada tabla en el mapa entero: columnas parejas, con las de una misma familia seguidas. El acomodo por capas del diagrama
 * deja una tira larguísima cuando hay muchas tablas sin relaciones.
 */
function places(tables: readonly { name: string; lines: number }[]): Map<string, [number, number]> {
  const height = (lines: number): number => MAP.head + lines * MAP.row + MAP.gap;
  const whole = tables.reduce((n, t) => n + height(t.lines), 0);
  const columns = Math.max(1, Math.round(Math.sqrt((whole * 1.6) / MAP.column)));
  const out = new Map<string, [number, number]>();
  let x = 0, y = 0;
  for (const t of [...tables].sort((a, b) => a.name.localeCompare(b.name))) {
    if (y > 0 && y + height(t.lines) / 2 > whole / columns && x < (columns - 1) * MAP.column) x += MAP.column, y = 0;
    out.set(t.name, [40 + x, 40 + y]);
    y += height(t.lines);
  }
  return out;
}

/**
 * El diagrama de unas tablas. Con `brief` es el mapa de toda la base: cada una enseña solo sus llaves, con un tono por familia, sin las
 * líneas hacia los `hubs` y con las demás rectas (buscarles camino entre decenas de cajas congela la página). Una relación que la base no
 * hace cumplir va punteada.
 */
export function erPayload(tables: readonly DbTable[], brief: boolean, focus = ''): Record<string, unknown> {
  const skip = new Set(brief ? hubs(tables) : []);
  const names = new Set(tables.map((t) => t.name).filter((n) => !skip.has(n)));
  const families = [...new Set(tables.map((t) => family(t.name)))];
  const shown = tables.map((t) => {
    const links = new Set(t.relations.map((r) => r.column));
    return { t, attributes: t.columns.filter((c) => !brief || c.key || links.has(c.name)).map((c) => ({ name: c.name, type: c.type.toLowerCase(), ...(c.key ? { key: 'PK' } : links.has(c.name) ? { key: 'FK' } : {}) })) };
  });
  const at = brief ? places(shown.map((s) => ({ name: s.t.name, lines: s.attributes.length }))) : null;
  return { erDiagram: { direction: 'LR', ratio: 1.6,
    entities: shown.map(({ t, attributes }) => ({ id: t.name, name: t.name, attributes, ...(at ? { pos: at.get(t.name), hue: (families.indexOf(family(t.name)) * 47 + 200) % 360 } : {}), ...(t.name === focus ? { style: { strokeWidth: 3 } } : {}) })),
    relations: tables.flatMap((t) => t.relations.filter((r) => names.has(r.table)).map((r) => ({ id: `${t.name}.${r.column}`, from: t.name, to: r.table, label: brief ? '' : r.column, fromCard: 'zeroOrMany', toCard: 'one', dashStyle: r.declared ? 'solid' : 'dashed', ...(brief ? { route: 'straight' } : {}) }))) } };
}

/** El valor entero de una celda, legible: un JSON guardado como texto sale con sangría. */
export function fullValue(value: unknown): string {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'object') return JSON.stringify(value, null, 2);
  const text = String(value);
  if (!/^\s*[[{]/.test(text)) return text;
  try {
    return JSON.stringify(JSON.parse(text), null, 2);
  } catch {
    return text;
  }
}

export function bytesLabel(bytes: number, locale = 'es'): string {
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let n = Math.max(0, bytes), i = 0;
  while (n >= 1024 && i < units.length - 1) n /= 1024, i++;
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: n < 10 && i ? 1 : 0 }).format(n)} ${units[i]}`;
}
