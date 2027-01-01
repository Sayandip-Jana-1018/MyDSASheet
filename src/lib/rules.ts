/** XP, levels, streaks and badges. Pure functions, shared by the browser and the server, and covered by tests. */
import type { Level } from './ids.ts';

export const SOLVE_XP: Record<Level, number> = { E: 20, M: 40, H: 80 };
/** A tick without proof earns half; a solve the platform confirms earns all of it. */
export const solveXp = (l: Level, confirmed: boolean) => (confirmed ? SOLVE_XP[l] : SOLVE_XP[l] / 2);
export const REVISE_XP = 15;
export const DRILL_XP = 5;
export const DRILLS_COUNTED = 10;
export const QUEST_XP = 20;
export const BOSS_XP = 100;
export const MAX_FREEZES = 2;

/** XP needed to reach a level: 0, 125, 375, 750, 1250... */
export const xpForLevel = (level: number) => 62.5 * level * (level - 1);
export function levelOf(xp: number) {
  let level = 1;
  while (xpForLevel(level + 1) <= xp) level++;
  const from = xpForLevel(level), to = xpForLevel(level + 1);
  return { level, from, to, share: (xp - from) / (to - from), left: to - xp };
}

/** A day on the person's own clock, as 2027-01-31. */
export const dayOf = (t: number | Date = Date.now()) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
export const addDays = (day: string, n: number) => { const [y, m, d] = day.split('-').map(Number); return dayOf(new Date(y, m - 1, d + n, 12)); };
export const daysBetween = (a: string, b: string) => { const at = (x: string) => { const [y, m, d] = x.split('-').map(Number); return Date.UTC(y, m - 1, d); }; return Math.round((at(b) - at(a)) / 864e5); };

/** Days in a row up to today (or yesterday, if today has nothing yet). Frozen days keep the chain but do not add to it. */
export function streakOf(active: ReadonlySet<string>, frozen: ReadonlySet<string>, today: string) {
  let day = active.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (active.has(day) || frozen.has(day)) { if (active.has(day)) n++; day = addDays(day, -1); }
  return n;
}
/** One freeze for every seven active days, two at most in the pocket. */
export function freezesLeft(activeDays: number, used: number) { return Math.max(0, Math.min(MAX_FREEZES, Math.floor(activeDays / 7) - used)); }
/** The days a freeze should cover now: only a short gap right behind today, and only if it saves a real streak. */
export function daysToFreeze(active: ReadonlySet<string>, frozen: ReadonlySet<string>, today: string, left: number): string[] {
  const gap: string[] = [];
  let day = addDays(today, -1);
  while (!active.has(day) && !frozen.has(day)) { gap.push(day); if (gap.length > left) return []; day = addDays(day, -1); }
  return gap;
}

export interface Totals { solved: number; byLevel: Record<Level, number>; xp: number; streak: number; best: number; revised: number; drills: number; noHint: number; bosses: number; late: number; contest: number; slipsFixed: number }
export interface Badge { id: string; name: string; how: string; icon: string; hidden?: boolean; test: (t: Totals) => boolean }
export const BADGES: Badge[] = [
  { id: 'first', name: 'First drop', how: 'Solve your first problem', icon: 'drop', test: (t) => t.solved >= 1 },
  { id: 'week', name: 'Seven in a row', how: 'Keep a seven-day streak', icon: 'flame', test: (t) => t.best >= 7 },
  { id: 'nohint', name: 'No hints, 10 solves', how: 'Solve ten without opening a hint', icon: 'star', test: (t) => t.noHint >= 10 },
  { id: 'boss', name: 'Boss beater', how: 'Beat one boss problem', icon: 'cup', test: (t) => t.bosses >= 1 },
  { id: 'eye', name: 'Sharp eye', how: 'Spot 50 patterns', icon: 'eye', test: (t) => t.drills >= 50 },
  { id: 'memory', name: 'Good memory', how: 'Revise 25 times', icon: 'again', test: (t) => t.revised >= 25 },
  { id: 'fifty', name: 'Fifty', how: 'Solve 50 problems', icon: 'stack', test: (t) => t.solved >= 50 },
  { id: 'hard', name: 'Deep water', how: 'Solve ten hard problems', icon: 'wave', test: (t) => t.byLevel.H >= 10 },
  { id: 'contest', name: 'Contest legs', how: 'Solve ten on Codeforces or AtCoder', icon: 'bolt', test: (t) => t.contest >= 10 },
  { id: 'month', name: 'Thirty in a row', how: 'Keep a 30-day streak', icon: 'flame', test: (t) => t.best >= 30 },
  { id: 'owl', name: 'Night owl', how: 'Solve something after midnight', icon: 'moon', hidden: true, test: (t) => t.late >= 1 },
  { id: 'phoenix', name: 'Learned the hard way', how: 'Fix ten mistakes from your log', icon: 'check', hidden: true, test: (t) => t.slipsFixed >= 10 },
];

/** Looks that levels unlock. Learning is never locked. */
export const REWARDS = [
  { level: 3, id: 'frosted', name: 'Frosted glass' },
  { level: 5, id: 'crystal', name: 'Crystal glass' },
  { level: 8, id: 'tinted', name: 'Tinted glass' },
  { level: 12, id: 'pearl', name: 'Pearl glass' },
] as const;
