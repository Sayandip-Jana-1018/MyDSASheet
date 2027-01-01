import { solveRank } from './chapters';
import type { Ring, Row } from './ids';
import type { State } from './records';

/** What to solve next: the first open chapter, its ring first, easy before hard. Problems behind LeetCode Premium are never picked. */
export function nextProblem(rows: Row[], state: State, ring: Ring = (state.goal.ring as Ring) ?? 1): Row | null {
  const open = rows.filter((r) => r.r <= ring && !r.p && !r.d && !state.solves.has(r.id));
  open.sort((a, b) => a.r - b.r || solveRank.get(a.c)! - solveRank.get(b.c)!);
  return open[0] ?? (ring < 4 ? nextProblem(rows, state, (ring + 1) as Ring) : null);
}
export const surprise = (rows: Row[], state: State): Row | null => {
  const open = rows.filter((r) => r.r <= 2 && !r.p && !state.solves.has(r.id));
  const from = open.filter((r) => r.x).length ? open.filter((r) => r.x) : open;
  return from.length ? from[Math.floor(Math.random() * from.length)] : null;
};
