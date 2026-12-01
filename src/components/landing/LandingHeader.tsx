import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Menu as MenuIcon, Phone, X, LogIn } from 'lucide-react';
import { BRAND, CONTACT, NAV_LINKS, type NavLink } from '../../lib/instituteContent';
import { CLOSE_OVERLAYS_EVENT } from '../../lib/inPageNav';
import { ThemeToggle } from '../ui/theme-toggle';
import { PWAInstallButton } from '../PWAInstallButton';

/**
 * Every section that can be "current", in document order. Nav links that are
 * not in `NAV_LINKS` still clear the highlight, so the bar never claims the
 * reader is somewhere they are not.
 */
const SECTION_IDS = [
  'overview',
  'classes',
  'how-we-teach',
  'educator',
  'results',
  'admissions',
  'faq',
];

const SCROLL_LOCK_CLASS = 'd3v-nav-open';

/**
 * One run of primary links. Rendered as a span so it can sit inside <nav>
 * without introducing a list, and `whitespace-nowrap` so a two-word label
 * never breaks into two lines and changes the bar's height.
 */
const NavGroup: React.FC<{ links: NavLink[]; activeId: string }> = ({ links, activeId }) => (
  <span className="flex items-center gap-0.5">
    {links.map((link) => {
      const current = activeId === link.href.slice(1);
      return (
        <a
          key={link.href}
          href={link.href}
          aria-current={current ? 'true' : undefined}
          className={`relative inline-flex items-center whitespace-nowrap rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors duration-[var(--dur-fast)] ease-[var(--ease-smooth)] ${
            current ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          {link.label}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-2.5 bottom-0 h-[2px] rounded-full bg-primary transition-opacity duration-200 ${
              current ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </a>
      );
    })}
  </span>
);

export const LandingHeader: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState('');

  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  /*
   * The scroll lock lives on <html> as a class rather than as an inline style
   * on <body>. Removing a class is synchronous, so the document is scrollable
   * again before the in-page navigation helper measures the target — the
   * reason the old fragment jump silently failed on mobile.
   */
  const openMenu = useCallback(() => {
    document.documentElement.classList.add(SCROLL_LOCK_CLASS);
    setMenuOpen(true);
    // Haptic feedback for mobile
    if ('vibrate' in navigator) {
      navigator.vibrate(10);
    }
  }, []);

  const closeMenu = useCallback(() => {
    document.documentElement.classList.remove(SCROLL_LOCK_CLASS);
    setMenuOpen(false);
  }, []);

  const dismissMenu = useCallback(() => {
    closeMenu();
    menuButtonRef.current?.focus();
  }, [closeMenu]);

  // In-page navigation asks every overlay to step aside before it scrolls.
  useEffect(() => {
    window.addEventListener(CLOSE_OVERLAYS_EVENT, closeMenu);
    return () => window.removeEventListener(CLOSE_OVERLAYS_EVENT, closeMenu);
  }, [closeMenu]);

  // Escape closes; focus moves into the sheet on open and back on close.
  useEffect(() => {
    if (!menuOpen) {
      document.documentElement.classList.remove(SCROLL_LOCK_CLASS);
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismissMenu();
    };
    window.addEventListener('keydown', onKeyDown);
    closeButtonRef.current?.focus();
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen, dismissMenu]);

  // Condensed chrome + current-section tracking, on one rAF-throttled listener.
  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 8);

      const marker = window.scrollY + 140;
      let current = '';
      for (const id of SECTION_IDS) {
        const element = document.getElementById(id);
        if (!element) continue;
        const top = element.getBoundingClientRect().top + window.scrollY;
        if (top <= marker) current = id;
      }
      setActiveId(current);
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-[background-color,border-color,box-shadow] duration-300 ease-[var(--ease-smooth)] ${
          scrolled
            ? 'material border-b border-border/80 shadow-[0_12px_32px_-28px_rgba(79,70,229,0.35)]'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center gap-3 px-5 sm:px-8 lg:h-[68px] lg:px-12">
          <a
            href="#overview"
            className="pressable flex min-w-0 items-center gap-2.5 rounded-lg"
            aria-label={`${BRAND.name} — back to the top`}
          >
            <img
              src={BRAND.logoSrc}
              alt=""
              width={36}
              height={36}
              referrerPolicy="no-referrer"
              className="size-8 shrink-0 rounded-[10px] border border-border bg-card object-contain p-0.5 sm:size-9"
            />
            <span className="flex min-w-0 flex-col leading-none">
              <span className="truncate font-heading text-[15px] font-bold tracking-[-0.015em] text-foreground">
                {BRAND.name}
              </span>
              <span className="mt-1 hidden whitespace-nowrap text-[9.5px] font-semibold uppercase tracking-[0.18em] text-muted-foreground sm:block">
                {BRAND.tagline}
              </span>
            </span>
          </a>

          <nav
            aria-label="Primary"
            className="hidden flex-1 items-center justify-center gap-0.5 lg:flex"
          >
            {/*
              Two groups rather than one list with a conditional `hidden` class:
              `hidden` and `inline-flex` are both display utilities, so which one
              won depended on stylesheet order — the wide links stayed visible at
              1024px and pushed the row into wrapping. Hiding the *group* keeps a
              single display declaration per element.
            */}
            <NavGroup links={NAV_LINKS.filter((link) => !link.wide)} activeId={activeId} />
            <span className="hidden items-center gap-0.5 xl:flex">
              <NavGroup links={NAV_LINKS.filter((link) => link.wide)} activeId={activeId} />
            </span>
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
            <a
              href={CONTACT.telHref}
              aria-label={`Call ${CONTACT.phoneDisplay}`}
              title={CONTACT.phoneDisplay}
              className="pressable hidden size-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground lg:inline-flex"
            >
              <Phone className="size-[17px]" aria-hidden="true" />
            </a>

            <ThemeToggle />

            <a
              href="/#signin"
              className="pressable hidden items-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-semibold text-foreground hover:bg-muted lg:inline-flex"
            >
              <LogIn className="size-3.5" aria-hidden="true" />
              Sign In
            </a>

            <a
              href="#admissions"
              className="pressable hidden items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-[13px] font-semibold text-primary-foreground shadow-sm hover:bg-[var(--primary-hover)] sm:inline-flex"
            >
              Enquire
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </a>

            <button
              ref={menuButtonRef}
              type="button"
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              onClick={openMenu}
              className="pressable inline-flex size-11 items-center justify-center rounded-lg border border-border bg-card text-foreground lg:hidden"
            >
              <MenuIcon className="size-[20px]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/*
        Mobile sheet. Anchored to the top edge and built from the same
        translucent material as the header, so it reads as the bar unfolding
        rather than as a second, unrelated screen.
      */}
      <div
        className={`fixed inset-0 z-50 lg:hidden ${menuOpen ? '' : 'pointer-events-none'}`}
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        <div
          className={`absolute inset-0 bg-[var(--brand-deep)]/40 transition-opacity duration-300 ease-[var(--ease-smooth)] ${
            menuOpen ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={dismissMenu}
        />

        <div
          id="mobile-nav"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className={`material absolute inset-x-0 top-0 flex max-h-[100dvh] origin-top flex-col overflow-hidden rounded-b-3xl border-b border-border shadow-[0_32px_64px_-32px_rgba(79,70,229,0.4)] transition-[transform,opacity] duration-[420ms] ease-[var(--ease-smooth)] ${
            menuOpen ? 'translate-y-0 opacity-100' : '-translate-y-4 opacity-0'
          }`}
        >
          <div className="mx-auto flex w-full max-w-[1200px] shrink-0 items-center justify-between px-5 pt-3 sm:px-8">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Menu
            </span>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={dismissMenu}
              aria-label="Close menu"
              className="pressable -mr-1 flex size-11 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="size-6" aria-hidden="true" />
            </button>
          </div>

          <div className="mx-auto min-h-0 w-full max-w-[1200px] flex-1 overflow-y-auto overscroll-contain px-5 pb-6 sm:px-8">
            <nav aria-label="Mobile" className="flex flex-col">
              {NAV_LINKS.map((link, index) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => {
                    closeMenu();
                    if ('vibrate' in navigator) navigator.vibrate(5);
                  }}
                  style={{ transitionDelay: menuOpen ? `${60 + index * 30}ms` : '0ms' }}
                  className={`flex min-h-12 items-center justify-between border-b border-border/70 py-3 text-[17px] font-semibold tracking-[-0.01em] text-foreground transition-[opacity,transform] duration-300 ease-[var(--ease-smooth)] ${
                    menuOpen ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
                  }`}
                >
                  {link.label}
                  <ArrowUpRight
                    className="size-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </nav>

            <div className="mt-5 flex flex-col gap-2.5">
              <a
                href="#admissions"
                onClick={() => {
                  closeMenu();
                  if ('vibrate' in navigator) navigator.vibrate(10);
                }}
                className="pressable flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-[15px] font-semibold text-primary-foreground shadow-sm"
              >
                Enquire about admissions
                <ArrowRight className="size-4" aria-hidden="true" />
              </a>
              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href="/#signin"
                  onClick={() => {
                    closeMenu();
                    if ('vibrate' in navigator) navigator.vibrate(10);
                  }}
                  className="pressable flex min-h-12 items-center justify-center rounded-xl border border-border bg-card px-4 py-3 text-[14px] font-semibold text-foreground"
                >
                  <LogIn className="size-4 mr-2" aria-hidden="true" />
                  Sign In
                </a>
                <a
                  href={CONTACT.telHref}
                  className="pressable flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-[14px] font-semibold text-foreground"
                >
                  <Phone className="size-4 text-primary" aria-hidden="true" />
                  Call
                </a>
              </div>
              <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                <p className="m-0 text-[12px] text-muted-foreground">
                  {CONTACT.phoneDisplay} · {BRAND.location}
                </p>
                <PWAInstallButton variant="light" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
