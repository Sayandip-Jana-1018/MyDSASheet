import { describe, expect, it } from 'vitest';
import { addDays, dayOf, daysBetween, daysToFreeze, freezesLeft, levelOf, streakOf, xpForLevel } from '@/lib/rules';
import { derive, mergeRecords, type Records } from '@/lib/records';
import { eventOf, questsFor, weekOf } from '@/lib/quests';
import { idFromSlug, pathOf, urlOf } from '@/lib/ids';

const at = (day: string, h = 12) => { const [y, m, d] = day.split('-').map(Number); return new Date(y, m - 1, d, h).getTime(); };
const solved = (day: string, l = 'M', extra = {}) => [{ t: at(day), l, c: 1, ...extra }, at(day)] as [unknown, number];

describe('days', () => {
  it('walks over month and year ends', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-03-01', -1)).toBe('2028-02-29');
    expect(daysBetween('2026-12-20', '2027-01-03')).toBe(14);
    expect(dayOf(at('2027-01-09'))).toBe('2027-01-09');
  });
});

describe('levels', () => {
  it('needs more XP for each level', () => {
    expect([1, 2, 3, 4].map(xpForLevel)).toEqual([0, 125, 375, 750]);
    expect(levelOf(0).level).toBe(1);
    expect(levelOf(124).level).toBe(1);
    expect(levelOf(125).level).toBe(2);
    expect(levelOf(374).left).toBe(1);
  });
});

describe('streak', () => {
  const s = (...d: string[]) => new Set(d);
  it('still stands when today has nothing yet', () => expect(streakOf(s('2027-01-02', '2027-01-03'), s(), '2027-01-04')).toBe(2));
  it('ends after a day without work', () => expect(streakOf(s('2027-01-01', '2027-01-02'), s(), '2027-01-04')).toBe(0));
  it('a frozen day keeps it but does not add to it', () => expect(streakOf(s('2027-01-01', '2027-01-03'), s('2027-01-02'), '2027-01-03')).toBe(2));
  it('gives one freeze a week, two at most', () => expect([6, 7, 14, 70].map((n) => freezesLeft(n, 0))).toEqual([0, 1, 2, 2]));
  it('freezes only a gap it can fully cover', () => {
    expect(daysToFreeze(s('2027-01-01'), s(), '2027-01-03', 1)).toEqual(['2027-01-02']);
    expect(daysToFreeze(s('2027-01-01'), s(), '2027-01-05', 2)).toEqual([]);
    expect(daysToFreeze(s('2027-01-02'), s(), '2027-01-03', 2)).toEqual([]);
  });
});

describe('what the records add up to', () => {
  it('pays half for a tick and all for a confirmed solve', () => {
    expect(derive({ 's:lc-1': solved('2027-01-01') }, at('2027-01-01')).xp).toBe(20);
    expect(derive({ 's:lc-1': solved('2027-01-01', 'M', { v: 1 }) }, at('2027-01-01')).xp).toBe(40);
  });
  it('takes XP back with the solve', () => expect(derive({ 's:lc-1': [null, 5] }, at('2027-01-01')).xp).toBe(0));
  it('counts drills from two devices once, ten a day at most', () => {
    const r: Records = { 'g:2027-01-01:aa': [{ n: 9, ok: 7 }, 1], 'g:2027-01-01:bb': [{ n: 9, ok: 8 }, 1] };
    const d = derive(r, at('2027-01-01'));
    expect([d.drills, d.xp, d.streak]).toEqual([15, 50, 1]);
  });
  it('finds the best streak even when it is over', () => {
    const r: Records = Object.fromEntries(['01', '02', '03', '04', '09'].map((d) => [`s:lc-${d}`, solved(`2027-01-${d}`)]));
    const d = derive(r, at('2027-01-09'));
    expect([d.streak, d.best]).toEqual([1, 4]);
  });
});

describe('quests and the weekly event', () => {
  it('changes the event on Monday', () => {
    expect([weekOf('2027-01-03'), weekOf('2027-01-04'), weekOf('2027-01-10'), weekOf('2027-01-11')]).toEqual([-1, 0, 0, 1]);
    expect(eventOf('2027-01-04')).toBe('arrays');
  });
  it('pays double for a problem from the part of the week', () => {
    const r: Records = { 's:lc-209': [{ t: at('2027-01-05'), l: 'M', c: 9, v: 1 }, 1] };
    expect(derive(r, at('2027-01-05')).xp).toBe(80);
  });
  it('always gives three different quests', () => {
    for (let i = 0; i < 40; i++) expect(new Set(questsFor(addDays('2026-12-20', i), i % 2).map((q) => q.id)).size).toBe(3);
  });
  it('lists what is due, longest waiting first, and only solved problems', () => {
    const c = (due: string) => [{ due: at(due) }, 1] as [unknown, number];
    const r: Records = { 's:lc-1': solved('2027-01-01'), 's:lc-2': solved('2027-01-01'), 'r:lc-1': c('2027-01-05'), 'r:lc-2': c('2027-01-04'), 'r:lc-3': c('2027-01-02') };
    expect(derive(r, at('2027-01-05')).due).toEqual(['lc-2', 'lc-1']);
    expect(derive(r, at('2027-01-04')).due).toEqual(['lc-2']);
  });
});

describe('merging two devices', () => {
  const a: Records = { 'n:lc-1': ['old', 1], 's:lc-2': [{ t: 1, l: 'E', c: 6, v: 1 }, 5], 'k:lc-3': [1, 9] };
  const b: Records = { 'n:lc-1': ['new', 2], 's:lc-2': [{ t: 1, l: 'E', c: 6, h: 2 }, 8], 'k:lc-3': [null, 4] };
  it('keeps the newer record of each key', () => {
    const { merged } = mergeRecords(a, b);
    expect(merged['n:lc-1'][0]).toBe('new');
    expect(merged['k:lc-3'][0]).toBe(1);
  });
  it('never loses a confirmation', () => {
    expect(mergeRecords(a, b).merged['s:lc-2'][0]).toMatchObject({ v: 1, h: 2 });
    expect(mergeRecords(a, b).merged).toEqual(mergeRecords(b, a).merged);
  });
  it('gives both sides the same answer', () => {
    const c: Records = { 'n:x': ['a', 3] }, d: Records = { 'n:x': ['b', 3] };
    expect(mergeRecords(c, d).merged).toEqual(mergeRecords(d, c).merged);
  });
  it('changes nothing the second time', () => expect(mergeRecords(mergeRecords(a, b).merged, b).changed).toEqual([]));
});

describe('addresses', () => {
  it('links to each platform', () => {
    expect(urlOf({ id: 'lc-209', s: 'minimum-size-subarray-sum' })).toBe('https://leetcode.com/problems/minimum-size-subarray-sum/');
    expect(urlOf({ id: 'cf-279B' })).toBe('https://codeforces.com/problemset/problem/279/B');
    expect(urlOf({ id: 'ac-abc172_c' })).toBe('https://atcoder.jp/contests/abc172/tasks/abc172_c');
    expect(urlOf({ id: 'ac-typical90_a' })).toBe('https://atcoder.jp/contests/typical90/tasks/typical90_a');
  });
  it('reads the problem back from a page address', () => {
    const known = (id: string) => ['lc-209', 'gfg-nuts', 'gfg-nuts-and-bolts'].includes(id);
    expect(pathOf({ id: 'lc-209', t: 'Minimum Size Subarray Sum' })).toBe('/p/lc-209-minimum-size-subarray-sum');
    expect(idFromSlug('lc-209-minimum-size-subarray-sum', known)).toBe('lc-209');
    expect(idFromSlug('lc-999-nothing', known)).toBe(null);
  });
});
