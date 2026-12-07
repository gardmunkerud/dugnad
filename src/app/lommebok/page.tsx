'use client';
import Link from 'next/link';
import { useStore, nameOf, sumBalance, TAX_RATE, OVERDRAFT } from '@/lib/store';
import { ME } from '@/lib/seed';
import { ModeSwitch } from '@/components/Nav';
import { date, hrs, nok } from '@/lib/format';

export default function Wallet() {
  const { mode, ledger, tasks, payouts, balance } = useStore();
  const bal = balance(ME);
  // Hours I have locked in escrow for my own ongoing requests
  const locked = tasks.filter((t) => t.requesterId === ME && t.mode === 'timer').reduce((a, t) => a + Math.max(0, sumBalance(ledger, `escrow:${t.id}`)), 0);
  const mine = ledger.filter((l) => l.from === ME || l.to === ME);
  const earned = mine.filter((l) => l.to === ME).reduce((a, l) => a + l.hours, 0);
  const accounts = Array.from(new Set(ledger.flatMap((l) => [l.from, l.to])));
  const total = accounts.reduce((a, acc) => a + sumBalance(ledger, acc), 0);
  const gross = payouts.reduce((a, p) => a + p.gross, 0);
  const pending = payouts.filter((p) => p.status === 'pending').reduce((a, p) => a + p.gross, 0);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex justify-center"><ModeSwitch /></div>
      {mode === 'timer' ? (
        <>
          <section className="space-y-2 text-center">
            <div className="label">Din saldo i tidsbanken</div>
            <div className="hero-value">{bal.toLocaleString('nb-NO')}<span className="text-[0.4em] tracking-normal"> timer</span></div>
            <p className="hero-sub">Kan brukes på hjelp fra hvem som helst. Kan ikke tas ut i penger.</p>
          </section>
          <div className="grid grid-cols-3 gap-3">
            <div className="card"><div className="label">Sperret</div><div className="kpi-v">{hrs(locked)}</div><div className="note">i dine pågående oppdrag</div></div>
            <div className="card"><div className="label">Opptjent totalt</div><div className="kpi-v">{hrs(earned)}</div><div className="note">siden du ble med</div></div>
            <div className="card"><div className="label">Kredittgrense</div><div className="kpi-v">−{OVERDRAFT} t</div><div className="note">øker med gode omtaler</div></div>
          </div>
          <div className="card">
            <div className="card-title mb-2">Transaksjoner</div>
            {mine.map((l) => {
              const inn = l.to === ME;
              return (
                <div key={l.id} className="row">
                  <div className="min-w-0">
                    <div className="truncate text-[15px]">{l.note}</div>
                    <div className="note">{date(l.date)} · {inn ? `fra ${nameOf(l.from)}` : `til ${nameOf(l.to)}`}{l.taskId && <> · <Link href={`/oppdrag?id=${l.taskId}`}>oppdrag</Link></>}</div>
                  </div>
                  <div className={`num shrink-0 font-semibold ${inn ? 'text-timer' : ''}`}>{inn ? '+' : '−'}{hrs(l.hours)}</div>
                </div>
              );
            })}
          </div>
          <div className="card flex items-start gap-3 text-sm">
            <span className="tag timer shrink-0">{Math.abs(total) < 1e-9 ? '✓ I balanse' : '⚠ Avvik'}</span>
            <p className="text-muted">Dobbel bokføring: hver time som går inn på én konto, går ut av en annen. Summen av alle {accounts.length} kontoer i systemet er <b className="num">{total}</b>. Timer kan derfor ikke lages eller stjeles uten at det synes, og loggen kan ikke endres i etterkant.</p>
          </div>
        </>
      ) : (
        <>
          <section className="space-y-2 text-center">
            <div className="label">Tjent på Dugnadsjobber i 2026</div>
            <div className="hero-value">{nok(gross)}</div>
            <p className="hero-sub">Brutto. Etter forskuddstrekk ({Math.round(TAX_RATE * 100)} %, simulert): {nok(gross * (1 - TAX_RATE))}</p>
          </section>
          <div className="grid grid-cols-2 gap-3">
            <div className="card"><div className="label">Til utbetaling</div><div className="kpi-v">{nok(pending)}</div><div className="note">utbetales den 20. hver måned</div></div>
            <div className="card"><div className="label">Utbetalt</div><div className="kpi-v">{nok(gross - pending)}</div><div className="note">rapportert i a-meldingen</div></div>
          </div>
          <div className="card">
            <div className="card-title mb-2">Utbetalinger</div>
            {payouts.map((p) => {
              const t = tasks.find((x) => x.id === p.taskId);
              return (
                <div key={p.id} className="row">
                  <div className="min-w-0"><div className="truncate text-[15px]">{t?.title ?? 'Rigging av stillas (Vestbo Eiendom)'}</div><div className="note">{date(p.date)} · {t ? nameOf(t.requesterId) : 'Vestbo Eiendom AS'}</div></div>
                  <div className="shrink-0 text-right"><div className="num font-semibold">{nok(p.gross)}</div><span className={`tag ${p.status === 'paid' ? '' : 'status'}`}>{p.status === 'paid' ? 'Utbetalt' : 'Venter'}</span></div>
                </div>
              );
            })}
          </div>
          <div className="card space-y-2 text-sm text-muted">
            <p><b className="text-text">Mottar du uføretrygd eller AAP?</b> Lønn fra Dugnadsjobber er inntekt og kan redusere ytelsen over inntektsgrensen. Dugnadstimer er ikke inntekt i kroner. Sjekk med NAV.</p>
            <p>Dugnad er arbeidsgiver for jobbene (eller formidler for et bemanningsselskap), trekker skatt og betaler arbeidsgiveravgift.</p>
          </div>
        </>
      )}
    </div>
  );
}
