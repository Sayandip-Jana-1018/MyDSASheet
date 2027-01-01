import { describe, expect, it } from 'vitest';
import leetcode from '@data/leetcode.json';
import { chapterById, CHAPTERS, chapterBySlug } from '@/lib/chapters';
import { nextProblem } from '@/lib/next-problem';
import { derive } from '@/lib/records';
import type { Row } from '@/lib/ids';

const rows = (leetcode as { n: number; t: string; s: string; l: 'E' | 'M' | 'H'; r: 1 | 2 | 3 | 4; c: number; p?: 1 }[]).map((p): Row => ({ id: `lc-${p.n}`, ...p }));
describe('the problem list', () => {
  it('has four rings of the planned size', () => expect([1, 2, 3, 4].map((r) => rows.filter((p) => p.r <= r).length)).toEqual([165, 277, 564, 1060]));
  it('names every problem once', () => expect(new Set(rows.map((r) => r.id)).size).toBe(rows.length));
  it('puts every problem in a real chapter', () => expect(rows.filter((r) => !chapterById.has(r.c))).toEqual([]));
  it('has a link for each', () => expect(rows.filter((r) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(r.s!))).toEqual([]));
  it('gives every chapter its own address', () => expect(chapterBySlug.size).toBe(CHAPTERS.length));
});
describe('what to solve next', () => {
  it('starts a beginner with an easy, free problem', () => expect(nextProblem(rows, derive({}))).toMatchObject({ id: 'lc-1', l: 'E' }));
  it('moves to the next ring when one is finished', () => {
    const t = 1, all = Object.fromEntries(rows.filter((r) => r.r === 1).map((r) => [`s:${r.id}`, [{ t, l: r.l, c: r.c, r: 1 }, 1] as [unknown, number]]));
    expect(nextProblem(rows, derive(all), 1)?.r).toBe(2);
  });
  it('never picks a Premium problem', () => { let s = {}; for (let i = 0; i < 300; i++) { const p = nextProblem(rows, derive(s), 3)!; expect(p.p).toBeUndefined(); s = { ...s, [`s:${p.id}`]: [{ t: 1, l: p.l, c: p.c, r: p.r }, 1] }; } });
});
