import Link from 'next/link';
import { Icon, type IconName } from '@/components/art';
import { Swatches } from '@/components/Look';
import { GrowingTree } from '@/components/GrowingTree';
import { ROWS } from '@/lib/catalog';

const OFFER: [IconName, string, string][] = [
  ['eye', 'Learn to recognise', 'Every chapter starts from zero and teaches the words that give a pattern away.'],
  ['book', 'See the whole answer', 'Simple way first, then the best way, with a dry run. Code in C++, C, Java and Python.'],
  ['again', 'Never forget it', 'Each solve comes back for a short revision, just before you would lose it.'],
  ['repo', 'Your GitHub fills itself', 'Solve on LeetCode, Codeforces or AtCoder, and your code lands in your own repo.'],
  ['flag', 'Head for a company', 'Rounds, minutes and reported problems for each company, with dates and sources.'],
  ['flame', 'Look forward to it', 'Three small quests a day, a streak with a safety net, levels and boss problems.'],
];

export default function Landing() {
  const core = ROWS.filter((r) => r.r === 1).length, interview = ROWS.filter((r) => !r.d).length;
  return (
    <div className="page">
      <section className="mid" style={{ gap: 20, paddingTop: 12 }}>
        <h1 className="h1">One sheet. Any company.</h1>
        <p className="lead">Learn the pattern, solve it, remember it. Free for everyone.</p>
        <Swatches />
        <div className="row"><Link href="/home" className="btn big">Start solving</Link><Link href="/map" className="btn big quiet">See the map</Link></div>
        <p className="small dim">No account needed. Your progress stays in this browser until you want it everywhere.</p>
        <div style={{ width: '100%', maxWidth: 760 }}><GrowingTree /></div>
      </section>
      <section className="grid" style={{ '--min': '290px' } as React.CSSProperties} aria-label="What you get">
        {OFFER.map(([icon, name, text]) => (
          <article key={name} className="card mid" data-glass="reg"><span className="orb"><Icon name={icon} size={30} /></span><h2 className="h3">{name}</h2><p className="dim">{text}</p></article>
        ))}
      </section>
      <section className="card mid" data-glass="thick" style={{ paddingBlock: 44 }}>
        <h2 className="h2">Nobody starts with {interview.toLocaleString('en-IN')} problems</h2>
        <p className="lead">You start with {core}. They are on almost every famous list, in the order that makes each one easier than it looks. The next ring opens when you want it.</p>
        <Link href="/home" className="btn">Solve the first one</Link>
      </section>
      <footer className="mid small dim" style={{ gap: 8 }}><p>Made in India by Sayandip Jana.</p><p className="row"><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></p></footer>
    </div>
  );
}
