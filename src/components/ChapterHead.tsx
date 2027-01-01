'use client';

import { ViewTransition } from 'react';
import type { Ring } from '@/lib/ids';
import { put, useProgress } from '@/lib/store';
import { Icon } from './art';
import { Slosh } from './wow/Slosh';

/** How full the chapter is, for the ring the person chose. */
export function ChapterHead({ chapter, totals }: { chapter: number; totals: Record<number, number> }) {
  const { state } = useProgress();
  const ring = (state.goal.ring ?? 1) as Ring, all = totals[ring] || totals[4];
  if (!all) return null;
  const limit = totals[ring] ? ring : 4;
  const done = [...state.solves].filter(([id, s]) => s.c === chapter && (s.r ?? 1) <= limit && !/^(cf|ac)-/.test(id)).length;
  return (
    <ViewTransition name={`chapter-${chapter}`} share="morph" default="none">
      <div><Slosh value={Math.min(done, all) / all} label={`${Math.round((Math.min(done, all) / all) * 100)}%`} sub={`${done} of ${all}`} name="Solved in this chapter" /></div>
    </ViewTransition>
  );
}

/** A chapter to read, with nothing to solve. */
export function ChapterRead({ chapter }: { chapter: number }) {
  const { state } = useProgress();
  const done = state.readChapters.has(chapter);
  return <div className="mid"><button type="button" className={`btn ${done ? 'quiet' : ''}`} aria-pressed={done} onClick={() => put({ [`c:${chapter}`]: done ? null : Date.now() })}><Icon name="tick" size={20} width={3} />{done ? 'You have read this' : 'I have read this'}</button></div>;
}
