'use client';

import Link from 'next/link';
import { LEVEL_NAME, numberOf, pathOf, PLATFORM_NAME, platformOf, urlOf, type Row } from '@/lib/ids';
import { solve, unsolve, useProgress } from '@/lib/store';
import { Icon } from './art';

const SHORT = { lc: 'LC', cf: 'CF', ac: 'AC', gfg: 'GfG' } as const;
export const levelText = (r: Row) => (r.d ? String(r.d) : LEVEL_NAME[r.l]);

/** Problems as rows: tick on the left, the name opens its page (or the platform while the page is not ready). */
export function ProblemList({ rows, label }: { rows: Row[]; label: string }) {
  const { state, ready } = useProgress();
  return (
    <ul className="list" aria-label={label}>
      {rows.map((r) => {
        const done = ready && state.solves.has(r.id), proven = done && !!state.solves.get(r.id)?.v, pf = platformOf(r.id);
        const inside = <><span className="name">{r.t}{proven && <span className="sr"> (confirmed)</span>}</span><span className="meta">{pf === 'gfg' ? SHORT[pf] : `${SHORT[pf]} ${numberOf(r.id)}`}<br />{levelText(r)}{r.p ? ', Premium' : ''}</span></>;
        const style = { display: 'flex', alignItems: 'center', gap: 14, flex: 1, minWidth: 0, minHeight: 44 } as const;
        return (
          <li key={r.id} className="item">
            <button type="button" className="tick" role="checkbox" aria-checked={done} aria-label={`Solved: ${r.t}`} onClick={() => (done ? unsolve(r.id) : solve(r))}><span><Icon name="tick" size={16} width={3.4} /></span></button>
            {r.x ? <Link href={pathOf(r)} style={style}>{inside}</Link> : <a href={urlOf(r)} target="_blank" rel="noopener" title={`Open on ${PLATFORM_NAME[pf]}`} style={style}>{inside}</a>}
          </li>
        );
      })}
    </ul>
  );
}
