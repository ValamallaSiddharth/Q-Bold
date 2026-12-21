'use client';

import { useEffect, useRef, type ReactNode } from 'react';

type Props = {
  children: ReactNode;
  sparkColor?: string | string[];
  shape?: 'line' | 'star' | 'dot';
  sparkCount?: number;
  sparkSize?: number;
  sparkRadius?: number;
  sparkWidth?: number;
  duration?: number;
};

// React Bits ClickSpark: short, click-triggered canvas bursts.
export default function ClickSpark({ children, sparkColor = '#fff', shape = 'line', sparkCount = 8, sparkSize = 14, sparkRadius = 30, sparkWidth = 2, duration = 500 }: Props) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const colors = Array.isArray(sparkColor) ? sparkColor : [sparkColor];
    const active = new Map<HTMLCanvasElement, number>();
    const onClick = (event: MouseEvent) => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const element = event.target instanceof Element ? event.target : el;
      const rect = element.getBoundingClientRect();
      const x = event.detail ? event.clientX : rect.left + rect.width / 2;
      const y = event.detail ? event.clientY : rect.top + rect.height / 2;
      const canvas = document.createElement('canvas');
      const radius = sparkRadius + sparkSize + 6;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      const size = radius * 2;
      canvas.width = canvas.height = Math.ceil(size * ratio);
      Object.assign(canvas.style, { position: 'fixed', top: (y-radius)+'px', left: (x-radius)+'px', width: size+'px', height: size+'px', pointerEvents: 'none', zIndex: '9999' });
      canvas.setAttribute('aria-hidden', 'true');
      document.body.appendChild(canvas);
      const ctx = canvas.getContext('2d');
      if (!ctx) { canvas.remove(); return; }
      const started = performance.now();
      const frame = (now: number) => {
        const p = Math.min(1, (now - started) / duration);
        if (p >= 1) { canvas.remove(); active.delete(canvas); return; }
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        ctx.clearRect(0, 0, size, size);
        const travel = sparkRadius * (1 - (1-p)**3);
        const length = sparkSize * (1-p)**1.6;
        ctx.lineWidth = sparkWidth;
        ctx.lineCap = 'round';
        ctx.globalAlpha = 1-p;
        for (let i = 0; i < sparkCount; i++) {
          const angle = i * Math.PI * 2 / sparkCount;
          const sx = radius + Math.cos(angle)*travel;
          const sy = radius + Math.sin(angle)*travel;
          ctx.strokeStyle = ctx.fillStyle = colors[i % colors.length] || '#bd3868';
          ctx.beginPath();
          if (shape === 'dot') { ctx.arc(sx, sy, Math.max(.1,length/4), 0, Math.PI*2); ctx.fill(); }
          else if (shape === 'star') {
            for(let k=0;k<8;k++){const a=k*Math.PI/4; const r=length*(k%2?.15:.5); if(k===0)ctx.moveTo(sx+Math.cos(a)*r,sy+Math.sin(a)*r);else ctx.lineTo(sx+Math.cos(a)*r,sy+Math.sin(a)*r);}
            ctx.closePath(); ctx.fill();
          } else { ctx.moveTo(sx,sy); ctx.lineTo(sx+Math.cos(angle)*length,sy+Math.sin(angle)*length); ctx.stroke(); }
        }
        active.set(canvas, requestAnimationFrame(frame));
      };
      active.set(canvas, requestAnimationFrame(frame));
    };
    el.addEventListener('click', onClick, true);
    return () => { el.removeEventListener('click', onClick, true); for (const [canvas, frame] of active) { cancelAnimationFrame(frame); canvas.remove(); } };
  }, [sparkColor, shape, sparkCount, sparkSize, sparkRadius, sparkWidth, duration]);
  return <div ref={root}>{children}</div>;
}
