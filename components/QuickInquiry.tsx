'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { MessageCircle, X, Mail } from 'lucide-react';
import { authService } from '@/services/authService';
import { useDemoSession } from '@/hooks/useDemoSession';
import type { DemoAccount, DemoInquiry } from '@/lib/demoTypes';
import InquiryServicePicker from './InquiryServicePicker';

export default function QuickInquiry() {
  const account = useDemoSession();
  return account ? <InquiryPanel key={account.id} account={account} /> : null;
}

function InquiryPanel({ account }: { account: DemoAccount }) {
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const firstField = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [service, setService] = useState('');
  const [serviceInvalid, setServiceInvalid] = useState(false);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState('');
  const [failed, setFailed] = useState(false);
  const [inquiries, setInquiries] = useState<DemoInquiry[]>([]);

  const loadInquiries = useCallback(() => authService.dashboard(false).then(data => setInquiries(data.inquiries), () => setInquiries([])), []);

  useEffect(() => {
    if (open) void loadInquiries();
    if (!open) return;
    const timer = window.setInterval(() => void loadInquiries(), 20000);
    return () => window.clearInterval(timer);
  }, [open, loadInquiries]);

  useEffect(() => {
    const onCreated = () => void loadInquiries();
    window.addEventListener('qbold:inquiry-created', onCreated);
    return () => window.removeEventListener('qbold:inquiry-created', onCreated);
  }, [loadInquiries]);

  const close = () => { setOpen(false); trigger.current?.focus(); };
  useEffect(() => {
    if (!open) return;
    firstField.current?.focus();
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setOpen(false); trigger.current?.focus(); }
    };
    const onOutsidePress = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (panel.current?.contains(target) || trigger.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener('pointerdown', onOutsidePress, true);
    addEventListener('keydown', handler);
    return () => {
      document.removeEventListener('pointerdown', onOutsidePress, true);
      removeEventListener('keydown', handler);
    };
  }, [open]);

  return (
    <aside className="quick-inquiry-position fixed right-4 z-40">
      {open && <section ref={panel} id="quick-inquiry-panel" aria-labelledby="quick-inquiry-title" className="inquiry-panel mb-3 max-h-[80vh] overflow-y-auto rounded-2xl border border-brand-border bg-soft-white p-5 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div><p className="section-label">Let&apos;s talk</p><h2 id="quick-inquiry-title" className="mt-1 text-2xl font-bold">Quick inquiry</h2></div>
          <button onClick={close} type="button" aria-label="Close quick inquiry" className="grid h-9 w-9 place-items-center rounded-full border border-brand-border"><X size={18}/></button>
        </div>
        <p className="mt-2 text-sm text-brand-muted">Ask a question without filling out the full project brief.</p>
        <form className="mt-4 space-y-3" onSubmit={async event => {
          event.preventDefault();
          if (!service) { setServiceInvalid(true); firstField.current?.focus(); return; }
          setSending(true); setNotice(''); setFailed(false);
          try {
            await authService.sendInquiry(service, message);
            setNotice('Inquiry saved for our team.');
            setMessage(''); setService('');
            window.dispatchEvent(new Event('qbold:inquiry-created'));
          } catch (error) {
            setFailed(true); setNotice(error instanceof Error ? error.message : 'Unable to submit inquiry.');
          } finally { setSending(false); }
        }}>
          <InquiryServicePicker value={service} onChange={value => { setService(value); setServiceInvalid(false); }} invalid={serviceInvalid} buttonRef={firstField}/>
          <label className="block text-xs font-semibold">Your question
            <textarea required maxLength={2000} value={message} onChange={event => setMessage(event.target.value)} placeholder="How can we help?" className="form-input mt-1 min-h-20 resize-y"/>
          </label>
          <button type="submit" disabled={sending} className="premium-button flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold">{sending ? 'Submitting...' : 'Submit inquiry'} <Mail size={16}/></button>
          <p className="text-xs text-brand-muted">Your question is saved for our team. Track its status and replies in your dashboard.</p>
          {notice && <p role={failed ? 'alert' : 'status'} className={'rounded-xl border border-brand-border p-3 text-xs ' + (failed ? 'text-deep-rose' : 'text-brand-muted')}>{notice}</p>}
        </form>
        {account && inquiries.length > 0 && (
          <div className="mt-4 border-t border-brand-border pt-3">
            <p className="text-xs font-bold text-dark-brown">Your inquiries ({inquiries.length})</p>
            <div className="mt-2 max-h-40 space-y-2 overflow-y-auto pr-1">
              {inquiries.map(item => (
                <div key={item.id} className="rounded-xl border border-brand-border bg-champagne p-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-dark-brown">{item.service}</span>
                    <span className="rounded-full bg-soft-white px-2 py-0.5 text-[10px] font-semibold text-french-rose">{item.status}</span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-brand-muted">{item.message}</p>
                  {item.reply && <div className="mt-2 rounded-lg border border-brand-border bg-soft-white p-2"><p className="font-semibold text-dark-brown">Reply from Q-Bold</p><p className="mt-1 whitespace-pre-wrap text-brand-muted">{item.reply}</p></div>}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>}
      <button ref={trigger} type="button" onClick={() => open ? close() : setOpen(true)} aria-expanded={open} aria-controls="quick-inquiry-panel" aria-label={open ? 'Close quick inquiry' : 'Quick inquiry'} title={open ? 'Close quick inquiry' : 'Quick inquiry'} className="quick-inquiry quick-inquiry-icon ml-auto grid place-items-center rounded-full border border-french-rose bg-french-rose text-soft-white shadow-xl">{open ? <X size={25}/> : <MessageCircle size={25}/>}</button>
    </aside>
  );
}
