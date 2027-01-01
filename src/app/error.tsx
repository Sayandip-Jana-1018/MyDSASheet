'use client';

import { Boond } from '@/components/art';

export default function Problem({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <div className="page"><section className="mid" style={{ paddingTop: 40 }}><div style={{ width: 120 }}><Boond /></div><h1 className="h1">Something broke here</h1><p className="lead">Your progress is safe in this browser. Try once more.</p><button type="button" className="btn big" onClick={reset}>Try again</button></section></div>;
}
