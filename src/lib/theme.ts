'use client';

import { useSyncExternalStore } from 'react';
import { DEFAULT_PALETTE, glassPalette, isPalette, type PaletteId } from '@/lib/glass/palette';
import { LOOK_KEY } from './theme-boot';
import { GLASS_STYLE_IDS, type GlassStyleId } from '@/lib/glass/styles';

/** How the site looks: one colour, light or dark, moving liquid or Static, and the kind of glass. */
export interface Look {
  palette: PaletteId;
  mode: 'light' | 'dark' | 'system';
  engine: 'liquid' | 'static';
  glass: GlassStyleId;
}
const DEFAULTS: Look = { palette: DEFAULT_PALETTE, mode: 'system', engine: 'liquid', glass: 'liquid' };


let look: Look | null = null;
let systemDark = true;
const listeners = new Set<() => void>();

export function cleanLook(raw: unknown): Look {
  const r = (raw ?? {}) as Partial<Look>;
  const calm = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return {
    palette: isPalette(r.palette) ? r.palette : DEFAULTS.palette,
    mode: r.mode === 'light' || r.mode === 'dark' ? r.mode : 'system',
    engine: r.engine === 'static' || r.engine === 'liquid' ? r.engine : calm ? 'static' : 'liquid',
    glass: (GLASS_STYLE_IDS as readonly string[]).includes(r.glass ?? '') ? (r.glass as GlassStyleId) : 'liquid',
  };
}

function read(): Look {
  if (look) return look;
  let raw: unknown = null;
  try { raw = JSON.parse(localStorage.getItem(LOOK_KEY) ?? 'null'); } catch { /* private mode: defaults */ }
  systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  look = cleanLook(raw);
  return look;
}

export const resolvedMode = (l: Look) => (l.mode === 'system' ? (systemDark ? 'dark' : 'light') : l.mode);

function applyLook(l: Look) {
  const root = document.documentElement;
  const mode = resolvedMode(l);
  root.setAttribute('data-theme', mode);
  root.setAttribute('data-palette', l.palette);
  root.setAttribute('data-glass-style', l.glass);
  root.setAttribute('data-engine', l.engine);
  root.style.colorScheme = mode;
  const [r, g, b] = glassPalette(l.palette, mode).a0.map((x) => Math.round(x * 255));
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', `rgb(${r}, ${g}, ${b})`));
}

export function setLook(change: Partial<Look>) {
  look = { ...read(), ...change };
  try { localStorage.setItem(LOOK_KEY, JSON.stringify(look)); } catch { /* still works for this visit */ }
  applyLook(look);
  listeners.forEach((f) => f());
}

function subscribe(f: () => void) {
  listeners.add(f);
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const again = () => { systemDark = media.matches; look = look && { ...look }; if (look) applyLook(look); listeners.forEach((x) => x()); };
  const other = (e: StorageEvent) => { if (e.key === LOOK_KEY) { look = null; applyLook(read()); listeners.forEach((x) => x()); } };
  media.addEventListener('change', again);
  window.addEventListener('storage', other);
  return () => { listeners.delete(f); media.removeEventListener('change', again); window.removeEventListener('storage', other); };
}

export function useLook() {
  const value = useSyncExternalStore(subscribe, read, () => DEFAULTS);
  const ready = useSyncExternalStore(() => () => undefined, () => true, () => false);
  return { ...value, ready, resolved: ready ? resolvedMode(value) : ('dark' as const) };
}
