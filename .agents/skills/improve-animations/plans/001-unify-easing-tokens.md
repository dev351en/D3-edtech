# 001 — Unify easing tokens across all motion

- **Status**: DONE
- **Commit**: 1447fa2
- **Severity**: HIGH
- **Category**: Easing & Duration / Cohesion & Tokens
- **Estimated scope**: 4 files, ~30 lines changed
- **Completed**: 2026-11-29 — tokens added to `:root` and `.dark`, applied in `button.tsx`, `switch.tsx`, `toast.tsx`, the `data-enter` entrance animations, and the base link/skip-link transitions. `npm run lint` and `npm run build` pass.

## Problem

The codebase uses **three different easing curves** for similar UI interactions:

| Location | Curve | Duration | Use Case |
|----------|-------|----------|----------|
| `src/components/ui/button.tsx:11` | `cubic-bezier(0.16, 1, 0.3, 1)` | 150ms | Button hover/press (primary, ghost, outline, etc.) |
| `src/components/ui/switch.tsx:22` | **implicit `ease`** (no explicit easing) | 150ms | Switch thumb translate |
| `src/components/ui/toast.tsx:102` | `cubic-bezier(.22,1,.36,1)` | 500ms | Toast transform/opacity/height |

And in CSS tokens:
| Location | Curve | Duration | Use Case |
|----------|-------|----------|----------|
| `src/index.css:287-304` | `cubic-bezier(0.16, 1, 0.3, 1)` | 500ms/700ms | `fade-in`, `fade-up`, `scale-in` entrance animations |

**Why it matters:** Users feel the inconsistency. A button press feels crisp (custom ease-out), a switch toggle feels mushy (default `ease`), a toast slides differently. The "personality" of the interface fractures across components.

**Current code excerpts:**

```tsx
// src/components/ui/button.tsx:11 — current (correct reference)
transition-[transform,background-color,border-color,color] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)]
```

```tsx
// src/components/ui/switch.tsx:22 — current (MISSING easing)
transition:translate_.15s,border-radius_.15s,scale_.1s_.1s,transform-origin_.15s
```

```tsx
// src/components/ui/toast.tsx:102 — current (DIFFERENT curve)
transition:transform_.5s_cubic-bezier(.22,1,.36,1),opacity_.5s,height_.15s,background-color_.5s
```

```css
/* src/index.css:302-304 — current entrance animations */
[data-enter="fade-up"] { animation: fade-up 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
[data-enter="fade-in"] { animation: fade-in 0.5s ease-out forwards; }
[data-enter="scale-in"] { animation: scale-in 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
```

## Target

**One canonical easing token** for all "smooth exit" motion (buttons, switches, toasts, entrances):
- **Token**: `--ease-smooth: cubic-bezier(0.16, 1, 0.3, 1);`
- **Duration tokens**: `--dur-fast: 150ms; --dur-enter: 500ms; --dur-enter-slow: 700ms;`

All components reference tokens. No hardcoded curves in component files.

```css
/* src/index.css — target tokens in :root and .dark */
--ease-smooth: cubic-bezier(0.16, 1, 0.3, 1);
--ease-snappy: cubic-bezier(0.2, 0.6, 0.3, 1);  /* for future use */
--dur-fast: 150ms;
--dur-enter: 500ms;
--dur-enter-slow: 700ms;
```

```tsx
// src/components/ui/button.tsx — target (unchanged, already uses the curve)
transition-[transform,background-color,border-color,color] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)]
/* becomes: duration-[var(--dur-fast)] ease-[var(--ease-smooth)] */
```

```tsx
// src/components/ui/switch.tsx:22 — target
transition: translate var(--dur-fast) var(--ease-smooth),
            border-radius var(--dur-fast) var(--ease-smooth),
            scale 100ms var(--ease-smooth),
            transform-origin var(--dur-fast) var(--ease-smooth)
```

```tsx
// src/components/ui/toast.tsx:102 — target (align to token, keep 500ms duration)
transition: transform var(--dur-enter) var(--ease-smooth),
            opacity var(--dur-enter) var(--ease-smooth)
/* height/background-color removed — see plan 003 */
```

```css
/* src/index.css — target entrance animations */
[data-enter="fade-up"] { animation: fade-up var(--dur-enter-slow) var(--ease-smooth) forwards; }
[data-enter="fade-in"] { animation: fade-in var(--dur-enter) var(--ease-smooth) forwards; }
[data-enter="scale-in"] { animation: scale-in var(--dur-enter) var(--ease-smooth) forwards; }
```

## Repo conventions to follow

- **CSS custom properties** in `src/index.css` `:root` and `.dark` blocks (lines 53–127)
- **Tailwind arbitrary values** with `var()` for tokens: `duration-[var(--dur-fast)]`, `ease-[var(--ease-smooth)]`
- **Button** (`src/components/ui/button.tsx:11`) is the exemplar — already uses the correct curve
- **No new dependencies**; only CSS + Tailwind arbitrary values

## Steps

1. **Add tokens to `src/index.css`** — Insert `--ease-smooth`, `--dur-fast`, `--dur-enter`, `--dur-enter-slow` in both `:root` (line 53) and `.dark` (line 112) blocks.

2. **Update `src/components/ui/button.tsx`** — Replace `duration-150 ease-[cubic-bezier(0.16,1,0.3,1)]` with `duration-[var(--dur-fast)] ease-[var(--ease-smooth)]` in the `buttonVariants` base string.

3. **Update `src/components/ui/switch.tsx`** — Replace the thumb `className` transition string with token-referencing version using `var(--dur-fast)` and `var(--ease-smooth)`.

4. **Update `src/components/ui/toast.tsx`** — Replace the hardcoded `cubic-bezier(.22,1,.36,1)` and `500ms` with `var(--dur-enter)` and `var(--ease-smooth)` in the `Toast.Root` className template literal.

5. **Update `src/index.css` entrance animations** — Replace hardcoded durations/curves in `[data-enter="fade-up"]`, `[data-enter="fade-in"]`, `[data-enter="scale-in"]` with token references.

6. **Run typecheck + build** — Verify no regressions.

## Boundaries

- **Do NOT touch**: `src/components/ui/drawer.tsx` (uses similar but separate thumb pattern — separate plan if needed), `src/components/AdminConsole.tsx` (Framer Motion — separate plan), `src/components/MobileInstallPrompt.tsx` (Framer Motion — separate plan).
- **Do NOT change** markup/structure — only motion properties (transition, animation, duration, easing).
- **Do NOT add** new dependencies.
- If token names conflict with existing, STOP and report.

## Verification

- **Mechanical**:
  ```bash
  npm run lint    # tsc --noEmit passes
  npm run build   # vite build passes
  ```

- **Feel check** (run dev server, test in browser):
  1. **Button hover/press** — feels crisp, lifts 1px on hover, scales to 0.985 on press, returns smoothly
  2. **Switch toggle** — thumb slides with same "snap" as button press, no mushy `ease` default
  3. **Toast appear/dismiss** — slides in/out with same personality as button, no different curve
  4. **Section entrance** (`data-enter`) — fade-up/scale-in all share the same smooth ease-out
  5. **Reduced motion** (DevTools Rendering → Emulate `prefers-reduced-motion`) — all movement drops, opacity feedback remains

- **DevTools check** (Animations panel @ 10% speed):
  - Button hover: transform Y = -1px, bezier matches `(0.16, 1, 0.3, 1)`
  - Switch thumb: translate X, same bezier
  - Toast: transform X/Y + opacity, same bezier
  - Section entrance: opacity + transform, same bezier

- **Done when**: All five interactions share the exact same cubic-bezier curve via tokens; mechanical checks pass; feel-check confirms cohesive personality.