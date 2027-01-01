import 'server-only';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import leetcode from '@data/leetcode.json';
import { chapterById, CHAPTERS } from './chapters';
import type { Level, Ring, Row } from './ids';

/** Every problem on the site, in the order it should be solved. Names, links and levels are public; the pages live in the content repo. */
interface LcRow { n: number; t: string; s: string; l: string; r: number; c: number; p?: number; b?: number }
const parse = <T,>(file: string, fallback: T): T => (existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as T) : fallback);
const fromData = <T,>(name: string, fallback: T) => parse(path.join(process.cwd(), 'data', name), fallback);
const fromContent = <T,>(name: string, fallback: T) => parse(path.join(process.cwd(), 'content', name), fallback);

/** Problems whose page passed every check. */
const live = new Set(fromContent<string[]>('live.json', []));
const withPage = (r: Row): Row => (live.has(r.id) ? { ...r, x: 1 } : r);

const chapterOrder = new Map(CHAPTERS.map((c, i) => [c.id, i]));
export const ROWS: Row[] = [
  ...(leetcode as LcRow[]).map((p): Row => ({ id: `lc-${p.n}`, t: p.t, l: p.l as Level, r: p.r as Ring, c: p.c, s: p.s, ...(p.p ? { p: 1 as const } : {}) })),
  ...fromData<Row[]>('contest.json', []),
  ...fromData<Row[]>('classics.json', []),
].map(withPage).sort((a, b) => chapterOrder.get(a.c)! - chapterOrder.get(b.c)!);
export const rowById = new Map(ROWS.map((r) => [r.id, r]));
export const rowsOf = (chapter: number) => ROWS.filter((r) => r.c === chapter);
/** How many problems each chapter has in the chosen ring (contest problems stay out of the count: they are a bonus). */
export const totals = (ring: Ring): Record<number, number> => {
  const out: Record<number, number> = {};
  for (const r of ROWS) if (r.r <= ring && !r.d && chapterById.has(r.c)) out[r.c] = (out[r.c] ?? 0) + 1;
  return out;
};
export const TOTALS = { 1: totals(1), 2: totals(2), 3: totals(3), 4: totals(4) };
export type Totals4 = typeof TOTALS;
