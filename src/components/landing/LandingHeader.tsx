import React, { useState } from 'react';
import { Menu as MenuIcon, Phone, X } from 'lucide-react';
import { BRAND, CONTACT } from '../../lib/instituteContent';
import { ThemeToggle } from '../ui/theme-toggle';
import { PWAInstallButton } from '../PWAInstallButton';

const NAV_LINKS = [
  { href: '#overview', label: 'Overview' },
  { href: '#classes', label: 'Classes' },
  { href: '#educator', label: 'Educator' },
  { href: '#facilities', label: 'Tuition' },
  { href: '#achievements', label: 'Results' },
  { href: '#materials', label: 'Materials' },
  { href: '#admissions', label: 'Admissions' },
  { href: '#faq', label: 'FAQ' },
];

export const LandingHeader: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between gap-4 px-5 sm:px-8">
          <a href="#overview" className="flex items-center gap-3">
            <img src={BRAND.logoSrc} alt={`${BRAND.name} logo`} referrerPolicy="no-referrer" className="size-9 shrink-0 rounded-lg border border-border bg-card object-contain p-0.5" />
            <span className="flex min-w-0 flex-col leading-tight">
              <span className="truncate font-heading text-[15px] font-bold tracking-tight text-foreground">{BRAND.name}</span>
              <span className="hidden whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground sm:block">{BRAND.tagline}</span>
            </span>
          </a>

          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="rounded-lg px-3 py-2 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">{link.label}</a>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="hidden xl:block"><PWAInstallButton variant="light" /></div>
            <ThemeToggle />
            <a href={CONTACT.telHref} className="hidden whitespace-nowrap items-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground xl:flex"><Phone className="size-4" aria-hidden="true" />{CONTACT.phoneDisplay}</a>
            <a href="#portal-access" className="hidden whitespace-nowrap rounded-lg border border-border px-3.5 py-2 text-[13px] font-semibold text-foreground transition-colors hover:bg-muted sm:inline-flex">Sign In</a>
            <a href="#admissions" className="hidden items-center whitespace-nowrap rounded-lg bg-primary px-3.5 py-2 text-[13px] font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90 sm:inline-flex">Enquire Now</a>
            <button type="button" onClick={() => setMenuOpen(true)} aria-label="Open navigation menu" className="!inline-flex lg:!hidden" aria-expanded={menuOpen}>
              <MenuIcon className="size-5" />
            </button>
          </div>
        </div>
      </header>

      <div
        className={`fixed inset-0 z-50 bg-background/95 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${menuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setMenuOpen(false)}
        aria-hidden={!menuOpen}
      >
        <div className="flex min-h-full flex-col items-end p-6 sm:p-8">
          <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu" className="mb-8 size-10 flex items-center justify-center rounded-lg border border-border transition-colors hover:bg-muted">
            <X className="size-5" />
          </button>
          <nav className="flex flex-col gap-2 w-full max-w-sm" aria-label="Mobile">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} onClick={() => setMenuOpen(false)} className="rounded-lg px-4 py-3 text-base font-medium text-foreground transition-colors hover:bg-muted text-right">{link.label}</a>
            ))}
            <div className="mt-6 flex flex-col gap-3 border-t border-border pt-6 w-full max-w-sm">
              <a href="#portal-access" onClick={() => setMenuOpen(false)} className="rounded-lg border border-border px-4 py-3 text-center text-base font-semibold text-foreground">Portal Sign In</a>
              <a href="#admissions" onClick={() => setMenuOpen(false)} className="rounded-lg bg-primary px-4 py-3 text-center text-base font-semibold text-primary-foreground">Enquire About Admissions</a>
              <a href={CONTACT.telHref} className="flex items-center justify-end gap-2 rounded-lg px-4 py-3 text-base font-medium text-muted-foreground"><Phone className="size-4" aria-hidden="true" />{CONTACT.phoneDisplay}</a>
              <div className="pt-2">
                <PWAInstallButton variant="light" />
              </div>
            </div>
          </nav>
        </div>
      </div>
    </>
  );
};