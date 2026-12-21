import { mkdir, writeFile, unlink } from 'node:fs/promises';
import { pbkdf2Sync, randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
const email=(process.env.QBOLD_ADMIN_EMAIL || '').trim().toLowerCase();
const password=process.env.QBOLD_ADMIN_PASSWORD || '';
if(!/^\S+@\S+\.\S+$/.test(email)||password.length<12||password.length>128) throw new Error('Set QBOLD_ADMIN_EMAIL and QBOLD_ADMIN_PASSWORD (12-128 characters) in your shell first.');
const remote=process.argv.includes('--remote');
const salt=randomUUID();const hash=salt+':'+pbkdf2Sync(password,salt,100000,32,'sha256').toString('hex');
const schema='CREATE TABLE IF NOT EXISTS accounts (id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, label TEXT NOT NULL, role TEXT NOT NULL, password TEXT NOT NULL)';
if(!remote) {
  await mkdir('.qbold',{recursive:true});
  const db=new DatabaseSync('.qbold/local.sqlite');
  try { db.exec(schema);db.prepare('INSERT INTO accounts VALUES (?,?,?,?,?)').run(randomUUID(),email,'Administrator','admin',hash);console.log('Local administrator created.'); }
  finally { db.close(); }
} else {
  if(!process.env.QBOLD_D1_DATABASE_ID)throw new Error('QBOLD_D1_DATABASE_ID is required for remote provisioning.');
  const sqlValue=value=>"'"+value.replaceAll("'","''")+"'";
  await mkdir('work',{recursive:true});
  const config='work/admin-wrangler.json';const sql='work/admin-bootstrap.sql';
  await writeFile(config,JSON.stringify({name:'qbold',compatibility_date:'2026-05-15',d1_databases:[{binding:'QBOLD_DB',database_name:'site-creator-d1',database_id:process.env.QBOLD_D1_DATABASE_ID}]}));
  await writeFile(sql,`${schema};\nINSERT INTO accounts VALUES (${sqlValue(randomUUID())},${sqlValue(email)},'Administrator','admin',${sqlValue(hash)});`);
  try {
    const result=spawnSync(process.execPath,['node_modules/wrangler/bin/wrangler.js','d1','execute','QBOLD_DB','--config',config,'--remote','--file',sql,'--yes'],{stdio:'inherit',env:{...process.env,WRANGLER_SEND_METRICS:'false',WRANGLER_LOG_PATH:'.wrangler/logs'}});
    process.exitCode=result.status || (result.error?1:0);
  } finally { await unlink(sql);await unlink(config); }
}
