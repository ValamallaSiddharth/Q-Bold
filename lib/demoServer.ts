import { env } from 'cloudflare:workers';
import { timingSafeEqual } from 'node:crypto';
import type { DemoAccount, DemoInquiry } from './demoTypes';
export const COOKIE = 'qbold_session';
export const setting = (key: string) => (env as unknown as Record<string, string>)[key] || process.env[key] || '';
const supabaseEnabled = () => !!(setting('SUPABASE_URL') && setting('SUPABASE_SERVICE_ROLE_KEY'));
async function sb(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers); headers.set('apikey', setting('SUPABASE_SERVICE_ROLE_KEY')); headers.set('Authorization', `Bearer ${setting('SUPABASE_SERVICE_ROLE_KEY')}`); headers.set('Content-Type', 'application/json');
  const response = await fetch(`${setting('SUPABASE_URL')}/rest/v1/${path}`, { ...init, headers });
  if (!response.ok) throw new Error(`Supabase request failed: ${response.status}`);
  return response;
}
export function database() {
  const db = (env as unknown as { QBOLD_DB?: D1Database }).QBOLD_DB;
  if (!db) throw new Error('QBOLD_DB database binding is required');
  return db;
}
export async function initialize() {
  if (supabaseEnabled()) return;
  await database().batch([
    database().prepare('CREATE TABLE IF NOT EXISTS accounts (id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, label TEXT NOT NULL, role TEXT NOT NULL, password TEXT NOT NULL)'),
    database().prepare('CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, accountId TEXT NOT NULL, expires INTEGER NOT NULL)'),
    database().prepare('CREATE TABLE IF NOT EXISTS inquiries (id TEXT PRIMARY KEY, accountId TEXT NOT NULL, data TEXT NOT NULL)'),
    database().prepare('CREATE TABLE IF NOT EXISTS resets (token TEXT PRIMARY KEY, accountId TEXT NOT NULL, expires INTEGER NOT NULL)'),
    database().prepare('CREATE TABLE IF NOT EXISTS limits (key TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL)'),
    database().prepare('CREATE INDEX IF NOT EXISTS inquiries_account ON inquiries(accountId)'),
    database().prepare('CREATE INDEX IF NOT EXISTS sessions_account ON sessions(accountId)'),
    database().prepare('DELETE FROM sessions WHERE expires<?').bind(Date.now()),
    database().prepare('DELETE FROM resets WHERE expires<?').bind(Date.now()),
  ]);
}
export function localRequest(request: Request) {
  const url = new URL(request.url);
  const expected = setting('APP_ORIGIN');
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (expected ? url.origin !== expected : !local || process.env.NODE_ENV === 'production') return false;
  return (!request.headers.get('origin') || request.headers.get('origin') === url.origin) && request.headers.get('sec-fetch-site') !== 'cross-site';
}
export async function digest(value: string) { return Buffer.from(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))).toString('hex'); }
export async function passwordHash(password: string, salt = crypto.randomUUID()) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 100000 }, key, 256);
  return salt + ':' + Buffer.from(bits).toString('hex');
}
export const accounts = async () => supabaseEnabled() ? (await (await sb('accounts?select=id,email,label,role')).json() as DemoAccount[]) : (await database().prepare('SELECT id,email,label,role FROM accounts').all<DemoAccount>()).results;
export async function authenticate(email: string, password: string) {
  const normalized = email.trim().toLowerCase();
  const account = supabaseEnabled() ? ((await (await sb(`accounts?email=eq.${encodeURIComponent(normalized)}&select=*`)).json() as (DemoAccount & { password: string })[])[0] || null) : await database().prepare('SELECT * FROM accounts WHERE email=?').bind(normalized).first<DemoAccount & { password: string }>();
  const hash = await passwordHash(password, account?.password.split(':')[0] || 'invalid-account');
  if (!account || hash.length !== account.password.length || !timingSafeEqual(Buffer.from(hash), Buffer.from(account.password))) return null;
  return { id: account.id, email: account.email, label: account.label, role: account.role };
}
export function tokenFromCookie(header: string | null) { return header?.split(';').map(x => x.trim()).find(x => x.startsWith(COOKIE + '='))?.slice(COOKIE.length + 1) || ''; }
export async function session(token: string): Promise<DemoAccount | null> {
  if (!token) return null;
  await initialize();
  if (supabaseEnabled()) { const rows = await (await sb(`sessions?token=eq.${encodeURIComponent(await digest(token))}&expires=gt.${Date.now()}&select=account_id,accounts(id,email,label,role)`)).json() as { accounts: DemoAccount }[]; return rows[0]?.accounts || null; }
  return database().prepare('SELECT a.id,a.email,a.label,a.role FROM accounts a JOIN sessions s ON a.id=s.accountId WHERE s.token=? AND s.expires>?').bind(await digest(token), Date.now()).first<DemoAccount>();
}
export async function endSession(token: string) { if (supabaseEnabled()) { await sb(`sessions?token=eq.${encodeURIComponent(await digest(token))}`, { method: 'DELETE' }); return; } await database().prepare('DELETE FROM sessions WHERE token=?').bind(await digest(token)).run(); }
export async function startSession(account: DemoAccount) {
  const token = crypto.randomUUID() + crypto.randomUUID();
  if (supabaseEnabled()) { await sb('sessions', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ token: await digest(token), account_id: account.id, expires: Date.now() + 28800000 }) }); return token; }
  await database().prepare('INSERT INTO sessions VALUES (?,?,?)').bind(await digest(token), account.id, Date.now() + 28800000).run();
  return token;
}
export const sessionCookie = (token: string) => `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=28800${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`;
export const clearCookie = `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`;
export async function inquiries(account: DemoAccount) {
  if (supabaseEnabled()) { const filter = account.role === 'admin' ? 'select=*&order=created_at.desc' : `account_id=eq.${encodeURIComponent(account.id)}&select=*&order=created_at.desc`; const rows = await (await sb(`inquiries?${filter}`)).json() as Record<string, unknown>[]; return rows.map(row => (row.data || row) as DemoInquiry); }
  const query = account.role === 'admin' ? database().prepare('SELECT data FROM inquiries ORDER BY rowid DESC') : database().prepare('SELECT data FROM inquiries WHERE accountId=? ORDER BY rowid DESC').bind(account.id);
  return (await query.all<{ data: string }>()).results.map(row => JSON.parse(row.data) as DemoInquiry);
}
export async function saveInquiry(inquiry: DemoInquiry) { if (supabaseEnabled()) { await sb('inquiries', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ id: inquiry.id, account_id: inquiry.accountId, data: inquiry }) }); return; } await database().prepare('INSERT INTO inquiries VALUES (?,?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data').bind(inquiry.id, inquiry.accountId, JSON.stringify(inquiry)).run(); }
export async function rateLimit(key: string, maximum = 5) {
  const now = Date.now();
  await database().prepare('DELETE FROM limits WHERE expires<?').bind(now).run();
  const row = await database().prepare('INSERT INTO limits VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count').bind(key, now + 600000).first<{ count: number }>();
  return !!row && row.count <= maximum;
}
export async function sendEmail(to: string, subject: string, text: string, replyTo?: string) {
  if (!setting('RESEND_API_KEY') || !setting('MAIL_FROM') || !to || to.endsWith('.test')) return false;
  try {
    const response = await fetch('https://api.resend.com/emails', { method: 'POST', signal: AbortSignal.timeout(10000), headers: { Authorization: `Bearer ${setting('RESEND_API_KEY')}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: setting('MAIL_FROM'), to: [to], subject, text, ...(replyTo ? { reply_to: replyTo } : {}) }) });
    return response.ok;
  } catch { return false; }
}
