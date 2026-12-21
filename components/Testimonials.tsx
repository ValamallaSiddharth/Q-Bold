import Image from 'next/image';
import { BadgeCheck, Star } from 'lucide-react';
import { testimonials } from '@/data/testimonials';
import Reveal from './Reveal';
import RevealText from './RevealText';

export default function Testimonials() {
  if (!testimonials.length) return null;

  return (
    <section aria-label="Client testimonials" className="border-t border-brand-border bg-soft-white px-5 py-20 text-dark-brown lg:py-24">
      <div className="mx-auto max-w-[1240px]">
        <Reveal anim="fade">
          <p data-anim="up" className="section-label">Client reviews</p>
          <RevealText className="section-heading mt-4 max-w-3xl" start={1} lines={['Growth stories, told by our clients.']} />
        </Reveal>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {testimonials.slice(0, 3).map(item => (
            <article key={`${item.name}-${item.company}`} className="testimonial-card rounded-3xl border border-brand-border bg-champagne p-6 shadow-[0_16px_40px_rgba(73,53,46,0.08)]">
              <div className="flex items-center justify-between gap-3">
                <div className="flex gap-1" aria-label={`${item.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }, (_, star) => <Star key={star} size={16} className={star < item.rating ? 'fill-french-rose text-french-rose' : 'text-dark-brown/20'} />)}
                </div>
                <span className="rounded-full border border-french-rose/30 bg-soft-white px-3 py-1 text-[10px] font-bold uppercase tracking-[.08em] text-french-rose">{item.impact}</span>
              </div>
              <blockquote className="mt-6 text-base font-medium leading-7 text-dark-brown">“{item.quote}”</blockquote>
              <div className="mt-7 flex items-center gap-3 border-t border-brand-border pt-5">
                <Image src={item.avatar} alt="" width={44} height={44} className="h-11 w-11 rounded-full object-cover" />
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 font-bold text-dark-brown">{item.name}<BadgeCheck size={15} className="text-french-rose" aria-label="Verified client" /></p>
                  <p className="truncate text-xs text-brand-muted">{item.role} at {item.company}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
