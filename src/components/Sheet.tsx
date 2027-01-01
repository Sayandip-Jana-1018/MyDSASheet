'use client';

import { useSearchParams } from 'next/navigation';
import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { chapterById, PARTS } from '@/lib/chapters';
import { LEVEL_NAME, numberOf, PLATFORM_NAME, platformOf, RINGS, type Level, type Platform } from '@/lib/ids';
import { useProgress } from '@/lib/store';
import { useIndex } from '@/lib/use-index';
import { Icon } from './art';
import { ProblemList } from './ProblemList';

const FILTERS: { key: string; name: string; options: [string, string][] }[] = [
  { key: 'ring', name: 'How far', options: RINGS.map((r) => [String(r.id), r.name]) },
  { key: 'level', name: 'Level', options: (['E', 'M', 'H'] as Level[]).map((l) => [l, LEVEL_NAME[l]]) },
  { key: 'on', name: 'Platform', options: [...(['lc', 'cf', 'ac', 'gfg'] as Platform[]).map((p): [string, string] => [p, PLATFORM_NAME[p]]), ['cf,ac', 'Contests']] },
  { key: 'part', name: 'Part', options: PARTS.map((p) => [p.id, p.name]) },
  { key: 'show', name: 'Show', options: [['open', 'Not solved yet'], ['done', 'Solved'], ['due', 'Due for revision'], ['saved', 'Saved'], ['free', 'Without Premium']] },
];

/** The same problems as the map, as one list. Every filter lives in the address, so a view can be shared. */
export function Sheet() {
  const params = useSearchParams();
  const rows = useIndex();
  const { state, records, ready } = useProgress();
  const [limit, setLimit] = useState(60);
  const [text, setText] = useState(params.get('q') ?? '');
  const q = useDeferredValue(text.trim().toLowerCase());
  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    window.history.replaceState(null, '', next.size ? `?${next}` : location.pathname);
  };
  useEffect(() => { const t = setTimeout(() => { const next = new URLSearchParams(location.search); if (text) next.set('q', text); else next.delete('q'); window.history.replaceState(null, '', next.size ? `?${next}` : location.pathname); }, 300); return () => clearTimeout(t); }, [text]);
  const found = useMemo(() => {
    const get = (k: string) => params.get(k) ?? '', on = get('on').split(',').filter(Boolean), due = new Set(state.due), show = get('show');
    return (rows ?? []).filter((r) => (!get('ring') || r.r <= Number(get('ring'))) && (!get('level') || r.l === get('level')) && (!on.length || on.includes(platformOf(r.id))) && (!get('part') || chapterById.get(r.c)?.part === get('part'))
      && (!show || (show === 'open' ? !state.solves.has(r.id) : show === 'done' ? state.solves.has(r.id) : show === 'due' ? due.has(r.id) : show === 'saved' ? !!records[`k:${r.id}`]?.[0] : !r.p))
      && (!q || r.t.toLowerCase().includes(q) || numberOf(r.id).toLowerCase() === q || chapterById.get(r.c)?.name.toLowerCase().includes(q)));
  }, [rows, params, q, state, records]);
  const solved = found.filter((r) => state.solves.has(r.id)).length;
  const any = params.size > 0;
  return (
    <div className="page" style={{ gap: 22 }}>
      <div className="mid" style={{ gap: 8 }}><h1 className="h1">The whole list</h1><p className="lead num" aria-live="polite">{rows && ready ? `${found.length.toLocaleString('en-IN')} problems, ${solved.toLocaleString('en-IN')} solved` : 'Loading the list'}</p></div>
      <div className="stack" style={{ width: '100%', maxWidth: 860, marginInline: 'auto' }}>
        <input type="search" className="field" style={{ textAlign: 'center' }} placeholder="Name, number or topic" aria-label="Search by name, number or topic" value={text} onChange={(e) => setText(e.target.value)} />
        <div className="grid" style={{ '--min': '150px', gap: 10 } as React.CSSProperties}>
          {FILTERS.map((f) => <select key={f.key} className="field" aria-label={f.name} value={params.get(f.key) ?? ''} onChange={(e) => { set(f.key, e.target.value); setLimit(60); }} style={params.get(f.key) ? { borderColor: 'var(--accent-500)', borderWidth: 2, fontWeight: 700 } : undefined}><option value="">{f.name}: any</option>{f.options.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select>)}
        </div>
        {any && <div className="mid"><button type="button" className="btn small bare" onClick={() => { setText(''); window.history.replaceState(null, '', location.pathname); }}><Icon name="close" size={18} />Clear all filters</button></div>}
      </div>
      {found.length > 0 && <div className="card read flush" data-glass="thick"><ProblemList rows={found.slice(0, limit)} label="Problems" /></div>}
      {rows && !found.length && <p className="mid dim">Nothing fits these filters. Take one away.</p>}
      {found.length > limit && <div className="mid"><button type="button" className="btn quiet" onClick={() => setLimit(limit + 120)}>Show more</button></div>}
    </div>
  );
}
