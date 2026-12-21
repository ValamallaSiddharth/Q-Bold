'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, LogOut, Menu, MessageCircle, Shield, User, X } from 'lucide-react';
import Logo from './Logo';
import { useDemoSession } from '@/hooks/useDemoSession';
import { authService } from '@/services/authService';

const links = [['Home', 'home'], ['About', 'about'], ['Services', 'services'], ['Work', 'work'], ['Contact', 'contact']];

export default function Navbar() {
  const router = useRouter();
  const loggedIn = useDemoSession();
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [inquiryCount, setInquiryCount] = useState<number | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('');
  const header = useRef<HTMLElement>(null);

  const signOut = async () => {
    try {
      await authService.logout();
      setProfileOpen(false);
      setOpen(false);
      location.assign(new URL('/', location.origin).href);
    } catch {
      setProfileOpen(false);
      setOpen(false);
    }
  };

  useEffect(() => {
    if (!loggedIn || !profileOpen) return;
    let cancelled = false;
    authService
      .dashboard(false)
      .then(data => {
        if (!cancelled) setInquiryCount(data.inquiries.length);
      })
      .catch(() => {
        if (!cancelled) setInquiryCount(null);
      });
    return () => {
      cancelled = true;
    };
  }, [loggedIn, profileOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(scrollY > 16);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        setProfileOpen(false);
      }
    };
    const outside = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) {
        setOpen(false);
        setProfileOpen(false);
      }
    };
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('keydown', onKey);
    addEventListener('pointerdown', outside);
    return () => {
      removeEventListener('scroll', onScroll);
      removeEventListener('keydown', onKey);
      removeEventListener('pointerdown', outside);
    };
  }, []);

  useEffect(() => {
    const sections = links.map(([, id]) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const observer = new IntersectionObserver(entries => {
      const seen = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (seen) setActive(seen.target.id);
    }, { rootMargin: '-88px 0px -55% 0px', threshold: [.08, .3, .6] });
    sections.forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const go = (id: string) => {
    setOpen(false);
    setProfileOpen(false);
    const target = document.getElementById(id);
    if (target) target.scrollIntoView({ behavior: 'smooth' });
    else router.push('/#' + id);
  };

  const openQuickInquiry = () => {
    setProfileOpen(false);
    setOpen(false);
    const button = document.querySelector<HTMLButtonElement>('.quick-inquiry-icon');
    if (button && button.getAttribute('aria-expanded') !== 'true') {
      button.click();
    }
  };

  const renderAuth = (mobile = false) => {
    if (!loggedIn) {
      return (
        <>
          <Link href="/login" onClick={() => setOpen(false)} className="nav-link pill-login text-sm font-semibold">Login</Link>
          <Link href="/signup" onClick={() => setOpen(false)} className="premium-button nav-signup rounded-full px-4 py-2 text-sm font-semibold">Sign up</Link>
        </>
      );
    }

    return (
      <div className={mobile ? 'col-span-2 mt-1' : 'relative'}>
        <button
          type="button"
          onClick={() => setProfileOpen(value => !value)}
          aria-expanded={profileOpen}
          aria-haspopup="menu"
          className={`secondary-button inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${mobile ? 'w-full' : ''}`}
        >
          <User size={15} />
          <span>Profile</span>
          <ChevronDown size={14} className={`transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
        </button>
        {profileOpen && (
          <div
            role="menu"
            className={
              mobile
                ? 'mt-2 rounded-2xl border border-brand-border bg-soft-white p-3 shadow-lg'
                : 'absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl border border-brand-border bg-soft-white p-3 shadow-xl'
            }
          >
            <div className="flex items-center gap-3 border-b border-brand-border pb-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-french-rose text-sm font-bold text-soft-white">
                {loggedIn.label.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-dark-brown">{loggedIn.label}</p>
                <p className="truncate text-xs text-brand-muted">{loggedIn.email}</p>
              </div>
            </div>

            <div className="my-2.5 space-y-1.5 rounded-xl bg-champagne/70 p-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-brand-muted">Role</span>
                <span className="font-semibold capitalize text-dark-brown">
                  {loggedIn.role === 'admin' ? 'Administrator' : 'Client account'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-brand-muted">Session</span>
                <span className="font-semibold text-dark-brown">Active</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-brand-muted">Inquiries</span>
                <span className="font-semibold text-dark-brown">
                  {inquiryCount === null ? '—' : `${inquiryCount} submitted`}
                </span>
              </div>
            </div>

            <div className="space-y-1">
              {(
                <Link
                  href={loggedIn.role === 'admin' ? '/admin' : '/dashboard'}
                  role="menuitem"
                  onClick={() => { setProfileOpen(false); setOpen(false); }}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-dark-brown transition-colors hover:bg-champagne hover:text-deep-rose"
                >
                  <Shield size={15} className="text-french-rose" />
                  {loggedIn.role === 'admin' ? 'Admin dashboard' : 'My dashboard'}
                </Link>
              )}
              <button
                type="button"
                role="menuitem"
                onClick={openQuickInquiry}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold text-dark-brown transition-colors hover:bg-champagne hover:text-deep-rose"
              >
                <MessageCircle size={15} className="text-french-rose" />
                My inquiries
              </button>
            </div>

            <div className="mt-2 border-t border-brand-border pt-2">
              <button
                type="button"
                role="menuitem"
                onClick={signOut}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold text-deep-rose transition-colors hover:bg-champagne"
              >
                <LogOut size={15} />
                Log out
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <header ref={header} className={'site-nav expand-pill-header fixed inset-x-0 top-0 z-50 px-3 pt-3 ' + (scrolled ? 'site-nav-scrolled' : '')}>
      <div className="site-nav-panel normal-nav-pill">
        <nav aria-label="Primary" className="expand-pill-row">
          <Link href="/" onClick={() => setOpen(false)} aria-label="Q-Bold home" className="inline-flex w-fit shrink-0 items-center gap-0 rounded-full border border-brand-border bg-soft-white py-1 pl-1 pr-1"><Logo className="-mr-1" /><span className="brand-wordmark"><span className="brand-wordmark-hyphen">-</span>Bold<span className="text-french-rose">.</span></span></Link>
          <div className="desktop-nav-links">
            {links.map(([label, id]) => <button key={id} onClick={() => go(id)} aria-current={active === id ? 'true' : undefined} className={'nav-link text-sm font-medium ' + (active === id ? 'nav-link-active' : '')}>{label}</button>)}
          </div>
          <div className="desktop-auth-links">{renderAuth(false)}</div>
          <button onClick={() => setOpen(value => !value)} aria-expanded={open} aria-controls="pill-links" aria-label={open ? 'Close navigation' : 'Expand navigation'} className="pill-toggle mobile-nav-toggle" type="button">
            <span className="pill-toggle-label">{open ? 'Close' : 'Menu'}</span>{open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </nav>
      </div>
      <div id="pill-links" className={'site-nav-panel separate-nav-pill ' + (open ? 'separate-nav-pill-open' : '')} inert={!open}>
        {links.map(([label, id]) => <button key={id} onClick={() => go(id)} aria-current={active === id ? 'true' : undefined} className={'nav-link text-sm font-medium ' + (active === id ? 'nav-link-active' : '')}>{label}</button>)}
        {renderAuth(true)}
      </div>
    </header>
  );
}
