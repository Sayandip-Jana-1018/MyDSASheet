/** The map: the book's ten parts and their chapters, in the book's order. 101 to 105 are short basics the book skips. */
export interface Chapter { id: number; name: string; slug: string; part: PartId }
export type PartId = 'recognise' | 'toolkit' | 'arrays' | 'stacks' | 'trees' | 'graphs' | 'choices' | 'programs' | 'hard' | 'interviews';
export interface Part { id: PartId; name: string; short: string; line: string; chapters: Chapter[] }

const slugOf = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const part = (id: PartId, name: string, short: string, line: string, list: [number, string][]): Part => ({
  id, name, short, line, chapters: list.map(([n, t]) => ({ id: n, name: t, slug: slugOf(t), part: id })),
});

export const PARTS: Part[] = [
  part('recognise', 'Recognise', 'Recognise', 'See the pattern in the words of the question.', [[1, 'Recognise a pattern']]),
  part('toolkit', 'Toolkit', 'Toolkit', 'The basics every other chapter leans on.', [[2, 'Limits to running time'], [101, 'Strings'], [102, 'Matrix'], [103, 'Numbers and maths'], [104, 'Recursion'], [105, 'Sorting'], [3, 'Java for coding rounds'], [4, 'Talking while you solve'], [5, 'Checking code by hand']]),
  part('arrays', 'Arrays', 'Arrays', 'Rows of boxes, and seven ways to avoid looking twice.', [[6, 'Hashing'], [7, 'Prefix sums'], [8, 'Two pointers'], [9, 'Sliding window'], [10, 'Intervals'], [11, 'Binary search'], [12, 'Search the answer']]),
  part('stacks', 'Stacks and lists', 'Stacks', 'Things that wait for their turn.', [[13, 'Stacks'], [14, 'Monotonic stack'], [15, 'Linked lists'], [16, 'Heaps']]),
  part('trees', 'Trees', 'Trees', 'Every branch is a smaller tree.', [[17, 'Trees, depth first'], [18, 'Trees, level by level'], [19, 'Search trees'], [20, 'Tries']]),
  part('graphs', 'Graphs', 'Graphs', 'Places, roads and the order of things.', [[21, 'Grids'], [22, 'Topological sort'], [23, 'Union-find'], [24, 'Shortest paths']]),
  part('choices', 'Choices', 'Choices', 'Try, undo, remember.', [[25, 'Backtracking'], [26, 'Greedy'], [27, 'DP in one dimension'], [28, 'DP on a grid'], [29, 'Knapsack'], [30, 'DP on strings'], [31, 'DP on trees and intervals']]),
  part('programs', 'Small programs', 'Programs', 'Machine coding, one class at a time.', [[32, 'A class with state'], [33, 'A parser'], [34, 'Time and expiry'], [35, 'A database in memory'], [36, 'A file system'], [37, 'A rate limiter']]),
  part('hard', 'Hard track', 'Hard', 'For the last round and for contests.', [[38, 'Segment trees'], [39, 'Bits and digit DP'], [40, 'Finding text'], [41, 'Common ancestors'], [42, 'Bridges'], [43, 'Cheapest network'], [44, 'Counting'], [45, 'Sweep line']]),
  part('interviews', 'Interviews', 'Interviews', 'Everything together, against the clock.', [[46, 'Five interviews'], [47, 'How rounds are built'], [48, 'All templates'], [49, 'More problems'], [50, 'The whole atlas']]),
];
export const CHAPTERS: Chapter[] = PARTS.flatMap((p) => p.chapters);
export const chapterById = new Map(CHAPTERS.map((c) => [c.id, c]));
export const chapterBySlug = new Map(CHAPTERS.map((c) => [c.slug, c]));
export const partById = new Map(PARTS.map((p) => [p.id, p]));
/** The book's own number, or nothing for the basics. */
export const chapterNo = (id: number) => (id < 100 ? String(id) : '');

/** The order to solve in: the book's, with the basics slipped in where they fit, so the first problems are gentle. */
const SOLVE_ORDER = [6, 101, 7, 8, 9, 105, 10, 102, 11, 12, 103, 13, 14, 15, 16, 104, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 39, 40, 41, 42, 43, 44, 45, 38];
export const solveRank = new Map([...SOLVE_ORDER, ...CHAPTERS.map((c) => c.id).filter((id) => !SOLVE_ORDER.includes(id))].map((id, i) => [id, i]));
