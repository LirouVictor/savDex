// O pedaço do D1 que as funções usam, sobre o SQLite do Node. As tabelas são as de tools/<nome>.sql.
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

export function d1(...tabelas) {
  const db = new DatabaseSync(':memory:');
  for (const n of tabelas) db.exec(readFileSync(new URL(`../../tools/${n}.sql`, import.meta.url), 'utf8'));
  const prepare = (sql, args = []) => ({ bind: (...a) => prepare(sql, a), run: async () => db.prepare(sql).run(...args), first: async () => db.prepare(sql).get(...args) ?? null });
  return { db, prepare, batch: l => Promise.all(l.map(x => x.run())) };
}
