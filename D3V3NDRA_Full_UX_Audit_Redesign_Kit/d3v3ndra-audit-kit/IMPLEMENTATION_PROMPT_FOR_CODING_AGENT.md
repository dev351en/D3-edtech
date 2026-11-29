# One-shot implementation brief — D3V3NDRA Modern Learning Atelier

You are the principal product designer, accessibility engineer and React architect for **D3V3NDRA Classes**. Refactor the existing public marketing site in `https://github.com/dev351en/D3-edtech` without replacing the student/admin portal. **Do not ship until P0 security and data-persistence defects are resolved and verified.**

## Product facts to preserve

- Solo teacher: Devendra Dubey, M.Sc. Chemistry, IIT Gandhinagar; IIT JAM AIR 403; bachelor's from DSPM's K. V. Pendharkar College, University of Mumbai; UG CGPA 9.95; PG CGPA 8.45.
- Local teaching in Gandhinagar, Gujarat; home tuition, individual/one-to-one tuition and small-group tuition.
- Classes 1–12; relevant school and competitive preparation as honestly described in existing content. Do not pretend all subject/exam claims have equal teacher specialization if not documented.
- Figures are separate: 172+ students taught across first two academic years, 21 enrolled in 2026 (third year), 30 NEET qualified, 50 JEE Main qualified, 21 JEE Advanced qualified. Do not sum overlapping qualifications or imply a future guarantee.
- Call and WhatsApp: **+91 87798 51143** (`tel:+918779851143`, `https://wa.me/918779851143`). Never use old contact information.
- One authentic educator photo and original brand logo. No generic stock students, false social proof, fictional testimonials or deceptive urgency.
- Brand deep blue `#1E3A5F` family in both light and dark themes. No client-side mod or unrelated visual style.

## Project constraints

- React 19, Vite, Tailwind 4, Base UI, Ant Design and Motion exist. Keep the public landing highly customized with Tailwind/CSS tokens + Base UI for accessibility. Keep Ant Design for authenticated portal tables/forms. Do not rewrite portal business logic just to improve visual branding.
- Reuse single-source content in `src/lib/instituteContent.ts`, update it carefully and synchronize `index.html` SEO where necessary.
- Single sign-in route: `/#signin` (or a robust router-based route applied everywhere). Do not maintain duplicate login forms. Server should determine role securely. Use native `<form onSubmit>`.
- The admin initialization endpoint must not permit unauthorized public takeover. Credentials and personal data must not live in public version control.
- The admissions API must store durably in a supported production database; client must show success only after real server confirmation. Add test coverage and avoid sample leads in production.

## Visual design direction

**The Modern Learning Atelier:** refined editorial academic site, blue graph-paper visual vocabulary, authentic teacher identity, thought-out typography, actual teaching evidence. Not a generic SaaS page.

**Use:** paper background `#F8FAFD`, text `#14283F`, navy `#1E3A5F`, subtle blue `#DCEAF7`, coherent blue diagram strokes; dark `#09182D` / `#102A49` / light blue accents. Verify contrast rather than trusting these sample tokens.

**Typography:** Fraunces used only for distinctive display headings (or an appropriate editorial alternative), DM Sans for legible body/UI, JetBrains Mono strictly for measurements and evidence. H1 around 58px desktop/38px mobile, body 16–18px. No arbitrary font mixing.

**Art:** custom original vector motifs for maths, science, chemistry and grade levels: number line, parabola, molecule, graph grid, a worksheet/assessment snippet. No fake screenshots, no unsourced outcomes, no Unsplash.

**Motion:** static proof, no count-up rolling numbers; small purposeful transitions under 240ms; `prefers-reduced-motion` respected across all components.

**Card discipline:** no more than two card-based sections; use editorial grids, rules and whitespace rather than rounding and shadowing every paragraph.

## Replace the 11-section homepage with this hierarchy

1. **Hero**: "Maths & Science tuition in Gandhinagar, taught personally." Put formats, CTA, educator identity and authentic portrait within first screen. Use an accessible concise proof line.
2. **Classes + tuition format**: actual grade/subject selector, programme bands for comparison, Home/Individual/Group. Do not assume Class 2 from "Classes 1–5" or Class 7 from "Classes 6–8". Pre-fill only verified user selections.
3. **A lesson in practice**: a 4-step actual method loop, with original lesson diagram and one authentic resource excerpt. Short copy, meaningful specifics.
4. **Meet the educator + results**: truthful biography/credentials and a single labelled examination-results strip with historical caveat. Remove repeated animated counters and redundant year timeline.
5. **Admissions**: five required fields, optional guardian/format/note; one clear CTA, privacy message, error recovery and direct call/WhatsApp fallback. Persist only on verified backend success.
6. **Concise FAQ + footer**: 5–6 relevant questions (fees discussed, scheduling, location, formats, materials, admissions), focused site links, clear portal sign-in link.

Remove the current long public portal marketing/sign-in card section; use dedicated `/#signin` page. Keep extended manifesto, biography and complete resource list only as collapsed content or a separate page if needed.

## Mandatory interactions

- All anchors work by mouse, keyboard and touch; click same section twice, hash re-navigation, sticky offset, browser back/forward.
- Mobile menu is an actual accessible modal/dialog/sheet using Base UI or React Aria: focus contained, background inert, Escape closes, focus restores, menu links scroll after unlock.
- Skip link is first keyboard stop, moves focus to main; headings and landmarks are logical.
- Enquiry fields have visible labels; errors associated to fields and audibly announced; account for phones with mobile keyboards and 200% zoom.
- Sign in uses a native form, Enter works, invalid auth gives safe error and no sensitive console logging.
- No fake form submit success, no client-only persistence, no claim of measured performance without measurement.

## Performance and build requirements

- Optimize existing ~1.3MB logo / app icons; avoid unnecessary external class photos.
- Verify fonts don't double download and hero photo has intrinsic dimensions. Prefer a critical image strategy based on actual LCP.
- Maintain code splitting for authenticated portal; no accidental public bundle of the entire dashboard.
- Ensure PWA service worker doesn't cache sensitive authenticated responses insecurely.
- Run `npm run lint` and `npm run build`, document results.
- Run the provided `test_live_site.py` at 320/375/768/1024/1440 widths and capture light/dark full-page shots. No horizontal overflow.
- Run Lighthouse desktop/mobile and report real scores; PWA is inspected separately (the score category was removed from Lighthouse).
- Test manually with NVDA+Chrome and TalkBack+Chrome; do not claim a programmatic AX tree replaces them.
- Core Web Vitals goals at field p75: LCP ≤2.5s, INP ≤200ms, CLS ≤0.1; don't invent absent CrUX data.

## Acceptance and deliverables

Deliver a working, tested website, not only mockups. Include change list per file, screenshot comparison, bug/regression test results, Lighthouse JSON/HTML, detailed accessibility findings, and explanation of which source-based P0 issues were fixed. Confirm factual copy and mobile accessibility. **Do not push unsafe changes directly to production; use a reviewable branch/PR and a preview deployment first.**

Refer to `DESIGN_AUDIT_AND_REDESIGN_BRIEF.md` and `manual_screenreader_checklist.md` for the complete UX and accessibility criteria.
