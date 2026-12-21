import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

// Local development adapter only. Production uses the Cloudflare QBOLD_DB binding.
const state = globalThis as typeof globalThis & { __qboldSqlite?: DatabaseSync };
function connection() {
  if (!state.__qboldSqlite) {
    mkdirSync(resolve('.qbold'), { recursive: true });
    state.__qboldSqlite = new DatabaseSync(resolve('.qbold/local.sqlite'));
    state.__qboldSqlite.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;');
  }
  return state.__qboldSqlite;
}
function prepare(sql: string) {
  let args: SQLInputValue[] = [];
  const query = {
    bind(...values: SQLInputValue[]) { args = values; return query; },
    async first(column?: string) {
      const row = connection().prepare(sql).get(...args);
      return row ? column ? row[column] : { ...row } : null;
    },
    async all() { return { results: connection().prepare(sql).all(...args).map(row => ({ ...row })), success: true }; },
    execute() { const result = connection().prepare(sql).run(...args); return { success: true, meta: { changes: Number(result.changes) } }; },
    async run() { return query.execute(); },
  };
  return query;
}
const db = {
  prepare,
  async batch(statements: ReturnType<typeof prepare>[]) {
    const sqlite = connection();
    sqlite.exec('BEGIN IMMEDIATE');
    try { const results = statements.map(statement => statement.execute()); sqlite.exec('COMMIT'); return results; }
    catch (error) { sqlite.exec('ROLLBACK'); throw error; }
  },
};
export const env = new Proxy({ QBOLD_DB: db as unknown as D1Database }, {
  get(target, key) { return key === 'QBOLD_DB' ? target.QBOLD_DB : process.env[String(key)]; },
});
