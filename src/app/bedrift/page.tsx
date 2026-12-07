'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore, sumBalance } from '@/lib/store';
import { nok } from '@/lib/format';

const CO = 'havbris';
const CO_NAME = 'Havbris Energi AS';
const PRICE = 450; // NOK per donated hour

export default function Company() {
  const st = useStore();
  const router = useRouter();
  const [buy, setBuy] = useState(50);
  const [j, setJ] = useState({ title: 'Kontroll av brannslukkere på kontoret', hours: 6, priceNok: 500, level: 'apen' as const });
  const fund = sumBalance(st.ledger, `fond:${CO_NAME}`);
  const open = st.tasks.filter((t) => t.requesterId === CO && t.status !== 'confirmed');

  const post = () => {
    const r = st.postTask({ mode: 'jobb', category: 'Ingeniør', title: j.title, description: 'Lagt ut fra bedriftsportalen.', hours: j.hours, priceNok: j.priceNok, when: '2026-12-21', area: 'Stavanger', level: j.level, requesterId: CO });
    if (r.ok) { st.setMode('jobb'); router.push(`/oppdrag?id=${r.id}`); }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3 text-center">
        <span className="tag jobb">For bedrifter og kommuner</span>
        <h1>Hent inn kompetanse. Gi tilbake.</h1>
        <p className="hero-sub mx-auto max-w-2xl">Tusenvis av rotasjonsarbeidere, pensjonister og andre har ledig kapasitet. Legg ut betalte oppdrag, eller kjøp dugnadstimer som går til folk i nærmiljøet.</p>
        <p className="note">Du ser portalen som <b>{CO_NAME}</b> (demo).</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="card space-y-4">
          <div><span className="tag jobb">Dugnadsjobber</span><div className="card-title mt-2">Legg ut et betalt oppdrag</div></div>
          <input className="field" value={j.title} onChange={(e) => setJ({ ...j, title: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1"><span className="label">Timer</span><input type="number" className="field num" value={j.hours} onChange={(e) => setJ({ ...j, hours: +e.target.value })} /></label>
            <label className="space-y-1"><span className="label">Timepris</span><input type="number" className="field num" value={j.priceNok} onChange={(e) => setJ({ ...j, priceNok: +e.target.value })} /></label>
          </div>
          <p className="text-sm text-muted">Faktureres {nok(j.hours * j.priceNok * 1.2)} inkl. arbeidsgiveravgift og gebyr. Dugnad står for lønn, skattetrekk og yrkesskadeforsikring.</p>
          <button className="btn" style={{ background: 'var(--jobb)' }} onClick={post}>Legg ut jobben</button>
          {open.length > 0 && <p className="note">{open.length} oppdrag fra {CO_NAME} ligger ute nå.</p>}
        </div>

        <div className="card space-y-4">
          <div><span className="tag timer">Dugnadstimer</span><div className="card-title mt-2">Kjøp timer til dugnadsfond</div></div>
          <p className="text-sm text-muted">Timene går til folk som trenger hjelp, men ikke har timer selv – f.eks. eldre via kommunens hjemmetjeneste. Pengene går inn, aldri ut: ingen kan veksle timer til kroner.</p>
          <div className="flex items-center gap-3">
            <input type="range" min={10} max={500} step={10} value={buy} onChange={(e) => setBuy(+e.target.value)} className="flex-1 accent-[var(--timer)]" />
            <span className="kpi-v w-24 text-right">{buy} t</span>
          </div>
          <div className="flex items-center justify-between text-sm"><span className="text-muted">Pris ({nok(PRICE)}/t)</span><b className="num">{nok(buy * PRICE)}</b></div>
          <button className="btn" style={{ background: 'var(--timer)' }} onClick={() => st.buyHours(CO_NAME, buy)}>Kjøp {buy} timer</button>
          <div className="rounded-xl bg-surface-2 p-3 text-sm">Fondet til {CO_NAME}: <b className="num">{fund} timer</b> tilgjengelig</div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[['ESG-rapportering', 'Timer donert og oppdrag fullført vises i en årsrapport dere kan bruke i bærekraftsrapporten.'], ['Kontrollert kompetanse', 'Autoriserte oppdrag krever kontroll mot Helsepersonellregisteret, Advokatregisteret eller DSBs elvirksomhetsregister.'], ['Ingen ansettelse', 'Dugnad håndterer arbeidsgiveransvaret. Dere får én faktura per måned.']].map(([h, b]) => (
          <div key={h} className="card"><div className="card-title !text-[17px]">{h}</div><p className="mt-1 text-sm text-muted">{b}</p></div>
        ))}
      </div>
    </div>
  );
}
