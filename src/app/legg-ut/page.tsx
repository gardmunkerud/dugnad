'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore, OVERDRAFT } from '@/lib/store';
import { ME, CATEGORIES } from '@/lib/seed';
import { ModeSwitch } from '@/components/Nav';
import { LEVEL, hrs, nok } from '@/lib/format';
import type { Level } from '@/lib/types';

export default function Post() {
  const st = useStore();
  const router = useRouter();
  const [f, setF] = useState({ category: 'Hage', title: '', description: '', hours: 2, priceNok: 400, when: '2026-12-20', area: 'Sandnes', level: 'apen' as Level });
  const [err, setErr] = useState('');
  const set = (k: string, v: string | number) => setF((x) => ({ ...x, [k]: v }));
  const bal = st.balance(ME);
  const after = bal - f.hours;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.title.trim()) return setErr('Gi oppdraget en tittel.');
    const r = st.postTask({ ...f, mode: st.mode, priceNok: st.mode === 'jobb' ? f.priceNok : undefined });
    if (!r.ok) return setErr(r.error!);
    router.push(`/oppdrag?id=${r.id}`);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-4 text-center">
        <ModeSwitch />
        <h1>Legg ut et oppdrag</h1>
        <p className="hero-sub">{st.mode === 'timer' ? 'Betal med timer fra din saldo. Timene sperres til jobben er bekreftet.' : 'Betal i kroner. Hjelperen får vanlig lønn med skattetrekk.'}</p>
      </div>
      <form onSubmit={submit} className="card space-y-5">
        <label className="block space-y-1.5"><span className="label">Hva trenger du hjelp til?</span>
          <input className="field" value={f.title} onChange={(e) => set('title', e.target.value)} placeholder="F.eks. «Skifte vinterdekk på to biler»" /></label>
        <label className="block space-y-1.5"><span className="label">Beskrivelse</span>
          <textarea className="field min-h-24" value={f.description} onChange={(e) => set('description', e.target.value)} placeholder="Hva skal gjøres, hvilket utstyr finnes, spesielle hensyn …" /></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-1.5"><span className="label">Kategori</span>
            <select className="field" value={f.category} onChange={(e) => set('category', e.target.value)}>{CATEGORIES.slice(1).map((c) => <option key={c}>{c}</option>)}</select></label>
          <label className="block space-y-1.5"><span className="label">Sted</span>
            <input className="field" value={f.area} onChange={(e) => set('area', e.target.value)} /></label>
          <label className="block space-y-1.5"><span className="label">Dato</span>
            <input type="date" className="field" value={f.when} onChange={(e) => set('when', e.target.value)} /></label>
          <label className="block space-y-1.5"><span className="label">Estimert tid (timer)</span>
            <input type="number" min={0.5} step={0.5} className="field num" value={f.hours} onChange={(e) => set('hours', +e.target.value)} /></label>
          {st.mode === 'jobb' && <label className="block space-y-1.5"><span className="label">Timepris (kr)</span>
            <input type="number" min={200} step={50} className="field num" value={f.priceNok} onChange={(e) => set('priceNok', +e.target.value)} /></label>}
        </div>
        <fieldset className="space-y-2">
          <legend className="label mb-1.5">Krav til hjelperen</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {(Object.keys(LEVEL) as Level[]).map((l) => (
              <button type="button" key={l} onClick={() => set('level', l)} className={`rounded-xl border p-3 text-left text-sm ${f.level === l ? 'border-accent bg-[var(--accent-soft)]' : 'border-line'}`}>
                <div className="font-semibold">{LEVEL[l].label}</div><div className="note">{LEVEL[l].hint}</div>
              </button>
            ))}
          </div>
          {f.category === 'Elektro' && <p className="note text-warn">Elektrisk installasjon må utføres av et registrert elektroforetak. Privatpersoner kan bare få råd og hjelp med enkle oppgaver (bytte lyspære, sikring o.l.).</p>}
        </fieldset>

        <div className="rounded-xl bg-surface-2 p-4 text-sm">
          {st.mode === 'timer'
            ? <div className="flex flex-wrap justify-between gap-2"><span>Saldo nå <b className="num">{hrs(bal)}</b></span><span>Sperres <b className="num">{hrs(f.hours)}</b></span><span className={after < 0 ? 'text-warn' : ''}>Etterpå <b className="num">{hrs(after)}</b></span></div>
            : <div className="flex flex-wrap justify-between gap-2"><span>Lønn {nok(f.priceNok * f.hours)}</span><span>Arbeidsgiveravgift og gebyr ca. {nok(f.priceNok * f.hours * 0.2)}</span><b>Totalt ca. {nok(f.priceNok * f.hours * 1.2)}</b></div>}
          {st.mode === 'timer' && after < 0 && <p className="note mt-2">Du kan gå inntil {OVERDRAFT} timer i minus. Det betaler du tilbake ved å hjelpe andre.</p>}
        </div>
        {err && <p className="text-sm text-neg">{err}</p>}
        <button className="btn w-full">Legg ut {st.mode === 'timer' ? 'og sperr timer' : 'jobben'}</button>
      </form>
    </div>
  );
}
