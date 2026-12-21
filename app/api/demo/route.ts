import { authenticate, accounts, clearCookie, localRequest, session, sessionCookie, startSession, endSession, tokenFromCookie, initialize, database, passwordHash, digest, inquiries, saveInquiry, rateLimit, sendEmail, setting } from '@/lib/demoServer';
import { contactServices } from '@/data/siteData';
import type { DemoAccount, InquiryStatus } from '@/lib/demoTypes';
const json = (data: unknown, status = 200, cookie?: string) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store', ...(cookie ? { 'Set-Cookie': cookie } : {}) } });
const userFor = (request: Request) => session(tokenFromCookie(request.headers.get('cookie')));
export async function GET(request: Request) {
  if (!localRequest(request)) return json({error:'Invalid origin'},403);
  await initialize();
  const account = await userFor(request);
  const action = new URL(request.url).searchParams.get('action');
  if (action === 'session') return json({account});
  if (!account) return json({error:'Sign in required'},401);
  if (action === 'admin' && account.role !== 'admin') return json({error:'Admin access required'},403);
  if (action !== 'admin' && action !== 'dashboard') return json({error:'Unknown action'},400);
  const active = await database().prepare("SELECT COUNT(DISTINCT s.accountId) AS count FROM sessions s JOIN accounts a ON a.id=s.accountId WHERE s.expires>? AND a.role='user'").bind(Date.now()).first<{count:number}>();
  return json({account,inquiries:await inquiries(account),...(account.role === 'admin' ? {accounts:await accounts(),activeUsers:active?.count || 0} : {})});
}
export async function POST(request: Request) {
  if (!localRequest(request)) return json({error:'Invalid origin'},403);
  await initialize();
  let body: Record<string, unknown>;
  try { const raw = await request.text(); if (raw.length > 16000) return json({error:'Request too large'},413); body = JSON.parse(raw); if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error(); } catch { return json({error:'Invalid request'},400); }
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  if (['login','signup','forgot','reset'].includes(String(body.action))) {
    const ip = request.headers.get('cf-connecting-ip') || 'local';
    if (!await rateLimit('auth:'+ip,30) || (email && !await rateLimit('auth-email:'+email,10))) return json({error:'Too many attempts. Try again in ten minutes.'},429);
    if (body.action === 'forgot') {
      if (!setting('RESEND_API_KEY') || !setting('MAIL_FROM')) return json({error:'Password reset email is not configured.'},503);
      const account = await database().prepare('SELECT id FROM accounts WHERE email=?').bind(email).first<{id:string}>();
      if (account) {
        const token = crypto.randomUUID()+crypto.randomUUID();
        await database().prepare('INSERT INTO resets VALUES (?,?,?)').bind(await digest(token),account.id,Date.now()+1800000).run();
        await sendEmail(email,'Reset your Q-Bold password',`${new URL(request.url).origin}/forgot-password?token=${token}\nThis link expires in 30 minutes.`);
      }
      return json({message:'If the account exists, a reset link has been requested.'});
    }
    if (body.action === 'reset') {
      if (password.length < 12 || password.length > 128 || typeof body.token !== 'string') return json({error:'Use a password of 12–128 characters.'},400);
      const token = await digest(body.token);
      const row = await database().prepare('DELETE FROM resets WHERE token=? AND expires>? RETURNING accountId').bind(token,Date.now()).first<{accountId:string}>();
      if (!row) return json({error:'Reset link is invalid or expired.'},400);
      await database().batch([database().prepare('UPDATE accounts SET password=? WHERE id=?').bind(await passwordHash(password),row.accountId),database().prepare('DELETE FROM sessions WHERE accountId=?').bind(row.accountId),database().prepare('DELETE FROM resets WHERE accountId=?').bind(row.accountId)]);
      return json({message:'Password updated. You can now sign in.'});
    }
    if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 254 || password.length > 128) return json({error:'Enter a valid email and password.'},400);
    let account: DemoAccount | null;
    if (body.action === 'signup') {
      if (password.length < 12 || typeof body.name !== 'string' || !body.name.trim() || body.name.length > 120) return json({error:'Enter your name and a password of 12–128 characters.'},400);
      account = {id:crypto.randomUUID(),email,label:body.name.trim(),role:'user'};
      const result = await database().prepare('INSERT OR IGNORE INTO accounts VALUES (?,?,?,?,?)').bind(account.id,email,account.label,'user',await passwordHash(password)).run();
      if (!result.meta.changes) return json({error:'Unable to register this email. Try signing in or resetting your password.'},409);
    } else account = await authenticate(email,password);
    if (!account) return json({error:'Invalid email or password'},401);
    await endSession(tokenFromCookie(request.headers.get('cookie')));
    return json({account},200,sessionCookie(await startSession(account)));
  }
  const account = await userFor(request);
  if (!account) return json({error:'Sign in required'},401);
  if (body.action === 'inquiry') {
    if (typeof body.service !== 'string' || !contactServices.includes(body.service) || typeof body.message !== 'string' || !body.message.trim() || body.message.length > 2000) return json({error:'Choose a service and enter a question of up to 2000 characters.'},400);
    if (!await rateLimit('inquiry:'+account.id)) return json({error:'Too many inquiries. Try again in ten minutes.'},429);
    const inquiry = {id:crypto.randomUUID(),accountId:account.id,email:account.email,service:body.service,message:body.message.trim(),createdAt:new Date().toISOString(),status:'New' as const};
    await saveInquiry(inquiry);
    const notified = await sendEmail(setting('ADMIN_EMAIL'),`Q-Bold inquiry: ${inquiry.service}`,inquiry.message,account.email);
    return json({inquiry,notified},201);
  }
  if (account.role !== 'admin') return json({error:'Admin access required'},403);
  const inquiry = (await inquiries(account)).find(item => item.id === body.id);
  if (!inquiry) return json({error:'Inquiry not found'},404);
  if (body.action === 'set-status') {
    if (!['New','In progress','Resolved'].includes(String(body.status))) return json({error:'Invalid status'},400);
    inquiry.status = body.status as InquiryStatus;
  } else if (body.action === 'reply-inquiry') {
    if (typeof body.message !== 'string' || !body.message.trim() || body.message.length > 2000) return json({error:'Enter a reply of up to 2000 characters.'},400);
    if (!await sendEmail(inquiry.email,`Reply to your Q-Bold inquiry: ${inquiry.service}`,body.message.trim())) return json({error:'Email delivery failed or is not configured. Reply was not marked sent.'},503);
    inquiry.reply = body.message.trim(); inquiry.repliedAt = new Date().toISOString();
  } else return json({error:'Unknown action'},400);
  await saveInquiry(inquiry);
  return json({inquiry});
}
export async function DELETE(request: Request) {
  if (!localRequest(request)) return json({error:'Invalid origin'},403);
  await initialize(); await endSession(tokenFromCookie(request.headers.get('cookie')));
  return json({account:null},200,clearCookie);
}
