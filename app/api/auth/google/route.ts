import { database, initialize, setting, digest, passwordHash, sessionCookie, startSession } from '@/lib/demoServer';
import { safeReturnTo } from '@/lib/redirect';
import type { DemoAccount } from '@/lib/demoTypes';
const stateCookie = (value: string, age: number) => `qbold_oauth=${value}; Path=/api/auth/google; HttpOnly; SameSite=Lax; Max-Age=${age}${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`;
export async function GET(request: Request) {
  const url = new URL(request.url);
  const origin = setting('APP_ORIGIN') || (process.env.NODE_ENV !== 'production' && ['localhost','127.0.0.1'].includes(url.hostname) ? url.origin : '');
  const failure = (message: string) => Response.redirect(new URL('/login?error='+encodeURIComponent(message),origin || url.origin),303);
  if (!origin || url.origin !== origin) return new Response('Invalid origin',{status:403});
  if (!setting('GOOGLE_CLIENT_ID') || !setting('GOOGLE_CLIENT_SECRET')) return failure('Google sign-in is not configured. Use email and password.');
  await initialize();
  await database().batch([
    database().prepare('CREATE TABLE IF NOT EXISTS oauth (state TEXT PRIMARY KEY, verifier TEXT NOT NULL, expires INTEGER NOT NULL, destination TEXT NOT NULL)'),
    database().prepare('CREATE TABLE IF NOT EXISTS identities (subject TEXT PRIMARY KEY, accountId TEXT NOT NULL)'),
    database().prepare('DELETE FROM oauth WHERE expires<?').bind(Date.now()),
  ]);
  const callback = origin + '/api/auth/google';
  if (!url.searchParams.has('code') && !url.searchParams.has('error')) {
    const state = crypto.randomUUID()+crypto.randomUUID();
    const verifier = crypto.randomUUID()+crypto.randomUUID();
    await database().prepare('INSERT INTO oauth VALUES (?,?,?,?)').bind(await digest(state),verifier,Date.now()+600000,safeReturnTo(url.searchParams.get('returnTo'))).run();
    const challenge = Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))).toString('base64url');
    const target = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    target.search = new URLSearchParams({client_id:setting('GOOGLE_CLIENT_ID'),redirect_uri:callback,response_type:'code',scope:'openid email profile',state,code_challenge:challenge,code_challenge_method:'S256'}).toString();
    return new Response(null,{status:303,headers:{Location:target.href,'Set-Cookie':stateCookie(state,600),'Cache-Control':'no-store'}});
  }
  const state = url.searchParams.get('state') || '';
  const cookie = request.headers.get('cookie')?.split(';').map(x=>x.trim()).find(x=>x.startsWith('qbold_oauth='))?.slice(12);
  if (!state || cookie !== state) return failure('Google sign-in expired. Please try again.');
  const pending = await database().prepare('DELETE FROM oauth WHERE state=? AND expires>? RETURNING verifier,destination').bind(await digest(state),Date.now()).first<{verifier:string;destination:string}>();
  if (!pending || url.searchParams.has('error')) return failure('Google sign-in was cancelled or expired.');
  try {
    const response = await fetch('https://oauth2.googleapis.com/token',{method:'POST',signal:AbortSignal.timeout(10000),body:new URLSearchParams({client_id:setting('GOOGLE_CLIENT_ID'),client_secret:setting('GOOGLE_CLIENT_SECRET'),code:url.searchParams.get('code') || '',code_verifier:pending.verifier,redirect_uri:callback,grant_type:'authorization_code'})});
    const token = await response.json() as {access_token?:string};
    if (!response.ok || !token.access_token) return failure('Google sign-in failed. Please try again.');
    const profileResponse = await fetch('https://openidconnect.googleapis.com/v1/userinfo',{headers:{Authorization:'Bearer '+token.access_token},signal:AbortSignal.timeout(10000)});
    const profile = await profileResponse.json() as {sub?:string;email?:string;email_verified?:boolean;name?:string};
    if (!profileResponse.ok || !profile.sub || !profile.email || profile.email_verified !== true) return failure('Google did not provide a verified email.');
    let account = await database().prepare('SELECT a.id,a.email,a.label,a.role FROM accounts a JOIN identities i ON a.id=i.accountId WHERE i.subject=?').bind(profile.sub).first<DemoAccount>();
    if (!account) {
      const email = profile.email.toLowerCase();
      if (await database().prepare('SELECT id FROM accounts WHERE email=?').bind(email).first()) return failure('This email already has an account. Sign in using your password or reset it.');
      account = {id:crypto.randomUUID(),email,label:(profile.name || email).slice(0,120),role:'user'};
      await database().batch([database().prepare('INSERT INTO accounts VALUES (?,?,?,?,?)').bind(account.id,email,account.label,'user',await passwordHash(crypto.randomUUID())),database().prepare('INSERT INTO identities VALUES (?,?)').bind(profile.sub,account.id)]);
    }
    const headers = new Headers({Location:account.role === 'admin' ? '/admin' : safeReturnTo(pending.destination),'Cache-Control':'no-store'});
    headers.append('Set-Cookie',sessionCookie(await startSession(account))); headers.append('Set-Cookie',stateCookie('',0));
    return new Response(null,{status:303,headers});
  } catch { return failure('Google sign-in could not be completed. Please try again.'); }
}
