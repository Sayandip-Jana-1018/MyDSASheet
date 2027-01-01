import { getGlassEngine } from '@/lib/glass/runtime';
import { wantsCalm } from './hooks';

let last: { x: number; y: number; at: number } | null = null;

/** Where the person last touched, or the middle of what they are on when they use the keyboard. */
function spot(): { x: number; y: number } {
  if (last && performance.now() - last.at < 1200) return last;
  const box = document.activeElement?.getBoundingClientRect();
  return box && box.width && box.width < innerWidth * 0.9 ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : { x: innerWidth / 2, y: innerHeight / 2 };
}

/** Drops fly out of the spot, and a wave runs through the liquid from there. */
export function sparks(count = 14, power = 1.5) {
  if (wantsCalm()) return;
  const { x, y } = spot();
  getGlassEngine()?.surge(power, x, y);
  const host = document.createElement('div');
  host.className = 'sparks';
  host.setAttribute('aria-hidden', 'true');
  document.body.append(host);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + 0.4, far = 52 + ((i * 29) % 5) * 15, size = 7 + ((i * 13) % 4) * 3;
    const drop = document.createElement('span');
    drop.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px;background:var(${['--m1', '--m2', '--m3'][i % 3]})`;
    host.append(drop);
    const turn = `rotate(${(a * 180) / Math.PI + 135}deg)`;
    drop.animate([
      { transform: `translate(-50%,-50%) ${turn} scale(.2)`, opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(a) * far}px), calc(-50% + ${Math.sin(a) * far}px)) ${turn} scale(1)`, opacity: 1, offset: 0.55 },
      { transform: `translate(calc(-50% + ${Math.cos(a) * far * 1.15}px), calc(-50% + ${Math.sin(a) * far * 1.15 + 26}px)) ${turn} scale(0)`, opacity: 0 },
    ], { duration: 720 + (i % 4) * 70, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' });
  }
  setTimeout(() => host.remove(), 1100);
}

/** Remembers touches, and tells buttons and cards where the pointer is so their light can follow it. */
export function followPointer() {
  const down = (e: PointerEvent) => { last = { x: e.clientX, y: e.clientY, at: performance.now() }; };
  let due = 0;
  const move = (e: PointerEvent) => {
    if (due || e.pointerType === 'touch') return;
    due = requestAnimationFrame(() => {
      due = 0;
      const el = (e.target as Element | null)?.closest?.<HTMLElement>('.btn, .card');
      if (!el) return;
      const box = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - box.left}px`);
      el.style.setProperty('--my', `${e.clientY - box.top}px`);
    });
  };
  addEventListener('pointerdown', down, { passive: true, capture: true });
  addEventListener('pointermove', move, { passive: true });
  return () => { removeEventListener('pointerdown', down, { capture: true }); removeEventListener('pointermove', move); cancelAnimationFrame(due); };
}
