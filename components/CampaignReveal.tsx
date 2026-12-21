'use client';

import { useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';

export default function CampaignReveal() {
  const [split, setSplit] = useState(52);

  return (
    <div className="campaign-reveal mt-10 overflow-hidden rounded-[22px] border border-brand-border bg-champagne shadow-[0_20px_50px_rgba(73,53,46,0.08)]">
      <div className="flex flex-col justify-between gap-3 border-b border-brand-border bg-soft-white px-5 py-4 text-dark-brown sm:flex-row sm:items-center">
        <div><p className="text-[10px] font-bold uppercase tracking-[.13em] text-french-rose">Illustrative campaign transformation</p><h3 className="mt-1 font-serif text-xl font-bold">Explore an example performance change</h3></div>
        <p className="text-xs text-brand-muted">Before Q-Bold → After Q-Bold</p>
      </div>
      <div className="campaign-reveal-viewport relative h-[330px] sm:h-[380px]" style={{ '--split': `${split}%` } as React.CSSProperties}>
        <div className="campaign-side campaign-after absolute inset-0 bg-soft-white p-5 sm:p-8">
          <span className="campaign-side-label right-5 bg-french-rose text-soft-white sm:right-8">After Q-Bold</span>
          <div className="campaign-graph ml-auto mt-12 w-[82%] sm:w-[64%]">
            <svg viewBox="0 0 520 180" className="h-auto w-full overflow-visible" aria-hidden="true">
              <path d="M5 161 C62 158 88 142 126 145 S194 117 231 124 S294 82 333 91 S391 44 430 51 S476 13 515 17" fill="none" stroke="var(--french-rose)" strokeWidth="8" strokeLinecap="round" />
              <path d="M5 161 C62 158 88 142 126 145 S194 117 231 124 S294 82 333 91 S391 44 430 51 S476 13 515 17 L515 180 L5 180 Z" fill="url(#afterFill)" />
              <defs><linearGradient id="afterFill" x1="0" y1="0" x2="0" y2="1"><stop stopColor="var(--french-rose)" stopOpacity=".24"/><stop offset="1" stopColor="var(--french-rose)" stopOpacity="0"/></linearGradient></defs>
            </svg>
          </div>
          <div className="absolute bottom-6 right-5 grid w-[82%] grid-cols-3 gap-2 sm:bottom-8 sm:right-8 sm:w-[64%]">
            <CampaignMetric value="3.6x" label="ROAS" positive />
            <CampaignMetric value="−38%" label="CAC" positive />
            <CampaignMetric value="+185%" label="Engagement" positive />
          </div>
        </div>

        <div className="campaign-side campaign-before absolute inset-0 bg-champagne p-5 sm:p-8">
          <span className="campaign-side-label left-5 border border-brand-border bg-soft-white text-dark-brown sm:left-8">Before Q-Bold</span>
          <div className="campaign-graph mt-12 w-[82%] sm:w-[64%]">
            <svg viewBox="0 0 520 180" className="h-auto w-full overflow-visible" aria-hidden="true">
              <path d="M5 126 C58 128 82 116 126 123 S198 119 238 124 S300 111 347 120 S418 113 515 119" fill="none" stroke="var(--dark-brown)" strokeOpacity="0.4" strokeWidth="8" strokeLinecap="round" />
              <path d="M5 126 C58 128 82 116 126 123 S198 119 238 124 S300 111 347 120 S418 113 515 119 L515 180 L5 180 Z" fill="var(--dark-brown)" fillOpacity="0.06" />
            </svg>
          </div>
          <div className="absolute bottom-6 left-5 grid w-[82%] grid-cols-3 gap-2 sm:bottom-8 sm:left-8 sm:w-[64%]">
            <CampaignMetric value="Flat" label="Growth" />
            <CampaignMetric value="High" label="CAC" />
            <CampaignMetric value="Low" label="Momentum" />
          </div>
        </div>

        <div className="campaign-divider absolute inset-y-0 z-20 w-px bg-french-rose" aria-hidden="true">
          <span className="absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-4 border-soft-white bg-french-rose text-soft-white shadow-xl"><ArrowLeftRight size={17} /></span>
        </div>
        <input className="campaign-range absolute inset-0 z-30 h-full w-full cursor-col-resize opacity-0" type="range" min="12" max="88" value={split} onChange={event => setSplit(Number(event.target.value))} aria-label="Compare campaign performance before and after Q-Bold" />
      </div>
    </div>
  );
}

function CampaignMetric({ value, label, positive = false }: { value: string; label: string; positive?: boolean }) {
  return <div className="rounded-xl border border-brand-border bg-soft-white p-2.5"><strong className={`block text-base font-bold sm:text-xl ${positive ? 'text-french-rose' : 'text-brand-muted'}`}>{value}</strong><span className="mt-1 block text-[9px] font-semibold text-dark-brown sm:text-[10px]">{label}</span></div>;
}
