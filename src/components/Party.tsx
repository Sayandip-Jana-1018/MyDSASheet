'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { BADGES } from '@/lib/rules';
import { onGain, type Gain } from '@/lib/store';
import { Boond, Icon, type IconName } from './art';
import { Glass } from './glass/Glass';
import { Letters } from './wow/Headline';
import { RollTo } from './wow/Odometer';
import { sparks } from './wow/spark';
import { getGlassEngine } from '@/lib/glass/runtime';

/** Drops around the middle, the same every time so nothing depends on chance while rendering. */
const BITS = Array.from({ length: 26 }, (_, i) => {
  const a = (i / 26) * Math.PI * 2, r = 27 + ((i * 11) % 7) * 3, size = 12 + ((i * 17) % 9) * 3.5;
  return { left: 50 + Math.cos(a) * r * 1.05, top: 50 + Math.sin(a) * r, size, delay: (i % 7) * 0.05, tone: ['--m1', '--m2', '--m3'][i % 3], x: -Math.cos(a) * r * 6, y: -Math.sin(a) * r * 6 };
});

/** A small note for everyday XP, a full screen for levels, badges and bosses. */
export function Party() {
  const [toast, setToast] = useState<Gain | null>(null);
  const [big, setBig] = useState<Gain | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const back = useRef<Element | null>(null);
  useEffect(() => onGain((g) => {
    if (g.big) { back.current = document.activeElement; setBig((old) => (old ? { ...g, xp: old.xp + g.xp, badges: [...new Set([...old.badges, ...g.badges])], levelUp: g.levelUp ?? old.levelUp } : g)); }
    else { setToast((old) => (old ? { ...g, xp: old.xp + g.xp } : g)); sparks(); }
  }), []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 2600); return () => clearTimeout(t); }, [toast]);
  const close = () => { setBig(null); (back.current as HTMLElement | null)?.focus?.(); };
  useEffect(() => {
    if (!big) return;
    button.current?.focus({ preventScroll: true });
    // The page steps back and the party happens inside the liquid itself.
    document.documentElement.setAttribute('data-moment', '');
    getGlassEngine()?.surge(2.4, innerWidth / 2, innerHeight / 2);
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); if (e.key === 'Tab') { e.preventDefault(); button.current?.focus(); } };
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('keydown', key); document.documentElement.removeAttribute('data-moment'); };
  }, [big]);
  const badges = BADGES.filter((b) => big?.badges.includes(b.id));
  const title = big?.levelUp ? `Level ${big.levelUp}!` : big?.title ?? '';
  return (
    <>
      <div aria-live="polite">{toast && !big && <Glass kind="thick" floats className="toast" key={toast.xp}><span>{toast.title}</span><span className="chip num">+{toast.xp} XP</span></Glass>}</div>
      {big && (
        <div className="party" role="dialog" aria-modal="true" aria-label={big.levelUp ? `Level ${big.levelUp}` : big.title}>
          {BITS.map((b, i) => <span key={i} aria-hidden="true" className="bit" style={{ left: `${b.left}%`, top: `${b.top}%`, width: b.size, height: b.size, background: `var(${b.tone})`, animationDelay: `${b.delay}s`, '--x': `${b.x}px`, '--y': `${b.y}px` } as CSSProperties} />)}
          <div className="mid">
            {badges.length ? <div className="row">{badges.slice(0, 3).map((b) => <span key={b.id} className="medal"><Icon name={b.icon as IconName} size={50} width={2.4} /></span>)}</div> : <div className="bob" style={{ width: 150 }}><Boond happy /></div>}
            <h2 className="h1"><span className="sr">{title}</span><span aria-hidden="true"><Letters key={title} text={title} /></span></h2>
            {badges.length > 0 && <p style={{ fontSize: '1.15rem', fontWeight: 650 }}>New {badges.length > 1 ? 'badges' : 'badge'}: {badges.map((b) => b.name).join(', ')}</p>}
            {big.xp > 0 && <p className="num" style={{ fontSize: '1.3rem', fontWeight: 800 }}>+<RollTo from={0} to={big.xp} wait={250} /> XP</p>}
            <button ref={button} type="button" className="btn big" onClick={close}>Keep flowing</button>
          </div>
        </div>
      )}
    </>
  );
}
