# D3V3NDRA Classes — Dual Web & Installable Mobile Student Portal

A unified, enterprise-grade student and teacher portal for **D3V3NDRA Edtech Solutions** delivered as a responsive web application and an installable Progressive Web App (PWA) with Google Play Store Trusted Web Activity (TWA) export support. Each student receives an individual email/password account revealing their personalized UPI fee payment QR, study PDFs and videos, live announcements, profile details, and anti-copy timed online assessments—all managed in real time from a single teacher admin console and Telegram upload bot.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> All four core architecture choices from your interview are locked into this plan. Please review the delivery and database notes below before approving the build.

- **Confirmed — Mobile Delivery**: Full installable **PWA** (Android & iOS home screen, offline shell caching, in-app install button, browser/PWA push notifications) paired with a ready-to-build **Google Play TWA export configuration** (`assetlinks.json` + Bubblewrap manifest + Play Console guide) so your Android release passes Google Play Protect cleanly without unsigned sideload warnings.
- **Confirmed — External Supabase Backend**: Wired to your external **Supabase** project (PostgreSQL, Supabase Auth, Supabase Storage, and Realtime) via server-side environment variables, accompanied by a complete SQL schema and Row-Level Security script. For immediate out-of-the-box testing before you paste your Supabase keys into Vercel or AI Studio Secrets, the server includes an automatic local fallback store with realistic seeded D3V3NDRA classes, students, materials, fee invoices, and tests—with zero API-key forms in the UI.
- **Confirmed — Per-Student UPI QR Payments**: Every student sees their personalized fee ledger and a dynamically generated **UPI QR code** (plus mobile UPI deep-link launch button) pre-filled with their exact due amount and invoice reference, followed by 12-digit UTR submission and one-click Admin verification.
- **Confirmed — Core Feature Suite**: Live Admin-to-Student notifications & announcements, anti-copy timed online test portal with tab-switch lock and auto-scoring, PDF notes & video library with per-file download toggles and view/download analytics, Student Profile page, and a Telegram Bot webhook for quick teacher phone uploads.

---

## 1. Overview & Core Concept

- **What It Does**: Replaces scattered WhatsApp groups, manual fee tracking, and unprotected quiz links with a single branded classroom hub. Teachers create and manage individual student accounts, broadcast targeted phone/web notifications, upload PDF notes and lecture videos (from the web console or Telegram), verify student UPI fee payments, and run proctored anti-copy online tests.
- **Target Audience & Personas**:
  - **Students (Mobile PWA & Desktop Web)**: Check live notices, read or download assigned PDFs, watch reference videos, take timed anti-copy tests, review graded scores, update profile contact info, and pay monthly tuition fees via personalized UPI QR codes.
  - **Teacher / Admin (Desktop & Mobile Console)**: Provision student email/password credentials, assign classes and individualized fee amounts, approve UTR payment receipts, publish notes/videos/tests, broadcast push alerts, and monitor student engagement analytics.
- **Key Value**: Every student logs into a strictly isolated, personalized workspace—seeing only their own class materials, individual resources, test history, and custom fee QR—while the teacher controls everything from one clean enterprise dashboard.

---

## 2. User Experience & Visual Design

### Key User Flows

1. **Branded Entry & Role-Aware Sign-In**:
   - Visitors arrive at a calm, authoritative D3V3NDRA portal entry screen showcasing the uploaded geometric logo and clear **Sign In** access (with an inline PWA **Install App** trigger for mobile/desktop browsers).
   - Signing in automatically routes **Admin** accounts to the Teacher Console and **Student** accounts to the Student Home Workspace.
2. **Student Daily Workspace (Mobile-First PWA & 1440px Desktop)**:
   - **Home Overview**: Pinned urgent announcements strip, upcoming/active test spotlight, fee status summary card, and recently added study materials.
   - **Study Library (Notes & Videos)**: Segmented subject filters (`All`, `Mathematics`, `Science`, `English`, etc.), search, crisp resource cards showing type and date as quiet unboxed metadata. Clicking opens a full-screen in-app PDF/Video viewer that logs the view automatically; the download action appears strictly when the teacher enables downloads on that resource.
   - **Anti-Copy Test Portal**: Students select an assigned test, review rules, and enter a locked full-screen exam runner. Right-click, text selection, clipboard shortcuts (`Ctrl/Cmd + C/V/X/A/P/U`), and developer inspection shortcuts are blocked; switching tabs or blurring the window triggers an immediate warning and increments the violation tally, auto-submitting the exam once the teacher's strike limit is reached. Submitting computes immediate MCQ scores and writes to the student's **My Scores** table.
   - **Personalized Fee & UPI QR Page**: Displays the student's itemized dues, payment history, and a crisp scannable UPI QR card encoding their exact balance and invoice ID, paired with a **"Pay with UPI App"** mobile trigger and a **Submit UTR Reference** form for admin verification.
   - **Notifications & Student Profile**: Dedicated notification center with unread indicators and browser notification permission opt-in, plus a Student Profile view displaying roll number, batch/class, guardian details, and password/contact controls.
3. **Admin / Teacher Control Console**:
   - Responsive left navigation rail (`260px` on desktop, slide-over drawer on mobile) across **Overview**, **Students & Logins**, **Notes & Videos**, **Online Tests**, **Fees & UPI Verification**, **Notifications**, **Scores**, and **Telegram & Settings**.
   - Teachers create student accounts (name, email, password, class, roll number, guardian contact, monthly fee amount), upload PDFs/videos with live download toggles, inspect per-document reader analytics, review pending UTR payment receipts, publish live notifications, and build timed tests with question banks.

### Visual Identity & Theme

- **Aesthetic Direction**: **Apple-inspired Enterprise Academic Minimalism** crafted directly around the uploaded **D3V3NDRA Edtech Solutions** logo—crisp optical clarity, frosted translucent chrome (`backdrop-blur-xl`), generous breathing room, hairline structural borders, and zero decorative clutter.
- **Color Palette & 60-30-10 Mood**:
  - **60% Dominant Light Canvas**: `--background: #F5F7FA` (cool architectural off-white) paired with crisp `--surface: #FFFFFF` reading panels.
  - **30% Structural Anchors**: Deep Brand Navy `--navy: #032356` (Admin sidebar, primary wordmark, high-authority typography `#0B244D`), subtle muted cool gray `#5B6B82` for secondary metadata, and `1px solid #E5EAF2` hairlines.
  - **10% Focal Accent**: Electric D3V3NDRA Azure `--primary: #008EF5` (hover `#0070CC`) reserved strictly for primary CTAs, active navigation tabs, exam progress bars, and focus rings.
  - **Semantic Data States** (always paired with explicit text labels/icons, never hue alone): Verified/Pass `#16A34A`, Pending/Warning `#D97706`, Locked/Violation/Overdue `#DC2626`.
- **Typography & Hierarchy**:
  - **Display & Headings**: `Plus Jakarta Sans` (SemiBold 600 / Bold 700, `text-wrap: balance`, tight tracking `-0.02em`) delivering Apple-grade geometric poise that complements the D3V3NDRA emblem.
  - **Body & Interface**: `DM Sans` (Regular 400 / Medium 500, 14px–16px, line-height 1.55) for effortless long-form reading in tests, announcements, and tables.
  - **Numeric & Financial Telemetry**: `JetBrains Mono` with `font-variant-numeric: tabular-nums` for INR fee totals, exam countdown timers, UTR numbers, and score percentages.
- **Component Styling, Layout & Anti-Slop Discipline**:
  - **Desktop (1440px) & Mobile (390px) Harmony**: Full-width responsive desktop workspace (`max-w-[1200px]` student container; full-bleed `260px` sidebar + workspace canvas for admin) that collapses gracefully on phones to a compact `56px` sticky header and a thumb-zone bottom tab bar (combined sticky chrome strictly `≤ 15%` of mobile viewport height, all touch hitboxes `≥ 44×44px`).
  - **Zero-Pill Metadata**: Dates, subjects, classes, and statuses render as quiet unboxed typography separated by `·` (e.g., `Class 10 · Mathematics · 14 Nov`) rather than pill badge clusters; segmented button bars are used solely for interactive filters.
  - **Single-Elevation Depth**: Subtle hairline borders or soft elevation shadows (never nested cards-within-cards and never thick colored left borders).
- **Interactive Feedback & Motion**:
  - Smooth spring-settled transitions (`cubic-bezier(0.16, 1, 0.3, 1)`, `150ms–220ms`) animating strictly compositor properties (`transform`, `opacity`) via `motion/react`.
  - Respects `prefers-reduced-motion`; immediate skeleton loaders matching content geometry, helpful empty states with primary actions, live notification toasts, and an offline connectivity indicator.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — PWA + Play Store TWA Packaging Instead of Raw Sideloaded APK**
  - *Chosen Approach*: Build a standards-compliant Vite PWA with Web App Manifest, Service Worker, maskable PNG icons derived from the D3V3NDRA logo, and an in-app install flow, plus generate the `twa-manifest.json` and Digital Asset Links (`assetlinks.json`) configuration for Google Play Trusted Web Activity (TWA) packaging via Bubblewrap.
  - *Why*: Unverified sideloaded APKs outside Google Play routinely trigger Google Play Protect warnings on Android devices. Publishing a signed TWA wrapper on Google Play passes Play Protect automatically while inheriting every instant web update from Vercel without forcing students to re-download APKs.
  - *Alternatives Considered*: Building an unsigned hybrid APK directly—rejected because this web build environment targets React/Vite and unsigned APKs fail Play Protect checks.

- **Decision 2 — External Supabase with Dual-Mode Express API Proxy**
  - *Chosen Approach*: Route privileged actions (admin student creation, PDF signed URLs, UTR verification, Telegram webhook ingestion, exam grading) through an Express backend (`/api/*`) backed by `@supabase/supabase-js` using server-side environment secrets, with an automatic local persistent store when Supabase environment variables are not yet populated.
  - *Why*: Keeps the `SUPABASE_SERVICE_ROLE_KEY` and `TELEGRAM_BOT_TOKEN` strictly on the server (never exposed to the browser), honors your exact choice of external Supabase for production deployment on Vercel, and guarantees the portal is 100% functional and testable immediately in preview.
  - *Alternatives Considered*: Direct browser-only Supabase calls—rejected because provisioning separate student email/password credentials from the Admin panel and handling Telegram webhooks require trusted server-side credentials.

- **Decision 3 — Layered Client + Server Anti-Copy Exam Proctoring**
  - *Chosen Approach*: Combine client-side interaction lockdown (disabled context menu, selection lock, blocked copy/paste/print/inspect keybindings, fullscreen request, visibility/blur strike tracker with auto-submit, subtle dynamic student-email anti-screenshot overlay) with server-side timer validation and answer-key grading (correct answers are never sent to the student browser during an active attempt).
  - *Why*: Pure CSS/JS locks prevent casual copying and tab-switching, while server-side grading ensures students cannot inspect network payloads to extract the answer key.
  - *Alternatives Considered*: Sending correct answers in the quiz JSON and grading client-side—rejected as easily bypassed via browser DevTools.

- **Decision 4 — Dynamic Per-Student UPI QR + UTR Verification Workflow**
  - *Chosen Approach*: Generate unique UPI QR codes client-side from each student's server-stored invoice record (`upi://pay?...&am=<amount>&tn=<invoice_id>`) using a standards-compliant QR generator, paired with UTR submission and admin reconciliation.
  - *Why*: Zero payment gateway commission fees, works immediately with GPay, PhonePe, Paytm, and BHIM, gives every student a tailored payment screen with their exact balance, and avoids storing sensitive banking credentials.
  - *Alternatives Considered*: Integrating Razorpay/Stripe checkout—rejected because the prompt specifically requested direct QR click-and-pay tailored per student without third-party gateway onboarding blockers.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### System Architecture & Component Hierarchy

```
┌────────────────────────────────────────────────────────────────────────────┐
│                D3V3NDRA Web App & Installable PWA (React + Vite)           │
│  ┌──────────────────────┐  ┌────────────────────────────────────────────┐  │
│  │ Public & Auth Shell  │  │ App Shell (PWA Install + Live Toast Bus)   │  │
│  │ • Brand Entry & Login│  │                                            │  │
│  │ • First-Run Claim    │  │  ┌─────────────────┐  ┌─────────────────┐  │  │
│  └──────────────────────┘  │  │ Student Portal  │  │  Admin Console  │  │  │
│                            │  │ • Overview      │  │ • Analytics KPI │  │  │
│                            │  │ • Notes & Video │  │ • Student CRUD  │  │  │
│                            │  │ • AntiCopy Exam │  │ • Material Mgr  │  │  │
│                            │  │ • UPI Fee QR    │  │ • Test Builder  │  │  │
│                            │  │ • Notices       │  │ • Fee Verifier  │  │  │
│                            │  │ • My Scores     │  │ • Notifications │  │  │
│                            │  │ • Profile       │  │ • Telegram Logs │  │  │
│                            │  └─────────────────┘  └─────────────────┘  │  │
│                            └────────────────────────────────────────────┘  │
└───────────────────────────────────────┬────────────────────────────────────┘
                                        │ Bearer Auth + JSON / Multipart / SSE
┌───────────────────────────────────────▼────────────────────────────────────┐
│                    Express Server API Proxy (Port 3000)                    │
│  • /api/auth/*       (Sign-in, session check, first-run admin setup)       │
│  • /api/student/*    (Personalized feed, PDF stream/download, UTR submit)  │
│  • /api/tests/*      (Exam start without answer key, violation log, grade) │
│  • /api/admin/*      (Student provisioning, uploads, fee/notice/test CRUD) │
│  • /api/events       (Real-time Server-Sent Events stream for live alerts) │
│  • /api/telegram/webhook  (Whitelisted teacher phone PDF/video ingestion)  │
└───────────────────┬────────────────────────────────────┬───────────────────┘
                    │ Production (env keys configured)   │ Preview Fallback
┌───────────────────▼──────────────────┐  ┌──────────────▼───────────────────┐
│      External Supabase Project       │  │   Local Server Persistence Store │
│ • PostgreSQL (Schema + RLS Policies) │  │ • Seeded Classes, Students, Docs │
│ • Supabase Auth (Email + Password)   │  │ • Uploaded PDFs in Safe Storage  │
│ • Private Storage Bucket (documents) │  │ • Full Parity for Live Preview   │
│ • Supabase Realtime Channels         │  └──────────────────────────────────┘
└──────────────────────────────────────┘
                    ▲
     Telegram Bot API (Teacher Phone)
```

### Data Model & Core Entities

- **Classes & Subjects**: Organizes batches (e.g., Class 9, Class 10, Class 11–12 Science) and their subjects (Mathematics, Physics, Chemistry, English).
- **Profiles (Students & Admin)**: Stores unique email, role (`student` | `admin`), hashed password (local mode) or Supabase Auth UID, full name, roll number, assigned class, guardian phone, custom UPI fee plan, and active status.
- **Materials (Documents & Videos)**: Title, description, type (`pdf` | `video_link`), class/subject scope plus optional individual `student_id` assignment, storage path or embed URL, live `download_enabled` flag, upload source (`web` | `telegram`), and view/download audit logs (`document_views`).
- **Notifications & Announcements**: Title, message body, urgency level, pinned toggle, target audience (`all` | specific `class_id` | specific `student_id`), timestamp, and per-student read state.
- **Fee Invoices & Payments**: Personalized student invoice records with billing period, amount (INR), due date, institute UPI VPA, dynamic UPI URI, status (`due` | `pending_verification` | `paid` | `rejected`), submitted UTR reference, and admin verification timestamp.
- **Online Tests, Questions & Attempts**: Timed exams linked to class/subject with max tab-switch strike threshold; questions stored server-side with hidden correct indices; `test_attempts` records student answers, violation count, auto-submitted flag, and graded score synced to the student's **Scores** view.
- **Telegram Sessions & Logs**: Tracks multi-step teacher uploads (`idle` → `waiting_metadata`) and recent webhook ingestion history.

### Interactive Component & State Mapping

- **Auth & Session Layer**: Holds verified `Authorization: Bearer` token strictly in React memory (no `localStorage` token leakage); validates credentials via `/api/auth/login`, transitions cleanly between Sign-In, Student Portal, and Admin Console without full-page reloads.
- **Live Notification Bus**: Connects to `/api/events` (and Supabase Realtime when configured); receiving an admin broadcast immediately updates the unread notification counter, displays a crisp Apple-style banner toast, and triggers a native browser/PWA notification if permitted.
- **Material Library & Viewer Modal**: Subject filter segmented buttons and live search filter the student's scoped library; opening a PDF/video calls the view-logging endpoint and renders either an embedded PDF reader (respecting `download_enabled`) or a responsive 16:9 YouTube player.
- **Anti-Copy Exam Runner**: Manages countdown timer, question navigation palette, answer selection, keyboard/context-menu interception, and `visibilitychange`/`blur` strike listeners; submitting posts answers to `/api/tests/:id/submit`, receives server-computed results, and transitions directly to the graded score breakdown.
- **UPI Fee Card & Verification Flow**: Renders a live QR SVG from the student's personalized invoice URI, supports copying the UPI ID or launching mobile UPI apps, validates 12-digit UTR input before calling `/api/student/invoices/:id/submit-utr`, and immediately updates Admin's pending verification queue.
- **Admin Forms & Live Toggles**: Student creation, PDF drag-and-drop upload, download-permission toggles, announcement broadcasting, test creation, and UTR approval all validate inputs inline, mutate server state, and refresh lists/counters deterministically.

### Verified Security Safeguards

- **Server-Only Secrets**: Supabase service-role credentials, Telegram bot tokens, and merchant configuration stay strictly in server environment variables (`.env.example` documented without secrets) and never reach client bundles.
- **Authenticated Role & Ownership Enforcement**: Every `/api/student/*` route verifies the caller's session token and scopes queries strictly to that student's ID and class, while `/api/admin/*` routes enforce admin role verification and `/api/telegram/webhook` verifies the whitelisted admin chat ID.
- **Safe Input, File & Exam Boundaries**: Uploaded PDFs are validated by MIME type/extension and confined safely inside the storage root; exam answer keys never leave the server during an active test; and passwords are salted and hashed with `scrypt` when running in local preview mode, with a first-run admin setup option if no environment admin passcode is set.
