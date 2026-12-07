'use client';
// Client-side store for the prototype. Everything lives in the browser (localStorage), so the
// flows can be clicked through for real: post, sign up, check in, confirm, see credits move.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { Mode, Task, LedgerLine, Payout, Level } from './types';
import { TASKS, LEDGER, PAYOUTS, ME, USERS } from './seed';

const KEY = 'dugnad-proto-v1';
export const OVERDRAFT = 5;          // you may go up to 5 hours in debt (a cap on risk for new members)
export const TAX_RATE = 0.3;         // simulated withholding on paid jobs

interface State { mode: Mode; tasks: Task[]; ledger: LedgerLine[]; payouts: Payout[]; available: boolean }
const seed = (): State => ({ mode: 'timer', tasks: TASKS, ledger: LEDGER, payouts: PAYOUTS, available: true });

export interface NewTask { mode: Mode; category: string; title: string; description: string; hours: number; priceNok?: number; when: string; area: string; level: Level; requesterId?: string }

interface Store extends State {
  toast: string | null;
  setMode: (m: Mode) => void;
  setAvailable: (b: boolean) => void;
  balance: (acc: string) => number;
  postTask: (t: NewTask) => { ok: boolean; id?: string; error?: string };
  apply: (id: string) => void;
  confirmApplicant: (id: string) => void;
  checkIn: (id: string) => void;
  finish: (id: string, hours: number) => void;
  confirm: (id: string) => void;
  dispute: (id: string) => void;
  buyHours: (company: string, hours: number) => void;
  reset: () => void;
}

const Ctx = createContext<Store | null>(null);
const uid = () => Math.random().toString(36).slice(2, 9);
const today = () => new Date().toISOString().slice(0, 10);
export const nameOf = (id?: string) => USERS.find((u) => u.id === id)?.name ?? (id?.startsWith('fond:') ? `Dugnadsfond (${id.slice(5)})` : id?.startsWith('ekstern:') ? `Kjøpt av ${id.slice(8)}` : id?.startsWith('escrow:') ? 'Sperret (escrow)' : id ?? '–');

export function sumBalance(ledger: LedgerLine[], acc: string) {
  let b = 0;
  for (const l of ledger) { if (l.to === acc) b += l.hours; if (l.from === acc) b -= l.hours; }
  return Math.round(b * 100) / 100;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<State>(seed);
  const [toast, setToast] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) setS(JSON.parse(raw)); } catch {}
    setHydrated(true);
    const t = timers.current;
    return () => t.forEach(clearTimeout);
  }, []);
  // Only save after the stored state has been loaded, so a first render never overwrites it with the seed
  useEffect(() => { if (hydrated) localStorage.setItem(KEY, JSON.stringify(s)); }, [s, hydrated]);
  useEffect(() => { document.documentElement.dataset.mode = s.mode; }, [s.mode]);

  const say = useCallback((m: string) => { setToast(m); const t = setTimeout(() => setToast(null), 3200); timers.current.push(t); }, []);
  const later = useCallback((ms: number, f: () => void) => { const t = setTimeout(f, ms); timers.current.push(t); }, []);
  const patch = (id: string, p: Partial<Task>) => (st: State): State => ({ ...st, tasks: st.tasks.map((t) => (t.id === id ? { ...t, ...p } : t)) });

  const settle = useCallback((st: State, id: string): State => {
    const t = st.tasks.find((x) => x.id === id)!;
    const hrs = t.loggedHours ?? t.hours;
    const next = patch(id, { status: 'confirmed' })(st);
    if (t.mode === 'jobb') {
      return { ...next, payouts: [{ id: uid(), date: today(), taskId: id, gross: Math.round(hrs * (t.priceNok ?? 0)), status: 'pending' }, ...next.payouts] };
    }
    // Time bank: release from escrow to the helper; refund any unused hours, or charge any extra directly.
    const esc = `escrow:${id}`;
    const held = sumBalance(st.ledger, esc);
    const lines: LedgerLine[] = [];
    const fromEscrow = Math.min(held, hrs);
    if (fromEscrow > 0) lines.push({ id: uid(), date: today(), from: esc, to: t.helperId!, hours: fromEscrow, taskId: id, note: `Utbetalt for «${t.title}»` });
    if (held > hrs) lines.push({ id: uid(), date: today(), from: esc, to: t.requesterId, hours: held - hrs, taskId: id, note: 'Ubrukte timer tilbakeført' });
    if (hrs > held) lines.push({ id: uid(), date: today(), from: t.requesterId, to: t.helperId!, hours: hrs - held, taskId: id, note: `Ekstra tid på «${t.title}»` });
    return { ...next, ledger: [...lines, ...next.ledger] };
  }, []);

  const store = useMemo<Store>(() => ({
    ...s, toast,
    setMode: (mode) => setS((st) => ({ ...st, mode })),
    setAvailable: (available) => setS((st) => ({ ...st, available })),
    balance: (acc) => sumBalance(s.ledger, acc),

    postTask: (n) => {
      const requester = n.requesterId ?? ME;
      if (n.mode === 'timer' && requester === ME && sumBalance(s.ledger, ME) - n.hours < -OVERDRAFT)
        return { ok: false, error: `Du har for få timer. Maks ${OVERDRAFT} timer i minus.` };
      const id = (n.mode === 'timer' ? 't' : 'j') + uid();
      const task: Task = { ...n, id, requesterId: requester, status: 'open' };
      setS((st) => ({
        ...st,
        tasks: [task, ...st.tasks],
        ledger: n.mode === 'timer' ? [{ id: uid(), date: today(), from: requester, to: `escrow:${id}`, hours: n.hours, taskId: id, note: `Sperret for «${n.title}»` }, ...st.ledger] : st.ledger,
      }));
      say(n.mode === 'timer' ? `Lagt ut. ${n.hours} t er sperret til oppdraget er bekreftet.` : 'Jobben er lagt ut.');
      // Simulate a neighbour signing up a moment later
      later(2500, () => {
        const helper = n.mode === 'timer' ? 'anne' : 'per';
        setS((st) => patch(id, { status: 'applied', applicants: [helper] })(st));
        say(`${nameOf(helper)} har meldt seg på «${n.title}»`);
      });
      return { ok: true, id };
    },

    apply: (id) => {
      setS(patch(id, { status: 'applied', applicants: [ME] }));
      say('Påmeldt. Venter på svar fra oppdragsgiver …');
      later(2000, () => {
        setS((st) => {
          const t = st.tasks.find((x) => x.id === id)!;
          const st2 = patch(id, { status: 'accepted', helperId: ME })(st);
          // Requester's hours are locked in escrow when the booking is accepted
          if (t.mode === 'timer' && sumBalance(st.ledger, `escrow:${id}`) === 0)
            return { ...st2, ledger: [{ id: uid(), date: today(), from: t.requesterId, to: `escrow:${id}`, hours: t.hours, taskId: id, note: `Sperret ved booking` }, ...st2.ledger] };
          return st2;
        });
        say('Du er booket! Sjekk inn med QR-koden når du er på stedet.');
      });
    },

    confirmApplicant: (id) => {
      const t = s.tasks.find((x) => x.id === id)!;
      setS(patch(id, { status: 'accepted', helperId: t.applicants?.[0] }));
      say(`${nameOf(t.applicants?.[0])} er booket. Vis QR-koden når hen kommer.`);
    },

    checkIn: (id) => { setS(patch(id, { status: 'checkedIn', checkInAt: new Date().toISOString() })); say('Innsjekk registrert med QR og posisjon.'); },

    finish: (id, hours) => {
      const t = s.tasks.find((x) => x.id === id)!;
      setS(patch(id, { status: 'awaitingConfirm', loggedHours: hours }));
      const other = t.requesterId === ME ? t.helperId! : t.requesterId;
      say(`Timer registrert. Venter på bekreftelse fra ${nameOf(other)} …`);
      later(2200, () => { setS((st) => settle(st, id)); say(`${nameOf(other)} bekreftet ${hours} t. ${t.mode === 'timer' ? 'Timene er overført.' : 'Utbetaling er på vei.'}`); });
    },

    confirm: (id) => { setS((st) => settle(st, id)); say('Bekreftet av begge parter. Oppdraget er fullført.'); },
    dispute: (id) => { setS(patch(id, { status: 'disputed' })); say('Saken er sendt til mekling. Timene holdes sperret.'); },

    buyHours: (company, hours) => {
      setS((st) => ({ ...st, ledger: [{ id: uid(), date: today(), from: `ekstern:${company}`, to: `fond:${company}`, hours, note: `${company} kjøpte ${hours} timer til dugnadsfond` }, ...st.ledger] }));
      say(`${hours} timer er satt av i ${company}s dugnadsfond.`);
    },

    reset: () => { timers.current.forEach(clearTimeout); localStorage.removeItem(KEY); setS(seed()); say('Demoen er tilbakestilt.'); },
  }), [s, toast, say, later, settle]);

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useStore outside provider');
  return c;
}
