'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CHAPTERS } from '@/lib/chapters';
import { LEVEL_NAME, numberOf, pathOf, PLATFORM_NAME, platformOf, urlOf, type Row } from '@/lib/ids';
import { useIndex } from '@/lib/use-index';
import { Icon } from './art';
import { Glass } from './glass/Glass';

interface Hit { key: string; name: string; note: string; href: string; out?: boolean }
const PAGES: Hit[] = [['Home', '/home'], ['Map', '/map'], ['The whole list', '/sheet'], ['Practice', '/practice'], ['League', '/league'], ['Companies', '/companies'], ['Connect GitHub', '/connect'], ['You', '/you']].map(([name, href]) => ({ key: href, name, href, note: 'Page' }));

/** Words in any order; a number finds that problem first. */
export function find(rows: Row[], text: string): Hit[] {
  const words = text.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!words.length) return PAGES;
  const hits: [number, Hit][] = [];
  const score = (name: string, no = '') => {
    const n = name.toLowerCase();
    if (words.length === 1 && no.toLowerCase() === words[0]) return 0;
    if (!words.every((w) => n.includes(w) || no.toLowerCase().startsWith(w))) return -1;
    return n.startsWith(words[0]) ? 1 : n.split(/\W+/).some((x) => x.startsWith(words[0])) ? 2 : 3;
  };
  for (const c of CHAPTERS) { const s = score(c.name); if (s >= 0) hits.push([s, { key: `c${c.id}`, name: c.name, note: 'Chapter', href: `/map/${c.slug}` }]); }
  for (const r of rows) { const s = score(r.t, numberOf(r.id)); if (s >= 0) hits.push([s + r.r / 10, { key: r.id, name: r.t, note: `${PLATFORM_NAME[platformOf(r.id)]} ${platformOf(r.id) === 'gfg' ? '' : numberOf(r.id)} · ${r.d ?? LEVEL_NAME[r.l]}`, href: r.x ? pathOf(r) : urlOf(r), out: !r.x }]); }
  return hits.sort((a, b) => a[0] - b[0]).slice(0, 12).map(([, h]) => h);
}

export function Search() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [at, setAt] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const rows = useIndex(open);
  const hits = useMemo(() => find(rows ?? [], text), [rows, text]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen((o) => !o); } };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, []);
  useEffect(() => { const d = dialog.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  const go = (h?: Hit) => { if (!h) return; setOpen(false); setText(''); if (h.out) window.open(h.href, '_blank', 'noopener'); else router.push(h.href); };
  return (
    <>
      <button type="button" className="icon" aria-label="Search, Ctrl K" onClick={() => setOpen(true)}><Icon name="search" size={21} /></button>
      <dialog ref={dialog} aria-label="Search" onClose={() => setOpen(false)} onClick={(e) => { if (e.target === dialog.current) setOpen(false); }} className="searchbox">
        {open && (
          <Glass kind="thick" floats className="card stack" style={{ padding: 16, background: 'var(--surface-popover)' }}>
            <input autoFocus className="field" type="search" placeholder="Problem, number or chapter" aria-label="Search for a problem, number or chapter" value={text} role="combobox" aria-expanded="true" aria-controls="hits" aria-activedescendant={hits[at] ? `hit-${at}` : undefined}
              onChange={(e) => { setText(e.target.value); setAt(0); }}
              onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setAt(Math.min(hits.length - 1, at + 1)); } if (e.key === 'ArrowUp') { e.preventDefault(); setAt(Math.max(0, at - 1)); } if (e.key === 'Enter') go(hits[at]); }} />
            <ul id="hits" role="listbox" aria-label="Results" style={{ maxHeight: '52vh', overflowY: 'auto' }}>
              {hits.map((h, i) => (
                <li key={h.key} id={`hit-${i}`} role="option" aria-selected={i === at} onClick={() => go(h)} onPointerMove={() => setAt(i)} className="item" style={{ cursor: 'pointer', borderRadius: 16, border: 0, background: i === at ? 'var(--accent-soft)' : undefined }}>
                  <span className="name">{h.name}</span><span className="meta">{h.note}</span>
                </li>
              ))}
            </ul>
            {!hits.length && <p className="mid dim" style={{ padding: 16 }}>{rows ? 'Nothing with that name.' : 'Loading the list.'}</p>}
          </Glass>
        )}
      </dialog>
    </>
  );
}
