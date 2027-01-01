'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { questsFor } from '@/lib/quests';
import { emptyDay } from '@/lib/records';
import { dayOf } from '@/lib/rules';
import { earn, useProgress } from '@/lib/store';
import { Flame, Icon, type IconName } from './art';
import { Glass } from './glass/Glass';
import { LookMenu } from './Look';
import { Party } from './Party';
import { Search } from './Search';
import { JellyMark } from './wow/Jelly';
import { Odometer } from './wow/Odometer';
import { followPointer } from './wow/spark';

const NAV: [href: string, name: string, icon: IconName, also?: string[]][] = [
  ['/home', 'Home', 'home'],
  ['/map', 'Map', 'map', ['/sheet', '/p/']],
  ['/practice', 'Practice', 'bolt'],
  ['/league', 'League', 'cup'],
  ['/companies', 'Companies', 'building'],
];

/** Quests tick themselves: nobody presses a button to say they did something. */
function useQuests() {
  const { state, ready } = useProgress();
  useEffect(() => {
    if (!ready) return;
    const day = dayOf(), today = state.days.get(day) ?? emptyDay();
    const done = questsFor(day, state.due.length).filter((q) => !today.quests.has(q.id) && q.test(today));
    if (done.length) earn(Object.fromEntries(done.map((q) => [`q:${day}:${q.id}`, 1])), done.length > 1 ? 'Quests done' : 'Quest done');
  }, [state, ready]);
}

export function Shell({ children, account }: { children: ReactNode; account?: ReactNode }) {
  const path = usePathname();
  const { state, ready } = useProgress();
  useQuests();
  useEffect(followPointer, []);
  const here = ([href, , , also]: (typeof NAV)[number]) => path === href || path.startsWith(`${href}/`) || !!also?.some((a) => path.startsWith(a));
  return (
    <>
      <a href="#page" className="skip">Skip to content</a>
      <header className="top">
        <Glass kind="thick" floats className="topbar">
          <Link href={state.solved ? '/home' : '/'} className="brand">SJ DSA</Link>
          <nav aria-label="Main" className="jelly"><JellyMark />{NAV.map((n) => <Link key={n[0]} href={n[0]} aria-current={here(n) ? 'page' : undefined}>{n[1]}</Link>)}</nav>
          <div className="stats">
            <Link href="/you" className="stat" aria-label={`Streak: ${state.streak} ${state.streak === 1 ? 'day' : 'days'}`}><Flame size={20} /><span style={{ opacity: ready ? 1 : 0 }}><Odometer value={state.streak} /></span></Link>
            <Link href="/you" className="stat" aria-label={`Level ${state.level}, ${state.xp} XP`}><span>Lv <span style={{ opacity: ready ? 1 : 0 }}><Odometer value={state.level} /></span></span><span className="bar"><span style={{ width: `${state.levelShare * 100}%` }} /></span></Link>
            <Search />
            <LookMenu />
            {account}
          </div>
        </Glass>
      </header>
      <main id="page" tabIndex={-1} style={{ outline: 'none' }}>{children}</main>
      <Glass as="nav" kind="thick" floats className="dock jelly" aria-label="Main, at the bottom">
        <JellyMark />
        {NAV.map((n) => <Link key={n[0]} href={n[0]} aria-current={here(n) ? 'page' : undefined}><Icon name={n[2]} size={21} />{n[1]}</Link>)}
      </Glass>
      <Party />
    </>
  );
}
