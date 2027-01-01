'use client';

import { useEffect, useRef, useState } from 'react';
import { COLOURS, PALETTE_IDS } from '@/lib/glass/palette';
import { setLook, useLook } from '@/lib/theme';
import { Glass } from './glass/Glass';
import { Icon } from './art';

/** Ten drops, one choice. */
export function Swatches({ label = 'Pick your colour' }: { label?: string }) {
  const { palette, resolved, ready } = useLook();
  return (
    <div className="swatches" role="radiogroup" aria-label={label}>
      {PALETTE_IDS.map((id) => {
        const [l, c, h] = COLOURS[id][resolved];
        return (
          <button key={id} type="button" className="swatch tap" role="radio" aria-checked={ready && palette === id} aria-label={COLOURS[id].name} title={COLOURS[id].name} onClick={() => setLook({ palette: id })}>
            <span style={{ background: `oklch(${l} ${c} ${h})` }} />
          </button>
        );
      })}
    </div>
  );
}

export function LookChoices() {
  const { mode, engine, ready } = useLook();
  return (
    <>
      <div className="seg" data-glass="thin" data-glass-mode="css" role="group" aria-label="Background">
        <button type="button" aria-pressed={ready && engine === 'liquid'} onClick={() => setLook({ engine: 'liquid' })}>Liquid</button>
        <button type="button" aria-pressed={ready && engine === 'static'} onClick={() => setLook({ engine: 'static' })}>Static</button>
      </div>
      <div className="seg" data-glass="thin" data-glass-mode="css" role="group" aria-label="Light or dark">
        {([['light', 'Light', 'sun'], ['dark', 'Dark', 'moon'], ['system', 'Auto', 'auto']] as const).map(([id, name, icon]) => (
          <button key={id} type="button" aria-pressed={ready && mode === id} onClick={() => setLook({ mode: id })}><Icon name={icon} size={18} />{name}</button>
        ))}
      </div>
    </>
  );
}

export function LookMenu() {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); box.current?.querySelector('button')?.focus(); } };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc); };
  }, [open]);
  return (
    <div className="popwrap" ref={box}>
      <button type="button" className="icon" aria-label="Colour and look" aria-expanded={open} onClick={() => setOpen(!open)}><span className="dropicon" /></button>
      {open && (
        <Glass kind="thick" floats className="pop" role="dialog" aria-label="Colour and look">
          <strong className="h3">Pick your colour</strong>
          <Swatches />
          <LookChoices />
        </Glass>
      )}
    </div>
  );
}
