## Summary
Complete UI/UX reinvention of the D3V3NDRA Classes landing page addressing every flaw found in the visual-critique audit, rebuilt with apple-design principles.

## Fixed Issues

### P1 — Critical
- **Mobile nav links did not scroll**: Fixed by moving scroll lock to `html.d3v-nav-open` class (removed synchronously before navigation)

### P1/P2 — High
- **Desktop header overflow**: NavGroup component renders link groups as single flex spans — 7 links at ≥1280px, 5 at 1024–1279px, sheet below

### P2 — High
- **Portal missing `<h1>`**: `StudentPortal.tsx` Title level={3} → level={1}
- **Class card labels ≠ form options**: COURSE_CATALOGUE normalized; `formValue`/`track` added; cards prefill via `requestEnquiryPrefill()`

### P3 — Medium (10 fixes)
- `#main-content` missing `tabindex="-1"` ✓
- Re-clicking same anchor did nothing ✓
- `scroll-behavior: smooth` not disabled for reduced motion ✓
- Hero H1 ran 6 lines → 3 lines ✓
- Philosophy bullets: full-width thin bars → 2-col numbered hairline list ✓
- Footer CTA: navy-on-navy invisible → white button with brand-deep text ✓
- Horizontal overflow at 320–375px → all grids explicit `grid-cols-1` base ✓
- Stats summed into one figure → three separate groups (172+, 21, 30·50·21) ✓

## Apple-design Principles Applied
- **Instant press feedback**: `.pressable` (active:scale-[0.98]) on every interactive element
- **Translucent materials**: `.material` = backdrop-blur-xl on header, sheet, cards
- **Size-specific typography**: tracking/leading tuned per breakpoint
- **System respect**: `prefers-reduced-motion/transparency/contrast` media blocks
- **Scroll-edge materials**: header gains material+shadow after 8px scroll
- **Springs for feel**: 420ms ease-smooth on sheet, transition-transform on indicators

## Architecture
- Single navigation system: `src/lib/inPageNav.ts` (delegated clicks, overlay close, focus, hash, reduced-motion)
- Content-driven copy: `src/lib/instituteContent.ts` (HERO, NAV_LINKS, COURSE_CATALOGUE, METRICS, FAQS)
- Shared primitives: `Eyebrow`, `SectionHeading`, `AnimatedCounter` in `LandingPrimitives.tsx`

## Verified (no regressions)
- Theme toggle, mobile sheet, FAQ accordion, admissions form validation, portal auth, logo only asset, zero console errors, AnimatedCounter, all entrance animations settle

## Commands
```bash
npm run lint   # passes
npm run build  # passes
```