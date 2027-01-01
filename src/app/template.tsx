import { ViewTransition, type ReactNode } from 'react';

/** Runs on every move between pages: the old page sinks away while the new one's parts rise in (styles/wow.css). */
export default function Template({ children }: { children: ReactNode }) {
  return <ViewTransition exit="page-out" enter="page-in" default="none"><div>{children}</div></ViewTransition>;
}
