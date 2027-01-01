'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, ViewTransition } from 'react';
import { chapterNo, PARTS, partById, type PartId } from '@/lib/chapters';
import { chapterFills, partFills, type RingTotals } from '@/lib/fill';
import { RINGS, type Ring } from '@/lib/ids';
import { put, useProgress } from '@/lib/store';
import { Icon } from './art';
import { Jelly } from './wow/Jelly';
import css from './map.module.css';

type Point = [number, number];
/** A soft S from stop to stop. */
const curve = (p: Point[], down: boolean) => p.reduce((d, [x, y], i) => {
  if (!i) return `M${x} ${y}`;
  const [a, b] = p[i - 1];
  return down ? `${d}C${a} ${(b + y) / 2} ${x} ${(b + y) / 2} ${x} ${y}` : `${d}C${(a + x) / 2} ${b} ${(a + x) / 2} ${y} ${x} ${y}`;
}, '');

export function RingPicker() {
  const { state, ready } = useProgress();
  const ring = state.goal.ring ?? 1;
  return (
    <Jelly role="group" aria-label="How far you want to go">
      {RINGS.map((r) => <button key={r.id} type="button" title={r.line} aria-pressed={ready && ring === r.id} onClick={() => put({ 'o:goal': { ...state.goal, ring: r.id } })}>{r.name}</button>)}
    </Jelly>
  );
}

export function MapView({ totals }: { totals: Record<Ring, RingTotals> }) {
  const params = useSearchParams();
  const { state } = useProgress();
  const ring = (state.goal.ring ?? 1) as Ring;
  const fills = chapterFills(state, ring, totals[ring]);
  const parts = partFills(fills, totals[ring]);
  const asked = params.get('part') as PartId;
  const part = partById.get(asked) ?? PARTS.find((p) => p.id !== 'recognise' && p.id !== 'toolkit' && parts[p.id] < 1) ?? PARTS[0];
  const strip = useRef<HTMLElement>(null);
  // On a phone the parts sit in one sliding row: bring the chosen one to the middle.
  useEffect(() => { const row = strip.current, on = row?.querySelector<HTMLElement>('[aria-current]'); if (row && on) row.scrollTo({ left: on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2, behavior: 'smooth' }); }, [part.id]);
  const chapters = part.chapters, n = chapters.length;
  const wide: Point[] = chapters.map((_, i) => [n === 1 ? 500 : 65 + (i * 870) / (n - 1), i % 2 ? 190 : 62]);
  const tall: Point[] = chapters.map((_, i) => [i % 2 ? 72 : 28, 46 + i * 124]);
  const reached = chapters.reduce((last, c, i) => ((fills.get(c.id) ?? 0) > 0 ? i : last), -1);
  const open = chapters.find((c) => (fills.get(c.id) ?? 0) < 1)?.id;
  const path = (points: Point[], down: boolean) => (
    <svg aria-hidden="true" viewBox={down ? `0 0 100 ${n * 124}` : '0 0 1000 284'} preserveAspectRatio="none" className={css.road}>
      <path d={curve(points, down)} className={css.edge} /><path d={curve(points, down)} className={css.way} /><path d={curve(points, down)} className={css.flow} />
      {reached > 0 && <><path d={curve(points.slice(0, reached + 1), down)} className={css.halo} /><path d={curve(points.slice(0, reached + 1), down)} className={css.done} /></>}
    </svg>
  );
  return (
    <div className="page" style={{ gap: 24 }}>
      <nav aria-label="Parts" className={css.parts} ref={strip}>
        {PARTS.map((p) => { const f = Math.round(parts[p.id] * 100); return <Link key={p.id} href={`/map?part=${p.id}`} scroll={false} aria-current={p.id === part.id ? 'true' : undefined} className={`tap ${css.part}`} data-glass="thin" data-glass-mode="css"><span style={{ background: `linear-gradient(to top, var(--accent-500) ${f}%, transparent ${f}%)` }} />{p.name}<span className="sr">, {f}% done</span></Link>; })}
      </nav>
      <div className="mid" style={{ gap: 8 }}><h1 className="h1">{part.name}</h1><p className="lead">{part.line}</p></div>
      <div className={css.wrap} style={{ '--tall': `${n * 124 + 16}px` } as React.CSSProperties}>
        <div className={css.wide}>{path(wide, false)}</div><div className={css.tall}>{path(tall, true)}</div>
        <ol>
          {chapters.map((c, i) => {
            const f = Math.round((fills.get(c.id) ?? 0) * 100), star = state.bossesBeaten.has(String(c.id)), count = totals[ring][c.id];
            return (
              <li key={c.id} style={{ '--wx': `${wide[i][0] / 10}%`, '--wy': `${wide[i][1]}px`, '--tx': `${tall[i][0]}%`, '--ty': `${tall[i][1]}px`, '--i': i } as React.CSSProperties} className={css.stop}>
                <Link href={`/map/${c.slug}`} className="tap">
                  <ViewTransition name={`chapter-${c.id}`} share="morph" default="none"><span className={`${css.ball} ${c.id === open ? 'glow' : ''}`} style={{ background: `linear-gradient(to top, var(--accent-500) ${f}%, var(--empty) ${f}%)`, borderColor: c.id === open ? 'var(--fg-primary)' : 'var(--accent-500)' }}><span>{star ? <Icon name="star" size={20} /> : chapterNo(c.id) || <Icon name={count ? 'flag' : 'book'} size={18} />}</span></span></ViewTransition>
                  <span className={css.name}>{c.name}</span><span className="sr">{count ? `${f}% of ${count} problems` : 'reading chapter'}{star ? ', boss beaten' : ''}</span>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="mid" style={{ gap: 14 }}>
        <RingPicker />
        <p className="dim">{RINGS[ring - 1].line} Nothing is locked, so start anywhere.</p>
        <Link href={`/sheet?part=${part.id}`} className="btn small quiet"><Icon name="list" size={19} />See it as a list</Link>
      </div>
    </div>
  );
}
