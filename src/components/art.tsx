import type { CSSProperties, ReactNode } from 'react';
import type { PartId } from '@/lib/chapters';

/** One line icon set, all on a 24 grid. */
const PATHS = {
  plus: 'M12 5V19M5 12H19', again: 'M20 11A8 8 0 1 0 18 17M20 5V11H14', ask: 'M9 9A3 3 0 1 1 12 12.5V14M12 18V18.1', tick: 'M5 12.5L10 17.5L19 7', drop: 'M12 3C13 7 18.5 11 18.5 15.5A6.5 6.5 0 0 1 5.5 15.5C5.5 11 11 7 12 3Z',
  flame: 'M12 3C13 8 18 10 18 15A6 6 0 0 1 6 15C6 12 8 11 9 8C10.500 9 11 10.500 11 12', star: 'M12 3L14.600 9L21 9.600L16.200 13.800L17.600 20L12 16.700L6.400 20L7.800 13.800L3 9.600L9.400 9Z', cup: 'M7 4H17V10A5 5 0 0 1 7 10ZM12 15V20M8 20H16M7 6H4V8A3 3 0 0 0 7 11M17 6H20V8A3 3 0 0 1 17 11',
  eye: 'M2 12C5 6.500 8.500 5 12 5S19 6.500 22 12C19 17.500 15.500 19 12 19S5 17.500 2 12ZM12 9A3 3 0 1 0 12 15A3 3 0 0 0 12 9Z', stack: 'M12 3L21 8L12 13L3 8ZM3 12L12 17L21 12M3 16L12 21L21 16', wave: 'M2 9C5 5 8 5 12 9S19 13 22 9M2 16C5 12 8 12 12 16S19 20 22 16', bolt: 'M13 2L5 13H11L10 22L19 10H13Z', moon: 'M19 14A8 8 0 1 1 10 5A6.500 6.500 0 0 0 19 14Z', check: 'M4 4H20V20H4ZM8 12L11 15L16 9',
  home: 'M4 11L12 4L20 11V20H14V14H10V20H4Z', map: 'M5 19C5 15 12 16 12 12S19 9 19 5M5 19A1.500 1.500 0 1 0 5 19.100M19 5A1.500 1.500 0 1 0 19 5.100', target: 'M12 3A9 9 0 1 0 12 21A9 9 0 0 0 12 3ZM12 8A4 4 0 1 0 12 16A4 4 0 0 0 12 8Z', building: 'M5 21V4H15V21M15 9H19V21M3 21H21M9 8H11M9 12H11M9 16H11', user: 'M12 12A4 4 0 1 0 12 4A4 4 0 0 0 12 12ZM4 21C4 16 8 15 12 15S20 16 20 21',
  search: 'M11 4A7 7 0 1 0 11 18A7 7 0 0 0 11 4ZM16 16L21 21', sun: 'M12 8A4 4 0 1 0 12 16A4 4 0 0 0 12 8ZM12 2V4M12 20V22M2 12H4M20 12H22M5 5L6.500 6.500M17.500 17.500L19 19M19 5L17.500 6.500M6.500 17.500L5 19', auto: 'M12 3A9 9 0 1 0 12 21ZM12 3A9 9 0 0 1 12 21', link: 'M10 6H6V18H18V14M14 4H20V10M20 4L11 13', left: 'M15 5L8 12L15 19', right: 'M9 5L16 12L9 19', clock: 'M12 3A9 9 0 1 0 12 21A9 9 0 0 0 12 3ZM12 7V12L15 14', book: 'M4 5C7 4 10 4 12 6C14 4 17 4 20 5V19C17 18 14 18 12 20C10 18 7 18 4 19ZM12 6V20', note: 'M5 3H15L19 7V21H5ZM9 12H15M9 16H13', heart: 'M12 20C4 14 3 10 4.500 7.500C6.500 4.500 10.500 5 12 8C13.500 5 17.500 4.500 19.500 7.500C21 10 20 14 12 20Z', flag: 'M6 21V4H18L15 8.500L18 13H6', close: 'M6 6L18 18M18 6L6 18', lock: 'M6 11H18V20H6ZM8.500 11V8A3.500 3.500 0 0 1 15.500 8V11', calendar: 'M4 6H20V20H4ZM4 10H20M8 3V7M16 3V7', repo: 'M5 4H19V20H5ZM5 15H19M9 8H15', puzzle: 'M10 4A2 2 0 0 1 14 4V7H18V11A2 2 0 0 1 18 15V20H5V7H10Z', send: 'M4 12L20 4L14 20L11 13Z', list: 'M8 6H20M8 12H20M8 18H20M4 6H4.100M4 12H4.100M4 18H4.100', chat: 'M4 5H20V16H11L6 20V16H4Z', bulb: 'M9 18H15M10 21H14M12 3A6 6 0 0 0 8.500 14V15H15.500V14A6 6 0 0 0 12 3Z',
} as const;
export type IconName = keyof typeof PATHS;
export function Icon({ name, size = 22, width = 2.2 }: { name: IconName; size?: number; width?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round"><path d={PATHS[name]} /></svg>;
}

export function Flame({ size = 22 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={(size * 26) / 22} viewBox="0 0 22 26">
      <path d="M11 1C12 7 20 10 20 17A9 8.600 0 0 1 2 17C2 13 5 11 6 8C8 9 8 11 8 12C10 9 11 5 11 1Z" fill="var(--accent-500)" />
      <path d="M11 12C12 15 15 16 15 19A4 4.200 0 0 1 7 19C7 16 10 15 11 12Z" fill="var(--m1)" />
    </svg>
  );
}

/** Boond, the drop. Happy when something went well. */
export function Boond({ happy = false, size }: { happy?: boolean; size?: number }) {
  const ink = '#0a1c33';
  return (
    <svg viewBox="0 0 120 138" role="img" aria-label="Boond, the water drop" width={size ?? '100%'} height={size ? (size * 138) / 120 : undefined}>
      <defs><radialGradient id="boond" cx=".36" cy=".46" r=".8"><stop offset="0" stopColor="var(--m1)" /><stop offset=".55" stopColor="var(--m2)" /><stop offset="1" stopColor="var(--m3)" /></radialGradient></defs>
      <path d="M60 6C64 24 106 56 106 88A46 46 0 0 1 14 88C14 56 56 24 60 6Z" fill="url(#boond)" />
      <ellipse cx="38" cy="66" rx="8" ry="13" transform="rotate(28 38 66)" fill="#fff" opacity=".7" />
      <ellipse cx="33" cy="101" rx="8" ry="5" fill="#fff" opacity=".38" /><ellipse cx="87" cy="101" rx="8" ry="5" fill="#fff" opacity=".38" />
      {happy ? (
        <><g fill="none" stroke={ink} strokeWidth="5" strokeLinecap="round"><path d="M36 91Q43 81 50 91" /><path d="M70 91Q77 81 84 91" /></g><path d="M47 100Q60 124 73 100Z" fill={ink} /><path d="M54 110Q60 104 66 110Q60 117 54 110Z" fill="var(--m1)" /></>
      ) : (
        <><ellipse cx="44" cy="88" rx="6" ry="8" fill={ink} /><ellipse cx="76" cy="88" rx="6" ry="8" fill={ink} /><circle cx="46" cy="85" r="2.400" fill="#fff" /><circle cx="78" cy="85" r="2.400" fill="#fff" /><path d="M51 103Q60 112 69 103" fill="none" stroke={ink} strokeWidth="4.500" strokeLinecap="round" /></>
      )}
    </svg>
  );
}

export function Says({ children, happy, size = 84 }: { children: ReactNode; happy?: boolean; size?: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, maxWidth: 520 }}>
      <div className="bob" style={{ width: size, flex: 'none' }}><Boond happy={happy} /></div>
      <p data-glass="clear" style={{ padding: '12px 18px', borderRadius: '20px 20px 20px 4px', fontWeight: 650 }}>{children}</p>
    </div>
  );
}

/* The tree of ten drops: x, y, radius, and where the name sits. */
const AT: Record<PartId, { x: number; y: number; r: number; up?: PartId; tx: number; ty: number; a: 'start' | 'middle' | 'end'; label: string }> = {
  recognise: { x: 280, y: 44, r: 30, tx: 322, ty: 49, a: 'start', label: 'Recognise' },
  toolkit: { x: 150, y: 122, r: 27, up: 'recognise', tx: 190, ty: 127, a: 'start', label: 'Toolkit' },
  arrays: { x: 410, y: 122, r: 27, up: 'recognise', tx: 450, ty: 127, a: 'start', label: 'Arrays' },
  stacks: { x: 82, y: 206, r: 24, up: 'toolkit', tx: 48, ty: 211, a: 'end', label: 'Stacks' },
  trees: { x: 216, y: 206, r: 24, up: 'toolkit', tx: 252, ty: 211, a: 'start', label: 'Trees' },
  graphs: { x: 344, y: 206, r: 24, up: 'arrays', tx: 380, ty: 211, a: 'start', label: 'Graphs' },
  choices: { x: 478, y: 206, r: 24, up: 'arrays', tx: 512, ty: 211, a: 'start', label: 'Choices' },
  programs: { x: 44, y: 286, r: 20, up: 'stacks', tx: 44, ty: 328, a: 'middle', label: 'Programs' },
  hard: { x: 280, y: 286, r: 20, up: 'graphs', tx: 280, ty: 328, a: 'middle', label: 'Hard' },
  interviews: { x: 516, y: 286, r: 20, up: 'choices', tx: 516, ty: 328, a: 'middle', label: 'Interviews' },
};
const IDS = Object.keys(AT) as PartId[];

const VIEW = '-22 4 604 332';
/** Three waves side by side, sliding one wave's length for ever, so the liquid never stops moving. */
const wave = (x: number, r: number) => {
  const w = r * 1.5, h = r * 0.11;
  let d = `M${x - r - w} 0`;
  for (let i = 0; i < 4; i++) d += `q${w / 4} ${-h} ${w / 2} 0t${w / 2} 0`;
  return `${d}V${r * 2 + 6}H${x - r - w}Z`;
};

/** Ten joined drops that fill as the parts do. `fill` is 0 to 1 for each part. */
export function Tree({ fill }: { fill: Partial<Record<PartId, number>> }) {
  const level = (id: PartId) => `${Math.round((fill[id] ?? 0) * 100)}%`;
  return (
    <div className="treebox" role="img" aria-label={`Your progress as a tree of drops. ${IDS.map((id) => `${AT[id].label} ${level(id)}`).join(', ')}`}>
      {/* The joined shape is costly to draw and never moves, so it has a drawing of its own. */}
      <svg viewBox={VIEW} className="tree" aria-hidden="true">
        <defs><filter id="goo" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b" /><feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" /></filter></defs>
        <g filter="url(#goo)" opacity=".5" stroke="var(--accent-500)" fill="var(--accent-500)">
          {IDS.map((id) => { const { up, x, y } = AT[id]; return up && <path key={id} d={`M${AT[up].x} ${AT[up].y}L${x} ${y}`} strokeWidth="15" />; })}
          {IDS.map((id) => <circle key={id} cx={AT[id].x} cy={AT[id].y} r={AT[id].r + 2} stroke="none" />)}
        </g>
      </svg>
      <svg viewBox={VIEW} className="tree" aria-hidden="true">
        <defs>{IDS.map((id) => <clipPath key={id} id={`drop-${id}`}><circle cx={AT[id].x} cy={AT[id].y} r={AT[id].r} /></clipPath>)}</defs>
        {IDS.map((id, i) => {
          const { x, y, r, tx, ty, a, label } = AT[id], f = fill[id] ?? 0, top = y + r - f * 2 * r;
          return (
            <g key={id}>
              <g className="node" style={{ '--i': i } as CSSProperties}>
                <circle cx={x} cy={y} r={r} fill="var(--empty)" fillOpacity=".72" />
                <g clipPath={`url(#drop-${id})`}>
                  {f > 0 && <g fill="var(--accent-500)" style={{ transform: `translateY(${top}px)` }}>{f < 1 ? <path className="ripple" d={wave(x, r)} style={{ '--run': `${r * 1.5}px`, animationDuration: `${2.6 + (i % 4) * 0.5}s` } as CSSProperties} /> : <rect x={x - r} y="0" width={r * 2} height={r * 2} />}</g>}
                </g>
                <circle cx={x} cy={y} r={r} fill="none" stroke="rgba(255,255,255,.5)" strokeWidth="1.5" />
                <ellipse cx={x - r * 0.3} cy={y - r * 0.55} rx={r * 0.34} ry={r * 0.16} fill="#fff" opacity=".6" />
              </g>
              <text x={tx} y={ty} textAnchor={a} fill="var(--fg-primary)">{label}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
