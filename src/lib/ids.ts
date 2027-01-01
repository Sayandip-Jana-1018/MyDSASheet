/** One identity per problem, on every platform: lc-209, cf-279B, ac-abc172_c, gfg-minimum-platforms. */
export type Platform = 'lc' | 'cf' | 'ac' | 'gfg';
export type Level = 'E' | 'M' | 'H';
export const LEVEL_NAME: Record<Level, string> = { E: 'Easy', M: 'Medium', H: 'Hard' };
export const PLATFORM_NAME: Record<Platform, string> = { lc: 'LeetCode', cf: 'Codeforces', ac: 'AtCoder', gfg: 'GeeksforGeeks' };
export const RINGS = [
  { id: 1, name: 'Core', line: 'The problems everyone should know.' },
  { id: 2, name: 'Placement', line: 'Campus drives and most service and product companies.' },
  { id: 3, name: 'Product', line: 'Strong product companies.' },
  { id: 4, name: 'Complete', line: 'Everything on the site.' },
] as const;
export type Ring = 1 | 2 | 3 | 4;

export const platformOf = (id: string) => id.slice(0, id.indexOf('-')) as Platform;
export const numberOf = (id: string) => id.slice(id.indexOf('-') + 1);

/** A problem as lists show it. */
export interface Row {
  id: string; t: string; l: Level; r: Ring; c: number;
  /** Codeforces or AtCoder difficulty. */
  d?: number;
  /** Behind LeetCode Premium. */
  p?: 1;
  /** Its full page is live. */
  x?: 1;
  s?: string;
}
export function urlOf(row: { id: string; s?: string }): string {
  const no = numberOf(row.id);
  switch (platformOf(row.id)) {
    case 'lc': return `https://leetcode.com/problems/${row.s}/`;
    case 'cf': { const m = no.match(/^(\d+)(.+)$/)!; return `https://codeforces.com/problemset/problem/${m[1]}/${m[2]}`; }
    case 'ac': return `https://atcoder.jp/contests/${no.replace(/_[^_]+$/, '').replace(/_/g, '-')}/tasks/${no}`;
    default: return `https://www.geeksforgeeks.org/problems/${row.s}/1`;
  }
}
export const pathOf = (row: { id: string; t: string }) => `/p/${row.id}-${row.t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
/** lc-209-minimum-size-subarray-sum -> lc-209 */
export const idFromSlug = (slug: string, known: (id: string) => boolean): string | null => {
  const parts = slug.split('-');
  for (let n = 2; n <= parts.length; n++) { const id = parts.slice(0, n).join('-'); if (known(id)) return id; }
  return null;
};
