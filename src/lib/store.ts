'use client';

import { useSyncExternalStore } from 'react';
import { derive, mergeRecords, type Records, type State } from './records.ts';
import { BADGES, dayOf, daysToFreeze } from './rules.ts';
import type { Level } from './ids.ts';

/** The person's progress in this browser. Guests live here entirely; an account syncs the same records. */
const KEY = 'sj-progress-1';
const DIRTY = 'sj-dirty-1';
const DEVICE = 'sj-device';

interface Snapshot { records: Records; state: State; ready: boolean }
const EMPTY: Snapshot = { records: {}, state: derive({}, 0), ready: false };
let snap: Snapshot = EMPTY;
let dirty = new Set<string>();
const listeners = new Set<() => void>();
/** Something to be happy about: shown by Party. */
export interface Gain { xp: number; title: string; badges: string[]; levelUp?: number; big?: boolean }
const gainListeners = new Set<(g: Gain) => void>();
const dirtyListeners = new Set<() => void>();

const load = (key: string) => { try { return JSON.parse(localStorage.getItem(key) ?? 'null'); } catch { return null; } };
const save = (key: string, value: unknown) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };

export function deviceId(): string {
  let id = null;
  try { id = localStorage.getItem(DEVICE); } catch { /* private mode */ }
  if (!id) { id = Math.random().toString(36).slice(2, 10); try { localStorage.setItem(DEVICE, id); } catch { /* fine */ } }
  return id;
}

function start() {
  if (snap.ready || typeof window === 'undefined') return;
  const records = (load(KEY) ?? {}) as Records;
  dirty = new Set((load(DIRTY) ?? []) as string[]);
  snap = { records, state: derive(records), ready: true };
  // A missed day is saved on its own, as long as there is a freeze left.
  const { active, frozen, freezes } = snap.state;
  if (active.size) { const gap = daysToFreeze(active, frozen, dayOf(), freezes); if (gap.length) put(Object.fromEntries(gap.map((d) => [`f:${d}`, 1])), false); }
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY) return;
    const theirs = (load(KEY) ?? {}) as Records;
    snap = { records: theirs, state: derive(theirs), ready: true };
    listeners.forEach((f) => f());
  });
}

function commit(records: Records) {
  snap = { records, state: derive(records), ready: true };
  save(KEY, records);
  listeners.forEach((f) => f());
}

/** Writes records now, and marks them for the account when there is one. */
export function put(values: Record<string, unknown>, mark = true) {
  start();
  const now = Date.now();
  const next = { ...snap.records };
  for (const [k, v] of Object.entries(values)) { next[k] = [v, Math.max(now, (next[k]?.[1] ?? 0) + 1)]; dirty.add(k); }
  save(DIRTY, [...dirty]);
  commit(next);
  if (mark) dirtyListeners.forEach((f) => f());
}

/** Records from the account or another device. */
export function takeIn(theirs: Records) {
  start();
  const { merged, changed } = mergeRecords(snap.records, theirs);
  if (changed.length) commit(merged);
  return changed.length;
}
export const pending = () => { start(); return [...dirty].filter((k) => snap.records[k]).map((k) => [k, ...snap.records[k]] as [string, unknown, number]); };
export const settled = (sent: [string, unknown, number][]) => { for (const [k, , at] of sent) if (snap.records[k]?.[1] === at) dirty.delete(k); save(DIRTY, [...dirty]); };
export const markAllPending = () => { start(); dirty = new Set(Object.keys(snap.records)); save(DIRTY, [...dirty]); };
export function wipe() { dirty = new Set(); try { localStorage.removeItem(KEY); localStorage.removeItem(DIRTY); } catch { /* fine */ } snap = { records: {}, state: derive({}), ready: true }; listeners.forEach((f) => f()); }
export const onPending = (f: () => void) => { dirtyListeners.add(f); return () => { dirtyListeners.delete(f); }; };
export const onGain = (f: (g: Gain) => void) => { gainListeners.add(f); return () => { gainListeners.delete(f); }; };

/** Runs a change and tells Party what it earned: XP, a new level, new badges. */
export function earn(values: Record<string, unknown>, title: string, big = false) {
  start();
  const before = snap.state;
  put(values);
  const after = snap.state;
  const xp = after.xp - before.xp;
  const badges = BADGES.filter((b) => !b.test(before) && b.test(after)).map((b) => b.id);
  const levelUp = after.level > before.level ? after.level : undefined;
  if (xp > 0 || badges.length) gainListeners.forEach((f) => f({ xp, title, badges, levelUp, big: big || !!levelUp || badges.length > 0 }));
}

export function solve(p: { id: string; l: Level; c: number; r: number }, extra: { v?: 1; h?: number; g?: string; t?: number } = {}) {
  start();
  const old = snap.state.solves.get(p.id);
  const { t = Date.now(), ...rest } = extra;
  const value = { ...(old ?? { t, l: p.l, c: p.c, r: p.r }), ...Object.fromEntries(Object.entries(rest).filter(([, v]) => v)) };
  earn({ [`s:${p.id}`]: value }, old ? 'Confirmed' : 'Solved');
}
export const unsolve = (id: string) => put({ [`s:${id}`]: null });
export const read = <T,>(key: string): T | null => { start(); return (snap.records[key]?.[0] as T) ?? null; };
export const getSnapshot = () => { start(); return snap; };

const subscribe = (f: () => void) => { start(); listeners.add(f); f(); return () => { listeners.delete(f); }; };
/** Everything about the person. `ready` is false on the server and for the first paint. */
export function useProgress(): Snapshot {
  return useSyncExternalStore(subscribe, () => snap, () => EMPTY);
}
