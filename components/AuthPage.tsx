'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { authService } from '@/services/authService';
import Logo from './Logo';
import { safeReturnTo } from '@/lib/redirect';

type Mode = 'login' | 'signup' | 'forgot';

export default function AuthPage({ mode }: { mode: Mode }) {
  const searchParams = useSearchParams();
  const returnTo = searchParams.get('returnTo');
  const resetToken = searchParams.get('token');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState(searchParams.get('error') || '');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (mode === 'signup' && !name.trim()) {
      setError('Enter your full name.');
      return;
    }
    if (!resetToken && !/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    if ((mode !== 'forgot' || resetToken) && password.length < (mode === 'login' ? 1 : 12)) {
      setError('Use a password of at least 12 characters.');
      return;
    }
    if (mode === 'signup' && password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      if (mode === 'login') {
        const account = await authService.login(email, password);
        location.assign(safeReturnTo(returnTo, account.role === 'admin' ? '/admin' : '/dashboard'));
        return;
      } else if (mode === 'signup') {
        await authService.signup(name, email, password);
        location.assign(safeReturnTo(returnTo, '/dashboard'));
      } else {
        const result = resetToken ? await authService.reset(resetToken, password) : await authService.forgot(email);
        setSuccess(result.message);
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unable to sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const google = () => {
    setError('');
    location.assign(new URL('/api/auth/google?returnTo=' + encodeURIComponent(safeReturnTo(returnTo)), location.origin).href);
  };

  const title = mode === 'login' ? 'Welcome to Q-Bold' : mode === 'signup' ? 'Create your account' : 'Reset your password';

  return (
    <main className={'auth-page flex min-h-[100svh] flex-col bg-champagne px-5 py-4 text-dark-brown sm:py-6 ' + (mode === 'login' ? 'auth-login-background' : mode === 'signup' ? 'auth-signup-background' : '')}>
      <div className="mx-auto mb-4 flex w-full max-w-6xl shrink-0 items-center justify-between">
        <Link href="/" aria-label="Q-Bold home" className="inline-flex items-center rounded-full border border-brand-border bg-soft-white p-1"><Logo /><span className="brand-wordmark ml-1">Q-Bold<span className="text-french-rose">.</span></span></Link>
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-french-rose underline-offset-4 transition-colors hover:text-deep-rose hover:underline">
          <ArrowLeft size={16} />Back to website
        </Link>
      </div>
      <div className="auth-card-stage mx-auto flex w-full max-w-6xl flex-1 items-center justify-center">
        <section className="auth-card w-full max-w-md rounded-3xl border border-brand-border bg-soft-white p-5 shadow-[0_24px_60px_rgba(73,53,46,0.08)] sm:p-6">
          <h1 className="text-center font-serif text-3xl font-bold tracking-[-.02em] text-dark-brown">{title}</h1>
          <p className="mt-3 text-center text-sm leading-6 text-brand-muted">
            {mode === 'login' ? 'Sign in to manage your inquiries.' : mode === 'signup' ? 'Create your account to get started.' : 'Reset access to your account.'}
          </p>
          <form onSubmit={submit} noValidate className="mt-5 space-y-3">
            {mode === 'signup' && <AuthField label="Full Name"><input className="auth-input" value={name} onChange={e => setName(e.target.value)} placeholder="Your full name" /></AuthField>}
            {!resetToken && <AuthField label="Email"><input type="email" className="auth-input" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></AuthField>}
            {(mode !== 'forgot' || resetToken) && <AuthField label="Password"><div className="password-field"><input type={showPassword ? 'text' : 'password'} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} className="auth-input" value={password} onChange={e => setPassword(e.target.value)} placeholder={mode === 'login' ? 'Your password' : 'At least 12 characters'} /><button type="button" className="password-visibility" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</button></div></AuthField>}
            {mode === 'signup' && <AuthField label="Confirm Password"><div className="password-field"><input type={showConfirm ? 'text' : 'password'} autoComplete="new-password" className="auth-input" value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="Repeat your password" /><button type="button" className="password-visibility" aria-label={showConfirm ? 'Hide password' : 'Show password'} aria-pressed={showConfirm} onClick={() => setShowConfirm(value => !value)}>{showConfirm ? <EyeOff size={18}/> : <Eye size={18}/>}</button></div></AuthField>}
            {error && <p role="alert" className="field-error rounded-xl border border-deep-rose/30 bg-champagne p-3 text-sm font-semibold text-deep-rose">{error}</p>}
            {success && <p role="status" className="flex gap-2 rounded-xl border border-french-rose/30 bg-champagne p-3 text-sm text-dark-brown"><CheckCircle2 className="shrink-0 text-french-rose" size={18} />{success}</p>}
            <button disabled={loading} className="premium-button inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 font-semibold disabled:opacity-60">
              {loading ? 'Please wait…' : mode === 'login' ? 'Login' : mode === 'signup' ? 'Create Account' : resetToken ? 'Update Password' : 'Send Reset Link'}
              <ArrowRight className="button-arrow" size={16} />
            </button>
          </form>
          {mode !== 'forgot' && (
            <>
              <div className="my-3 flex items-center gap-3 text-xs text-brand-muted"><span className="h-px flex-1 bg-brand-border" />OR<span className="h-px flex-1 bg-brand-border" /></div>
              <button onClick={google} disabled={loading} className="secondary-button ripple-target relative flex w-full items-center justify-center gap-3 rounded-full px-5 py-3 font-semibold">
                <GoogleIcon />Continue with Google
              </button>
              <p className="mt-2 text-center text-xs leading-5 text-brand-muted">Use Google or your email and password.</p>
            </>
          )}
            {mode === 'login' && (
            <div className="mt-4 flex justify-between text-sm">
              <Link href="/forgot-password" className="text-french-rose underline-offset-4 hover:text-deep-rose hover:underline">Forgot Password</Link>
              <Link href={returnTo ? '/signup?returnTo=' + encodeURIComponent(returnTo) : '/signup'} className="font-semibold text-french-rose underline underline-offset-4 hover:text-deep-rose">Create Account</Link>
            </div>
          )}
          {mode === 'signup' && <p className="mt-6 text-center text-sm text-brand-muted">Already have an account? <Link href="/login" className="font-semibold text-french-rose underline underline-offset-4 hover:text-deep-rose">Login</Link></p>}
          {mode === 'forgot' && <Link href="/login" className="mt-6 flex items-center justify-center gap-2 text-sm text-french-rose underline-offset-4 hover:text-deep-rose hover:underline"><ArrowLeft size={15} />Back to login</Link>}
        </section>
      </div>
    </main>
  );
}

function AuthField({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="mb-2 block text-sm font-semibold text-dark-brown">{label}</span>{children}</label>;
}

function GoogleIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor"><path d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.8 3-4.3 3-7.3Z" /><path d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1a5.8 5.8 0 0 1-5.5-4H3.2v2.6A10 10 0 0 0 12 22Z" /><path d="M6.5 14a6 6 0 0 1 0-3.9V7.5H3.2a10 10 0 0 0 0 9.1L6.5 14Z" /><path d="M12 6.1c1.5 0 2.9.5 4 1.6l3-3A10 10 0 0 0 3.2 7.4l3.3 2.6A5.8 5.8 0 0 1 12 6Z" /></svg>;
}
