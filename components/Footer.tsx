'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Phone } from 'lucide-react';
import { navItems, SITE_CONFIG } from '@/constants/site';
import Logo from './Logo';

export default function Footer() {
  const router = useRouter();
  const go = (id: string) => {
    const element = document.getElementById(id);
    if (element) element.scrollIntoView({ behavior: 'smooth' });
    else router.push(`/#${id}`);
  };

  return (
    <>
      <footer className="border-t border-brand-border bg-champagne px-5 py-14 text-dark-brown">
        <div className="mx-auto grid max-w-[1240px] gap-10 md:grid-cols-[1.3fr_1fr_1fr]">
          <div>
            <Link href="/" aria-label="Q-Bold home" className="inline-flex items-center rounded-full border border-brand-border bg-soft-white p-1">
              <Logo /><span className="brand-wordmark ml-1">Q-Bold<span className="text-french-rose">.</span></span>
            </Link>
            <p className="mt-5 max-w-xs text-base font-semibold text-dark-brown">
              Digital Promotion Built for Business Growth.
            </p>
          </div>
          <div>
            <p className="footer-title">Links</p>
            <div className="mt-4 grid grid-cols-2 gap-y-3">
              {navItems.map(([name, id]) => (
                <button key={id} onClick={() => go(id)} className="text-left text-sm text-brand-muted underline-offset-4 transition-colors hover:text-deep-rose hover:underline">
                  {name}
                </button>
              ))}
              <Link href="/login" className="text-sm text-brand-muted underline-offset-4 transition-colors hover:text-deep-rose hover:underline">
                Login
              </Link>
            </div>
          </div>
          <div>
            <p className="footer-title">Contact</p>
            <div className="mt-4 flex flex-col items-start gap-3">
              <a href={SITE_CONFIG.email ? `mailto:${SITE_CONFIG.email || "Send a project brief"}` : "/#contact"} className="inline-flex items-center gap-2 text-sm text-brand-muted">
                <Mail size={17} className="text-french-rose" />
                {SITE_CONFIG.email}
              </a>
              {SITE_CONFIG.phone && (
                <a href={`tel:${SITE_CONFIG.phone.replace(/\s/g, '')}`} className="inline-flex items-center gap-2 text-sm text-brand-muted underline-offset-4 transition-colors hover:text-deep-rose hover:underline">
                  <Phone size={17} className="text-french-rose" />
                  {SITE_CONFIG.phone}
                </a>
              )}
              {SITE_CONFIG.socials.length > 0 && (
                <div className="flex flex-wrap items-center gap-4">
                  {SITE_CONFIG.socials.map(social => (
                    <a key={social.label} href={social.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-muted underline-offset-4 transition-colors hover:text-deep-rose hover:underline">
                      {social.label === 'Instagram' && (
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-french-rose" aria-hidden="true">
                          <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                        </svg>
                      )}
                      {social.label === 'YouTube' && (
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-french-rose" aria-hidden="true">
                          <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                          <path d="m10 15 5-3-5-3v6z" />
                        </svg>
                      )}
                      {social.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="mx-auto mt-10 flex max-w-[1240px] flex-col justify-between gap-2 border-t border-brand-border pt-6 text-xs text-brand-muted sm:flex-row">
          <p>© Q-Bold. All rights reserved.</p>
          <p>Strategy · Creativity · Promotion · Growth</p>
        </div>
      </footer>
    </>
  );
}
