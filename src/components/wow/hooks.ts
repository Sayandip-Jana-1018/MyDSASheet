'use client';

import { useEffect, useState, type RefObject } from 'react';

export const wantsCalm = () => typeof window !== 'undefined' && (matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.getAttribute('data-motion') === 'calm');

/** Whether the element is on screen. With `once`, it stays true after the first time. */
export function useInView(ref: RefObject<Element | null>, once = false, share = 0.35) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { setSeen(e.isIntersecting); if (once && e.isIntersecting) io.disconnect(); }, { threshold: share });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, once, share]);
  return seen;
}
