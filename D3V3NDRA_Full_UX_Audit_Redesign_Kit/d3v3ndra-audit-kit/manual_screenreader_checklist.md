# Screen-reader and keyboard manual QA checklist

**Status:** UNTESTED on live deployment from the ChatGPT runtime. These are reproducible human test cases, not results.

## Windows NVDA + Chrome

1. Start NVDA. In Chrome, visit the home page and press `H` to move between headings. The heading hierarchy should start with one `H1`, then meaningful H2s and nested H3s; no header/footer logo should be announced as a heading before the actual page headline.
2. Press `D` to list landmarks. Verify identifiable banner, main, primary navigation, and contentinfo. `#main-content` should not leave focus in the header.
3. Press `Tab` immediately after load. `Skip to main content` must be first and visually revealed. Press `Enter` and confirm NVDA announces the main content/heading.
4. Press `K` to inspect links; verify `Enquire`, `Meet Devendra Dubey`, `Classes`, `Results`, `Sign In` have meaningful names and correct targets.
5. Open and close the mobile menu with viewport emulation OR real Android. Focus should move into the dialog, remain inside while open, close on `Escape`, and return to the menu trigger. Ensure the rest of the page is not keyboard-focusable while the dialog is modal.
6. In Admissions, activate submit with no fields. The five required errors should be **audibly announced** or be reachable through field descriptions. `aria-invalid` should reflect invalid state.
7. Navigate the Class and Subject dropdowns by keyboard; hear their labels, selected values, and errors. Test a 10-digit invalid phone format without completing a submission.
8. Open the optional details block. Hear expanded/collapsed state and ensure expanded controls are reachable in logical order.
9. Open two FAQ answers; hear `expanded`, `collapsed`, and appropriate panel associations without unexpectedly changing focus.
10. Activate the theme toggle. The button should announce what mode the next click will select, not just current state.
11. Navigate to the dedicated sign-in page, fill account name and password, then press Enter. Form submission should work from both inputs with understandable error feedback for invalid credentials.
12. Inspect counters: exactly **172+, 21, 30, 50, 21** (individually) should be announced with meaningful labels, never intermediary animation numbers.

## Android TalkBack + Chrome

1. Explore by touch, then swipe through the first two screens and ensure heading, phone CTA, and teacher identity are audible.
2. Confirm 44×44 CSS pixel targets and adequate spacing on the collapsed mobile header.
3. Open mobile menu and swipe: focus should not escape to background hero controls.
4. Use admissions input with on-screen keyboard. Ensure the select popovers do not hide essential actions or trigger unexpected zoom.
5. Check landscape or display/font scaling at 200%, especially the stats rail and results cards.

## Optional macOS VoiceOver + Safari / iOS VoiceOver

Repeat headings, menus, forms, dialogs, links, testimonials/results and validation. Record *exact spoken output* and keyboard/finger path, not just pass/fail.

## Reduced motion and contrast

- Set OS Reduce Motion, reload. Numbers should display their final values immediately; scroll and section entrance animations should be disabled.
- Set high contrast; check all thin rules, button boundaries, and focus outlines.
- Verify normal text contrast at least 4.5:1, large text at least 3:1; images/controls have appropriate non-text contrast.

## Pass/fail record template

| Test | Device / browser / assistive tech | Actual speech or focus behavior | Result | Screenshot/video |
|---|---|---|---|---|
| Skip link | | | | |
| Mobile modal menu | | | | |
| Form errors | | | | |
| Exam results labels | | | | |
| FAQs | | | | |
| Login Enter key | | | | |
