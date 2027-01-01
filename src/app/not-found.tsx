import Link from 'next/link';
import { Boond } from '@/components/art';

export default function NotFound() {
  return <div className="page"><section className="mid" style={{ paddingTop: 40 }}><div className="bob" style={{ width: 120 }}><Boond /></div><h1 className="h1">This page dried up</h1><p className="lead">The address may have changed in the new site. The map has everything.</p><Link href="/map" className="btn big">Open the map</Link></section></div>;
}
