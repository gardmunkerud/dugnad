'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useStore } from '@/lib/store';

const ICON: Record<string, React.ReactNode> = {
  '/': <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  '/mine': <><rect x="4" y="4" width="16" height="16" rx="3" /><path d="m8 12 3 3 5-6" /></>,
  '/legg-ut': <><circle cx="12" cy="12" r="9" /><path d="M12 8v8M8 12h8" /></>,
  '/lommebok': <><rect x="3" y="6" width="18" height="13" rx="3" /><path d="M16 12.5h2M3 10h18" /></>,
  '/profil': <><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></>,
};
export const NAV = [
  { href: '/', label: 'Oppdag' },
  { href: '/mine', label: 'Mine oppdrag', short: 'Mine' },
  { href: '/legg-ut', label: 'Legg ut' },
  { href: '/lommebok', label: 'Lommebok' },
  { href: '/profil', label: 'Profil' },
];

export function DesktopNav() {
  const p = usePathname();
  return (
    <nav className="nav hidden items-center gap-7 md:flex">
      {NAV.map((n) => <Link key={n.href} href={n.href} className={p === n.href ? 'active' : ''}>{n.label}</Link>)}
    </nav>
  );
}

export function MobileNav() {
  const p = usePathname();
  return (
    <nav className="mnav" aria-label="Hovedmeny">
      {NAV.map((n) => (
        <Link key={n.href} href={n.href} className={p === n.href ? 'active' : ''}>
          <svg viewBox="0 0 24 24" aria-hidden>{ICON[n.href]}</svg>
          {n.short ?? n.label}
        </Link>
      ))}
    </nav>
  );
}

export function Toast() {
  const { toast } = useStore();
  return toast ? <div className="toast" role="status">{toast}</div> : null;
}

export function ModeSwitch() {
  const { mode, setMode } = useStore();
  return (
    <div className="seg" role="tablist" aria-label="Velg spor">
      <button role="tab" aria-selected={mode === 'timer'} className={mode === 'timer' ? 'on' : ''} onClick={() => setMode('timer')}><span className="dot" />Dugnadstimer</button>
      <button role="tab" aria-selected={mode === 'jobb'} className={mode === 'jobb' ? 'on' : ''} onClick={() => setMode('jobb')}><span className="dot" />Dugnadsjobber</button>
    </div>
  );
}
