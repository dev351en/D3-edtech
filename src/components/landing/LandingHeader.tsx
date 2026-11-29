import React, { useEffect, useState } from 'react';
import { Menu as MenuIcon, Phone, X } from 'lucide-react';
import { BRAND, CONTACT } from '../../lib/instituteContent';
import { ThemeToggle } from '../ui/theme-toggle';
import { PWAInstallButton } from '../PWAInstallButton';

const NAV_LINKS = [
  { href: '#overview', label: 'Overview' },
  { href: '#classes', label: 'Classes' },
  { href: '#educator', label: 'Educator' },
  { href: '#how-we-teach', label: 'How We Teach' },
  { href: '#results', label: 'Results' },
  { href: '#what-you-get', label: 'What You Get' },
  { href: '#admissions', label: 'Admissions' },
  { href: '#faq', label: 'FAQ' },
];

export const LandingHeader: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  // Escape closes the overlay; body scroll is locked while it is open.
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between gap-4 px-5 sm:px-8">
          <a href="#overview" className="flex items-center gap-3">
            <img
              src={BRAND.logoSrc}
              alt={`${BRAND.name} logo`}
              width={36}
              height={36}
              referrerPolicy="no-referrer"
              className="size-9 shrink-0 rounded-lg border border-border bg-card object-contain p-0.5"
            />
            <span className="flex min-w-0 flex-col leading-tight">
              <span className="truncate font-heading text-[15px] font-bold tracking-tight text-foreground">
                {BRAND.name}
              </span>
              <span className="hidden whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground sm:block">
                {BRAND.tagline}
              </span>
            </span>
          </a>

          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-lg px-3 py-2 text-[13px] font-medium text-muted-foreground transition-colors duration-[var(--dur-fast)] ease-[var(--ease-smooth)] hover:bg-muted hover:text-foreground"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="hidden xl:block">
              <PWAInstallButton variant="light" />
            </div>
            <ThemeToggle />
            <a
              href={CONTACT.telHref}
              className="hidden items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-[13px] font-medium text-muted-foreground transition-colors duration-[var(--dur-fast)] ease-[var(--ease-smooth)] hover:bg-muted hover:text-foreground xl:flex"
            >
              <Phone className="size-4" aria-hidden="true" />
              {CONTACT.phoneDisplay}
            </a>
            <a
              href="#portal-access"
              className="hidden whitespace-nowrap rounded-lg border border-border px-3.5 py-2 text-[13px] font-semibold text-foreground transition-colors duration-[var(--dur-fast)] ease-[var(--ease-smooth)] hover:bg-muted sm:inline-flex"
            >
              Sign In
            </a>
            <a
              href="#admissions"
              className="hidden items-center whitespace-nowrap rounded-lg bg-primary px-3.5 py-2 text-[13px] font-semibold text-primary-foreground shadow-sm transition-opacity duration-[var(--dur-fast)] ease-[var(--ease-smooth)] hover:opacity-90 sm:inline-flex"
            >
              Enquire Now
            </a>
            <button
              type="button"
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              onClick={() => setMenuOpen(true)}
              className="!inline-flex lg:!hidden"
            >
              <MenuIcon className="size-5" />
            </button>
          </div>
        </div>
      </header>

      {/*
        Mobile overlay. The backdrop is a separate element from the panel so a
        tap on a nav link never bubbles up and closes the menu before the
        browser has followed the link.
      */}
      <div
        className={`fixed inset-0 z-50 lg:hidden ${menuOpen ? '' : 'pointer-events-none'}`}
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        <div
          className={`absolute inset-0 bg-background/95 backdrop-blur-sm transition-opacity duration-[var(--dur-enter)] ease-[var(--ease-smooth)] ${
            menuOpen ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={closeMenu}
        />
        <div
          id="mobile-nav"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className={`relative flex min-h-full flex-col items-end p-6 transition-all duration-[var(--dur-enter)] ease-[var(--ease-smooth)] sm:p-8 ${
            menuOpen ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0'
          }`}
        >
          <button
            type="button"
            onClick={closeMenu}
            aria-label="Close menu"
            className="mb-8 flex size-10 items-center justify-center rounded-lg border border-border transition-colors duration-[var(--dur-fast)] ease-[var(--ease-smooth)] hover:bg-muted"
          >
            <X className="size-5" />
          </button>
          <nav className="flex w-full max-w-sm flex-col gap-1" aria-label="Mobile">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                className="rounded-lg px-4 py-3 text-right text-base font-medium text-foreground transition-colors duration-[var(--dur-fast)] ease-[var(--ease-smooth)] hover:bg-muted"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-6 flex w-full max-w-sm flex-col gap-3 border-t border-border pt-6">
              <a
                href="#portal-access"
                onClick={closeMenu}
                className="rounded-lg border border-border px-4 py-3 text-center text-base font-semibold text-foreground"
              >
                Portal Sign In
              </a>
              <a
                href="#admissions"
                onClick={closeMenu}
                className="rounded-lg bg-primary px-4 py-3 text-center text-base font-semibold text-primary-foreground"
              >
                Enquire About Admissions
              </a>
              <a
                href={CONTACT.telHref}
                className="flex items-center justify-end gap-2 rounded-lg px-4 py-3 text-base font-medium text-muted-foreground"
              >
                <Phone className="size-4" aria-hidden="true" />
                {CONTACT.phoneDisplay}
              </a>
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
