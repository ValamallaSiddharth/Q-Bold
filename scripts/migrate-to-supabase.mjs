import { DatabaseSync } from 'node:sqlite';
import pg from 'pg';

process.loadEnvFile('.env.supabase');
const local = new DatabaseSync('.qbold/local.sqlite');
const client = new pg.Client({ connectionString: process.env.SUPABASE_DB_URL, ssl: { rejectUnauthorized: false } });

await client.connect();
try {
  const accounts = local.prepare('select id,email,label,role,password from accounts').all();
  const inquiries = local.prepare('select id,accountId,data from inquiries').all();
  await client.query('BEGIN');
  for (const account of accounts) {
    await client.query(
      `insert into public.accounts (id,email,label,role,password,created_at)
       values ($1,$2,$3,$4,$5,coalesce($6,now()))
       on conflict (id) do update set email=excluded.email,label=excluded.label,role=excluded.role,password=excluded.password`,
      [account.id, account.email, account.label, account.role, account.password, null],
    );
  }
  for (const row of inquiries) {
    const inquiry = JSON.parse(row.data);
    await client.query(
      `insert into public.inquiries (id,account_id,email,service,message,created_at,status,reply,replied_at)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       on conflict (id) do update set status=excluded.status,reply=excluded.reply,replied_at=excluded.replied_at`,
      [inquiry.id, inquiry.accountId, inquiry.email, inquiry.service, inquiry.message, inquiry.createdAt, inquiry.status, inquiry.reply || null, inquiry.repliedAt || null],
    );
  }
  await client.query('COMMIT');
  const totals = (await client.query('select (select count(*) from public.accounts) as accounts,(select count(*) from public.inquiries) as inquiries')).rows[0];
  console.log(`Migrated ${accounts.length} accounts and ${inquiries.length} inquiries. Supabase totals: ${totals.accounts} accounts, ${totals.inquiries} inquiries.`);
} catch (error) {
  await client.query('ROLLBACK');
  throw error;
} finally {
  await client.end();
  local.close();
}
