import type { Metadata } from 'next';
import { Home } from '@/components/Home';
import { TOTALS } from '@/lib/catalog';

export const metadata: Metadata = { title: 'Home', description: 'Your quests, your streak and the next problem to solve.' };
export default function Page() { return <Home totals={TOTALS} />; }
