import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Icon } from '@/components/art';
import { ChapterHead, ChapterRead } from '@/components/ChapterHead';
import { ProblemList } from '@/components/ProblemList';
import { rowsOf } from '@/lib/catalog';
import { chapterBySlug, chapterNo, CHAPTERS, partById } from '@/lib/chapters';
import { RINGS } from '@/lib/ids';

type Props = { params: Promise<{ chapter: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => CHAPTERS.map((c) => ({ chapter: c.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = chapterBySlug.get((await params).chapter);
  return c ? { title: c.name, description: `${c.name}: how to recognise it, the template in four languages, and problems from easy to hard.`, alternates: { canonical: `/map/${c.slug}` } } : {};
}

export default async function Page({ params }: Props) {
  const c = chapterBySlug.get((await params).chapter);
  if (!c) notFound();
  const rows = rowsOf(c.id), main = rows.filter((r) => !r.d), ladder = rows.filter((r) => r.d).sort((a, b) => a.d! - b.d!);
  const at = CHAPTERS.indexOf(c), before = CHAPTERS[at - 1], after = CHAPTERS[at + 1], part = partById.get(c.part)!;
  return (
    <div className="page" style={{ gap: 28 }}>
      <section className="mid" style={{ gap: 12 }}>
        <Link href={`/map?part=${part.id}`} className="chip">{part.name}{chapterNo(c.id) && `, chapter ${chapterNo(c.id)}`}</Link>
        <h1 className="h1">{c.name}</h1>
        <ChapterHead chapter={c.id} totals={Object.fromEntries(RINGS.map((r) => [r.id, main.filter((p) => p.r <= r.id).length]))} />
      </section>
      {main.length === 0 && ladder.length === 0 && <ChapterRead chapter={c.id} />}
      {RINGS.map((r) => {
        const list = main.filter((p) => p.r === r.id);
        return list.length > 0 && (
          <section key={r.id} className="stack">
            <div className="mid" style={{ gap: 2 }}><h2 className="h2">{r.name}</h2><p className="dim">{r.line}</p></div>
            <div className="card read flush" data-glass="thick"><ProblemList rows={list} label={`${r.name} problems`} /></div>
          </section>
        );
      })}
      {ladder.length > 0 && (
        <section className="stack">
          <div className="mid" style={{ gap: 2 }}><h2 className="h2">Contest ladder</h2><p className="dim">The same idea on Codeforces and AtCoder, from easy to hard.</p></div>
          <div className="card read flush" data-glass="thick"><ProblemList rows={ladder} label="Contest problems" /></div>
        </section>
      )}
      <nav className="row" aria-label="Chapters" style={{ justifyContent: 'space-between' }}>
        {before ? <Link href={`/map/${before.slug}`} className="btn small quiet"><Icon name="left" size={18} />{before.name}</Link> : <span />}
        {after ? <Link href={`/map/${after.slug}`} className="btn small quiet">{after.name}<Icon name="right" size={18} /></Link> : <span />}
      </nav>
    </div>
  );
}
