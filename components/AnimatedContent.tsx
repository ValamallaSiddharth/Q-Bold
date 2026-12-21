'use client';

import { useEffect, useRef, type CSSProperties, type HTMLAttributes } from 'react';
import { animate, inView } from 'motion';

interface AnimatedContentProps extends HTMLAttributes<HTMLDivElement> {
  distance?: number;
  direction?: 'vertical' | 'horizontal';
  reverse?: boolean;
  duration?: number;
  initialOpacity?: number;
  animateOpacity?: boolean;
  scale?: number;
  blur?: number;
  threshold?: number;
  delay?: number;
  stagger?: number;
  trigger?: 'scroll' | 'mount';
  once?: boolean;
  style?: CSSProperties;
}

// React Bits AnimatedContent behavior adapted to the already installed Motion engine.
export default function AnimatedContent({
  children, distance = 100, direction = 'vertical', reverse = false,
  duration = .8, initialOpacity = 0, animateOpacity = true, scale = 1,
  blur = 0, threshold = .1, delay = 0, stagger = 0, trigger = 'scroll',
  once = true, ...props
}: AnimatedContentProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const targets = stagger > 0 && el.children.length ? Array.from(el.children) as HTMLElement[] : [el];
    const initial = { opacity: animateOpacity ? initialOpacity : 1, scale, x: direction === 'horizontal' ? distance * (reverse ? -1 : 1) : 0, y: direction === 'vertical' ? distance * (reverse ? -1 : 1) : 0, filter: 'blur(' + blur + 'px)' };
    const final = { opacity: 1, x: 0, y: 0, scale: 1, filter: 'blur(0px)' };
    let controls: ReturnType<typeof animate>[] = [];
    let played = false;
    const reset = () => targets.forEach(target => {
      target.style.opacity = String(initial.opacity);
      target.style.transform = 'translate(' + initial.x + 'px,' + initial.y + 'px) scale(' + scale + ')';
      if (blur) target.style.filter = initial.filter;
    });
    const play = () => {
      if (played && once) return;
      played = true;
      controls.forEach(control => control.stop());
      controls = targets.map((target, i) => animate(target, { opacity: [initial.opacity, final.opacity], x: [initial.x, 0], y: [initial.y, 0], scale: [scale, 1], filter: [initial.filter, final.filter] }, { duration, delay: delay + i * stagger, ease: [0.22, 1, 0.36, 1] }));
      return () => { if (!once) { controls.forEach(control => control.stop()); reset(); } };
    };
    reset();
    const stop = trigger === 'mount' ? (play(), undefined) : inView(el, play, { amount: threshold });
    return () => {
      stop?.();
      controls.forEach(control => control.stop());
      targets.forEach(target => { target.style.removeProperty('opacity'); target.style.removeProperty('transform'); target.style.removeProperty('filter'); });
    };
  }, [distance, direction, reverse, duration, initialOpacity, animateOpacity, scale, blur, threshold, delay, stagger, trigger, once]);
  return <div ref={ref} {...props}>{children}</div>;
}
