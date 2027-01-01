'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { partById } from '@/lib/chapters';
import { chapterFills, partFills, type RingTotals } from '@/lib/fill';
import { LEVEL_NAME, numberOf, pathOf, PLATFORM_NAME, platformOf, urlOf, type Ring, type Row } from '@/lib/ids';
import { nextProblem, surprise } from '@/lib/next-problem';
import { eventOf, questsFor } from '@/lib/quests';
import { emptyDay, type State } from '@/lib/records';
import { addDays, BADGES, dayOf, daysBetween, QUEST_XP, REWARDS } from '@/lib/rules';
import { useProgress } from '@/lib/store';
import { loadIndex, useIndex } from '@/lib/use-index';
import { Icon, Says, Tree, type IconName } from './art';
import { Odometer } from './wow/Odometer';
import { Slosh } from './wow/Slosh';

const DAY = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const DAY_NAME = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function title(state: State, today: string) {
  const { date, company } = state.goal;
  if (date) {
    const left = daysBetween(today, date);
    if (left > 0) return `${left} ${left === 1 ? 'day' : 'days'} to ${company || 'your placement'}`;
    if (left === 0) return `Today is the day. You can do this`;
  }
  return state.solved ? 'Keep the tree growing' : 'Your first drop is waiting';
}

/** Opens a problem: its page here when it is ready, or the platform itself. */
export function useOpen() {
  const router = useRouter();
  return (r: Row) => { if (r.x) router.push(pathOf(r)); else window.open(urlOf(r), '_blank', 'noopener'); };
}

export function Home({ totals }: { totals: Record<Ring, RingTotals> }) {
  const { state, ready } = useProgress();
  const rows = useIndex();
  const open = useOpen();
  const [busy, setBusy] = useState(false);
  const today = dayOf();
  const ring = (state.goal.ring ?? 1) as Ring;
  const fills = chapterFills(state, ring, totals[ring]);
  const day = state.days.get(today) ?? emptyDay();
  const quests = questsFor(today, state.due.length);
  const left = quests.filter((q) => !day.quests.has(q.id)).length;
  const next = rows && ready ? nextProblem(rows, state, ring) : null;
  const event = partById.get(eventOf(today))!;
  const reward = REWARDS.find((r) => r.level > state.level);
  const monday = addDays(today, -((new Date().getDay() + 6) % 7));
  const badges = [...BADGES].sort((a, b) => Number(b.test(state)) - Number(a.test(state))).filter((b) => b.test(state) || !b.hidden).slice(0, 4);
  const lucky = async () => { setBusy(true); try { const r = surprise(await loadIndex(), state); if (r) open(r); } finally { setBusy(false); } };

  return (
    <div className="page">
      <section className="mid" style={{ gap: 20 }}>
        <Says happy={ready && left === 0}>{!ready ? 'Hello!' : left === 3 ? 'Three quests today. Ready?' : left ? `${left} ${left === 1 ? 'quest' : 'quests'} left. Keep flowing!` : 'All quests done. See you tomorrow!'}</Says>
        <h1 className="h1" suppressHydrationWarning>{title(state, today)}</h1>
        <div id="next" className="mid" style={{ gap: 12 }}>
          <div className="row">
            <button type="button" className="btn big" disabled={!next} onClick={() => next && open(next)}>{state.solved ? "Solve today's problem" : 'Solve the first one'}</button>
            <button type="button" className="btn big quiet" disabled={busy} onClick={lucky}>Surprise me</button>
          </div>
          <p className="dim" style={{ minHeight: '1.6em' }}>{next && <>{next.t}, {LEVEL_NAME[next.l].toLowerCase()}, {PLATFORM_NAME[platformOf(next.id)]} {numberOf(next.id)}</>}</p>
        </div>
        <div style={{ width: '100%', maxWidth: 740 }}><Tree fill={partFills(fills, totals[ring])} /></div>
        {ready && !state.goal.date && state.solved > 0 && <Link href="/you#goal" className="btn small quiet"><Icon name="calendar" size={19} />Set your placement date</Link>}
      </section>

      <section className="stack">
        <h2 className="h2 mid">Today&apos;s quests</h2>
        <div className="grid" style={{ '--min': '250px' } as React.CSSProperties}>
          {quests.map((q) => {
            const done = day.quests.has(q.id);
            return (
              <Link key={q.id} href={q.href} className="card mid tap" data-glass="reg">
                <span className={`orb ${done ? 'on' : ''}`}><Icon name={done ? 'tick' : q.icon} size={30} width={3} /></span>
                <span><strong style={{ display: 'block', fontSize: '1.12rem' }}>{q.name}</strong><span className="dim small">{q.sub}</span></span>
                <span className="chip">{done ? 'Done' : `+${QUEST_XP} XP`}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="grid" style={{ '--min': '400px' } as React.CSSProperties}>
        <section className="card mid" data-glass="reg">
          <h2 className="h3">{state.streak ? <><Odometer value={state.streak} /> {state.streak === 1 ? 'day' : 'days'} in a row</> : 'Start a streak today'}</h2>
          <ul style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 44px))', gap: 6 }}>
            {DAY.map((d, i) => {
              const on = addDays(monday, i), active = state.active.has(on), frozen = state.frozen.has(on);
              return <li key={i} className="mid small" style={{ gap: 6, fontWeight: 650 }}><span style={{ width: 34, height: 34, borderRadius: '50%', border: frozen ? '3px solid var(--accent-500)' : on === today ? '2px solid var(--fg-primary)' : 0, background: active ? 'var(--accent-500)' : frozen ? 'var(--accent-soft)' : 'var(--border-default)' }} /><span aria-hidden="true">{d}</span><span className="sr">{DAY_NAME[i]}: {active ? 'active' : frozen ? 'saved by a freeze' : 'nothing yet'}</span></li>;
            })}
          </ul>
          <p className="small dim">{state.freezes ? `If you miss a day, a freeze saves the streak. You have ${state.freezes}.` : 'Seven active days earn a freeze, which saves the streak when you miss a day.'}</p>
        </section>
        <section className="card mid" data-glass="reg">
          <h2 className="h3">Badges</h2>
          <ul style={{ width: '100%', display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 10 }}>
            {badges.map((b) => { const got = b.test(state); return <li key={b.id} className="mid" style={{ gap: 8 }}><span className={`orb ${got ? 'on' : 'off'}`} style={{ '--d': '56px' } as React.CSSProperties}><Icon name={b.icon as IconName} size={26} /></span><span className="small" style={{ fontWeight: 650, lineHeight: 1.3 }}>{b.name}<span className="sr">{got ? ', earned' : `, not yet: ${b.how}`}</span></span></li>; })}
          </ul>
          <Link href="/you#badges" className="btn small bare">See all</Link>
        </section>
      </div>

      <div className="grid" style={{ '--min': '290px' } as React.CSSProperties}>
        <section className="card mid accent" data-glass="accent"><h2 className="h3">{event.short} week</h2><p>Every new problem from {event.name} earns double XP until Sunday.</p><Link href={`/map?part=${event.id}`} className="btn small flip">Go to {event.short}</Link></section>
        <section className="card mid" data-glass="reg"><h2 className="h3">Send solves to GitHub</h2><p className="dim">Your code, time, space and notes, pushed after every solve.</p><Link href="/connect" className="btn small">Set it up</Link></section>
        {reward
          ? <section className="card mid" data-glass="reg"><Slosh value={state.levelShare} label={`Lv ${state.level}`} sub={`${state.levelTo - state.xp} XP left`} size={128} name={`On the way to level ${state.level + 1}`} /><p className="dim">Level {reward.level} unlocks {reward.name}</p></section>
          : <section className="card mid" data-glass="reg"><h2 className="h3">Level {state.level}</h2><p className="dim">You have unlocked every kind of glass.</p></section>}
      </div>
    </div>
  );
}
