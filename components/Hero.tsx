'use client';

import { ArrowRight, ArrowUpRight, BarChart3, Check, Megaphone, Search, Target } from 'lucide-react';

import AnimatedContent from './AnimatedContent';

export default function Hero() {
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <section id="home" className="agency-hero px-4 sm:px-5">
      <div className="agency-hero-grid mx-auto max-w-[1240px]">
        <AnimatedContent className="agency-hero-copy" trigger="mount" distance={26} stagger={.08}>
          <p className="section-label flex items-center gap-3"><span className="hero-label-line" /> Independent digital marketing agency</p>
          <h1>Reach further.<br /><em>Grow stronger.</em></h1>
          <p className="agency-hero-description">Make your brand impossible to ignore. We bring strategy, creative content and performance marketing together to help your business reach the right people.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button onClick={() => go('contact')} className="premium-button inline-flex items-center gap-3 rounded-full px-6 py-4 font-semibold">Grow Your Business <ArrowUpRight size={19} /></button>
            <button onClick={() => go('services')} className="secondary-button inline-flex items-center gap-3 rounded-full px-6 py-4 font-semibold">Explore Services <ArrowRight size={18} /></button>
          </div>
          <div className="hero-specialties">
            <span><Check size={15} /> Strategy-led</span><span><Check size={15} /> Creative-first</span><span><Check size={15} /> Results-focused</span>
          </div>
        </AnimatedContent>
        <div className="agency-hero-art" aria-label="Illustration of a connected digital marketing strategy">
          <div className="art-top"><span>THE Q-BOLD APPROACH</span><ArrowUpRight size={24} /></div>
          <div className="art-heading">Good ideas.<br /><em>Greater impact.</em></div>
          <div className="art-chart" aria-hidden="true">
            <svg viewBox="0 0 400 165" role="presentation">
              <path d="M0 40H400 M0 80H400 M0 120H400 M0 160H400" stroke="#ffffff" strokeOpacity=".13" strokeDasharray="5 5" />
              <defs><linearGradient id="heroChart" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#f3a2bc" stopOpacity=".38"/><stop offset="1" stopColor="#f3a2bc" stopOpacity="0"/></linearGradient></defs>
              <path d="M0 146 C40 140 55 120 92 126 S148 82 181 91 S238 55 272 64 S340 17 400 9 V165 H0Z" fill="url(#heroChart)" />
              <path d="M0 146 C40 140 55 120 92 126 S148 82 181 91 S238 55 272 64 S340 17 400 9" fill="none" stroke="#f3a2bc" strokeWidth="4" strokeLinecap="round" />
            </svg>
            <div className="art-chart-label"><BarChart3 size={19} /> Built for growth</div>
          </div>
          <div className="art-channels">
            <div><Search size={19} /><span>Discover</span></div>
            <div><Megaphone size={19} /><span>Engage</span></div>
            <div><Target size={19} /><span>Convert</span></div>
          </div>
        </div>
        <div className="agency-hero-bottom"><span>STRATEGY</span><span>BRANDING</span><span>SOCIAL MEDIA</span><span>PAID MEDIA</span><span>LEAD GENERATION</span></div>
      </div>
    </section>
  );
}
