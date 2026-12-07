'use client';
import Link from 'next/link';
import { useStore } from '@/lib/store';
import { ME } from '@/lib/seed';
import { TaskCard } from '@/components/TaskCard';
import type { Task } from '@/lib/types';

export default function Mine() {
  const { tasks, reset } = useStore();
  const helping = tasks.filter((t) => t.helperId === ME || t.applicants?.includes(ME));
  const asked = tasks.filter((t) => t.requesterId === ME);
  const active = (l: Task[]) => l.filter((t) => t.status !== 'confirmed');
  const done = [...helping, ...asked].filter((t) => t.status === 'confirmed');

  const Section = ({ title, list, empty }: { title: string; list: Task[]; empty: React.ReactNode }) => (
    <section className="space-y-3">
      <h2 className="card-title">{title} <span className="text-muted num">{list.length}</span></h2>
      {list.length
        ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map((t) => <TaskCard key={t.id} t={t} showStatus />)}</div>
        : <div className="card text-sm text-muted">{empty}</div>}
    </section>
  );

  return (
    <div className="space-y-8">
      <div><h1>Mine oppdrag</h1><p className="hero-sub mt-2">Både timer og jobber, der du hjelper og der du får hjelp.</p></div>
      <Section title="Jeg hjelper" list={active(helping)} empty={<>Ingen aktive. <Link href="/">Finn et oppdrag</Link></>} />
      <Section title="Jeg har bedt om hjelp" list={active(asked)} empty={<>Ingen aktive. <Link href="/legg-ut">Legg ut et oppdrag</Link></>} />
      <Section title="Fullført" list={done} empty="Ingen fullførte ennå." />
      <button className="btn-ghost !text-[13px]" onClick={reset}>Tilbakestill demoen</button>
    </div>
  );
}
