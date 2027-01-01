import { CHAPTERS, PARTS, type PartId } from './chapters';
import type { State } from './records';

export type RingTotals = Record<number, number>;
/** How full each chapter is, from 0 to 1, for the ring the person chose. Contest problems are a bonus and do not count. */
export function chapterFills(state: State, ring: number, totals: RingTotals): Map<number, number> {
  const done = new Map<number, number>();
  for (const [id, s] of state.solves) if ((s.r ?? 1) <= ring && !/^(cf|ac)-/.test(id)) done.set(s.c, (done.get(s.c) ?? 0) + 1);
  return new Map(CHAPTERS.map((c) => [c.id, totals[c.id] ? Math.min(1, (done.get(c.id) ?? 0) / totals[c.id]) : state.readChapters.has(c.id) ? 1 : 0]));
}
export function partFills(fills: Map<number, number>, totals: RingTotals): Record<PartId, number> {
  return Object.fromEntries(PARTS.map((p) => {
    // A reading chapter weighs as much as five problems, so finishing one shows.
    const weigh = (id: number) => totals[id] || 5;
    const all = p.chapters.reduce((n, c) => n + weigh(c.id), 0);
    return [p.id, p.chapters.reduce((n, c) => n + (fills.get(c.id) ?? 0) * weigh(c.id), 0) / all];
  })) as Record<PartId, number>;
}
