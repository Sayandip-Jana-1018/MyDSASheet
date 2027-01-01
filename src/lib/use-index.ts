'use client';

import { useEffect, useState } from 'react';
import type { Row } from './ids';

/** The whole problem list, loaded once and only where it is needed (search, the list, picking the next problem). */
let rows: Row[] | null = null;
let loading: Promise<Row[]> | null = null;
export const loadIndex = () => (rows ? Promise.resolve(rows) : (loading ??= fetch('/problems.json').then((r) => { if (!r.ok) throw new Error('list'); return r.json() as Promise<Row[]>; }).then((r) => (rows = r)).catch((e) => { loading = null; throw e; })));
export function useIndex(when = true): Row[] | null {
  const [value, setValue] = useState(rows);
  useEffect(() => { if (when && !value) { let on = true; loadIndex().then((r) => on && setValue(r), () => undefined); return () => { on = false; }; } }, [when, value]);
  return value;
}
