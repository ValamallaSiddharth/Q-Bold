import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
const original=process.cwd();
const folder=path.resolve('work','local-store-test-'+crypto.randomUUID());
fs.mkdirSync(folder,{recursive:true});
const source=fs.readFileSync(new URL('../lib/localBindings.ts',import.meta.url),'utf8');
const code=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
try {
  process.chdir(folder);
  const {env}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
  const db=env.QBOLD_DB;
  await db.prepare('CREATE TABLE sample (id INTEGER PRIMARY KEY, label TEXT)').run();
  await assert.rejects(()=>db.batch([db.prepare('INSERT INTO sample VALUES (?,?)').bind(1,'first'),db.prepare('INSERT INTO sample VALUES (?,?)').bind(1,'duplicate')]));
  assert.equal(await db.prepare('SELECT count(*) AS count FROM sample').first('count'),0);
  // Execute the statement and verify rows can be serialized through React Server Components.
  await db.prepare('INSERT INTO sample VALUES (?,?)').bind(1,'plain object').run();
  const row=await db.prepare('SELECT * FROM sample').first();
  assert.equal(Object.getPrototypeOf(row),Object.prototype);
  assert.equal(Object.getPrototypeOf((await db.prepare('SELECT * FROM sample').all()).results[0]),Object.prototype);
  globalThis.__qboldSqlite.close();delete globalThis.__qboldSqlite;
  assert.equal((await db.prepare('SELECT * FROM sample').first()).label,'plain object');
  console.log('PASS: local SQLite rollback, plain rows for React serialization, and persistence after reconnect.');
} finally {
  globalThis.__qboldSqlite?.close();delete globalThis.__qboldSqlite;
  process.chdir(original);
  for(const name of ['local.sqlite','local.sqlite-wal','local.sqlite-shm']) {const file=path.join(folder,'.qbold',name);if(fs.existsSync(file))fs.unlinkSync(file);}
  fs.rmdirSync(path.join(folder,'.qbold'));fs.rmdirSync(folder);
}
