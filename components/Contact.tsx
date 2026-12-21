'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, Info, Send } from 'lucide-react';
import { contactServices } from '@/data/siteData';
import { useDemoSession } from '@/hooks/useDemoSession';
import Reveal from './Reveal';
import RevealText from './RevealText';
import InquiryServicePicker from './InquiryServicePicker';

type Form = {
  name: string;
  business: string;
  email: string;
  budget: string;
  service: string;
  message: string;
};

const initial: Form = { name: '', business: '', email: '', budget: '', service: '', message: '' };
const budgetRanges = ['₹2k–₹5k', '₹5k–₹10k', '₹10k–₹20k', '₹20k–₹50k', '₹50k+'];

export default function Contact() {
  const router = useRouter();
  const account = useDemoSession();
  const searchParams = useSearchParams();
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [status, setStatus] = useState<'idle' | 'sent' | 'error'>('idle');
  const [sending, setSending] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const serviceButton = useRef<HTMLButtonElement>(null);
  const budgetButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem('qbold-contact-draft') || 'null');
      // Hydrate the draft from browser-only session storage after server rendering.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved && typeof saved === 'object') setForm(Object.fromEntries(Object.keys(initial).map(key => [key, typeof saved[key] === 'string' ? saved[key].slice(0,4000) : ''])) as Form);
    } catch { /* Storage may be unavailable. */ }
    const selectService = (service: string | null) => {
      if (service && contactServices.includes(service)) {
        setForm(current => ({ ...current, service }));
        setErrors(current => ({ ...current, service: undefined }));
      }
    };
    selectService(new URLSearchParams(location.search).get('service'));
    const onService = (event: Event) => selectService((event as CustomEvent<string>).detail);
    addEventListener('qbold:service', onService);
    return () => removeEventListener('qbold:service', onService);
  }, []);
  useEffect(() => {
    if (searchParams.get('contact') !== '1') return;
    document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [searchParams]);
  const set = (key: keyof Form, value: string) => {
    setForm(current => ({ ...current, [key]: value }));
    if (errors[key]) setErrors(current => ({ ...current, [key]: undefined }));
    setStatus('idle');
    setSubmitError('');
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!account) {
      try { sessionStorage.setItem('qbold-contact-draft', JSON.stringify(form)); } catch { /* Storage may be unavailable. */ }
      const returnTo = '/?contact=1#contact-form';
      router.push('/login?returnTo=' + encodeURIComponent(returnTo));
      return;
    }
    const nextErrors: typeof errors = {};
    if (!form.name.trim()) nextErrors.name = 'Enter your name';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) nextErrors.email = 'Enter a valid email address';
    if (!form.budget) nextErrors.budget = 'Choose a monthly budget';
    if (!form.service) nextErrors.service = 'Choose a service';
    if (form.message.trim().length < 10) nextErrors.message = 'Add a little more detail';
    setErrors(nextErrors);
    const firstError = Object.keys(nextErrors)[0] as keyof Form | undefined;
    if (firstError) {
      setStatus('idle');
      if (firstError === 'service') serviceButton.current?.focus();
      else if (firstError === 'budget') budgetButton.current?.focus();
      else event.currentTarget.querySelector<HTMLElement>('[name="' + firstError + '"]')?.focus();
      return;
    }

    setSending(true);
    setStatus('idle');
    setSubmitError('');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, message: form.message.trim() }),
      });
      const result = await response.json().catch(() => ({})) as { error?: string };
      if (!response.ok) throw new Error(result.error || 'Unable to send your project brief. Please try again.');
      try { sessionStorage.removeItem('qbold-contact-draft'); } catch { /* Storage may be unavailable. */ }
      setStatus('sent');
    } catch (error) {
      setStatus('error');
      setSubmitError(error instanceof Error ? error.message : 'Unable to send your project brief. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" className="relative isolate scroll-mt-24 overflow-hidden border-t border-brand-border bg-soft-white px-5 py-20 text-dark-brown lg:py-24">
      <div className="mx-auto max-w-[1240px]">
        <Reveal anim="fade">
          <div className="mb-12 grid gap-6 lg:grid-cols-[1fr_.7fr] lg:items-end">
            <div>
              <p data-anim="up" className="section-label">Start a conversation</p>
              <RevealText className="section-heading mt-4 text-dark-brown" start={1} lines={['Ready to grow your business?']} />
            </div>
            <div>
              <p data-anim="up" style={{ '--i': '2' } as React.CSSProperties} className="text-lg text-brand-muted">
                Tell us about your business and what you would like to achieve.
              </p>
              <button data-anim="up" style={{ '--i': '3' } as React.CSSProperties} onClick={() => document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' })} className="service-link mt-5 inline-flex items-center gap-2 text-sm font-semibold">
                Open project brief <ArrowRight className="button-arrow" size={16} />
              </button>
            </div>
          </div>
        </Reveal>

        <Reveal anim="scale">
          <form id="contact-form" noValidate onSubmit={submit} className="rounded-3xl border border-brand-border bg-champagne p-6 shadow-[0_20px_50px_rgba(73,53,46,0.08)] sm:p-8">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Name" errorId="contact-name-error" error={errors.name} i={0}>
                <input name="name" required aria-describedby={errors.name ? 'contact-name-error' : undefined} autoComplete="name" aria-invalid={!!errors.name} className="form-input" value={form.name} onChange={event => set('name', event.target.value)} placeholder="Your name" />
              </Field>
              <Field label="Business name" i={1}>
                <input name="business" autoComplete="organization" className="form-input" value={form.business} onChange={event => set('business', event.target.value)} placeholder="Your business" />
              </Field>
              <Field label="Work email" errorId="contact-email-error" error={errors.email} i={2}>
                <input name="email" required aria-describedby={errors.email ? 'contact-email-error' : undefined} autoComplete="email" aria-invalid={!!errors.email} type="email" className="form-input" value={form.email} onChange={event => set('email', event.target.value)} placeholder="you@business.com" />
              </Field>
              <Field label="Monthly marketing budget" errorId="contact-budget-error" error={errors.budget} i={3}>
                <InquiryServicePicker value={form.budget} onChange={value => set('budget', value)} invalid={!!errors.budget} buttonRef={budgetButton} label="Monthly marketing budget" placeholder="Select a range" options={budgetRanges} errorId="contact-budget-error" />
              </Field>
              <div className="sm:col-span-2" data-anim="up" style={{ '--i': '4' } as React.CSSProperties}>
                <InquiryServicePicker value={form.service} onChange={value => set('service', value)} invalid={!!errors.service} buttonRef={serviceButton} label="Service interested in" placeholder="Select a service" errorId="contact-service-error" hideLabel />
              </div>
              <div className="sm:col-span-2">
                <Field label="Project goals" errorId="contact-message-error" error={errors.message} i={5}>
                  <textarea name="message" required aria-describedby={errors.message ? 'contact-message-error' : undefined} aria-invalid={!!errors.message} className="form-input min-h-32 resize-y" value={form.message} onChange={event => set('message', event.target.value)} placeholder="What would you like your marketing to achieve?" />
                </Field>
              </div>
            </div>

            <div className="mt-6 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <button type="submit" disabled={sending} data-anim="up" style={{ '--i': '6' } as React.CSSProperties} className="premium-button inline-flex min-w-44 items-center justify-center gap-2 rounded-full px-7 py-3.5 font-semibold disabled:cursor-wait disabled:opacity-60">
                {sending ? 'Sending…' : 'Submit project brief'} <Send className="button-arrow" size={17} />
              </button>
              <p className="text-xs leading-5 text-brand-muted">Your project brief will be sent securely to our team.</p>
            </div>

            {status === 'sent' && (
              <div role="status" aria-live="polite" className="success-card mt-6 flex items-start gap-3 rounded-2xl border border-french-rose/35 bg-soft-white p-4 text-sm text-dark-brown">
                <Info className="mt-0.5 shrink-0 text-french-rose" size={20} />
                <div>
                  <strong>Your project brief was saved for our team.</strong>
                  <p className="mt-1 text-brand-muted">Our team has received your message.</p>
                </div>
              </div>
            )}
            {status === 'error' && <p role="alert" className="mt-5 rounded-xl border border-deep-rose/30 bg-soft-white p-3 text-sm font-semibold text-deep-rose">{submitError}</p>}
          </form>
        </Reveal>
      </div>
    </section>
  );
}

function Field({ label, error, errorId, children, i }: { label: string; error?: string; errorId?: string; children: React.ReactNode; i?: number }) {
  return (
    <label data-anim="up" style={{ '--i': String(i ?? 0) } as React.CSSProperties} className="block">
      <span className="mb-2 block text-sm font-semibold text-dark-brown">{label}</span>
      {children}
      {error && <span id={errorId} role="alert" className="field-error mt-1.5 block text-xs font-semibold text-deep-rose">{error}</span>}
    </label>
  );
}
