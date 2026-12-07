'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/lib/store';
import { ME, CATEGORIES } from '@/lib/seed';
import { ModeSwitch } from '@/components/Nav';
import { TaskCard } from '@/components/TaskCard';
import { hrs, nok } from '@/lib/format';

export default function Discover() {
  const { mode, tasks, balance, payouts } = useStore();
  const [cat, setCat] = useState('Alle');
  const list = tasks.filter((t) => t.mode === mode && t.status === 'open' && t.requesterId !== ME && (cat === 'Alle' || t.category === cat));
  const cats = CATEGORIES.filter((c) => c === 'Alle' || tasks.some((t) => t.mode === mode && t.status === 'open' && t.category === c));
  const earned = payouts.reduce((a, p) => a + p.gross, 0);

  return (
    <div className="space-y-8">
      <section className="flex flex-col items-center gap-5 pt-2 text-center">
        <ModeSwitch />
        <h1 className="max-w-3xl">{mode === 'timer' ? 'Gi en time. Få en time.' : 'Ekstrajobber for folk med ledig tid.'}</h1>
        <p className="hero-sub max-w-2xl">
          {mode === 'timer'
            ? 'I tidsbanken er alle timer like mye verdt. Hjelp naboen med hagen, og bruk timen senere på en snekker, leksehjelp eller juridisk råd.'
            : 'Bedrifter, kommuner og privatpersoner legger ut betalte oppdrag. Du får vanlig lønn med skattetrekk – perfekt i friperioden.'}
        </p>
        <Link href="/lommebok" className="tag status !text-[14px] !px-4 !py-1.5">
          {mode === 'timer' ? <>Din saldo: <b className="num">{hrs(balance(ME))}</b></> : <>Tjent i år: <b className="num">{nok(earned)}</b></>}
        </Link>
      </section>

      <div className="noscroll -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:flex-wrap md:justify-center md:px-0">
        {cats.map((c) => <button key={c} className={`chip ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>{c}</button>)}
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((t) => <TaskCard key={t.id} t={t} />)}
        {!list.length && <div className="card col-span-full text-center text-muted">Ingen åpne oppdrag i denne kategorien akkurat nå.</div>}
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {(mode === 'timer'
          ? [['1 time = 1 time', 'En time maling er like mye verdt som en time advokathjelp. Timer kan ikke tas ut i penger.'], ['Sperret til begge bekrefter', 'Timene låses når oppdraget bookes, og flyttes først når begge har bekreftet.'], ['Ingen timer lages fra løse luften', 'Hver time som kommer inn på én konto, går ut av en annen. Summen er alltid null.']]
          : [['Ordinær lønn', 'Utbetales med forskuddstrekk og rapporteres i a-meldingen. Ingen svart arbeid.'], ['Riktig kompetanse', 'Autoriserte oppdrag krever kontroll mot offentlige registre før du kan melde deg på.'], ['Betaling sikret', 'Oppdragsgiver betaler inn før jobben starter. Pengene utbetales når timene er bekreftet.']]
        ).map(([h, b]) => (
          <div key={h} className="card"><div className="card-title !text-[17px]">{h}</div><p className="mt-1 text-sm text-muted">{b}</p></div>
        ))}
      </section>
    </div>
  );
}
