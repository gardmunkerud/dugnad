'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useStore, nameOf, TAX_RATE } from '@/lib/store';
import { ME, USERS } from '@/lib/seed';
import { LEVEL, STATUS, dateLong, hrs, nok } from '@/lib/format';
import { LevelTag } from '@/components/TaskCard';
import type { Status } from '@/lib/types';

const ORDER: Status[] = ['open', 'applied', 'accepted', 'checkedIn', 'awaitingConfirm', 'confirmed'];
const STEP_LABEL = ['Påmeldt', 'Booket', 'Innsjekket', 'Timer ført', 'Bekreftet'];

export default function TaskDetail() {
  const id = useSearchParams().get('id');
  const st = useStore();
  const t = st.tasks.find((x) => x.id === id);
  const [logged, setLogged] = useState<number | null>(null);
  const [scanning, setScanning] = useState(false);
  if (!t) return <div className="card">Fant ikke oppdraget. <Link href="/">Til oversikten</Link></div>;

  const me = USERS.find((u) => u.id === ME)!;
  const mine = t.requesterId === ME;
  const helping = t.helperId === ME || t.applicants?.includes(ME);
  const qualified = t.level === 'apen' || me.skills.some((s) => s.level === t.level || (t.level === 'fag' && s.level === 'autorisert'));
  const step = ORDER.indexOf(t.status);
  const h = logged ?? t.loggedHours ?? t.hours;
  const req = USERS.find((u) => u.id === t.requesterId);
  const other = mine ? t.helperId ?? t.applicants?.[0] : t.requesterId;
  const escrow = st.balance(`escrow:${t.id}`);

  const scan = () => { setScanning(true); setTimeout(() => { setScanning(false); st.checkIn(t.id); }, 1400); };

  return (
    <div className="acc mx-auto max-w-5xl space-y-3" style={{ ['--accent' as string]: `var(--${t.mode})` }}>
      <Link href="/" className="text-sm">‹ Tilbake</Link>
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <div className="space-y-5">
        <div className="card space-y-4">
          <div className="flex flex-wrap gap-2">
            <span className={`tag ${t.mode}`}>{t.mode === 'timer' ? 'Dugnadstimer' : 'Dugnadsjobb'} · {t.category}</span>
            <LevelTag level={t.level} />
            <span className={`tag ${t.status === 'disputed' ? 'neg' : 'status'}`}>{STATUS[t.status]}</span>
          </div>
          <h1 className="!text-[clamp(28px,4vw,40px)]">{t.title}</h1>
          <p className="text-text-2">{t.description}</p>
          <dl className="grid grid-cols-2 gap-4 border-t border-line pt-4 text-sm sm:grid-cols-4">
            <div><dt className="label">Når</dt><dd className="capitalize">{dateLong(t.when)}</dd></div>
            <div><dt className="label">Hvor</dt><dd>{t.area}</dd></div>
            <div><dt className="label">Estimert tid</dt><dd className="num">{hrs(t.hours)}</dd></div>
            <div><dt className="label">{t.mode === 'timer' ? 'Verdi' : 'Betaling'}</dt><dd className="num font-semibold">{t.mode === 'timer' ? hrs(t.hours) : `${nok((t.priceNok ?? 0) * t.hours)} (${nok(t.priceNok ?? 0)}/t)`}</dd></div>
          </dl>
        </div>

        {/* Status flow */}
        <div className="card space-y-4">
          <div className="card-title">Status</div>
          <div className="steps">{STEP_LABEL.map((l, i) => <div key={l} className={step > i ? 'done' : ''} title={l} />)}</div>
          <div className="grid grid-cols-5 gap-1 text-center text-[11px] text-muted">{STEP_LABEL.map((l) => <span key={l}>{l}</span>)}</div>

          {/* Helper side */}
          {!mine && t.status === 'open' && (
            <div className="space-y-2">
              {qualified
                ? <button className="btn w-full sm:w-auto" onClick={() => st.apply(t.id)}>Meld meg på</button>
                : <><button className="btn w-full sm:w-auto" disabled>Meld meg på</button><p className="note">Dette oppdraget krever nivå «{LEVEL[t.level].label}». {LEVEL[t.level].hint}</p></>}
              {t.mode === 'timer' && <p className="note">Når du blir booket, sperrer {nameOf(t.requesterId)} {hrs(t.hours)} som utbetales til deg når begge har bekreftet.</p>}
            </div>
          )}
          {!mine && helping && t.status === 'applied' && <p className="text-sm text-muted">Du er påmeldt. Venter på at {nameOf(t.requesterId)} godtar …</p>}
          {!mine && t.helperId === ME && t.status === 'accepted' && (
            <div className="space-y-2">
              <button className="btn w-full sm:w-auto" onClick={scan} disabled={scanning}>{scanning ? 'Skanner QR-kode …' : 'Sjekk inn (skann QR hos oppdragsgiver)'}</button>
              <p className="note">Innsjekk bekrefter at du faktisk er på stedet: QR-koden vises på oppdragsgivers telefon, og posisjonen lagres.</p>
            </div>
          )}

          {/* Requester side */}
          {mine && t.status === 'open' && <p className="text-sm text-muted">Venter på påmeldinger …{t.mode === 'timer' && ` ${hrs(escrow)} er sperret.`}</p>}
          {mine && t.status === 'applied' && (
            <div className="space-y-2">
              <p className="text-sm">{nameOf(t.applicants?.[0])} har meldt seg på.</p>
              <button className="btn" onClick={() => st.confirmApplicant(t.id)}>Godta {nameOf(t.applicants?.[0]).split(' ')[0]}</button>
            </div>
          )}
          {mine && t.status === 'accepted' && (
            <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
              <QR />
              <div className="space-y-2">
                <p className="text-sm">Vis denne koden til {nameOf(t.helperId)} når hen kommer.</p>
                <button className="btn-ghost" onClick={scan} disabled={scanning}>{scanning ? 'Venter på skanning …' : `Simuler at ${nameOf(t.helperId).split(' ')[0]} skanner`}</button>
              </div>
            </div>
          )}

          {/* Both sides: log hours */}
          {(t.helperId === ME || mine) && t.status === 'checkedIn' && (
            <div className="space-y-3">
              <p className="text-sm">Innsjekket kl. {new Date(t.checkInAt!).toLocaleTimeString('nb-NO', { hour: '2-digit', minute: '2-digit' })}. Hvor mange timer ble det?</p>
              <div className="flex items-center gap-3">
                <button className="chip" onClick={() => setLogged(Math.max(0.5, h - 0.5))}>−</button>
                <span className="kpi-v w-20 text-center">{h.toLocaleString("nb-NO")}</span>
                <button className="chip" onClick={() => setLogged(Math.min(t.hours * 2, h + 0.5))}>+</button>
                <span className="text-sm text-muted">timer</span>
              </div>
              {h > t.hours * 1.5 && <p className="note text-warn">Mer enn 50 % over estimatet. Den andre parten får et varsel og må bekrefte eksplisitt.</p>}
              <button className="btn" onClick={() => st.finish(t.id, h)}>Avslutt og send til bekreftelse</button>
            </div>
          )}
          {t.status === 'awaitingConfirm' && <p className="text-sm text-muted">{hrs(t.loggedHours ?? 0)} ført. Venter på bekreftelse fra {nameOf(other)} …</p>}
          {t.status === 'confirmed' && (
            <p className="text-sm">✓ Fullført og bekreftet av begge. {t.mode === 'timer' ? `${hrs(t.loggedHours ?? t.hours)} er overført${t.helperId === ME ? ' til deg' : ''}.` : `${nok((t.loggedHours ?? t.hours) * (t.priceNok ?? 0))} brutto, ca. ${nok((t.loggedHours ?? t.hours) * (t.priceNok ?? 0) * (1 - TAX_RATE))} etter skattetrekk.`} <Link href="/lommebok">Se lommeboken</Link></p>
          )}
          {t.status === 'disputed' && <p className="text-sm text-neg">Saken er til mekling. Timene/pengene holdes sperret til den er avgjort.</p>}
          {['checkedIn', 'awaitingConfirm'].includes(t.status) && (mine || t.helperId === ME) && (
            <button className="btn-ghost neg !text-[13px]" onClick={() => st.dispute(t.id)}>Noe gikk galt – meld uenighet</button>
          )}
        </div>
      </div>

      <aside className="space-y-5">
        <div className="card space-y-3">
          <div className="label">Oppdragsgiver</div>
          <div className="flex items-center gap-3">
            <Avatar name={nameOf(t.requesterId)} />
            <div>
              <div className="font-semibold leading-tight">{nameOf(t.requesterId)}</div>
              {req && <div className="text-[13px] text-muted">★ {req.rating.toFixed(1)} · {req.done} oppdrag · {req.area}</div>}
            </div>
          </div>
          {req?.bankId && <span className="tag">✓ BankID-verifisert{req.company ? ' · org.nr kontrollert' : ''}</span>}
        </div>
        <div className="card space-y-2 text-sm">
          <div className="label">Trygghet</div>
          {t.mode === 'timer'
            ? <><p>Timene sperres når oppdraget bookes og overføres først når begge har bekreftet.</p><p className="text-muted">{escrow > 0 ? <>Sperret nå: <b className="num">{hrs(escrow)}</b></> : t.status === 'confirmed' ? 'Timene er utbetalt.' : <>Sperres ved booking: <b className="num">{hrs(t.hours)}</b></>}</p></>
            : <><p>Oppdragsgiver betaler inn før start. Du får utbetalt som lønn med skattetrekk.</p><p className="text-muted">Yrkesskadeforsikring gjelder mens du er innsjekket.</p></>}
          <p className="text-muted">Nivå: <b>{LEVEL[t.level].label}</b> – {LEVEL[t.level].hint}</p>
        </div>
      </aside>
    </div>
    </div>
  );
}

export function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  const ini = name.split(/\s+/).filter((w) => /^[A-ZÆØÅ]/.test(w)).slice(0, 2).map((w) => w[0]).join('');
  return <div className="grid shrink-0 place-items-center rounded-full bg-accent font-semibold text-[var(--on-accent)]" style={{ width: size, height: size, fontSize: size * 0.38 }}>{ini}</div>;
}

function QR() {
  // A decorative QR-like pattern; in production this would be a signed, time-limited code.
  const cells = Array.from({ length: 121 }, (_, i) => ((i * 37 + (i % 11) * 13) % 7) < 3);
  const finder = (r: number, c: number) => (r < 3 && c < 3) || (r < 3 && c > 7) || (r > 7 && c < 3);
  return (
    <div className="grid shrink-0 grid-cols-[repeat(11,1fr)] gap-px rounded-xl bg-white p-2" style={{ width: 120, height: 120 }} aria-label="QR-kode for innsjekk">
      {cells.map((on, i) => { const r = Math.floor(i / 11), c = i % 11; return <div key={i} style={{ background: finder(r, c) || on ? '#111' : '#fff', borderRadius: 1 }} />; })}
    </div>
  );
}
