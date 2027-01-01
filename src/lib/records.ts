/**
 * Everything a person does is a small record under its own key, with the time it was last changed.
 * Two devices (or a guest and their new account) merge key by key: the newer record wins. Nothing
 * counts up in place, so a merge can never count something twice.
 *
 *   s:lc-209            solved             { t, l, c, v?, h?, g? }   v: confirmed by the platform, h: hints opened, g: language
 *   r:lc-209            revision card      FSRS card
 *   v:2027-01-31:lc-209 revised that day   grade 1 to 4
 *   g:2027-01-31:dev    drills that day on one device { n, ok }
 *   q:2027-01-31:new    a quest done       1
 *   f:2027-01-31        a day saved by a streak freeze  1
 *   B:arrays            a boss beaten      time
 *   m:lc-209            mistake log        { k, t, x?, fixed? }
 *   n:lc-209            note               text
 *   k:lc-209            bookmark           1
 *   c:9                 chapter read       time
 *   o:goal              settings           anything small
 *
 * A value of null means "taken back". It is kept, so the other device hears about it.
 */
import { addDays, BOSS_XP, DRILL_XP, DRILLS_COUNTED, dayOf, freezesLeft, levelOf, QUEST_XP, REVISE_XP, solveXp, streakOf, type Totals } from './rules.ts';
import type { Level } from './ids.ts';
import { inEvent, type Today } from './quests.ts';

export type Rec = [value: unknown, at: number];
export type Records = Record<string, Rec>;
export interface Solve { t: number; l: Level; c: number; r?: number; v?: 1; h?: number; g?: string }
export interface Mistake { k: string; t: number; x?: string; fixed?: number }
export interface Goal { company?: string; date?: string; ring?: number; perDay?: number; lang?: string }

export const KEY_RE = /^[srvgqfBmnkco]:[A-Za-z0-9_.:-]{1,80}$/;
export const MAX_VALUE = 4000;

/** The newer record wins; on a tie the larger text, so both sides settle on the same answer. A confirmation is never lost. */
export function joinRecord(a: Rec | undefined, b: Rec): Rec {
  if (!a) return b;
  const [win, lose] = a[1] > b[1] || (a[1] === b[1] && JSON.stringify(a[0]) >= JSON.stringify(b[0])) ? [a, b] : [b, a];
  const w = win[0] as Solve | null, l = lose[0] as Solve | null;
  return w && typeof w === 'object' && 'l' in w && !w.v && l && typeof l === 'object' && l.v ? [{ ...w, v: 1 }, win[1]] : win;
}

export function mergeRecords(a: Records, b: Records): { merged: Records; changed: string[] } {
  const merged = { ...a };
  const changed: string[] = [];
  for (const [key, rec] of Object.entries(b)) {
    const joined = joinRecord(a[key], rec);
    if (a[key] && joined[1] === a[key][1] && JSON.stringify(joined[0]) === JSON.stringify(a[key][0])) continue;
    merged[key] = joined;
    changed.push(key);
  }
  return { merged, changed };
}

export interface Day extends Today { xp: number; quests: Set<string> }
export interface Card { due: number; s: number; d: number; n: number; lapses: number; state: number; last: number }
export interface State extends Totals {
  solves: Map<string, Solve>;
  /** Reading chapters the person has finished. */
  readChapters: Set<number>;
  days: Map<string, Day>;
  active: Set<string>;
  frozen: Set<string>;
  freezes: number;
  level: number;
  levelFrom: number;
  levelTo: number;
  levelShare: number;
  goal: Goal;
  bossesBeaten: Set<string>;
  /** Problems to revise by the end of today, the longest waiting first. */
  due: string[];
}

export const emptyDay = (): Day => ({ xp: 0, solved: 0, revised: 0, drills: 0, drillsRight: 0, noHint: 0, contest: 0, event: 0, notes: 0, quests: new Set() });

/** Works everything out from the records alone, the same way in the browser and on the server. */
export function derive(records: Records, now = Date.now()): State {
  const solves = new Map<string, Solve>();
  const days = new Map<string, Day>();
  const frozen = new Set<string>();
  const bosses = new Set<string>();
  const readChapters = new Set<number>();
  const byLevel: Record<Level, number> = { E: 0, M: 0, H: 0 };
  let xp = 0, revised = 0, drills = 0, noHint = 0, late = 0, contest = 0, slipsFixed = 0;
  const cards: [string, number][] = [];
  const tonight = new Date(now).setHours(23, 59, 59, 999);
  const day = (d: string) => { let x = days.get(d); if (!x) days.set(d, (x = emptyDay())); return x; };
  const earn = (d: string, n: number) => { xp += n; day(d).xp += n; };
  for (const [key, [value]] of Object.entries(records)) {
    if (value === null || value === undefined) continue;
    const id = key.slice(2);
    switch (key[0]) {
      case 's': {
        const s = value as Solve;
        solves.set(id, s);
        byLevel[s.l]++;
        const d = dayOf(s.t), event = inEvent(d, s.c);
        day(d).solved++;
        earn(d, solveXp(s.l, !!s.v) * (event ? 2 : 1));
        if (event) day(d).event++;
        if (!s.h) { noHint++; day(d).noHint++; }
        if (new Date(s.t).getHours() < 4) late++;
        if (id.startsWith('cf-') || id.startsWith('ac-')) { contest++; day(d).contest++; }
        break;
      }
      case 'v': { const d = id.slice(0, 10); revised++; day(d).revised++; earn(d, REVISE_XP); break; }
      case 'g': {
        const d = id.slice(0, 10), { n, ok } = value as { n: number; ok: number };
        const before = Math.min(DRILLS_COUNTED, day(d).drillsRight);
        drills += ok; day(d).drills += n; day(d).drillsRight += ok;
        earn(d, (Math.min(DRILLS_COUNTED, day(d).drillsRight) - before) * DRILL_XP);
        break;
      }
      case 'q': { const d = id.slice(0, 10); day(d).quests.add(id.slice(11)); earn(d, QUEST_XP); break; }
      case 'f': frozen.add(id); break;
      case 'r': if ((value as Card).due <= tonight) cards.push([id, (value as Card).due]); break;
      case 'B': bosses.add(id); earn(dayOf(value as number), BOSS_XP); break;
      case 'c': readChapters.add(Number(id)); break;
      case 'm': if ((value as Mistake).fixed) slipsFixed++; break;
    }
  }
  const active = new Set([...days].filter(([, d]) => d.solved + d.revised + d.drills > 0).map(([d]) => d));
  const today = dayOf(now);
  const streak = streakOf(active, frozen, today);
  let best = streak, run = 0, last = '';
  for (const d of [...active, ...frozen].sort()) {
    if (d !== last) { run = last && addDays(last, 1) === d ? run + (active.has(d) ? 1 : 0) : active.has(d) ? 1 : 0; last = d; }
    if (run > best) best = run;
  }
  const { level, from, to, share } = levelOf(xp);
  return {
    solves, readChapters, days, active, frozen, freezes: freezesLeft(active.size, frozen.size),
    level, levelFrom: from, levelTo: to, levelShare: share, goal: (records['o:goal']?.[0] as Goal) ?? {}, bossesBeaten: bosses,
    due: cards.filter(([id]) => solves.has(id)).sort((a, b) => a[1] - b[1]).map(([id]) => id),
    solved: solves.size, byLevel, xp, streak, best, revised, drills, noHint, bosses: bosses.size, late, contest, slipsFixed,
  };
}
