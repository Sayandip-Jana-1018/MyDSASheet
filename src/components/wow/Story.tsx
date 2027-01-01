'use client';

import { useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Icon } from '../art';
import { useInView } from './hooks';
import { Jelly } from './Jelly';

const CELLS = [2, 1, 5, 1, 3, 2, 6];
/** The best sum of three neighbours, in the four languages every answer on the site comes in. */
const CODE: Record<string, string> = {
  'C++': `int best(vector<int>& a, int k) {
    int sum = 0, top = INT_MIN;
    for (int r = 0; r < a.size(); r++) {
        sum += a[r];
        if (r >= k) sum -= a[r - k];
        if (r >= k - 1) top = max(top, sum);
    }
    return top;
}`,
  C: `int best(int* a, int n, int k) {
    int sum = 0, top = INT_MIN;
    for (int r = 0; r < n; r++) {
        sum += a[r];
        if (r >= k) sum -= a[r - k];
        if (r >= k - 1 && sum > top) top = sum;
    }
    return top;
}`,
  Java: `int best(int[] a, int k) {
    int sum = 0, top = Integer.MIN_VALUE;
    for (int r = 0; r < a.length; r++) {
        sum += a[r];
        if (r >= k) sum -= a[r - k];
        if (r >= k - 1) top = Math.max(top, sum);
    }
    return top;
}`,
  Python: `def best(a, k):
    total, top = 0, float("-inf")
    for r, x in enumerate(a):
        total += x
        if r >= k:
            total -= a[r - k]
        if r >= k - 1:
            top = max(top, total)
    return top`,
};

function Spot() {
  return (
    <div className="mid" style={{ gap: 22 }}>
      <p style={{ fontSize: '1.12rem', fontWeight: 650, maxWidth: 420 }}>Find the <mark className="ink" style={{ '--i': 0 } as CSSProperties}>largest sum</mark> of <mark className="ink" style={{ '--i': 1 } as CSSProperties}>k neighbours</mark> in a list.</p>
      <div className="cells" aria-hidden="true">{CELLS.map((n, i) => <span key={i}>{n}</span>)}<i /></div>
      <p className="chip" style={{ fontSize: '1rem', minHeight: 40, padding: '6px 20px' }}>That is a sliding window</p>
    </div>
  );
}

function Answers() {
  const [lang, setLang] = useState('C++');
  return (
    <div className="mid" style={{ gap: 16, width: '100%' }}>
      <Jelly role="group" aria-label="Language">{Object.keys(CODE).map((l) => <button key={l} type="button" aria-pressed={l === lang} onClick={() => setLang(l)}>{l}</button>)}</Jelly>
      <pre key={lang} className="code swap" tabIndex={0} aria-label={`The answer in ${lang}`}>{CODE[lang]}</pre>
    </div>
  );
}

function Memory() {
  return (
    <svg viewBox="0 0 420 190" className="curve" role="img" aria-label="What you remember falls after you learn it. Each short revision lifts it back up, and it falls more slowly every time.">
      <path className="lost" d="M20 24C60 110 130 158 400 168" />
      <path className="kept" pathLength="1" d="M20 24C40 62 58 84 84 96L84 26C118 58 146 72 186 80L186 26C236 46 268 54 314 58L314 26C346 32 372 35 400 37" />
      {[84, 186, 314].map((x, i) => <circle key={x} className="dot" style={{ '--i': i } as CSSProperties} cx={x} cy="26" r="8" />)}
      <g fontSize="13" fontWeight="650" fill="var(--fg-secondary)"><text x="84" y="188" textAnchor="middle">day 1</text><text x="186" y="188" textAnchor="middle">day 4</text><text x="314" y="188" textAnchor="middle">day 12</text></g>
    </svg>
  );
}

function Pushes() {
  return (
    <div className="mid" style={{ gap: 20, width: '100%' }}>
      <div className="weeks" aria-hidden="true">{Array.from({ length: 7 * 18 }, (_, i) => <i key={i} style={{ '--i': i, '--a': [0.12, 0.3, 0.55, 1, 0.3, 0.12, 0.8, 0.55][(i * 7 + (i >> 3) * 3) % 8] } as CSSProperties} />)}</div>
      <p className="push"><Icon name="tick" size={20} width={3} /><span><strong>209. Minimum Size Subarray Sum</strong><br /><span className="dim small">C++, O(n) time, O(1) space, your notes</span></span></p>
    </div>
  );
}

const PARTS: [title: string, text: string, show: () => ReactNode][] = [
  ['Learn to recognise it', 'Every chapter starts from zero and teaches the words that give a pattern away.', Spot],
  ['See the whole answer', 'The simple way first, then the best way, with a dry run. In four languages.', Answers],
  ['Never forget it', 'Each solve comes back for a short revision, just before you would lose it.', Memory],
  ['Your GitHub fills itself', 'Solve on LeetCode, Codeforces or AtCoder, and your code lands in your own repository.', Pushes],
];

function Part({ at }: { at: number }) {
  const ref = useRef<HTMLElement>(null);
  const on = useInView(ref);
  const [title, text, Show] = PARTS[at];
  return (
    <article ref={ref} className="card mid story-card" data-glass="thick" data-glass-mode="css" data-on={on || undefined} style={{ '--at': at } as CSSProperties}>
      <h2 className="h2">{title}</h2><p className="lead">{text}</p>
      <div className="stage"><Show /></div>
    </article>
  );
}

/** Four cards that pile up as the page scrolls, each showing its promise instead of describing it. */
export function Story() {
  return <section className="story" aria-label="How it works">{PARTS.map((p, i) => <Part key={p[0]} at={i} />)}</section>;
}
