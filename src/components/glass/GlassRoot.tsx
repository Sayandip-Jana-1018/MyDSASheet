'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import type { GlassEngine } from '@/lib/glass/engine';
import { setGlassEngine } from '@/lib/glass/runtime';
import { useLook } from '@/lib/theme';

/**
 * Starts the one glass engine, once the page is usable: it is a download of its own, and until it
 * arrives glass.css draws everything. Static (styles/static.css) draws solid cards and needs none.
 */
export function GlassRoot() {
  const path = usePathname();
  const onPaper = path.startsWith('/print');
  const { engine: look, ready } = useLook();
  const solid = look === 'static';

  // The landing page gets the full show; everywhere else the strands burn lower, for reading.
  useEffect(() => {
    document.documentElement.setAttribute('data-wall', path === '/' ? 'bright' : 'reading');
  }, [path]);

  useEffect(() => {
    if (onPaper || !ready || solid) return;
    let engine: GlassEngine | null = null;
    let gone = false;
    const start = () => {
      import('@/lib/glass/engine')
        .then(({ createGlassEngine }) => {
          if (gone) return;
          engine = createGlassEngine();
          setGlassEngine(engine);
        })
        // A failed download costs some beauty and nothing else.
        .catch(() => undefined);
    };
    const idle = window.requestIdleCallback?.(start, { timeout: 1200 });
    const timer = idle === undefined ? window.setTimeout(start, 400) : 0;
    return () => {
      gone = true;
      if (idle !== undefined) window.cancelIdleCallback?.(idle);
      window.clearTimeout(timer);
      engine?.destroy();
      setGlassEngine(null);
    };
  }, [onPaper, ready, solid]);

  return null;
}
