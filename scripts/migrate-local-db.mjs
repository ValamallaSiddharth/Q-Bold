import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
const sourceFolder=resolve('.wrangler/state/v3/d1/miniflare-D1DatabaseObject');
mkdirSync('.qbold',{recursive:true});
const target=new DatabaseSync(resolve('.qbold/local.sqlite'));
let copied=0;
for(const name of existsSync(sourceFolder)?readdirSync(sourceFolder):[]) {
  if(!name.endsWith('.sqlite')||name==='metadata.sqlite')continue;
  const source=new DatabaseSync(resolve(sourceFolder,name),{readOnly:true});
  try {
    for(const table of ['accounts','sessions','inquiries','resets','limits','oauth','identities']) {
      const schema=source.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name=?").get(table);
      if(!schema)continue;
      if(!target.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name=?").get(table))target.exec(schema.sql);
      const rows=source.prepare(`SELECT * FROM ${table}`).all();
      for(const row of rows) { const columns=Object.keys(row);target.prepare(`INSERT OR IGNORE INTO ${table} (${columns.join(',')}) VALUES (${columns.map(()=>'?').join(',')})`).run(...Object.values(row));copied++; }
    }
  } finally { source.close(); }
}
target.close();console.log(`Local migration complete: ${copied} records processed. Original Cloudflare state retained.`);
