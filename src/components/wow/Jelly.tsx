'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { Glass } from '../glass/Glass';

const CHOSEN = ['aria-pressed', 'aria-selected', 'aria-checked', 'aria-current'];
const QUERY = CHOSEN.map((a) => `:scope > [${a}]:not([${a}="false"])`).join(', ');

/**
 * One pill behind the chosen item of the row it sits in. Its front edge runs ahead and its back
 * edge follows, like jelly. It watches the row itself, so it works for buttons and links alike.
 * The row needs the class "jelly".
 */
export function JellyMark() {
  const pill = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const mark = pill.current!, box = mark.parentElement!;
    let last: number | null = null;
    const place = () => {
      const on = box.querySelector<HTMLElement>(QUERY);
      mark.style.opacity = on?.offsetWidth ? '1' : '0';
      if (!on?.offsetWidth) { last = null; return; }
      const left = on.offsetLeft, ahead = last !== null && left > last;
      mark.style.setProperty('--tl', last === null ? '0s' : ahead ? '.52s' : '.26s');
      mark.style.setProperty('--tr', last === null ? '0s' : ahead ? '.26s' : '.52s');
      last = left;
      Object.assign(mark.style, { left: `${left}px`, right: `${box.clientWidth - left - on.offsetWidth}px`, top: `${on.offsetTop}px`, height: `${on.offsetHeight}px` });
    };
    place();
    const ro = new ResizeObserver(place), mo = new MutationObserver(place);
    ro.observe(box);
    mo.observe(box, { subtree: true, attributeFilter: CHOSEN });
    return () => { ro.disconnect(); mo.disconnect(); };
  }, []);
  return <span ref={pill} className="pill" aria-hidden="true" />;
}

/** A row of choices, one of them chosen. */
export function Jelly({ children, ...rest }: { children: ReactNode; role?: string; 'aria-label'?: string }) {
  return <Glass kind="thin" floats className="seg jelly" {...rest}><JellyMark />{children}</Glass>;
}
