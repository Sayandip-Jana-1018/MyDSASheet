'use client';

import { useEffect, useRef, useState } from 'react';
import { useInView } from './hooks';

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/** A number whose digits roll to their new place. */
export function Odometer({ value }: { value: number }) {
  const text = value.toLocaleString('en-IN');
  return (
    <span className="odo num">
      <span className="sr">{text}</span>
      {[...text].map((ch, i) => (
        // Keyed from the right, so the ones stay the ones when the number grows.
        <span key={text.length - i} aria-hidden="true" className="digit">{/\d/.test(ch) ? <span style={{ transform: `translateY(${-Number(ch) * 10}%)` }}>{DIGITS.map((d) => <span key={d}>{d}</span>)}</span> : ch}</span>
      ))}
    </span>
  );
}

/** Shows `from`, then rolls to `to` the first time it is seen. */
export function RollTo({ from, to, wait = 500 }: { from: number; to: number; wait?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, true, 1);
  const [value, setValue] = useState(from);
  useEffect(() => { if (!seen) return; const t = setTimeout(() => setValue(to), wait); return () => clearTimeout(t); }, [seen, to, wait]);
  return <span ref={ref}><Odometer value={value} /></span>;
}
