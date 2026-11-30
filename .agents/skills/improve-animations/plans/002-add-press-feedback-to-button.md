# 002 — Add press feedback scale transform to base Button component and all variants

- **Status**: DONE
- **Commit**: 243a29d
- **Severity**: HIGH
- **Category**: Easing & Duration / Physicality & Origin / Missed Opportunities
- **Estimated scope**: 2 files, ~40 lines changed

## Problem

The base `Button` component has **insufficient press feedback**. Current state:

```tsx
// src/components/ui/button.tsx:11 — current
transition-[transform,background-color,border-color,color] duration-[var(--dur-normal)] ease-[var(--ease-smooth)] hover:-translate-y-px active:translate-y-0 active:scale-[0.985]
```

**Issues:**
1. **Scale too subtle**: `active:scale-[0.985]` (1.5% shrink) is imperceptible on most buttons. AUDIT.md §3 mandates `scale(0.95–0.98)` for perceptible feedback.
2. **Wrong easing for press**: Uses `--ease-smooth` (500ms expo-out) with `--dur-normal` (200ms). AUDIT.md §3 mandates 100–160ms with strong ease-out (`--ease-snappy` / `ease-out`).
3. **No explicit press transform transition**: The `active:scale` lacks its own transition declaration, so it inherits the 200ms hover timing.
4. **Missing reduced-motion handling**: No `@media (prefers-reduced-motion: reduce)` override to drop scale while keeping color feedback.
6. **Missing pointer-media handling**: Touch devices should get color-only feedback (no scale) to avoid visual flicker.

**Variants also missing press scale** (all 7 variants lack `data-pressed:scale-[0.97]`):
- `default`, `destructive`, `destructive-outline`, `ghost`, `link`, `outline`, `secondary`

**Size variants** need appropriate scale factors:
- `xs`/`sm`: 0.97 (standard)
- `default`/`lg`/`xl`: 0.97 (standard)
- `icon`/`icon-sm`/`icon-lg`/`icon-xl`/`icon-xs`: 0.95 (slightly more for smaller targets)

## Target

### 1. `src/components/ui/button.tsx` — Base buttonVariants

```tsx
// src/components/ui/button.tsx:10-11 — target base string
buttonVariants = cva(
  "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg border font-medium text-sm outline-none " +
  "transition-[transform,background-color,border-color,color] duration-[var(--dur-normal)] ease-[var(--ease-smooth)] " +  // hover/normal
  "hover:-translate-y-px " +                                                                                       // lift on hover
  "active:scale-[0.97] " +                                                                                         // press feedback: 3% shrink
  "transition-[transform] duration-[var(--dur-fast)] ease-[var(--ease-snappy)], " +                                // press transform: 150ms, snappy
  "hover:-translate-y-px active:translate-y-0 " +                                                                  // lift on hover, reset on press
  "pointer-coarse:after:absolute pointer-coarse:after:size-full pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11 " +
  "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background " +
  "disabled:pointer-events-none disabled:opacity-55 " +
  "data-loading:select-none data-loading:text-transparent " +
  "[&_svg:not([class*='opacity-'])]:opacity-85 [&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:-mx-0.5 [&_svg]:shrink-0",
```

### 2. All 7 variants — add `data-pressed:scale-[0.97]`

```tsx
variant: {
  default:
    "border-primary bg-primary text-primary-foreground hover:bg-[var(--primary-hover)] data-pressed:bg-[var(--primary-hover)] data-pressed:scale-[0.97] *:data-[slot=button-loading-indicator]:text-primary-foreground",
  destructive:
    "border-destructive bg-destructive text-destructive-foreground hover:bg-[var(--destructive-hover)] data-pressed:bg-[var(--destructive-hover)] data-pressed:scale-[0.97] *:data-[slot=button-loading-indicator]:text-destructive-foreground",
  "destructive-outline":
    "border-[color-mix(in_oklab,var(--destructive)_30%,transparent)] bg-card text-destructive hover:border-[color-mix(in_oklab,var(--destructive)_50%,transparent)] hover:bg-[color-mix(in_oklab,var(--destructive)_10%,var(--card))] data-pressed:scale-[0.97] *:data-[slot=button-loading-indicator]:text-destructive",
  ghost:
    "border-transparent text-foreground hover:bg-accent data-pressed:bg-accent data-pressed:scale-[0.97] *:data-[slot=button-loading-indicator]:text-foreground",
  link:
    "border-transparent text-primary underline-offset-4 hover:underline data-pressed:scale-[0.97] *:data-[slot=button-loading-indicator]:text-primary",
  outline:
    "border-border bg-card text-foreground hover:border-[color-mix(in_oklab,var(--border)_70%,transparent)] hover:bg-accent data-pressed:bg-accent data-pressed:scale-[0.97] *:data-[slot=button-loading-indicator]:text-foreground",
  secondary:
    "border-transparent bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklab,var(--secondary)_80%,var(--muted))] data-pressed:bg-[color-mix(in_oklab,var(--secondary)_60%,var(--muted))] data-pressed:scale-[0.97] *:data-[slot=button-loading-indicator]:text-secondary-foreground",
}
```

### 3. Size variants — add appropriate active scale

```tsx
size: {
  default: "h-9 px-4 active:scale-[0.97]",
  icon: "size-9 sm:size-8 active:scale-[0.95]",
  "icon-lg": "size-10 sm:size-9 active:scale-[0.95]",
  "icon-sm": "size-8 sm:size-8 active:scale-[0.95]",
  "icon-xl": "size-11 sm:size-10 active:scale-[0.95]",
  "icon-xs": "size-7 rounded-md sm:size-6 not-in-data-[slot=input-group]:[&_svg:not([class*='size-'])]:size-3.5 active:scale-[0.95]",
  lg: "h-11 px-5 text-sm sm:h-10 active:scale-[0.97]",
  sm: "h-8.5 gap-1.5 px-3 sm:h-8 active:scale-[0.97]",
  xl: "h-12 px-6 text-base sm:h-11 [&_svg:not([class*='size-'])]:size-5 active:scale-[0.97]",
  xs: "h-7.5 gap-1 rounded-md px-2.5 text-xs sm:h-7 [&_svg:not([class*='size-'])]:size-3.5 active:scale-[0.97]",
}
```

### 4. `src/index.css` — Reduced motion & pointer media queries

```css
/* src/index.css — add after existing prefers-reduced-motion block (around line 357) */

/* Button press feedback — disable scale, keep color change */
@media (prefers-reduced-motion: reduce) {
  button[data-slot="button"],
  [data-slot="button"] {
    transition: background-color var(--dur-fast) var(--ease-snappy),
                border-color var(--dur-fast) var(--ease-snappy),
                color var(--dur-fast) var(--ease-snappy) !important;
  }
  button[data-slot="button"]:active,
  [data-slot="button"]:active {
    transform: none !important;
    scale: 1 !important;
  }
}

/* Desktop (mouse): full press feedback with scale */
@media (hover: hover) and (pointer: fine) {
  button[data-slot="button"]:not(:disabled):active {
    transform: scale(0.97);
    transition: transform var(--dur-fast) var(--ease-snappy);
  }
}

/* Touch: lighter feedback, no scale (prevents visual flicker on tap) */
@media (pointer: coarse) {
  button[data-slot="button"]:not(:disabled):active {
    transform: none;
  }
}
```

### Repo conventions to follow

- **CSS custom properties** in `src/index.css` `:root` and `.dark` blocks (already exist: `--dur-fast: 150ms`, `--ease-smooth`, `--ease-snappy`, `--dur-normal`)
- **Tailwind arbitrary values** with `var()` for tokens: `duration-[var(--dur-fast)]`, `ease-[var(--ease-smooth)]`, `duration-[var(--dur-normal)]`, `ease-[var(--ease-smooth)]`, `duration-[var(--dur-fast)]`, `ease-[var(--ease-snappy)]`
- **Button** (`src/components/ui/button.tsx:11`) is the exemplar — already uses the correct curve
- **Tokens already exist** in `src/index.css`: `--dur-fast: 150ms`, `--ease-smooth: cubic-bezier(0.16, 1, 0.3, 1)`, `--ease-snappy: cubic-bezier(0.2, 0.6, 0.3, 1)`, `--dur-normal: 200ms`
- **No new dependencies**; only CSS + Tailwind arbitrary values

## Steps

1. **Update `src/components/ui/button.tsx`** — Replace `buttonVariants` base string (lines 10-11) with target base string including `active:scale-[0.97]` and explicit press transform transition.

2. **Update `src/components/ui/button.tsx`** — Add `data-pressed:scale-[0.97]` to all 7 variants in `buttonVariants` variants object (lines 32-46).

3. **Update `src/components/ui/button.tsx`** — Add `active:scale-[0.97]` (or `0.95` for icon sizes) to all 11 size variants in `buttonVariants` size object (lines 18-31).

4. **Update `src/index.css`** — Add reduced-motion block for buttons (after line ~357) and pointer media queries for desktop/touch press feedback differentiation.

5. **Run typecheck + build** — Verify no regressions:
   ```bash
   npm run lint
   npm run build
   ```

## Boundaries

- **Do NOT touch**: `src/components/ui/drawer.tsx` (uses similar but separate thumb pattern), `src/components/AdminConsole.tsx` (Framer Motion — separate plan), `src/components/MobileInstallPrompt.tsx` (Framer Motion — separate plan).
- **Do NOT change** markup/structure — only motion properties (transition, active scale, data-pressed scale).
- **Do NOT add** new dependencies.
- **Do NOT change** `src/components/ui/dialog.tsx` (has its own press handling).
- If token names conflict with existing, STOP and report.

## Verification

- **Mechanical**:
  ```bash
  npm run lint    # tsc --noEmit passes
  npm run build   # vite build passes
  ```

- **Feel check** (run dev server, test in browser):
  1. **Button hover/press** — feels crisp, lifts 1px on hover, scales to 0.97 on press, returns smoothly
  2. **All 7 variants** — each shows press scale + color change
  3. **All 11 sizes** — each shows appropriate press scale (0.97 for standard, 0.95 for icons)
  4. **Reduced motion** (DevTools Rendering → Emulate `prefers-reduced-motion`) — all movement drops, color feedback remains
  4. **Touch device** (DevTools device toolbar → mobile) — tap shows color change only, no scale flicker

- **DevTools check** (Animations panel @ 10% speed):
  - Button hover: transform Y = -1px, bezier matches `--ease-smooth`
  - Button press: transform scale 0.97, bezier matches `--ease-snappy` (150ms)
  - No layout properties animated (only transform/opacity/color)

- **Done when**: All 7 variants × 11 sizes = 77 combinations show consistent press feedback; mechanical checks pass; feel-check confirms cohesive personality.

## Notes

- This is the **highest-leverage single fix** from the animation audit — one change propagates to 77+ button instances across the app.
- The existing `--ease-snappy` (cubic-bezier(0.2, 0.6, 0.3, 1)) and `--dur-fast: 150ms` tokens already exist and match AUDIT.md §3 budgets (100–160ms, strong ease-out).
- Touch devices get color-only feedback via `@media (pointer: coarse)` — prevents visual flicker on tap while preserving feedback.
- Reduced motion drops scale but keeps color transition — maintains feedback without movement.
- If any token name conflicts with existing, STOP and report.