'use client';

import { useEffect, useId, useRef } from 'react';
import { wantsCalm } from './hooks';

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const STEP = 1 / 120;

/**
 * A drop of glass with real liquid in it: it pours to its level, swings back and settles, and
 * stirs when the page scrolls or a finger touches it. The three springs (level, tilt, curl)
 * follow the idea of React Bits' "Slosh Gauge" (David Haz); see THIRD_PARTY.md.
 */
export function Slosh({ value, label, sub, size = 150, name }: { value: number; label: string; sub?: string; size?: number; name: string }) {
  const id = useId();
  const front = useRef<SVGPathElement>(null), back = useRef<SVGPathElement>(null), clip = useRef<SVGPathElement>(null), root = useRef<HTMLDivElement>(null);
  const goal = useRef(value), wake = useRef<() => void>(() => undefined);
  useEffect(() => { goal.current = clamp(value, 0, 1); wake.current(); }, [value]);

  useEffect(() => {
    const s = { x: 0, v: 0, tilt: 0, tiltV: 0, curl: 0, curlV: 0, t: Math.random() * 9 };
    const calm = wantsCalm();
    let raf = 0, last = 0, visible = false, scroll = window.scrollY;
    const line = (swell: number, second: number) => {
      const y0 = 97 - s.x * 94, edge = clamp(Math.min(y0 - 3, 97 - y0) / 16, 0, 1);
      let d = 'M0 100';
      for (let i = 0; i <= 20; i++) {
        const u = (i / 20) * Math.PI;
        const y = y0 + edge * ((s.tilt * Math.cos(u) * 15 + s.curl * Math.cos(2 * u) * 9) * (second ? -0.55 : 1) + swell * (Math.sin(s.t * 1.7 + second + u * 1.6) * 1.5 + Math.sin(s.t * 2.6 - u * 2.4 + second) * 0.9));
        d += `L${i * 5} ${y.toFixed(2)}`;
      }
      return `${d}L100 100Z`;
    };
    const paint = () => {
      const d = line(calm ? 0 : 1, 0);
      front.current?.setAttribute('d', d);
      clip.current?.setAttribute('d', d);
      back.current?.setAttribute('d', line(calm ? 0 : 1, 2.2));
    };
    if (calm) { wake.current = () => { s.x = goal.current; paint(); }; wake.current(); return; }
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min((now - (last || now)) / 1000, 0.05);
      last = now;
      s.t += dt;
      const moved = window.scrollY - scroll;
      scroll = window.scrollY;
      s.tiltV += clamp(moved, -60, 60) * 0.05;
      for (let left = dt; left > 0; left -= STEP) {
        const h = Math.min(left, STEP);
        s.v += (58 * (goal.current - s.x) - 7.5 * s.v) * h;
        s.x += s.v * h;
        s.tiltV += (150 * (Math.tanh(s.v * 1.6) * 0.9 - s.tilt) - 5 * s.tiltV) * h;
        s.tilt += s.tiltV * h;
        s.curlV += (330 * (s.tiltV * 0.05 - s.curl) - 9 * s.curlV) * h;
        s.curl += s.curlV * h;
      }
      s.tilt = clamp(s.tilt, -1.2, 1.2);
      s.curl = clamp(s.curl, -0.9, 0.9);
      paint();
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; cancelAnimationFrame(raf); last = 0; if (visible) { scroll = window.scrollY; raf = requestAnimationFrame(tick); } });
    const el = root.current!;
    const stir = (e: PointerEvent) => { const box = el.getBoundingClientRect(); s.tiltV += (e.clientX < box.left + box.width / 2 ? 1 : -1) * 9; };
    paint();
    io.observe(el);
    el.addEventListener('pointerenter', stir);
    el.addEventListener('pointerdown', stir);
    return () => { cancelAnimationFrame(raf); io.disconnect(); el.removeEventListener('pointerenter', stir); el.removeEventListener('pointerdown', stir); };
  }, []);

  const words = (fill: string) => <g fill={fill} textAnchor="middle"><text x="50" y={sub ? 54 : 59} fontSize={label.length > 4 ? 20 : 27} fontWeight="800" letterSpacing="-.6">{label}</text>{sub && <text x="50" y="68" fontSize="9.5" fontWeight="700">{sub}</text>}</g>;
  return (
    <div ref={root} className="slosh" style={{ width: size, height: size }} role="progressbar" aria-label={name} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value * 100)} aria-valuetext={sub ? `${label} ${sub}` : label}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <defs>
          <clipPath id={`${id}c`}><circle cx="50" cy="50" r="46.500" /></clipPath>
          <clipPath id={`${id}w`}><path ref={clip} /></clipPath>
          <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop offset=".2" stopColor="var(--accent-500)" /><stop offset="1" stopColor="var(--m3)" /></linearGradient>
        </defs>
        <circle cx="50" cy="50" r="47" fill="var(--empty)" fillOpacity=".72" />
        <g clipPath={`url(#${id}c)`}><path ref={back} fill="var(--accent-500)" opacity=".42" /><path ref={front} fill={`url(#${id}g)`} /></g>
        {words('var(--fg-primary)')}
        <g clipPath={`url(#${id}w)`}>{words('var(--on-accent)')}</g>
        <circle cx="50" cy="50" r="47.500" fill="none" stroke="var(--glass-rim)" strokeWidth="1.600" />
        <path d="M17 36A37 37 0 0 1 37 15" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="4" strokeLinecap="round" /><circle cx="44.500" cy="12.400" r="1.900" fill="#fff" fillOpacity=".7" />
      </svg>
    </div>
  );
}
