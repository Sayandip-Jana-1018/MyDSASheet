import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Sheet } from '@/components/Sheet';

export const metadata: Metadata = { title: 'The whole list', description: 'Every problem in one list. Filter by ring, level, platform, part or what you have left.' };
export default function Page() { return <Suspense><Sheet /></Suspense>; }
