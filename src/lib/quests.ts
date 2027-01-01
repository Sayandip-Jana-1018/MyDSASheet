/** Three quests a day and one weekly event. Both follow from the date alone, so every device shows the same. */
import { daysBetween } from './rules.ts';
import { chapterById, partById, type PartId } from './chapters.ts';
import type { IconName } from '../components/art.tsx';

const EVENT_PARTS: PartId[] = ['arrays', 'graphs', 'stacks', 'choices', 'trees', 'programs', 'hard', 'toolkit'];
/** Weeks start on Monday. 2027-01-04 is one. */
export const weekOf = (day: string) => Math.floor(daysBetween('2027-01-04', day) / 7);
export const eventOf = (day: string): PartId => EVENT_PARTS[((weekOf(day) % EVENT_PARTS.length) + EVENT_PARTS.length) % EVENT_PARTS.length];
export const inEvent = (day: string, chapter: number) => chapterById.get(chapter)?.part === eventOf(day);

export interface Today { solved: number; revised: number; drills: number; drillsRight: number; noHint: number; contest: number; event: number; notes: number }
export interface Quest { id: string; name: string; sub: string; icon: IconName; href: string; test: (t: Today) => boolean }

const SURPRISES = (day: string): Quest[] => {
  const part = partById.get(eventOf(day))!;
  return [
    { id: 'event', name: `Solve one from ${part.name}`, sub: 'It earns double this week', icon: 'bolt', href: `/map?part=${part.id}`, test: (t) => t.event >= 1 },
    { id: 'spot', name: 'Spot five patterns', sub: 'One minute, no coding', icon: 'eye', href: '/practice/spot', test: (t) => t.drillsRight >= 5 },
    { id: 'bare', name: 'Solve one without hints', sub: 'Trust yourself', icon: 'star', href: '/home#next', test: (t) => t.noHint >= 1 },
    { id: 'contest', name: 'Try a contest problem', sub: 'Codeforces or AtCoder', icon: 'cup', href: '/sheet?on=cf,ac', test: (t) => t.contest >= 1 },
    { id: 'two', name: 'Solve two today', sub: 'The second one is easier', icon: 'stack', href: '/home#next', test: (t) => t.solved >= 2 },
  ];
};
export function questsFor(day: string, due: number): Quest[] {
  const all = SURPRISES(day);
  return [
    { id: 'new', name: 'Solve one new problem', sub: 'Your plan has picked it', icon: 'plus', href: '/home#next', test: (t) => t.solved >= 1 },
    due > 0
      ? { id: 'again', name: 'Revise one you solved', sub: due === 1 ? 'One is due today' : `${due} are due today`, icon: 'again', href: '/practice/revise', test: (t) => t.revised >= 1 }
      : { id: 'again', name: 'Warm up your eye', sub: 'Spot three patterns', icon: 'eye', href: '/practice/spot', test: (t) => t.revised >= 1 || t.drillsRight >= 3 },
    all[((daysBetween('2027-01-04', day) % all.length) + all.length) % all.length],
  ];
}
