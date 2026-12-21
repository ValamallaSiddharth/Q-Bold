import { strengths } from '@/data/siteData';
import Reveal from './Reveal';
import RevealGroup from './RevealGroup';
import RevealText from './RevealText';

export default function About() {
  return (
    <section id="about" className="border-t border-brand-border bg-soft-white px-5 py-20 text-dark-brown lg:py-24">
      <div className="mx-auto max-w-[1240px]">
        <Reveal anim="fade">
          <div className="grid gap-10 lg:grid-cols-[.9fr_1.1fr] lg:items-end">
            <div>
              <p data-anim="up" className="section-label">About Q-Bold</p>
              <RevealText className="section-heading mt-4" start={1} lines={['We turn digital attention into business growth.']} />
            </div>
            <p data-anim="up" style={{ '--i': '2' } as React.CSSProperties} className="max-w-2xl text-base leading-7 text-brand-muted lg:justify-self-end">
              Q-Bold combines strategy, creativity, and digital promotion to help businesses build visibility, reach the right audience, and create meaningful growth opportunities.
            </p>
          </div>
        </Reveal>
        <RevealGroup anim="up" className="mt-12 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-brand-border pt-9 lg:grid-cols-4">
          {strengths.map((s, i) => {
            const Icon = s.icon;

            return (
              <div key={s.name} className="flex gap-3">
                <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-french-rose text-soft-white shadow-sm">
                  <Icon size={18} />
                </span>
                <div>
                  <p className="mb-1.5 text-[10px] font-bold tracking-wider text-french-rose">0{i + 1}</p>
                  <h3 className="font-serif text-lg font-bold text-dark-brown">{s.name}</h3>
                  <p className="mt-1 text-sm leading-5 text-brand-muted">{s.text}</p>
                </div>
              </div>
            );
          })}
        </RevealGroup>
      </div>
    </section>
  );
}
