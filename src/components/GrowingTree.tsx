'use client';

import { useEffect, useState } from 'react';
import type { PartId } from '@/lib/chapters';
import { Tree } from './art';

const FULL: [PartId, number][] = [['recognise', 1], ['toolkit', 0.8], ['arrays', 0.72], ['stacks', 0.5], ['trees', 0.42], ['graphs', 0.3], ['choices', 0.22], ['programs', 0.12], ['hard', 0.08], ['interviews', 0.05]];
/** The front page's tree fills once, top to bottom, to show what progress looks like. */
export function GrowingTree() {
  const [t, setT] = useState(0);
  useEffect(() => {
    let raf = 0;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t0 = performance.now();
    const step = (now: number) => { const k = calm ? 1 : Math.min(1, (now - t0) / 2600); setT(k); if (k < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <Tree fill={Object.fromEntries(FULL.map(([id, v], i) => { const k = Math.max(0, Math.min(1, t * 2.2 - i * 0.12)); return [id, v * (1 - (1 - k) ** 3)]; }))} />;
}
