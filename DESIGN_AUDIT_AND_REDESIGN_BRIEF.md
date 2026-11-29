# D3V3NDRA Classes — Evidence-led UX Review & Distinctive Redesign System

**Prepared:** 29 November 2026  
**Scope:** Source review + accessible design research + a repeatable live-browser QA pack.  
**Repository:** https://github.com/dev351en/D3-edtech  
**Target deployment:** https://d3v3ndra-classes.vercel.app/  
**Proposed design direction:** **The Modern Learning Atelier — Academic blue, editorial confidence, authentic teaching evidence.**

> **Verification honesty:** The Vercel URL could not be retrieved from this runtime. No live Chrome screenshots, Lighthouse scores, NVDA/VoiceOver speech output, page heights, or 75th-percentile field Core Web Vitals were obtained. All such measurements are **unverified** until the browser runner is run from a network that can reach the deployment. Code-level findings are grounded in the repository as inspected November 29, 2026. Do not treat this as a completed live-device test.

---

## Executive conclusion

The homepage is a **solo academic tutor's admissions page**, but its composition and amount of feature copy make it behave like a generic SaaS launch page. The public-facing sections repeatedly explain the same value proposition as cards, counters, badges, timeline stages, principles, and portal tiles. That abundance of UI patterns can produce an unmistakably generated appearance even when the individual components are technically competently styled.

The solution is not more gradient, glassmorphism, animation, icon packs, mascots, or a different all-in-one UI kit. It is **editorial reduction, art direction, and specificity**. A parent wants to know four things quickly: *Can this educator teach my child's class and subjects? What makes this teacher credible? How would tuition work? How can I ask about availability and fees?* A student wants a secure sign-in. Those are two different journeys and should be visually and structurally separated.

**Recommended priorities:** (1) security and back-end integrity; (2) one coherent sign-in flow; (3) a short, purposeful homepage; (4) a custom, constrained component vocabulary; (5) performance and accessibility verification in actual browsers.

---

## 1. Evidence inventory / what was actually reviewed

### Code evidence inspected

- `src/components/AuthScreen.tsx` — landing section order and `#signin` routing.
- `src/components/landing/LandingHeader.tsx` — header and mobile sheet, sign-in destination, navigation.
- `src/components/landing/LandingHero.tsx` — hero headline, student stats, educator portrait, animated counters.
- `src/components/landing/LandingClasses.tsx` — four course cards, external Unsplash images, arbitrary class prefill.
- `src/components/landing/LandingOfferings.tsx` — tuition formats, results and included materials.
- `src/components/landing/LandingStory.tsx` — educator biography, philosophy and timeline.
- `src/components/landing/LandingAdmissions.tsx` — enquiry validation, optional details, API success and WhatsApp confirmation, FAQs.
- `src/components/landing/LandingPortalAccess.tsx` — inline sign-in form and four SaaS-like portal modules.
- `src/components/SignIn.tsx` — separate sign-in card, click-based button, demo quick-fill.
- `src/components/landing/LandingFooter.tsx` — footer content, links, contact and small type.
- `src/lib/inPageNav.ts` — delegated click navigation, focus transfer and scroll behavior.
- `src/lib/instituteContent.ts` — actual public copy, stats, class catalogue and CTA strings.
- `src/index.css` and `src/contexts/ThemeContext.tsx` — typography, light/dark tokens, motion and focus styling.
- `server.ts`, `server/store.ts`, `server/auth.ts`, `package.json`, `vite.config.ts` — back-end persistence, authentication and PWA configuration.

### Live tests requested / actual status

| Test | Requested | Evidence in this review | Status |
|---|---|---|---|
| Homepage click-through | Every navigation and card action | Source routes and handlers only | **NOT LIVE-TESTED** |
| Desktop + mobile screenshots | 320, 375, 768, 1024, 1440 px | Playwright screenshot runner supplied | **NOT CAPTURED** |
| Keyboard-only | Tab, Enter, Escape, dialog focus | Browser test cases supplied; source inspection | **NOT LIVE-TESTED** |
| Screen reader | NVDA, ChromeVox, TalkBack | Manual script + accessibility-tree capture supplied | **NOT LIVE-TESTED** |
| Lighthouse | Mobile and desktop reports | Reproducible CLI commands supplied | **NOT SCORED** |
| Core Web Vitals | LCP, INP, CLS | Thresholds and RUM plan, no field data | **NOT MEASURED** |
| Page length | px, screenfuls, words, section heights | 11 main sections from component tree; measuring script supplied | **PIXEL HEIGHT UNVERIFIED** |
| Backend admission persistence | Valid form saves and survives reloads | Code analysis; no test submission | **NOT VERIFIED END-TO-END** |

**Check the exact live target:** The supplied hostname might be deployment-protected, unpublished, configured to a different URL, or simply blocked in this environment. Only the hosting dashboard or a browser with direct access can distinguish those cases.

---

## 2. Site length, reading friction, and conversion architecture

### Confirmed page architecture (in order)

1. `#overview` — hero + educator credentials + proof counters.
2. `#classes` — four grade-band cards.
3. `#educator` — qualifications + biography + badges.
4. `#how-we-teach` — three format cards + process workflow.
5. `#results` — three examination outcome cards.
6. `#what-you-get` — resource commitment + 12 included resource types.
7. `#philosophy` — eight principles + founder note.
8. `#journey` — teaching-years timeline.
9. `#admissions` — conversion form.
10. `#portal-access` — four portal feature cards + another sign-in form.
11. `#faq` — eight accordion questions.
12. Footer — links, founder, call/WhatsApp/Enquire.

**These are confirmed sections, not measured pixel heights.** Precise document height and number of mobile screenfuls require a real rendered page; the included script records every section's `offsetHeight`/bounding box, `documentElement.scrollHeight`, main text word count, and equivalent screenfuls at the five required viewports.

### Why it feels too long even before measuring pixels

The user is shown the same proof in different packaging: the opening stats rail shows achievement figures, Results repeats examination results, and the Journey timeline repeats cohort size and teaching year. The educator's qualifications appear in the opening panel, Educator section, biography and footer. The teaching method appears in the hero, How We Teach, Resources and Philosophy. Finally, the homepage shifts to software feature marketing just after asking for admission details. Every module has its own bold card, heading, and decorative treatments; the page has little rest.

### Recommended content architecture: six intentional modules

**0. Utility nav:** Brand, Classes, Tuition Options, About, Results, Enquire; quiet Sign In link. Header should not look like a fintech app.

**1. Hero — decision in 5 seconds.** Simple promise, one specific supporting paragraph, one enquiry CTA, one contact fallback, credible educator photograph/credentials. Place the direct call/WhatsApp route within one glance. The first screen should say Gandhinagar and home / one-to-one / small-group tuition clearly.

**2. Programmes + tuition options together.** Let user select their *actual* class (1–12) and subject, then tuition format. Avoid grade-band buttons that silently preselect a random class.

**3. The teaching method in evidence, not slogans.** A single teaching-loop diagram (Understand → Practise → Test → Review) alongside one concrete sample: what a chapter assessment or feedback note actually looks like. Do not add an invented sample achievement.

**4. Educator + transparent outcomes.** One clean educator story, verified qualification list, and one results strip with appropriate denominators/disclaimers. Merge redundant hero/results/timeline numbers.

**5. Admissions.** Short form, accurate contact number, what happens next, real privacy notice; optional logistics hidden until needed. Lead with clear offer and response expectation rather than an overdesigned contact panel.

**6. Focused FAQ + footer.** Retain 5–6 questions that resolve real purchase barriers (availability, fees discussion, teaching formats, subject coverage, materials, timing). Link to Sign In separately instead of embedding full portal marketing on the public homepage.

**Fold away, not necessarily delete:** full eight-principle manifesto, detailed story/timeline, additional subject teaching methods, comprehensive materials list. They can live on a separate `About` or `Teaching Approach` page only if visitors need them; otherwise they're avoidable page weight.

### Page-length targets (design targets; not measured results)

- **Information to first CTA:** immediate, within one viewport at 375 px mobile.
- **Answer to “Do you teach Class 7 Maths?”:** within two taps / up to one short scroll from hero.
- **Answer to “How do I enrol?”:** one click/anchor from every relevant program card.
- **All essentials before FAQs:** preferably **5–7 meaningful content blocks**, not 11 prominent modules.
- **Admissions field count:** keep the five required fields; make dependent options progressive and optional.
- **Do not set a fixed pixel height** as a quality target. Measure task completion and reading friction; a short page that hides necessary information is not better.

---

## 3. P0 security and operational issues before design polish

| # | Issue and code evidence | Impact | Specific correction | Effort |
|---|---|---|---|---|
| P0-1 | `data/portal-store.json` is tracked and includes seeded student/account fields, password hashes, fee ledger, and academic records. | Account privacy, credential security and trust. | Audit whether any rows are genuine; if so restrict access and treat exposure seriously. Remove account data from repo and history safely, rotate credentials, add ignores; use synthetic data only in fixtures. | M/L |
| P0-2 | `server/store.ts` seeds multiple named student accounts with predictable credentials. | Unauthorized access if seeded students exist on public production. | Never deploy shared non-demo passwords; rotate live accounts; segregate demo environment and synthetic user. | M |
| P0-3 | `server.ts` has a public first-run `POST /api/auth/claim-admin` endpoint if administrator not yet configured. | Potential unauthorized initial admin claim under particular production settings. | Restrict first-run provisioning to a trusted authenticated setup/deployment path, not an unauthenticated public endpoint. | M |
| P0-4 | `getStore/saveStore()` persists data in `data/portal-store.json`; API relies on Express. A standard static Vercel build does not automatically provide this durable Node process or persistent writable filesystem. | Enquiries or portal mutations may fail or be non-durable depending on deployment configuration. | Deploy a supported server/API layer and persistent Postgres/Supabase DB, confirm migration, backups and status endpoint; add monitored smoke tests. | L |

The above are source-supported **risks**, not evidence that live user accounts have been compromised or that a successful exploit occurred. Confirm actual production deployment configuration before assigning incident status.

---

## 4. P1 conversion, navigation and accessibility issues

| # | Issue | Location | Evidence | Fix | Effort |
|---|---|---|---|---|---|
| P1-1 | Header sign-in route conflicts with app routing | `LandingHeader.tsx` ~204–210; `AuthScreen.tsx` ~34–38 | Header uses `/signin`; app only detects `#signin` | Use `/#signin` everywhere (or move to a proper router and route). Verify direct URL, refresh, back and mobile. | S |
| P1-2 | Two login forms | `LandingPortalAccess.tsx` + `SignIn.tsx` | Inline form on homepage coexists with dedicated sign-in | Portal section should become a one-line sign-in link / portal preview, not a second credential form. | M |
| P1-3 | Normal sign-in UI cannot explicitly request admin flow | `SignIn.tsx` / `server.ts` | UI passes only email/password; backend chooses admin branch with role flag | Decide role on trusted server identity; keep one sign-in page without separate student/admin tabs. | M |
| P1-4 | Form Enter-key behavior is weaker than native form | `SignIn.tsx` | Inputs and click-button do not sit inside `<form onSubmit>` | Wrap in native form; handle form submit; associate alert with inputs; remove debugging `console.log` of login response. | S |
| P1-5 | Course card sets arbitrary class | `instituteContent.ts` `COURSE_CATALOGUE` | Classes 1–5 chooses Class 2, Classes 6–8 chooses Class 7 | Prefill a **grade band**, prompt actual grade, or open selector; no assumed class. | S/M |
| P1-6 | Unapproved external classroom imagery | `LandingClasses.tsx` | Four external Unsplash image URLs; conflicts with brand constraints | Remove; replace with original blue academic visual language in CSS/SVG, without implying students are pictured. | M |
| P1-7 | Mobile menu uses modal semantics without full focus containment | `LandingHeader.tsx` | `role="dialog"` + `aria-modal="true"` and focus entry/return, but no focus trap or inert underlying content when open | Use Base UI / React Aria Dialog/Sheet or complete a correct modal focus and background-inert implementation. | M |
| P1-8 | Hero rolling counter ignores reduced-motion setting | `LandingHero.tsx` | Custom `RollingCounter` animates IntersectionObserver + setTimeout despite preference; separate `AnimatedCounter` handles reduced motion | Consolidate counter implementation or make all counters static, final-value-first. | S |
| P1-9 | Hero offer is too generic | `instituteContent.ts` `HERO` | “Learn from an IITian” does not identify location, format or who it helps | Lead with “Maths & Science tuition in Gandhinagar”; present IIT credential as evidence, not product description. | S |
| P1-10 | Enquiry capture lacks documented operational observability | `LandingAdmissions.tsx`/`server.ts` | Browser success depends on API response; back-end persistence is filesystem-based | Durable DB, monitoring, duplicate protection, request ID, sanitized server errors, manual enquiry audit trail. | L |

---

## 5. P2/P3 refinements and precise content observations by section

### Hero

**Source:** `LandingHero.tsx`. The layout currently has a large H1, a second supporting paragraph, two CTA buttons, a portrait/credential card, a multi-row definition-list stat rail, and an extra disclaimer. This is a lot competing for first attention.

- **Keep:** authentic educator photograph, IIT Gandhinagar M.Sc., JAM AIR 403, a single primary CTA.
- **Change:** headline to define service, not an institution prestige statement. Use the academic credential as a line immediately below.
- **Remove:** rolling arcade counters on first impression; initial zeroes are distracting and fail reduced-motion intention.
- **Compress:** hero proof to one short line or 3 concise academic facts rather than full credentials table.
- **Visual:** place a single quiet cobalt square-grid backdrop behind photo; no fuzzy radial glow that appears to imitate SaaS dashboard art direction.

**Suggested H1:** “Better questions. Stronger foundations.”  
**Supporting line:** “Maths and Science tuition in Gandhinagar, taught personally by Devendra Dubey — M.Sc. Chemistry, IIT Gandhinagar. Classes 1–12, boards and selected entrance preparation.”  
**CTA:** “Ask about a class”  
**Secondary action:** “Call the educator”  
**Trust microcopy:** “Home tuition · Individual · Small groups · Schedule confirmed on enquiry.”

Alternative more direct H1: **“Maths & Science tuition in Gandhinagar, taught personally.”** This is less poetic and likely better for cold search visitors. A/B testing can decide later; use the direct version initially if local search traffic is the priority.

### Classes

- Four uniform image cards look like off-the-shelf site-builder blocks. Replace stock image headers with custom age-appropriate **academic motifs** (numbers, a compass and graph, molecular bonds, an elegant equation) as low-density SVG line art.
- Explicitly separate primary/middle/boards/senior/entrance prep, but don't automatically choose the wrong actual class.
- Make each card useful: “Subjects covered”, “best for”, and “Ask about this programme”. Remove duplicative chips that repeat paragraph text.
- Avoid “Class 11–12 Boards + JEE/NEET” implying equal specialist expertise in all exam domains unless explicitly confirmed.

### Educator

- The real qualification story is the strongest differentiation and must not be buried among decorative badge clusters.
- Keep one high-quality personal photo, clear institutional credentials, undergraduate college, degree and CGPA facts, JAM rank. Avoid changing IIT credential phrasing to imply a B.Tech from IIT; it is an M.Sc.
- Replace symbolic “academic emblem” with a strong editorial composition of **actual text + verified portrait**, optionally an original line motif rather than another crest.
- Biography should be 120–180 words on landing, with a separate “Read full story” path if necessary.

### How We Teach

- Three tuition formats are real and useful, but the current repeated card pattern is visually heavy.
- Show them as a compact, accessible 3-option comparison with one selected format; reveal practical differences, not seven repeated generic bullets per card.
- Show actual pedagogy through a 4-step lesson example: Explain → Guided problem → Independent attempt → Review. One authentic sample beats eight slogans.

### Results

- Keep the three exam groups **30 NEET, 50 JEE Main, 21 JEE Advanced** separately; do not add them, assume unique students, or imply that outcomes are future guarantees.
- Label what “qualified” means, timeframe, and what “associated with the institute” means if known; otherwise avoid implying causal certainty.
- Instead of three giant `54px` counters plus another results block in the hero, publish the figures in one compact evidence panel.
- No fake ratings, fake exam rank claims or generic student-avatar grid.

### What You Get

- The 12-item resources grid reads as a feature inventory. Collapse to four concrete groupings: **Notes**, **Practice**, **Tests**, **Feedback**. A “View full resource list” disclosure can preserve detail.
- Show a real, privacy-safe excerpt from a worksheet as a designed HTML/CSS preview instead of a decorative generic learning illustration.

### Philosophy

- Eight equally weighted principles become a dense manifesto; most visitors won't need it before asking for fees or timing.
- Keep one distinctive statement and one specific explanation of the assessment/feedback loop. Move the rest under an “About my teaching” page.
- Avoid shadowy quote cards with gradients and quotation icons as a generic “founder testimonial” pattern.

### Journey

- Repeats 172, 21 and third teaching year already established. Merge with educator section or remove.
- An institute's chronology is less useful than locality, subject coverage, teaching method, schedule and contact.

### Admissions

- Five required fields are a good lean baseline. Retain that simplicity.
- Surface exact location/area restriction and response expectations without making guarantees. Asking for an alternative grade/class must be truthful.
- Keep no-assumed-admission wording and confirmed server success. Use a stable reference ID if the backend supports it.
- On API failure, preserve completed fields, show polite recovery, and prominently offer direct phone/WhatsApp contact.
- Give guardians a concise, understandable privacy notice and appropriate contact/data retention information, especially because children's data may be collected.

### Portal Access and Sign In

- One short public link: “Already enrolled? Sign in to your student workspace.” The landing page should not explain the portal's UPI ledger, cohort analytics and proctoring under a broad marketing promise.
- Keep Ant Design components in authenticated portal, where forms/tables/desks benefit from it. Use one native form-based sign-in.
- Ensure the student portal's sample/dummy data never masquerades as real users.

### FAQ

- Keep 5–6 top questions. The remaining answers can be concise footer notes, program details or a separate FAQ page.
- Shorten mobile accordion rows to allow better scanning; use `aria-expanded`, focus retention and adequate target size.

### Footer

- Include clear locality, phone, WhatsApp, Sign In, and a very small number of helpful links.
- Raise ultra-small UI text (9.5–11.5 px) to readable sizes; avoid low-opacity white text over navy, especially for important contact or disclaimer content.
- Remove institutional hyperbole and repeat statements.

---

## 6. What specifically makes the current visual composition look “AI slop”

These are **source-derived pattern risks**, not claims of visually seeing the inaccessible live deployment. They become especially likely to look generic when repeated together.

| Pattern in source | How it harms personality | More distinctive treatment |
|---|---|---|
| Excessive cards (`rounded-2xl`, border, shadow) across almost every section | Each block has same visual weight; feels generated | Use open editorial sections, hairlines and one carefully articulated feature panel |
| Repeated icon + tiny eyebrow + heading + text | Generic SaaS anatomy, no academic identity | Use original mathematical/chemical diagrams as visual grammar |
| Soft radial glow behind hero | Expected AI landing visual | Clean paper field, strong type and actual teacher portrait |
| Repeated achievements as animated large numbers | Gamified hype instead of honest academic data | Quiet, static data strip with date/denominator and disclaimers |
| Several icon/badge clusters for credentials | Real qualifications presented like gamification achievements | Short credential list with distinctive typographic hierarchy |
| Unsplash classroom stock photography | Generic and conflicts with authentic solo-educator positioning | One authentic tutor image; custom vector art only elsewhere |
| Timeline + manifesto + philosophy + feature grids | Over-explains a simple service | Focus on outcomes of a lesson, formats, contact |
| Public portal feature marketing + login | Product SaaS sales template bleeding into tuition landing | Separate student workspace flow |
| Three typography families used indiscriminately | Visual inconsistency if serif, mono and sans compete | Assign one explicit job to each font, limit overall hierarchy |
| Arcade counters and decorative transitions | Motion for decoration, not comprehension | Static proof; animate only meaningful disclosure or progress |
| Very small uppercase labels with wide tracking | Decorative detail that can reduce readability | Use small caps rarely, at readable minimum sizes |
| Same border radius/padding on all surfaces | No unique composition, monotonous spacing | Selective corner geometry (e.g., 4px for evidence panels; 16px only forms) |

### 12 non-negotiable art-direction rules

1. **One hero illustration treatment**, not five interchangeable abstract backgrounds.
2. **No gradients applied to every section.** Restrict surface gradients to a specific narrative moment, if at all.
3. **No stock people imagery** and no synthetic student faces presented as real.
4. **No card wall.** Two card-based sections maximum on the public homepage.
5. **No vanity numbers** that have no provenance or context.
6. **No unnecessary animations** on page load; reduced motion must be correct.
7. **No repetitive “powerful / seamless / transformative” copy.** Use precise claims.
8. **No generic feature labels** without describing the real tutoring experience.
9. **No made-up social proof** or fake urgency.
10. **No default shadcn/AntD look left unmodified** on the public marketing page.
11. **No sacrificing mobile reading** for desktop art direction.
12. **No using 20 different components when 7 well-designed primitives suffice.**

---

## 7. Recommended art direction: The Modern Learning Atelier

### Visual thesis

Think **modern scientific notebook + editorial education journal + understated digital product**. The brand blue must feel deliberate, not a background fill. White/cream space communicates thoughtfulness; custom diagrams communicate teaching; the teacher photo communicates authenticity.

### Palette: light

| Token | Suggested starting value | Application |
|---|---|---|
| `--ink` | `#14283F` | Primary headings |
| `--brand-navy` | `#1E3A5F` | Core brand, primary action |
| `--brand-blue` | `#2C5B94` | Active states, secondary diagrams |
| `--brand-light` | `#DCEAF7` | Subtle highlight/panel |
| `--paper` | `#F8FAFD` | Background |
| `--card` | `#FFFFFF` | Input surfaces and single photo card |
| `--muted-text` | `#52677E` | Descriptive copy (verify contrast) |
| `--rule` | `#CAD7E5` | Hairlines and notebook edges |
| `--equation` | `#5277B1` | Formula/art details |
| `--whatsapp` | Use official WhatsApp green minimally | Contact action only |

### Palette: dark

| Token | Suggested starting value | Application |
|---|---|---|
| `--background` | `#09182D` | Deep-blue night canvas |
| `--surface` | `#102A49` | One-level elevated surface |
| `--heading` | `#F6FAFF` | Main text |
| `--body` | `#D2DFEB` | Body text |
| `--border` | `#2B4767` | Dividers |
| `--accent` | `#8BC2FF` | Icons, links and selective UI emphasis |
| `--accent-soft` | `#193A5D` | Detail tiles and active sections |

These are **proposed tokens**, not audited contrast-approved production values. Test every pairing against WCAG after real UI is composed. Avoid navy text on navy gradient and blue-on-blue controls with poor contrast.

### Typography

**Preferred stack:** use `Fraunces` *selectively* for H1/H2 (or test `Newsreader` for more editorial tone), `DM Sans` for body/UI, and `JetBrains Mono` for figures/short technical annotations only. All three are already in the repo; a migration is unnecessary if used with restraint. Typography is about pairing and hierarchy, not acquiring more fonts.

- Hero H1 desktop 58–68px, mobile 36–42px, elegant tighter tracking but not cramped.
- H2 desktop 34–42px, mobile 28–32px.
- Standard body 16–18px, line-height 1.55–1.7.
- Labels and controls 14px+, except truly nonessential metainfo that passes contrast.
- Avoid code-style mono text for unrelated narrative paragraphs.
- Target 60–72 characters on long explanatory passages.

### Signature motifs

**Physics:** thin vector force arrows and an equilibrium diagram.  
**Chemistry:** a restrained molecule bond structure / lattice.  
**Maths:** a parabola drawn on coordinate paper, not a random calculator icon.  
**Class-level navigation:** four unique line diagrams differentiated by academic complexity, all in one stroke vocabulary.  
**Print metaphor:** ruled notebook margins and index labels *only* near relevant lesson content.

If a playful art direction is desired, introduce a **small original 8-bit blue academic motif** as a recurring digital signature, not as a full Ghibli/pixel-art wallpaper that competes with content. This honors the user's blue creative design interests without reducing a trust-oriented admissions site to a children's game.

### Motion

- Default static hero.
- 150–240ms opacity/translate for revealing *user-invoked* details.
- Native anchor navigation; honor reduced motion.
- No infinite loops, floating icon clusters, count-ups, auto-scrolling testimonials, or page-wide blur transitions.
- State changes are communicated by both shape/content and animation; don't rely on color alone.

---

## 8. Preferred component architecture and library comparison

The existing stack already contains **React 19, Tailwind 4, `@base-ui/react`, Ant Design 6, Motion, and Lucide**. Do not rewrite the entire portal merely to change its visual brand.

| Library | What it offers | Fit for D3V3NDRA | Decision |
|---|---|---|---|
| **Base UI** — https://base-ui.com/ | Accessible headless interaction primitives without prescribed styles | Excellent for custom menu, dialog, accordion, select | **Primary landing-page interaction layer**, already present |
| **Tailwind CSS** — https://tailwindcss.com/ | Utilities + CSS-token workflow | Already present; good for bespoke compositions | **Keep**, create small design-token vocabulary |
| **shadcn/ui** — https://ui.shadcn.com/ | Source-owned component scaffolds; Base UI now default | Useful for forms and controls but defaults often look generic when copied wholesale | **Borrow selectively**, never use its gallery as your art direction |
| **React Aria** — https://react-aria.adobe.com/ | Strong screen reader, keyboard and touch patterns | Especially useful if mobile sheet/dialog and form need rigorous accessibility | **Alternative** to Base UI for complex controls; avoid unnecessary double stack |
| **Ant Design** — https://ant.design/ | Data-heavy app and admin controls | Good for student/admin portal tables, tests, fees; visually enterprise-like for public site | **Keep in authenticated portal**, reduce on landing |
| **Mantine** — https://mantine.dev/ | Large accessible React component set/hooks | Good single-system option for a *new* application | **Reference**, not a wholesale migration now |
| **Motion** — https://motion.dev/ | Fluid transitions | Appropriate only for deliberate interaction feedback | **Keep minimally**, remove gratuitous entrance effects |
| **Lucide** — https://lucide.dev/ | Coherent outline icons | Suitable for functional actions | **Use sparingly**, supplement with original diagrams |

### Recommended UI component inventory (landing only)

Build approximately 10 brand-specific primitives instead of importing dozens of widgets:

- `SiteShell`: page max-width, reading grid and edge paddings.
- `SiteHeader`: accessible desktop navigation + Base UI mobile menu/drawer.
- `AcademicHero`: large H1, human educator photo, one proof strip and CTA.
- `GradeSelector`: actual grade input, meaningful subject list.
- `TuitionFormatPicker`: 3 selectable modes, not three competing cards.
- `LessonMethodDiagram`: 4-step visual teaching loop, semantic sequence.
- `QualificationLine`: textual education credentials and contextual details.
- `EvidenceStrip`: static student/result counts with plain-language caveats.
- `AdmissionEnquiryForm`: labelled and validated, durable API response.
- `DisclosureFaq`: accessible accordion with no decorative excess.

**Recommended directory split:** `src/components/marketing/`, `src/components/shared/`, `src/components/portal/`. Keep design tokens in CSS; create tests for each interaction instead of adding a third library to patch it.

---

## 9. Inspirations: borrow rules, not appearance

### A. Mathigon — https://mathigon.org/

**Borrow:** mathematics as something students *interact with and reason about*, line diagrams and concept-first visuals. For D3V3NDRA, implement one small authentic geometry/proportion exercise or lesson excerpt to demonstrate the teaching method. **Do not** copy Mathigon's whole colorful product aesthetic or pretend the landing has a full interactive curriculum unless it exists.

### B. Brilliant — https://brilliant.org/

**Borrow:** clear benefit-first headline, immediate illustration of *learning by doing*, single obvious action. D3V3NDRA should show a problem or feedback step that genuinely occurs in tutoring rather than eight cards claiming every possible feature. **Do not** borrow subscription-sales language or its social proof figures.

### C. Linear — https://linear.app/now/behind-the-latest-design-refresh

**Borrow:** attention hierarchy and pruning: support chrome should recede so the actual task is prominent. Make admissions the focus and let secondary details fade. **Do not** reproduce a dark SaaS dashboard on a parental coaching homepage.

### D. Stripe Press — https://press.stripe.com/

**Borrow:** editorial restraint, rich typography, contextual imagery, and deliberate page rhythm. Build a teaching-story spread like an elegantly typeset book page. **Do not** add 3D book models just because the reference uses them.

### E. The Pudding — https://pudding.cool/

**Borrow:** explain complex things with one memorable concrete visual, especially the test → analysis → improvement loop. **Do not** turn admissions into an endless scrollytelling microsite.

### F. School of Life — https://www.theschooloflife.com/

**Borrow:** approachable intellectual identity, accessible language, warm educator-centered writing. **Do not** over-romanticize academic progress or hide practical details.

### Reference-use rule

A good art director writes down *one compositional behavior* from each reference, then redesigns everything in the site's own brand. Copying components, shadows, gradients, or stock hero shapes from multiple source sites creates a Frankenstein interface rather than originality.

---

## 10. Proposed wireframes, in words

### Desktop 1440 px

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│ [D3V3NDRA]    Classes    Tuition formats    About    Results       Sign In  │
│                                                                   [Enquire]│
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│   Maths & Science tuition               ┌──────────────────────────────┐    │
│   in Gandhinagar.                       │    AUTHENTIC EDUCATOR PHOTO │    │
│   Taught personally.                    │                              │    │
│                                        └──────────────────────────────┘    │
│   Clear explanation. Practice.         M.Sc. Chemistry, IIT Gandhinagar     │
│   Feedback after each chapter.         IIT JAM AIR 403                      │
│                                                                             │
│   [Ask about a class]   [Call now]                                         │
│                                                                             │
│   Home tuition   /   One-on-one   /   Small groups                          │
├─────────────────────────────────────────────────────────────────────────────┤
│ Classes taught [actual grade selection] | Subjects | [Enquire for grade]   │
├─────────────────────────────────────────────────────────────────────────────┤
│ A lesson in practice: chapter → questions → feedback [one original diagram]│
├─────────────────────────────────────────────────────────────────────────────┤
│ About the educator [short authentic paragraph]   Historical evidence       │
├─────────────────────────────────────────────────────────────────────────────┤
│ Admission enquiry [five fields]          What happens after you enquire    │
├─────────────────────────────────────────────────────────────────────────────┤
│ Six practical FAQs    |    Contact / locality    |    Student Sign In      │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Mobile 375 px

```text
┌─────────────────────────────┐
│ [Logo] D3V3NDRA     [≡]     │
├─────────────────────────────┤
│ Maths & Science tuition     │
│ in Gandhinagar.             │
│ Taught personally.          │
│                             │
│ [Ask about a class   →]     │
│ [Call or WhatsApp]          │
│                             │
│ [Educator photo]            │
│ MSc · IIT Gandhinagar       │
│ IIT JAM AIR 403             │
├─────────────────────────────┤
│ Your class? [Select]        │
│ Your subject? [Select]      │
│                             │
│ Home | Individual | Group   │
├─────────────────────────────┤
│ What a lesson looks like    │
│ [One simple blue diagram]   │
├─────────────────────────────┤
│ Educator & verified results │
├─────────────────────────────┤
│ Admission enquiry           │
│ [Form]                      │
├─────────────────────────────┤
│ FAQ / Contact / Sign In     │
└─────────────────────────────┘
```

**Avoid sticky WhatsApp bubbles covering form controls** and full-screen modal popups. A persistent bottom bar is optional only after testing safe-area and keyboard interactions.

---

## 11. Visual layout and responsive specification

| Width | Layout guidance | Must verify |
|---|---|---|
| **320 px** | 16px horizontal padding, one-column type and contact controls, wrapping statistics, menu dialog | No horizontal scroll; form selects, phone input and error copy readable |
| **375 px** | 18–20px horizontal padding, H1 ~38px, portrait after copy and CTA | CTA visible before fold, photo not dominating; no cropped stats |
| **768 px** | Two-column content only where both remain readable; nav may still use sheet | Avoid orphan labels and 2-column form getting cramped |
| **1024 px** | Desktop or compact desktop nav with no clip/wrap | Sign In/Enquire visible, nav links clickable |
| **1440 px** | Max content width 1120–1200, clean 12-col grid, whitespace used purposefully | Text line lengths, ratio between image/hero, long blank bands |

**Touch targets:** aim for at least 44×44 CSS px for essential controls and adequate inter-target spacing. Avoid relying on 9–12px labels.  
**Spacing:** 8px base rhythm; sections usually 64–96px vertical on desktop, 48–72px on mobile.  
**Corners:** max 16px for major form/dialog surfaces; not all content needs a rectangle.  
**Borders:** hairlines for academic tables; visible focus rings above decorative borders.  
**Shadows:** only for elevated menus and modal surfaces.  
**Image:** one verified real photograph, fixed intrinsic size/aspect ratio, compressed alternative format, no CLS.

---

## 12. Accessibility / keyboard / screen reader implementation specification

### Keyboard target flow

`Tab` → Skip link → brand link → desktop navigation → theme control → Sign In → Enquire. On mobile: menu opener → menu dialog controls; `Escape` closes and restores focus. All click-only behaviors need keyboard equivalents. Re-clicking in-page hash must work; back/forward should restore meaningful navigation position and focus.

### Screen reader and semantics

- One `<h1>` per *page view* (landing, sign-in, student portal), descriptive `<title>` for each destination.
- Semantic `<header>`, `<nav>`, `<main>`, `<footer>` and labelled sections.
- Portal public Sign In should never hide duplicate credential controls behind a landing section.
- Form inputs have visible labels and a real `form` submit; error messages are linked to each control through descriptive IDs and a live region when necessary.
- Noninteractive numbers should have static accessible equivalents; avoid `aria-label` on a changing nested counter that can announce repeated values.
- Announce menu dialog open, focus inside, and close reliably; `<dialog>` or tested headless primitives are preferred.
- For examination figures, speak complete phrases: “30 students qualified NEET” etc., not unlabeled 30/50/21.
- FAQs preserve expanded/collapsed semantics, question/answer associations and focus.
- On dark mode, do not rely solely on color or opacity to communicate state.
- A `prefers-reduced-motion` check must be in *every* animated counter, not only the results section.

**Important:** Chrome's accessibility tree is useful for automated semantics checks but cannot replace testing with NVDA, TalkBack or VoiceOver. A human must verify spoken error messages, rotor/landmark navigation, touch exploration, and focus order.

---

## 13. Performance strategy and reproducible measurement

### Actual data not obtained

- **Lighthouse Performance:** not run on live target.
- **Lighthouse Accessibility:** not run on live target.
- **Lighthouse Best Practices:** not run on live target.
- **Lighthouse SEO:** not run on live target.
- **PWA Lighthouse score:** **not an applicable current Lighthouse scoring category**; instead check manifest, install prompt, service worker, offline navigation and secure caching manually.
- **LCP / INP / CLS:** no verified production field data obtained.
- **Page scroll height (px):** not obtained.

### Correct Core Web Vitals thresholds

- **LCP ≤2.5 seconds** at the 75th percentile.
- **INP ≤200 ms** at the 75th percentile.
- **CLS ≤0.1** at the 75th percentile.

Measure separate mobile/desktop populations. Lighthouse is a controlled lab score; CrUX or own real-user monitoring yields field data. If a new site has insufficient traffic, report “field data unavailable” rather than fake results.

### Source-based performance hypotheses (verify after browser access)

1. The logo asset at `/public/assets/aistudio/image_b4e16012.png` is ~1.3MB, unusually heavy for an icon-shaped identity used at 36px. Export optimized SVG where suitable and/or a WebP/AVIF version while preserving the exact visual appearance.
2. PWA icons are also ~1.3MB each in the repository; generate proper favicon and icon variants; verify install icon sharpness.
3. Four class images are sourced from Unsplash: unnecessary cross-origin fetches and potential brand/content mismatch; remove.
4. Load above-the-fold educator portrait eagerly with explicit dimensions; preload **only if** measured LCP benefits. Preserve correct crop with focal position. Use `srcset`/`sizes` if generating multiple resolutions.
5. Fonts load through Google Fonts plus a separate hardcoded Fraunces preload URL in `index.html`; inspect for unused preload, excess font variants, and FOIT/FOUT. Consider local font hosting for reliable loading.
6. The landing imports Ant Design components to render admission and portal cards; reduce public bundle weight by separating authenticated modules and using custom/headless forms where practical.
7. Large interactive portal components are already lazy-loaded; preserve that separation.
8. Remove below-the-fold entrance animations that delay content perception and create unstable screenshots.
9. If a heavy service worker precache includes irrelevant assets, review precache list and caching of personal/authorized content. Do not cache sensitive student API responses publicly.
10. Test page under a 4G/slow phone profile with CPU slowdown, not just a modern desktop.

### Lighthouse/automated test coverage in this pack

`test_live_site.py` saves screenshots for five viewports, light/dark screenshots where relevant, console errors, overflow candidates, actual rendered page height, section heights, initial navigation and browser performance entries; `run_lighthouse.sh` creates mobile and desktop lab reports. Neither establishes long-term field INP. Use the supplied RUM pattern with an approved analytics endpoint for those distributions.

---

## 14. Implementation roadmap — prioritized by risk and visible improvement

### Stage 1 — Launch integrity (P0, before public promotion)

- [ ] Isolate and remove any sensitive account/fee data from public GitHub (including appropriate historical cleanup); rotate any exposed credentials.
- [ ] Disable unauthenticated production admin claim.
- [ ] Confirm supported production API deployment and durable database persistence; test enquiry insert/retrieval under restart and multi-instance conditions.
- [ ] Standardize `/signin` vs `/#signin`, role handling, login form and error messages.
- [ ] Validate actual Vercel URL from a browser and record HTTP status.

### Stage 2 — Remove AI-shaped information architecture (P1)

- [ ] Replace 11 major landing modules with 6 clear modules; move portal access to sign-in destination.
- [ ] Rewrite hero to identify Gandhinagar, classes/subjects and formats immediately.
- [ ] Consolidate repeated statistics, founder story, philosophy and timeline.
- [ ] Replace stock classroom photography with custom original academic diagrams.
- [ ] Replace animated counters with static accessible data.
- [ ] Fix class-prefill behavior.

### Stage 3 — Build branded design vocabulary (P2)

- [ ] Implement blue, paper and ink tokens with tested dark alternatives.
- [ ] Limit serif to display headings, sans to UI, mono to number evidence/annotations.
- [ ] Make a custom academic graphic set: mathematical grid/parabola, chemical bond/structure, science diagram, board practice notation.
- [ ] Replace card walls with alternating editorial flow and one thoughtful selected-format panel.
- [ ] Standardize controls and focus using Base UI for marketing; keep AntD only where appropriate.
- [ ] Add responsive form and mobile dialog usability.

### Stage 4 — Validate with measurements (P1/P2)

- [ ] Run Playwright at 320, 375, 768, 1024, 1440 and compare full-page screenshots.
- [ ] Run desktop/mobile Lighthouse and fix highest-impact regressions.
- [ ] Test NVDA + Windows Chrome and Android TalkBack; record exact words and focus escape.
- [ ] Check 200% text scaling, zoom, reduced motion, dark mode and high contrast.
- [ ] Submit one explicitly authorised test enquiry on staging, verify DB insert and rollback.
- [ ] Record baseline CTA click and enquiry completion funnel **without invasive tracking**; compare after redesign.

---

## 15. Acceptance criteria for redesign sign-off

**Brand authenticity:** Real educator photo; genuine credentials; correct local contact; no stock students or synthetic testimonials; exact declared figures and cautious descriptions.  
**Visual distinctiveness:** One coherent academic graphic language; no decorative card jungle; clear typography; restrained motion; both light/dark share the same blue identity.  
**User task:** Parent finds classes, tutoring format, locality, proof and contact quickly; form does not assume grade; student sign-in is one consistent destination.  
**Mobile:** No horizontal overflow at 320/375, no hidden CTA, no dialog focus escape, no form keyboard obscuring errors.  
**Accessibility:** WCAG 2.1 AA targeted and audited; human screen-reader tests performed; reduced-motion counters static.  
**Performance:** Lighthouse scores measured and documented, actual CrUX data distinguished from lab; optimize images/fonts; no invented performance claims.  
**Operations:** Secrets, student data and fee records not published; durable data persisted; working login/enquiry status and error recovery.

---

## 16. Source references / official documents

- Original repository: https://github.com/dev351en/D3-edtech
- Base UI docs: https://base-ui.com/react/overview/about
- shadcn/ui introduction: https://ui.shadcn.com/docs
- shadcn/ui 2026 Base UI change: https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default
- React Aria overview: https://react-aria.adobe.com/
- Mantine docs: https://mantine.dev/
- Playwright screenshots: https://playwright.dev/docs/screenshots
- Playwright accessibility snapshots: https://playwright.dev/docs/aria-snapshots
- Core Web Vitals: https://web.dev/articles/vitals
- Lighthouse PWA category update: https://developer.chrome.com/blog/update-install-criteria
- PageSpeed Insights: https://pagespeed.web.dev/
- Mathigon visual learning: https://mathigon.org/about
- Brilliant guided interactive learning: https://brilliant.org/faq/
- Linear attention-hierarchy refresh: https://linear.app/now/behind-the-latest-design-refresh
- Stripe Press editorial: https://press.stripe.com/

**End of report.**
