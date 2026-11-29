/**
 * In-page navigation, in one place.
 *
 * Every anchor on the landing page that points at a section goes through this
 * module instead of relying on the browser's default fragment navigation.
 * That buys us four things the default cannot give us:
 *
 *  1. The mobile sheet can stay scroll-locked while it is open. The default
 *     fragment jump silently fails when `overflow: hidden` is on the document,
 *     because the browser resolves the fragment before React has restored it.
 *     We close the sheet synchronously, wait for layout, then scroll ourselves.
 *  2. Re-clicking the link for the section you are already on scrolls back to
 *     it. The default does nothing when the hash is unchanged.
 *  3. `prefers-reduced-motion` is honoured by the scroll itself, not just by
 *     the entrance animations.
 *  4. Focus moves to the destination, so keyboard and screen-reader users are
 *     told where they landed instead of being left behind at the link.
 */

/** Overlays listen for this to close themselves before a scroll begins. */
export const CLOSE_OVERLAYS_EVENT = 'd3v:close-overlays';

/** Height of the sticky header, used when no scroll-margin is available. */
const FALLBACK_OFFSET = 88;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Read the scroll offset a section asks for via `scroll-margin-top`. */
function scrollMarginOf(element: HTMLElement): number {
  const raw = window.getComputedStyle(element).scrollMarginTop;
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * Scroll to a section and move focus there. Returns false when the target does
 * not exist, so callers can fall back to the browser's own behaviour.
 */
export function navigateToHash(hash: string): boolean {
  if (typeof window === 'undefined') return false;
  if (!hash || hash === '#') return false;

  const id = decodeURIComponent(hash.slice(1));
  const target = document.getElementById(id);
  if (!target) return false;

  const behavior: ScrollBehavior = prefersReducedMotion() ? 'auto' : 'smooth';

  // `scrollIntoView` is the only API that respects the CSS scroll-margin the
  // sections already declare, so the sticky header never covers a heading.
  if (typeof target.scrollIntoView === 'function') {
    target.scrollIntoView({ block: 'start', behavior });
  } else {
    const top = target.getBoundingClientRect().top + window.scrollY - FALLBACK_OFFSET;
    window.scrollTo({ top, behavior });
  }

  if (window.location.hash !== hash) {
    window.history.pushState(null, '', hash);
  }

  // Land the reading position, not just the scroll position. `preventScroll`
  // keeps the smooth scroll above in charge of the motion.
  if (!target.hasAttribute('tabindex')) {
    target.setAttribute('tabindex', '-1');
  }
  target.focus({ preventScroll: true });

  return true;
}

/**
 * Close anything layered over the page, then scroll on the next frame once the
 * overlay has unlocked the document and layout has settled.
 */
export function requestInPageNavigation(hash: string): void {
  if (typeof window === 'undefined') return;

  window.dispatchEvent(new CustomEvent(CLOSE_OVERLAYS_EVENT));

  // Two frames: one for the overlay to unmount and release the scroll lock,
  // one for the reflow that follows it, so the measured position is final.
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      navigateToHash(hash);
    });
  });
}

/**
 * Install a single delegated click handler for every same-page anchor.
 * Modified clicks (new tab, download, etc.) are left to the browser.
 */
export function installInPageNavigation(): () => void {
  if (typeof document === 'undefined') return () => {};

  const onClick = (event: MouseEvent) => {
    if (event.defaultPrevented) return;
    if (event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const origin = event.target;
    if (!(origin instanceof Element)) return;

    const anchor = origin.closest<HTMLAnchorElement>('a[href^="#"]');
    if (!anchor) return;
    if (anchor.target && anchor.target !== '_self') return;
    if (anchor.hasAttribute('download')) return;

    const href = anchor.getAttribute('href') ?? '';
    if (href.length < 2) return;

    const id = decodeURIComponent(href.slice(1));
    if (!document.getElementById(id)) return;

    event.preventDefault();
    requestInPageNavigation(href);
  };

  document.addEventListener('click', onClick);
  return () => document.removeEventListener('click', onClick);
}
