import Link from 'next/link';
import { Swatches } from '@/components/Look';
import { GrowingTree } from '@/components/GrowingTree';
import { Headline } from '@/components/wow/Headline';
import { RollTo } from '@/components/wow/Odometer';
import { Story } from '@/components/wow/Story';
import { ROWS } from '@/lib/catalog';

/** Names a student in India is likely to be heading for. Plain words, not logos. */
const COMPANIES = ['Google', 'Amazon', 'Microsoft', 'Flipkart', 'Adobe', 'Zoho', 'Atlassian', 'Uber', 'Goldman Sachs', 'PhonePe', 'Razorpay', 'Swiggy', 'Walmart', 'Oracle', 'TCS', 'Infosys', 'Accenture', 'Cognizant'];

export default function Landing() {
  const core = ROWS.filter((r) => r.r === 1).length, interview = ROWS.filter((r) => !r.d).length;
  return (
    <div className="page">
      <section className="mid" style={{ gap: 20, paddingTop: 12 }}>
        <Headline />
        <p className="lead">Learn the pattern, solve it, remember it. Free for everyone.</p>
        <Swatches />
        <div className="row"><Link href="/home" className="btn big">Start solving</Link><Link href="/map" className="btn big quiet">See the map</Link></div>
        <p className="small dim">No account needed. Your progress stays in this browser until you want it everywhere.</p>
        <div style={{ width: '100%', maxWidth: 760 }}><GrowingTree /></div>
      </section>
      <section className="drift" aria-label="Companies you can head for">
        <ul>{[...COMPANIES, ...COMPANIES].map((c, i) => <li key={i} aria-hidden={i >= COMPANIES.length || undefined}>{c}</li>)}</ul>
      </section>
      <Story />
      <section className="card mid" data-glass="thick" style={{ paddingBlock: 44 }}>
        <h2 className="h2">You start with <RollTo from={interview} to={core} /> problems</h2>
        <p className="lead">Not with all {interview.toLocaleString('en-IN')}. The first {core} are on almost every famous list, in the order that makes each one easier than it looks. The next ring opens when you want it.</p>
        <Link href="/home" className="btn">Solve the first one</Link>
      </section>
      <footer className="mid small dim" style={{ gap: 8 }}><p>Made in India by Sayandip Jana.</p><p className="row"><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></p></footer>
    </div>
  );
}
