'use client';

import { useEffect, useRef } from 'react';

const INTERACTIVE = 'a,button,[role="button"],input,select,textarea';

/* Trailing outer ring cursor. Never hides the native system cursor. Fine-pointer only. */
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!matchMedia('(pointer:fine)').matches || matchMedia('(prefers-reduced-motion:reduce)').matches) return;

    let x = innerWidth / 2;
    let y = innerHeight / 2;
    let cx = x;
    let cy = y;
    let raf = 0;

    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      el.classList.add('cursor-on');
      const target = e.target as HTMLElement | null;
      const hot = !!target?.closest?.(INTERACTIVE);
      el.classList.toggle('cursor-hot', hot);
      if (!raf) raf = requestAnimationFrame(loop);
    };

    const leave = () => {
      el.classList.remove('cursor-on', 'cursor-hot');
    };

    const loop = () => {
      cx += (x - cx) * 0.3;
      cy += (y - cy) * 0.3;
      el.style.transform = `translate3d(${cx}px,${cy}px,0)`;
      if (Math.abs(x - cx) > 0.1 || Math.abs(y - cy) > 0.1) {
        raf = requestAnimationFrame(loop);
      } else {
        cx = x;
        cy = y;
        el.style.transform = `translate3d(${cx}px,${cy}px,0)`;
        raf = 0;
      }
    };

    addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className="cursor-ring">
      <span className="cursor-ring-inner" />
    </div>
  );
}
