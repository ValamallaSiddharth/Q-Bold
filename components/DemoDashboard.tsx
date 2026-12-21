'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, ClipboardList, Send, ShieldCheck, Users } from 'lucide-react';
import MagicBento, { type MagicBentoItem } from './MagicBento';
import Logo from './Logo';
import QuickInquiry from './QuickInquiry';
import { authService } from '@/services/authService';
import type { DemoAccount, DemoDashboardData, InquiryStatus } from '@/lib/demoTypes';

export default function DemoDashboard({account,admin=false}:{account:DemoAccount;admin?:boolean}) {
  const [data,setData] = useState<DemoDashboardData|null>(null);
  const [error,setError] = useState('');
  const searchParams = useSearchParams();
  const [notice,setNotice] = useState(searchParams.get('access') === 'denied' ? 'Admin access is restricted. You can use your regular user dashboard.' : '');
  const [replyDrafts,setReplyDrafts] = useState<Record<string,string>>({});
  const [busy,setBusy] = useState(false);
  const refresh = useCallback(() => authService.dashboard(admin).then(result => { setData(result); setError(''); }, error => { setError(error instanceof Error ? error.message : 'Unable to load dashboard'); }), [admin]);
  useEffect(() => { void refresh(); const handler = () => void refresh(); window.addEventListener('qbold:inquiry-created',handler); const timer = admin ? window.setInterval(() => void refresh(), 20000) : undefined; return () => { window.removeEventListener('qbold:inquiry-created',handler); if (timer) window.clearInterval(timer); }; },[admin,refresh]);
  const action = async (fn:()=>Promise<unknown>, success:string) => { setBusy(true); setError(''); setNotice(''); try { await fn(); setNotice(success); await refresh(); return true; } catch(error) {setError(error instanceof Error ? error.message : 'Could not complete action');return false;} finally {setBusy(false);} };
  const total = data?.inquiries.length ?? 0;
  const newCount = data?.inquiries.filter(x=>x.status==='New').length ?? 0;
  const resolved = data?.inquiries.filter(x=>x.status==='Resolved').length ?? 0;
  const activeUsers = data?.activeUsers ?? 0;
  const userAccounts = data?.accounts?.filter(item=>item.role==='user').length ?? 0;
  const sendReply = async (id: string) => {
    const reply = replyDrafts[id]?.trim();
    if (!reply) { setError('Write a reply before sending.'); return; }
    const sent = await action(() => authService.replyInquiry(id,reply),'Reply emailed to the user.');
    if (sent) setReplyDrafts(current => ({...current,[id]:''}));
  };
  const adminDataItems: MagicBentoItem[] = [
    { id: 'total', content: <div className="admin-bento-stat"><span className="admin-bento-stat-icon"><ClipboardList size={19}/></span><p>Total inquiries</p><strong>{total}</strong><span>All received requests</span></div> },
    { id: 'new', content: <div className="admin-bento-stat"><span className="admin-bento-stat-icon"><Users size={19}/></span><p>New inquiries</p><strong>{newCount}</strong><span>Needs attention</span></div> },
    { id: 'active-users', content: <div className="admin-bento-stat"><span className="admin-bento-stat-icon"><Users size={19}/></span><p>People logged in</p><strong>{activeUsers}</strong><span>Unique users with active sessions</span></div> },
    { id: 'user-accounts', content: <div className="admin-bento-stat"><span className="admin-bento-stat-icon"><ShieldCheck size={19}/></span><p>User accounts</p><strong>{userAccounts}</strong><span>Registered users</span></div> },
    { id: 'resolved', content: <div className="admin-bento-stat"><span className="admin-bento-stat-icon"><CheckCircle2 size={19}/></span><p>Resolved</p><strong>{resolved}</strong><span>Completed requests</span></div> },
    ...(data?.inquiries.map(inquiry => ({
      id: inquiry.id,
      label: `${inquiry.service} · ${new Date(inquiry.createdAt).toLocaleDateString()}`,
      colSpan: 2,
      rowSpan: 2,
      content: <div className="admin-bento-inquiry">
        <div className="admin-bento-inquiry-head">
          <h3>{inquiry.service}</h3>
          <select aria-label={'Status for ' + inquiry.service} className="admin-bento-status" value={inquiry.status} disabled={busy} onChange={event=>void action(()=>authService.setStatus(inquiry.id,event.target.value as InquiryStatus),'Inquiry status updated.')}>
            <option>New</option><option>In progress</option><option>Resolved</option>
          </select>
        </div>
        <p className="admin-bento-message">{inquiry.message}</p>
        <p className="admin-bento-meta">{inquiry.email} · {new Date(inquiry.createdAt).toLocaleString()}</p>
        {inquiry.reply ? <div className="admin-bento-sent-reply"><strong>Reply sent · {inquiry.repliedAt ? new Date(inquiry.repliedAt).toLocaleString() : ''}</strong><p>{inquiry.reply}</p></div> : <form className="admin-bento-reply-form" onSubmit={event=>{event.preventDefault();void sendReply(inquiry.id);}}>
          <textarea aria-label={'Reply to ' + inquiry.service} maxLength={2000} required value={replyDrafts[inquiry.id] || ''} onChange={event=>setReplyDrafts(current=>({...current,[inquiry.id]:event.target.value}))} placeholder="Write a reply to the user…" />
          <button type="submit" disabled={busy} className="premium-button inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-semibold disabled:opacity-50">{busy?'Sending…':'Send reply'} <Send size={14}/></button>
        </form>}
      </div>
    })) ?? [])
  ];
  return (
    <main className="min-h-screen bg-champagne px-4 py-5 text-dark-brown sm:px-6">
      <header className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-3 rounded-3xl border border-brand-border bg-soft-white px-5 py-3">
        <Link href="/" aria-label="Q-Bold home" className="inline-flex items-center gap-1 rounded-full border border-brand-border bg-soft-white p-1"><Logo/><span className="brand-wordmark">Q-Bold.</span></Link>
        <div className="flex flex-wrap items-center gap-3"><span className="rounded-full bg-champagne px-3 py-2 text-xs font-semibold text-brand-muted">Account / {account.role}</span><Link href="/" className="nav-link text-sm font-semibold">Website</Link><button type="button" className="secondary-button rounded-full px-4 py-2 text-sm font-semibold" onClick={()=>void action(async()=>{await authService.logout();location.assign(new URL('/', location.origin).href);},'Signed out')}>Sign out</button></div>
      </header>
      <div className="mx-auto mt-10 max-w-[1180px] pb-16">
        <p className="section-label">{admin?'ADMIN WORKSPACE':'CLIENT WORKSPACE'}</p>
        <h1 className="section-heading mt-3">{admin?'Admin dashboard':'My dashboard'}</h1>
        <p className="mt-3 text-sm leading-6 text-brand-muted">{admin?'Review user inquiries and email replies directly to their account address.':'Welcome. Submit and track your own marketing inquiries.'} {admin?'Active logins refresh every 20 seconds.':'Track updates and replies here.'}</p>
        {notice && <p role="status" className="mt-4 rounded-xl border border-brand-border bg-soft-white p-3 text-sm">{notice}</p>}
        {error && <p role="alert" className="mt-4 rounded-xl border border-rose-300 bg-soft-white p-3 text-sm text-deep-rose">{error}</p>}
        {!admin && <div className="mt-7 grid gap-3 sm:grid-cols-3">
          {[['Total inquiries',total,ClipboardList],['New',newCount,Users],['Resolved',resolved,CheckCircle2]].map(([label,value,Icon])=>{const MetricIcon=Icon as typeof ClipboardList;return <div key={String(label)} className="rounded-2xl border border-brand-border bg-soft-white p-5"><MetricIcon size={20} className="text-french-rose"/><strong className="mt-3 block font-serif text-3xl">{String(value)}</strong><p className="text-sm text-brand-muted">{String(label)}</p></div>})}
        </div>}
        {admin && <section className="mt-7 rounded-3xl border border-brand-border bg-soft-white p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-4"><div><p className="section-label">Live overview</p><h2 className="mt-1 font-serif text-2xl font-bold">Admin data</h2></div><button onClick={()=>void refresh()} className="service-link text-sm font-semibold">Refresh</button></div>
          {!data ? <p className="text-sm text-brand-muted">Loading admin data…</p> : !data.inquiries.length ? <p className="mb-5 rounded-2xl border border-brand-border bg-champagne p-4 text-sm text-brand-muted">No inquiries yet. New submissions will appear here.</p> : null}
          <MagicBento items={adminDataItems} columns={4} rowHeight={168} gap={14} radius={22} theme="light" glowColor="#EC6B9A" enableBorderGlow enableSpotlight spotlightRadius={260} clickEffect={false} intro />
        </section>}
        {!admin && <section className="mt-6 rounded-3xl border border-brand-border bg-soft-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4"><h2 className="font-serif text-2xl font-bold">Your inquiries</h2><button onClick={()=>void refresh()} className="service-link text-sm font-semibold">Refresh</button></div>
          {!data ? <p className="mt-5 text-sm text-brand-muted">Loading inquiries...</p> : !data.inquiries.length ? <p className="mt-5 rounded-2xl border border-brand-border bg-champagne p-4 text-sm text-brand-muted">No inquiries yet. Submit an inquiry to begin.</p> : <div className="mt-4 space-y-3">{data.inquiries.map(inquiry=><article key={inquiry.id} className="rounded-2xl border border-brand-border p-4"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold">{inquiry.service}</h3><span className="rounded-full bg-champagne px-3 py-1.5 text-xs font-semibold">{inquiry.status}</span></div><p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-brand-muted">{inquiry.message}</p><p className="mt-3 text-xs text-brand-muted">{new Date(inquiry.createdAt).toLocaleString()}</p>{inquiry.reply && <div className="mt-3 rounded-xl border border-brand-border bg-champagne p-3 text-sm"><p className="font-semibold">Reply from Q-Bold</p><p className="mt-1 whitespace-pre-wrap text-brand-muted">{inquiry.reply}</p></div>}</article>)}</div>}
        </section>}
      </div>
      {!admin && <QuickInquiry/>}
    </main>
  );
}
