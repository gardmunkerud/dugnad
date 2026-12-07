import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import { Inter } from 'next/font/google';
import './globals.css';
import { StoreProvider } from '@/lib/store';
import { DesktopNav, MobileNav, Toast } from '@/components/Nav';

const inter = Inter({ variable: '--font-inter', subsets: ['latin'] });

export const metadata: Metadata = {
  title: { default: 'Dugnad – timer og jobber i nabolaget', template: '%s · Dugnad' },
  description: 'Prototype: tidsbank (Dugnadstimer) og ekstrajobber (Dugnadsjobber) for folk med ledig tid.',
};
export const viewport: Viewport = { themeColor: [{ media: '(prefers-color-scheme: dark)', color: '#000' }, { color: '#f5f5f7' }] };

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="nb" className={inter.variable} data-mode="timer">
      <body>
        <StoreProvider>
          <header className="top">
            <div className="mx-auto flex h-[52px] max-w-6xl items-center justify-between gap-6 px-5">
              <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight text-text">
                <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden><rect width="32" height="32" rx="8" fill="var(--accent)" /><path d="M9 17c2.5 3.5 4.5 5 7 5s4.5-1.5 7-5M11 11h.01M21 11h.01" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" fill="none" /></svg>
                Dugnad
              </Link>
              <DesktopNav />
              <div className="flex items-center gap-4">
                <Link href="/bedrift" className="toplink">For bedrifter</Link>
                <Link href="/slik-virker-det" className="toplink">Slik virker det</Link>
              </div>
            </div>
          </header>
          <main className="mx-auto max-w-6xl px-5 pb-16 pt-8">{children}</main>
          <footer className="mx-auto max-w-6xl px-5 pb-10 note">Prototype med oppdiktede personer og data. Ingen ekte betalinger, BankID eller registeroppslag.</footer>
          <MobileNav />
          <Toast />
        </StoreProvider>
      </body>
    </html>
  );
}
