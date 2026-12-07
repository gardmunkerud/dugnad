'use client';
import { useStore } from '@/lib/store';
import { ME, USERS } from '@/lib/seed';
import { LEVEL } from '@/lib/format';
import { LevelTag } from '@/components/TaskCard';
import { Avatar } from '@/app/oppdrag/TaskDetail';

export default function Profile() {
  const { available, setAvailable } = useStore();
  const me = USERS.find((u) => u.id === ME)!;
  // 8 weeks from Monday 30 Nov 2026; on shift 30 Nov–9 Dec, then 4 weeks off
  const start = new Date('2026-11-30T12:00:00');
  const weeks = Array.from({ length: 8 }, (_, i) => { const d = new Date(start); d.setDate(d.getDate() + i * 7); return d; });
  const off = (d: Date) => d >= new Date('2026-12-07T12:00:00') && d < new Date('2027-01-11T12:00:00');

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="card flex flex-col items-center gap-3 text-center sm:flex-row sm:text-left">
        <Avatar name={me.name} size={72} />
        <div className="flex-1">
          <h1 className="!text-[32px]">{me.name}</h1>
          <p className="text-sm text-muted">{me.area} · ★ {me.rating.toFixed(1)} · {me.done} fullførte oppdrag</p>
          <div className="mt-2 flex flex-wrap justify-center gap-2 sm:justify-start">
            <span className="tag timer">✓ BankID</span><span className="tag">✓ Telefon</span><span className="tag">✓ Politiattest (barn og eldre)</span>
          </div>
        </div>
      </div>

      <div className="card space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div><div className="card-title">Tilgjengelighet</div><div className="text-sm text-muted">{me.rotation!.pattern}. Vi viser deg oppdrag bare når du er hjemme.</div></div>
          <button role="switch" aria-checked={available} onClick={() => setAvailable(!available)} className={`relative h-8 w-14 shrink-0 rounded-full transition ${available ? 'bg-accent' : 'bg-surface-2'}`}>
            <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${available ? 'left-7' : 'left-1'}`} />
          </button>
        </div>
        <div className="grid grid-cols-8 gap-1.5">
          {weeks.map((w) => (
            <div key={w.toISOString()} className="space-y-1 text-center">
              <div className={`h-10 rounded-lg ${off(w) && available ? 'bg-accent' : 'bg-surface-2'}`} />
              <div className="note num">{w.toLocaleDateString('nb-NO', { day: 'numeric', month: 'short' }).replace('.', '')}</div>
            </div>
          ))}
        </div>
        <p className="note">Farget = ledig (friperiode). Grå = på jobb offshore.</p>
      </div>

      <div className="card">
        <div className="card-title mb-1">Kompetanse</div>
        <p className="mb-2 text-sm text-muted">Nivået bestemmer hvilke oppdrag du kan melde deg på.</p>
        {me.skills.map((s) => (
          <div key={s.name} className="row">
            <div className="min-w-0"><div className="text-[15px]">{s.name}</div><div className="note">{s.proof ?? LEVEL[s.level].hint}</div></div>
            <LevelTag level={s.level} />
          </div>
        ))}
        <button className="btn-ghost mt-3 !text-[13px]">+ Legg til kompetanse</button>
      </div>

      <div className="card space-y-2">
        <div className="card-title">Siste omtaler</div>
        {[['Anne Haugland', 'Mari bar alle bokhyllene og hjalp meg å skru dem opp. Supert!'], ['Havbris Energi AS', 'Grundig og rask gjennomgang av PSV-dokumentasjonen. Bruker henne gjerne igjen.']].map(([n, q]) => (
          <blockquote key={n} className="rounded-xl bg-surface-2 p-3 text-sm"><p>«{q}»</p><footer className="note mt-1">★★★★★ · {n}</footer></blockquote>
        ))}
      </div>
    </div>
  );
}
