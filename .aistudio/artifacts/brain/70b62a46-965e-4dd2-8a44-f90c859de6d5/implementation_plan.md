# D3V3NDRA Classes — Taste Skill Installation & Crisp Daylight Editorial Redesign

Install `leonxlnx/taste-skill` into the project's agent skills library and completely redesign every screen of the D3V3NDRA Classes portal into an authentic, high-craft Crisp Daylight Editorial web application that eliminates every trace of generic AI styling while preserving 100% of existing student, exam, fee, PWA, and teacher features.

## User Review & Critical Decisions

> [!IMPORTANT]
> All four core design choices were confirmed during our alignment step and govern every decision in this plan. Please review and approve to begin installation and full-app execution.

- **Confirmed Palette & Surface Posture**: **Crisp Daylight Editorial** — warm architectural off-white canvas (`#F9F9F7`), pure white flat work surfaces (`#FFFFFF`), sharp deep navy ink (`#0D1B2A`), hairline borders (`#E2E6EC`), and a disciplined Royal Cobalt accent (`#1447B8`).
- **Confirmed Custom Artwork Strategy**: **Keep key custom art framed cleanly** — preserve the uploaded D3V3NDRA hero banner, subject cards, and Class 1–10 crest badges inside crisp matte navy editorial plates (`#071A36`) so dark-backed illustrations sit naturally on daylight paper with zero neon glow or harsh cutout edges.
- **Confirmed Entry Experience**: **Direct portal login screen first** — immediate split-viewport sign-in experience with zero bloated marketing sections or filler feature grids below the fold.
- **Confirmed Scope**: **Full-application redesign** — unify the Login Screen, Student Portal (Overview, Library, Tests, Fees, Notices, Profile), Anti-Copy Test Runner, Test Analytics Dashboard, Document Viewer, Mobile Install Prompt, and Teacher Admin Console under one coherent design system.

---

## 1. Overview & Core Concept

- **What It Does**: Installs the `leonxlnx/taste-skill` design ruleset into the local agent skill registry, calibrates its layout/motion/density dials for an academic institution, and replaces the current dark neon/glassmorphism interface with a calm, editorial, real-world web portal built around crisp typography, hairline structure, and zero visual noise.
- **Target Audience**:
  - **Students (Classes 1–12)** signing in via Student ID (such as `DSMG7@12` or `DSMG2@01`) to read notes, watch lessons, take timed proctored exams, inspect performance analytics, and track milestones.
  - **Parents** reviewing tuition invoices and scanning personalized UPI QR codes on mobile or desktop.
  - **Teachers / Admins** managing student rosters, subjects, uploads, fee UTR verifications, exams, announcements, and Telegram bot sync from a high-clarity operational console.
- **Key Value**: Transforms the portal from an AI-looking neon template into a trustworthy, fast-scanning real school platform where content, readability, and task speed come first.

---

## 2. User Experience & Visual Design

### Taste Skill Calibration Dials
Before modifying any UI, we will install `leonxlnx/taste-skill` directly from GitHub, read its full ruleset, and apply these calibrated dials across the application:
- **`DESIGN_VARIANCE = 6 / 10`**: Asymmetric editorial split on the login screen and varied section rhythms across student views (breaking repetitive equal-width card grids without hurting usability).
- **`MOTION_INTENSITY = 3 / 10`**: Quiet, tactile micro-interactions (`<= 200ms`, `cubic-bezier(0.16, 1, 0.3, 1)`, compositor-only `transform` and `opacity`). No arcade bounces, glowing blurs, or decorative floating animations.
- **`VISUAL_DENSITY = 6 / 10`**: Calm whitespace on the Login Screen and Student Overview paired with crisp, compact `40px` tabular rows inside Analytics, Fee Ledgers, and the Teacher Admin Console.

### Key User Flows
1. **Direct Portal Sign-In (Zero Marketing Clutter)**:
   - Visitors land directly on a balanced full-viewport split screen (`1440px` desktop, clean stacked flow on mobile).
   - **Left Editorial Column**: Crisp matte-navy framed D3V3NDRA panoramic banner plate, concise institutional heading, a compact preview strip of the core subject plates, and quiet footer credentials.
   - **Right Sign-In Workspace**: Clean flat white sign-in surface with an underline/segmented role switch (`Student` / `Teacher Admin`), crisp bordered inputs (`Student ID or Email` and `Password`), one solid navy primary CTA (`Sign In`), and compact one-tap preview accounts with real Class crest badges.
2. **Student Portal (Editorial Academic Workspace)**:
   - **3-Zone Top Bar**: Single-line `D3V3NDRA Classes` wordmark on the left, 5 plain text navigation links (`Overview`, `Library`, `Tests`, `Fees`, `Notices`) with a crisp active bottom border in the center, and student account / sign-out controls on the right.
   - **Overview**: Compact editorial welcome header with the student's real Class crest plate, inline mastery progress bar, and direct `Open Library` / `View Fee QR` actions; a full-width horizontal KPI metric strip separated by `1px` vertical hairlines (zero nested card-in-card boxes); framed Subject quick-launch tiles; clean row-based lists for Recent Notes, Scores, Announcements, and Achievements.
   - **Study Library & Document Viewer**: Clean subject/type filter tabs, hairline-divided resource grid with framed subject emblems, and a crisp distraction-free PDF/Video viewer modal.
   - **Proctored Exam Runner & Test Analytics**: High-legibility paper-white exam sheet with a fixed top countdown bar (`tabular-nums` clock with explicit phase label `Normal` / `5 Min Left` / `Final Minute` + auto-submit on expiry) and an editorial Analytics view displaying big tabular percentile/average figures, subject accuracy bars, and direct links to revision notes.
   - **Personalized UPI Fee Payment**: Clean two-column payment sheet pairing a high-contrast UPI QR panel (naturally crisp on white paper) with the UTR confirmation form and a tabular invoice ledger.
3. **Teacher Admin Console (Operational SaaS Workspace)**:
   - Dedicated `240px` left navigation rail on desktop (slide-out drawer on mobile) paired with a minimal top breadcrumb header and high-density `40px` hairline data tables for Students, Classes & Subjects, Study Materials, Fee Invoices & UTR Approval, Online Tests, Announcements, and Telegram Bot Uploads.

### Visual Identity & Theme Tokens
- **Aesthetic Direction**: Real-world academic editorial & institutional SaaS (clean print-inspired hierarchy, flat single-elevation surfaces, architectural hairlines, zero neon glows, zero frosted liquid-glass blobs).
- **Color Palette (60-30-10 Daylight Budget)**:
  - **60% Neutral Canvas**: `--background: #F9F9F7` (crisp warm architectural off-white), `--card: #FFFFFF` (pure flat work surface), `--muted: #F1F3F6` (quiet table headers & subtle wells).
  - **30% Structural Surfaces & Ink**: `--foreground: #0D1B2A` (sharp deep navy ink), `--muted-foreground: #4B5D73` (readable slate-navy metadata), `--border: #E2E6EC` (crisp 1px hairlines).
  - **10% Focused Accent**: `--primary: #1447B8` (Royal Cobalt for primary buttons, active underlines, focus rings) and `--info: #0369A1`.
  - **Semantic Status Inks** (always paired with explicit text labels): Success `#157347`, Warning `#B45309`, Destructive `#B91C1C`.
  - **Artwork Plate Surface**: `#071A36` matte dark-navy framing container strictly for the uploaded dark-backed banner, subject cards, and class badges so they appear as deliberate printed plates on daylight paper.
- **Typography & Hierarchy (2+1 Font Rule)**:
  - **Display & Section Headings**: `Bricolage Grotesque` (600–700, tight editorial tracking, `text-wrap: balance`, zero orphan words, zero all-caps shouting).
  - **Body & Interface Prose**: `Plus Jakarta Sans` (400–600, `15px–16px` body with `1.6` line-height, clean unboxed metadata separated by `·`).
  - **Numeric & Institutional Data**: `JetBrains Mono` with `tabular-nums` strictly for Student IDs, countdown timers, scores, percentiles, dates, and INR currency amounts.
- **Anti-AI-Slop Enforcement**:
  - Eliminates nested card-inside-card containers (flattens double-framed wrappers into single-elevation surfaces or pure hairline dividers).
  - Zero static pill enclosures around tags, categories, dates, or statuses (metadata rendered as quiet inline text with `·` separators).
  - Zero decorative pulsing dots, zero thick left accent borders (`border-l-4`), zero em-dashes in UI copy, zero generic 3-column marketing grids, and zero fake telemetry/status tickers.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: Flatten Concentric Card Trays into Single-Elevation Hairline Surfaces**
  - *Chosen Approach*: Redesign the shared container primitives (`Frame` / `FramePanel`) to act as clean, single-elevation `1px` bordered white sections or hairline-divided layouts rather than thick double-nested rounded trays.
  - *Why*: Double-bordered cards inside tinted outer frames are a top visual tell of AI-generated UIs and waste valuable viewport width. Flattening them immediately makes every screen—including the Admin Console and Analytics Dashboard—feel sharper, calmer, and authentically human-designed.
  - *Alternatives Considered*: Keeping nested rounded glass cards in light mode (rejected because it adds unnecessary visual clutter and feels template-driven).

- **Decision 2: Matte Navy Editorial Plates for Uploaded Dark-Backed Artwork**
  - *Chosen Approach*: Keep the uploaded hero banner, subject cards (`Math`, `Science`, `History`, `Civics`, `Geography`), and Class 1–10 shields inside disciplined matte-navy inset containers (`#071A36`) with crisp corners and zero outer neon glow, while omitting repetitive character mascot strips from the login page.
  - *Why*: Directly honors your choice to keep key custom artwork framed cleanly on a daylight editorial canvas—preventing dark PNG edges from clashing awkwardly against `#F9F9F7` off-white paper.
  - *Alternatives Considered*: Removing all illustrations (loses your custom D3V3NDRA identity) or scattering all 21 assets everywhere (breaks editorial restraint).

- **Decision 3: Direct Split Login Over Long-Scroll Marketing Page**
  - *Chosen Approach*: Replace the multi-section scrolling landing page with a purposeful, above-the-fold split portal entry screen that puts Student ID / Admin sign-in front and center, with a compact interactive preview of enrolled subjects beside it.
  - *Why*: Matches how real school portals (like university or coaching LMS portals) work—returning students and parents want immediate login without scrolling past promotional filler.
  - *Alternatives Considered*: Full marketing homepage with a Sign-In modal (passed over per your confirmed preference).

---

## 4. Technical Architecture & Data Strategy

### System & Component Redesign Architecture

```text
┌────────────────────────────────────────────────────────────────────────────┐
│  Agent Skill Layer (/.agents/skills/taste-skill)                           │
│  Installed directly from github.com/leonxlnx/taste-skill before UI build   │
└────────────────────────────────────┬───────────────────────────────────────┘
                                     ▼
┌────────────────────────────────────────────────────────────────────────────┐
│  Daylight Editorial Design System (Global CSS Tokens + HTML + PWA Colors)  │
│  Canvas #F9F9F7 · Surface #FFFFFF · Ink #0D1B2A · Accent #1447B8           │
│  Fonts: Bricolage Grotesque + Plus Jakarta Sans + JetBrains Mono           │
│  Flattened Primitives: Buttons, Inputs, Tabs, Tables, Hairline Sections    │
└────────────────────────────────────┬───────────────────────────────────────┘
                                     │
         ┌───────────────────────────┼───────────────────────────┐
         ▼                           ▼                           ▼
┌─────────────────────┐   ┌─────────────────────────┐   ┌────────────────────┐
│ Direct Split Auth   │   │ Student Portal Shell    │   │ Teacher Admin Shell│
│ • Framed Banner     │   │ • 3-Zone Editorial Bar  │   │ • 240px Sidebar    │
│ • Subject Plate Row │   │ • Overview + Class Seal │   │ • Breadcrumb Bar   │
│ • Student/Admin Tab │   │ • Library + PDF/Video   │   │ • Dense 40px Grids │
│ • Quick Preview IDs │   │ • Anti-Copy Exam Sheet  │   │ • Student/Fee CRUD │
│ • PWA Install CTA   │   │ • Test Analytics View   │   │ • UTR Verification │
└──────────┬──────────┘   │ • UPI Fee QR + Ledger   │   │ • Test & Bot Tools │
           │              │ • Notices + Profile     │   └─────────┬──────────┘
           │              └────────────┬────────────┘             │
           └───────────────────────────┼──────────────────────────┘
                                       ▼
┌────────────────────────────────────────────────────────────────────────────┐
│  Existing Express + SQLite Backend & Live SSE Event Stream (Preserved)     │
│  Auth (Student ID / Admin) · Materials · Proctored Exams · Analytics · UPI │
└────────────────────────────────────────────────────────────────────────────┘
```

### Data Model & State Strategy
- **Zero Backend / Data Regressions**: All existing Express API routes, SQLite persistence, seeded students (`DSMG7@12` Arjun Mayank, `DSMG2@01` Aryansh Mayank), server-authoritative countdown exam timers, anti-copy violation tracking, percentile analytics computation, dynamic UPI QR generation, SSE real-time notifications, and service-worker mobile install prompt logic remain completely intact.
- **PWA Theme Sync**: Update the HTML meta `theme-color` and Web App Manifest background/theme colors to match the Crisp Daylight Editorial palette (`#F9F9F7` / `#0D1B2A`) without altering service worker registration or HMR configuration.

### Interactive Component & State Mapping
- **Login Screen**: Role tab state (`student` / `admin`) toggles input labels, autocomplete hints, first-run admin claim confirmation, and quick-fill preview buttons; form submission authenticates against `/api/auth/login` or `/api/auth/claim-admin` with inline accessible validation alerts.
- **Student Portal Navigation & Filters**: Top bar (desktop) and compact bottom dock (mobile, `<= 15%` viewport height) switch views cleanly (`Overview`, `Library`, `Tests`, `Fees`, `Notices`, `Profile`); clicking any Subject plate jumps straight to the Library filtered to that subject; search and type filters update results instantaneously with clean empty states and reset buttons.
- **Exam Runner & Analytics**: Starting an exam mounts the full-screen paper-white proctored runner with live server-synced countdown, automatic submission on timeout or violation limit, and one-click transition into the redesigned Test Analytics dashboard where missed-topic recommendations open the linked PDF or video directly.
- **Teacher Admin Console**: Sidebar navigation switches across all 8 operational modules (`Overview`, `Students`, `Classes & Subjects`, `Materials`, `Fees`, `Tests`, `Notices`, `Telegram Bot`) with full create/edit/delete dialogs, live search filters, UTR approval/rejection controls, and real-time SSE refresh.

### Verification Strategy (Post-Approval Execution)
1. Install `leonxlnx/taste-skill` into the workspace skills directory and read its `SKILL.md` prior to coding.
2. Execute all existing unit test suites (`portalLogic`, `testAnalytics`, `pwaInstallLogic`, `studentGamification`) to guarantee zero logic regressions.
3. Run co-executed build compilation and TypeScript linting checks until zero warnings/errors remain.
4. Perform headless Chromium visual verification across Desktop (`1440x900`) and Mobile (`390x844`) capturing the redesigned Login Screen, Student Overview, Test Analytics / Fees UPI QR, and Teacher Admin Console to verify zero console errors, zero broken images, WCAG AA contrast, and zero mobile horizontal overflow.
