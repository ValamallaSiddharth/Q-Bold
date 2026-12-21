import { reasons } from '@/data/siteData';
import Reveal from './Reveal';
import RevealGroup from './RevealGroup';
import RevealText from './RevealText';

export default function WhyGroTera() {
  return (
    <section className="border-t border-brand-border bg-champagne px-5 py-20 text-dark-brown lg:py-24">
      <div className="mx-auto grid max-w-[1240px] gap-10 lg:grid-cols-[.65fr_1.35fr]">
        <Reveal anim="fade">
          <div>
            <p data-anim="up" className="section-label">Why Q-Bold</p>
            <RevealText className="section-heading mt-4" start={1} lines={['Practical thinking.', 'Better promotion.']} />
            <p data-anim="up" style={{ '--i': '3' } as React.CSSProperties} className="mt-5 max-w-md leading-7 text-brand-muted">
              We keep the work focused: understand the goal, create what earns attention, and use performance signals to improve.
            </p>
          </div>
        </Reveal>
        <RevealGroup anim="up" className="grid gap-x-8 gap-y-8 sm:grid-cols-2">
          {reasons.map((r, i) => {
            const Icon = r.icon;
            return (
              <article key={r.title} className="why-card border-t border-brand-border pt-5">
                <div className="flex items-center justify-between">
                  <span className="why-icon grid h-10 w-10 place-items-center rounded-xl bg-french-rose text-soft-white shadow-sm">
                    <Icon size={19} />
                  </span>
                  <span className="text-xs font-bold text-french-rose/75">0{i + 1}</span>
                </div>
                <h3 className="mt-5 font-serif text-xl font-bold text-dark-brown">{r.title}</h3>
                <p className="mt-2 text-sm leading-6 text-brand-muted">{r.text}</p>
              </article>
            );
          })}
        </RevealGroup>
      </div>
    </section>
  );
}
