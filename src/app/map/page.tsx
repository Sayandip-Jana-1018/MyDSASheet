import type { Metadata } from 'next';
import { Suspense } from 'react';
import { MapView } from '@/components/MapView';
import { TOTALS } from '@/lib/catalog';

export const metadata: Metadata = { title: 'Map', description: 'Ten parts and 55 chapters, from your first array to segment trees. Nothing is locked.' };
export default function Page() { return <Suspense><MapView totals={TOTALS} /></Suspense>; }
