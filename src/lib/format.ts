import type { Level, Status } from './types';

export const nok = (n: number) => new Intl.NumberFormat('nb-NO', { style: 'currency', currency: 'NOK', maximumFractionDigits: 0 }).format(n);
export const hrs = (n: number) => `${n.toLocaleString('nb-NO', { maximumFractionDigits: 1 })} t`;
export const date = (iso: string) => new Date(iso + (iso.length === 10 ? 'T12:00:00' : '')).toLocaleDateString('nb-NO', { day: 'numeric', month: 'short' });
export const dateLong = (iso: string) => new Date(iso + 'T12:00:00').toLocaleDateString('nb-NO', { weekday: 'long', day: 'numeric', month: 'long' });

export const LEVEL: Record<Level, { label: string; hint: string }> = {
  apen: { label: 'Åpen', hint: 'BankID-verifisert. Alle kan ta oppdraget.' },
  fag: { label: 'Fagarbeid', hint: 'Krever dokumentert fagbrev, utdanning eller portefølje.' },
  autorisert: { label: 'Autorisert', hint: 'Kontrollert mot offentlig register (helsepersonell, advokater, elektroforetak).' },
};

export const STATUS: Record<Status, string> = {
  open: 'Ledig', applied: 'Påmeldt', accepted: 'Booket', checkedIn: 'Pågår',
  awaitingConfirm: 'Venter på bekreftelse', confirmed: 'Fullført', disputed: 'Til mekling',
};
