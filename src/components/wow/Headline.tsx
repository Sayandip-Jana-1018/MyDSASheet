'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import { wantsCalm } from './hooks';

const AIMS = ['any company', 'Google', 'Amazon', 'Flipkart', 'Zoho', 'Microsoft', 'TCS', 'any company'];

/** Letters that land one after another. Screen readers get the plain words from whoever uses it. */
export function Letters({ text, from = 0 }: { text: string; from?: number }) {
  let i = from;
  return text.split(' ').map((word, w) => (
    <span key={w} className="word">{[...word].map((ch, k) => <span key={k} className="ch" style={{ '--i': i++ } as CSSProperties}>{ch}</span>)}</span>
  ));
}

/** The front page's promise: it goes once through a few names and comes back to "any company". */
export function Headline() {
  const [at, setAt] = useState(0);
  useEffect(() => {
    if (at === AIMS.length - 1 || wantsCalm()) return;
    const t = setTimeout(() => setAt(at + 1), at ? 1500 : 2600);
    return () => clearTimeout(t);
  }, [at]);
  return (
    <h1 className="h1 hero">
      <span className="sr">One sheet for any company.</span>
      <span aria-hidden="true" className="line"><Letters text="One sheet for" /></span>
      <span aria-hidden="true" className="line flaps">
        {at > 0 && <span key={at - 1} className="flap out"><Letters text={`${AIMS[at - 1]}.`} /></span>}
        <span key={at} className={`flap ${at ? 'in' : ''}`}><Letters text={`${AIMS[at]}.`} from={at ? 0 : 11} /></span>
      </span>
    </h1>
  );
}
