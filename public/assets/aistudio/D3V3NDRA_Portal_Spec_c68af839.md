# D3V3NDRA Classes — Student Portal · Full Product & Design Specification

> **Purpose:** Paste this document into Google AI Studio (or any coding AI) to scaffold the full D3V3NDRA Classes web + mobile-responsive portal. It contains the complete design language, database schema, feature list, page-by-page specification, Telegram bot integration, and AI prompting instructions. Build in the order given; do not skip sections.

---

## 0 · Project At a Glance

| Item | Value |
|---|---|
| **App name** | D3V3NDRA Classes |
| **Hosting** | Vercel (Next.js 14 App Router) |
| **Database / Auth** | Supabase (PostgreSQL + Supabase Auth + Supabase Storage) |
| **Document upload pipeline** | Telegram Bot API → Vercel Edge Function webhook → Supabase |
| **Users** | Students (email + password), Teacher/Admin (email + password, elevated role) |
| **Scope** | Multiple classes (e.g., 6, 7, 8) × Multiple subjects (Maths, Science, English …) |
| **Pricing model** | Free; teacher manually approves each enrolled student |
| **Primary device target** | Fully responsive — mobile and desktop equally supported |

---

## 1 · Design Language & Brand System

### 1.1 Core Identity

The D3V3NDRA Classes brand is built around **precision, trust, and academic excellence**. Every UI element should feel like a premium educational platform — clean, modern, never cluttered, with strong information hierarchy.

**Logo usage:**
- Primary logo: `Logo.png` (colour, navy background or white background)
- Monochrome: `logo_bw.png` (for print-preview and PDF headers)
- Minimum display size: 32 px height on web; never stretch or skew
- Clear space: at least 1× the logo height on all sides
- Always place on a solid `#032356` navy bar or pure white — never on a gradient or photo

### 1.2 Colour Palette

| Token | Hex | Role |
|---|---|---|
| `color-navy` | `#032356` | Primary brand, navigation bar, headings, section bands |
| `color-blue` | `#008EF5` | Accent, CTAs, links, active states, progress bars |
| `color-pale-heading` | `#DCEEFF` | Card header backgrounds, table header rows |
| `color-pale-bg` | `#E9F4FF` | Page background tint, input field fill |
| `color-body` | `#0B244D` | All body text, labels, descriptions |
| `color-white` | `#FFFFFF` | Card surfaces, modal backgrounds |
| `color-success` | `#16A34A` | Uploaded ✓, score pass, approved status |
| `color-warning` | `#D97706` | Pending approval, partial score |
| `color-error` | `#DC2626` | Failed upload, error states, locked content |
| `color-muted` | `#6B7280` | Placeholder text, secondary captions |
| `color-divider` | `#E5E7EB` | Table lines, card borders, horizontal rules |

### 1.3 Typography

Use **Inter** (Google Fonts) as the sole typeface — it is free, legible at all sizes, and renders crisply on screens.

```
font-family: 'Inter', system-ui, -apple-system, sans-serif;
```

| Scale token | Size | Weight | Line-height | Use |
|---|---|---|---|---|
| `text-h1` | 32 px / 2rem | 700 | 1.2 | Page titles |
| `text-h2` | 24 px / 1.5rem | 700 | 1.3 | Section headings |
| `text-h3` | 20 px / 1.25rem | 600 | 1.4 | Card titles, subsections |
| `text-h4` | 16 px / 1rem | 600 | 1.4 | Table headers, labels |
| `text-body` | 15 px / 0.9375rem | 400 | 1.6 | All body content |
| `text-small` | 13 px / 0.8125rem | 400 | 1.5 | Captions, timestamps, metadata |
| `text-label` | 12 px / 0.75rem | 600 | 1 | Badges, pill labels |

### 1.4 Spacing System

Base unit = **4 px**. All spacing values must be multiples of 4.

```
sp-1 = 4px   sp-2 = 8px   sp-3 = 12px  sp-4 = 16px
sp-5 = 20px  sp-6 = 24px  sp-8 = 32px  sp-10 = 40px  sp-12 = 48px
```

Page content max-width: **1200 px**, horizontally centred. Sidebar width: **260 px**.

### 1.5 Component Tokens

**Cards**
```css
background: #FFFFFF;
border: 1px solid #E5E7EB;
border-radius: 12px;
box-shadow: 0 1px 4px rgba(3,35,86,0.08);
padding: 20px 24px;
```

**Primary Button (CTA)**
```css
background: #008EF5;
color: #FFFFFF;
border-radius: 8px;
padding: 10px 20px;
font-weight: 600;
font-size: 15px;
transition: background 150ms ease;
hover: background #0070CC;
```

**Secondary Button**
```css
background: transparent;
border: 1.5px solid #008EF5;
color: #008EF5;
border-radius: 8px;
hover: background #E9F4FF;
```

**Danger Button**
```css
background: #DC2626;
color: #FFFFFF;
hover: background #B91C1C;
```

**Navigation bar (top)**
```css
background: #032356;
height: 64px;
color: #FFFFFF;
logo on the left; nav links + user avatar on the right;
```

**Sidebar (teacher/admin)**
```css
background: #032356;
width: 260px;
active item: left border 3px #008EF5 + background rgba(0,142,245,0.12);
```

**Input fields**
```css
background: #E9F4FF;
border: 1.5px solid #DCEEFF;
border-radius: 8px;
focus: border-color #008EF5, outline none;
padding: 10px 14px;
```

**Badge / Pill**
```css
border-radius: 999px;
padding: 2px 10px;
font-size: 12px;
font-weight: 600;
/* variants: blue (#DCEEFF / #008EF5), green (#DCFCE7 / #16A34A),
   amber (#FEF3C7 / #D97706), red (#FEE2E2 / #DC2626) */
```

**Data table rows**
```css
header row: background #DCEEFF; color #032356; font-weight 600;
even rows: #FFFFFF; odd rows: #F8FBFF;
hover row: background #E9F4FF;
```

### 1.6 Motion & Animation

- **Duration:** 150 ms for micro-interactions (hover, focus); 250 ms for panel transitions; 350 ms for modals/drawers
- **Easing:** `ease-out` for entrances; `ease-in` for exits; `ease-in-out` for page transitions
- **Principles:** Never block content with animations. Respect `prefers-reduced-motion`. No decorative spinning loaders — use Supabase real-time updates instead.

---

## 2 · Architecture Overview

```
┌────────────────────────────────────────────────────────────────────┐
│                         Vercel (Next.js 14)                        │
│                                                                    │
│  App Router pages        Edge API Routes                           │
│  /app/(student)/…        /api/telegram/webhook   ← Telegram Bot   │
│  /app/(admin)/…          /api/documents/…                          │
│  /app/auth/…             /api/scores/…                             │
└───────────────────────────────┬────────────────────────────────────┘
                                │  Supabase JS Client (server + client)
┌───────────────────────────────▼────────────────────────────────────┐
│                           Supabase                                 │
│                                                                    │
│  Auth (email+password, JWT)                                        │
│  PostgreSQL (tables below)                                         │
│  Storage (bucket: documents)                                       │
│  Realtime (broadcasts new document events to student dashboard)    │
└────────────────────────────────────────────────────────────────────┘
                                ▲
                   Telegram Bot (teacher's phone)
                   Teacher sends PDF/video/text to bot
                   → Bot forwards to /api/telegram/webhook
                   → Webhook saves file to Supabase Storage
                   → Inserts row in `documents` table
                   → Supabase Realtime fires event
                   → Student dashboards update live
```

---

## 3 · Database Schema (Supabase / PostgreSQL)

### 3.1 Tables

```sql
-- ─── CLASSES ─────────────────────────────────────────────────────
create table public.classes (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,       -- e.g. "Class 7"
  grade       int  not null,       -- 7
  created_at  timestamptz not null default now()
);

-- ─── USERS ───────────────────────────────────────────────────────
-- Extends Supabase auth.users (1-to-1 via id FK)
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text not null,
  role        text not null check (role in ('student','admin')),
  class_id    uuid references public.classes(id),   -- null for admin
  avatar_url  text,
  approved    boolean not null default false,  -- admin must approve students
  created_at  timestamptz not null default now()
);

-- ─── SUBJECTS ────────────────────────────────────────────────────
create table public.subjects (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,       -- e.g. "Mathematics"
  class_id    uuid references public.classes(id) on delete cascade,
  created_at  timestamptz not null default now()
);

-- ─── DOCUMENTS ───────────────────────────────────────────────────
create table public.documents (
  id               uuid primary key default gen_random_uuid(),
  title            text not null,
  description      text,
  subject_id       uuid references public.subjects(id),
  class_id         uuid references public.classes(id),
  file_path        text not null,   -- Supabase Storage path
  file_type        text not null check (file_type in ('pdf','video_link','image','other')),
  external_url     text,            -- for YouTube embeds
  download_enabled boolean not null default false,  -- teacher toggles per doc
  uploaded_via     text check (uploaded_via in ('telegram','web')),
  telegram_msg_id  bigint,
  created_at       timestamptz not null default now()
);

-- ─── DOCUMENT VIEWS ──────────────────────────────────────────────
create table public.document_views (
  id           uuid primary key default gen_random_uuid(),
  document_id  uuid references public.documents(id) on delete cascade,
  student_id   uuid references public.profiles(id) on delete cascade,
  viewed_at    timestamptz not null default now(),
  downloaded   boolean not null default false
);

-- ─── ANNOUNCEMENTS ───────────────────────────────────────────────
create table public.announcements (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  body         text not null,
  class_id     uuid references public.classes(id),   -- null = all classes
  pinned       boolean not null default false,
  created_at   timestamptz not null default now()
);

-- ─── SCORES / MARKS ──────────────────────────────────────────────
create table public.scores (
  id           uuid primary key default gen_random_uuid(),
  student_id   uuid references public.profiles(id) on delete cascade,
  document_id  uuid references public.documents(id), -- linked test paper
  test_name    text not null,
  marks_scored numeric(5,2),
  marks_total  numeric(5,2) not null,
  remarks      text,
  graded_at    timestamptz not null default now()
);

-- ─── TELEGRAM SESSIONS ───────────────────────────────────────────
create table public.telegram_sessions (
  chat_id      bigint primary key,
  state        text not null check (state in ('idle','waiting_metadata')),
  temp_path    text,
  file_type    text,
  file_name    text,
  updated_at   timestamptz not null default now()
);
```

### 3.2 Row-Level Security Policies

```sql
-- Students can only read their own profile; admin reads/updates all
alter table public.profiles enable row level security;
create policy "read own profile" on public.profiles
  for select using (auth.uid() = id);
create policy "admin full access on profiles" on public.profiles
  for all using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- Students read documents only for their class; admin reads/writes all
alter table public.documents enable row level security;
create policy "student reads own class docs" on public.documents
  for select using (
    class_id = (select class_id from public.profiles where id = auth.uid())
    and (select approved from public.profiles where id = auth.uid()) = true
  );
create policy "admin full access on documents" on public.documents
  for all using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- Students read own scores; admin reads/writes all
alter table public.scores enable row level security;
create policy "student reads own scores" on public.scores
  for select using (student_id = auth.uid());
create policy "admin full access on scores" on public.scores
  for all using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- Students read announcements for their class or global; admin reads/writes all
alter table public.announcements enable row level security;
create policy "student reads class or global announcements" on public.announcements
  for select using (
    (class_id is null or class_id = (select class_id from public.profiles where id = auth.uid()))
    and (select approved from public.profiles where id = auth.uid()) = true
  );
create policy "admin full access on announcements" on public.announcements
  for all using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- Students insert/read own document_views; admin reads all
alter table public.document_views enable row level security;
create policy "student logs own views" on public.document_views
  for insert with check (student_id = auth.uid());
create policy "student reads own views" on public.document_views
  for select using (student_id = auth.uid());
create policy "admin reads all views" on public.document_views
  for select using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );
```

### 3.3 Supabase Storage

- Bucket name: `documents`
- Bucket policy: **private** (all files served via signed URLs; direct public access off)
- Folder structure: `/{class_id}/{subject_id}/{document_id}/{filename}`
- Signed URL expiry: 1 hour (regenerate on each view)
- Max file size: 50 MB

---

## 4 · Telegram Bot Integration

### 4.1 Setup

1. Create a Telegram bot via @BotFather → save token as `TELEGRAM_BOT_TOKEN`
2. Set webhook: `POST https://api.telegram.org/bot{TOKEN}/setWebhook?url=https://{your-vercel-domain}/api/telegram/webhook`
3. Only the admin's Telegram `chat_id` is whitelisted (env var `TELEGRAM_ADMIN_CHAT_ID`)

### 4.2 Teacher Upload Flow

Teacher sends a message to the bot from their phone:

```
Step 1 → Teacher sends a PDF / video link / image to bot
Step 2 → Bot replies: "Got it! Reply with:
           Class: [class name]
           Subject: [subject name]
           Title: [document title]
           Downloads: yes / no"
Step 3 → Teacher replies with the metadata
Step 4 → Bot acknowledges: "✅ Uploaded to portal for Class 7 · Mathematics"
```

### 4.3 Webhook Edge Function (`/api/telegram/webhook/route.ts`)

```typescript
export async function POST(req: Request) {
  const update = await req.json();

  // Security: verify the sender is the whitelisted admin chat
  const chatId = update.message?.chat?.id;
  if (String(chatId) !== process.env.TELEGRAM_ADMIN_CHAT_ID) {
    return new Response('Forbidden', { status: 403 });
  }

  // State machine stored in `telegram_sessions` (idle | waiting_metadata)

  if (update.message?.document) {
    // 1. Download file from Telegram using getFile + file_path
    // 2. Upload temporarily to Supabase Storage at /tmp/{file_id}/{file_name}
    // 3. Upsert telegram_sessions: state = 'waiting_metadata', temp_path, file_type='pdf', file_name
    // 4. Reply asking for Class / Subject / Title / Downloads
  }

  if (update.message?.text && session?.state === 'waiting_metadata') {
    // 1. Parse Class, Subject, Title, Downloads from message text
    // 2. Resolve class_id and subject_id from Supabase
    // 3. Move file from /tmp/... to /{class_id}/{subject_id}/{doc_id}/{file_name}
    // 4. Insert row into `documents` table (uploaded_via: 'telegram')
    // 5. Reset telegram_sessions state to 'idle'
    // 6. Supabase Realtime broadcasts new row to student dashboards
    // 7. Reply ✅ confirmation to teacher
  }
}
```

### 4.4 Web Admin Panel Sync

The teacher can upload documents, post announcements, update scores, and manage students directly from the web admin panel (`/admin`). Both Telegram uploads and web uploads write to the exact same Supabase tables (`documents`, `announcements`, `scores`), so both interfaces stay 100% in sync in real time.

---

## 5 · Page-by-Page Feature Specification

### 5.1 Public Landing Page (`/`)

**Purpose:** Entry page for D3V3NDRA Classes; directs students and the teacher to login or request access.

**Sections (top to bottom):**
1. **Hero** — full-width navy (`#032356`) banner, D3V3NDRA logo centred, tagline _"Your classroom, anywhere."_, two buttons: **Login** and **Register as Student**
2. **Features strip** — 3 icon cards: 📄 Study Material · 📢 Announcements · 📊 Score Tracking
3. **How it works** — 3-step guide: Register → Teacher approves → Access materials & scores
4. **Footer** — institution name, contact info, copyright

---

### 5.2 Auth Pages (`/auth/login`, `/auth/register`, `/auth/pending`)

**Login:**
- Email + Password fields
- "Forgot password?" link (Supabase password reset email)
- Role auto-detected from `profiles.role` after login:
  - `admin` → redirect to `/admin`
  - `student` with `approved = true` → redirect to `/dashboard`
  - `student` with `approved = false` → redirect to `/auth/pending`

**Register:**
- Full name, Email, Password, Confirm Password
- Dropdown: Select your class (fetched from `classes` table)
- On submit: creates Supabase auth user + inserts `profiles` row with `role = 'student'`, `approved = false`
- Redirect to `/auth/pending`: _"Your account is pending approval by the teacher. You'll get access once approved."_

**Pending page:**
- Waiting state card with institution branding
- "Check approval status" button that re-queries `profiles.approved`
- Logout button

---

### 5.3 Student Dashboard (`/dashboard`)

> Guard: `approved = true` and `role = 'student'`. Redirect unapproved students to `/auth/pending`.

**Layout:** Top navbar + main content area (no sidebar for students — keep it clean and mobile-friendly)

**Navbar:** Logo left · "Dashboard", "My Scores", "Announcements" links · User avatar + name right · Logout

**Dashboard content:**

**A. Pinned Announcements strip** (horizontal scrollable cards if >2)
- Each card: title, first 80 chars of body, date badge, "Read more" expand

**B. Study Materials** grid (3-column on desktop, 1-column on mobile) + Subject filter pills
- Filter pills: All Subjects | Mathematics | Science | English …
- Each card shows: document icon (PDF/video), title, subject badge, class badge, date
- **NEW** badge (blue pill) if uploaded in last 48 hours
- Click → opens Document Viewer modal
- Download icon shown **only** if `download_enabled = true`
- On view: insert row into `document_views`

**C. Quick Score Summary** (horizontal stat cards)
- Last 3 test scores as mini cards: test name, score / total, colour-coded pass/fail
- "View all scores →" link

**D. Supabase Realtime:** When admin uploads a new document or posts an announcement for student's class, a toast notification appears and the dashboard updates live without page refresh.

---

### 5.4 Document Viewer Modal

- Rendered inside a full-screen modal (not new tab)
- **PDF:** Use `react-pdf` (pdf.js wrapper) with page navigation controls and zoom
- **Video link:** Embed YouTube iframe at 16:9 ratio
- **Download button** at top-right — visible **only** if `download_enabled = true`; on click, fetches signed Supabase Storage URL, updates `document_views.downloaded = true`, and triggers download
- Logs view in `document_views` on open

---

### 5.5 My Scores Page (`/dashboard/scores`)

**Layout:** Table + filter

| Column | Type |
|---|---|
| Test Name | Text (links to associated document if any) |
| Subject | Badge |
| Marks | `{scored} / {total}` with colour pill (green ≥60%, amber 40–59%, red <40%) |
| Remarks | Text |
| Date | Relative timestamp |

Filter by: Subject, Date range

---

### 5.6 Announcements Page (`/dashboard/announcements`)

- Full list of announcements for student's class + global announcements (`class_id IS NULL`)
- Pinned announcements always at top (📌 pin icon)
- Each entry: title, full body (supports basic markdown), date

---

## 6 · Admin / Teacher Panel (`/admin/...`)

> Guard: `role = 'admin'`. Complete control from one unified interface (both desktop and mobile responsive).

**Layout:** Fixed left sidebar (260 px navy on desktop, collapsible drawer on mobile) + right content area

**Sidebar links:**
- 📊 Dashboard (overview stats + quick actions)
- 👥 Students (approve, assign class, view activity)
- 📚 Materials (upload PDFs/videos, toggle downloads, view read/download analytics)
- 📢 Announcements (create, edit, pin, delete)
- 🏆 Scores (enter, edit, CSV bulk import)
- 🤖 Telegram Bot (status + upload logs)
- ⚙️ Settings (classes, subjects management)

---

### 6.1 Admin Dashboard (`/admin`)

**Stat cards row:**
- Total enrolled students · Pending approvals · Documents uploaded this week · Announcements active

**Quick actions:**
- `[+ Upload Material]` `[+ New Announcement]` `[+ Enter Scores]`

**Recent activity feed (real-time):**
- "Student X viewed Worksheet 4"
- "Student Y downloaded Formula Handbook"
- "Telegram: new PDF received"

---

### 6.2 Students Management (`/admin/students`)

**Table columns:** Name · Email · Class · Approved (toggle) · Joined date · Actions (view activity, delete)

**Approve flow:** Toggle in table row or batch select + "Approve selected" → updates `profiles.approved = true`

**Assign class:** Dropdown in row to change `profiles.class_id`

---

### 6.3 Materials Management (`/admin/materials`)

**Two synced upload methods:**
1. **Web upload** — drag-and-drop PDF/image or paste video link, select class & subject, enter title + description, toggle `download_enabled` → saves to Supabase Storage + inserts `documents` row
2. **Telegram uploads** — appear automatically in this list with a 🤖 badge

**Materials table:** Title · Class · Subject · Type · Source (Web/Telegram) · Download Enabled (live toggle) · Views / Downloads count · Date · Actions (edit metadata, view who opened/downloaded, delete)

**Per-document analytics modal:** Click views count → see exact list of students who viewed or downloaded that document and timestamps.

---

### 6.4 Announcements Management (`/admin/announcements`)

**Create / Edit form:** Title · Body (supports markdown) · Target Class (All Classes or specific class) · Pin toggle

**List:** Table with edit / delete / pin-toggle per row. Updates appear immediately on student dashboards via Supabase Realtime.

---

### 6.5 Scores Management (`/admin/scores`)

**Entry flow:**
1. Select student (searchable dropdown)
2. Select test / link to document (optional)
3. Enter: test name, marks scored, marks total, remarks
4. Save → row inserted in `scores` table

**Scores table:** Filterable by student, class, test, date. Editable inline.

**Bulk import:** CSV upload — columns: `student_email, test_name, marks_scored, marks_total, remarks`

---

### 6.6 Telegram Bot Panel (`/admin/telegram`)

- Bot status: 🟢 Connected / 🔴 Disconnected
- Last webhook ping timestamp
- Last 20 Telegram upload events
- "Re-set Webhook" button
- Admin chat ID display

---

### 6.7 Settings (`/admin/settings`)

**Classes & Subjects:**
- Create / rename / delete classes
- Create / rename / delete subjects per class

**Account:** Admin name, email, change password

---

## 7 · Notifications & Real-time

| Event | Student sees | Admin sees |
|---|---|---|
| New document uploaded for student's class | Toast + red badge on nav | Activity feed entry |
| New announcement | Toast | Activity feed |
| Score entered for student | Toast + score appears in My Scores | Confirmation |
| Student pending approval | — | Badge on "Students" nav |

**Implementation:** Use `supabase.channel(...)` on the client for real-time subscriptions. No polling.

---

## 8 · Environment Variables

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJh...
SUPABASE_SERVICE_ROLE_KEY=eyJh...   # server-only, never expose to client

# Telegram
TELEGRAM_BOT_TOKEN=123456:ABC...
TELEGRAM_ADMIN_CHAT_ID=987654321   # teacher's personal Telegram chat ID

# App
NEXT_PUBLIC_APP_URL=https://d3vendraclasses.vercel.app
```

---

## 9 · Tech Stack & Dependencies

```json
{
  "dependencies": {
    "next": "14.x",
    "@supabase/supabase-js": "latest",
    "@supabase/ssr": "latest",
    "react-pdf": "latest",
    "react-dropzone": "latest",
    "react-hot-toast": "latest",
    "lucide-react": "latest",
    "tailwindcss": "latest",
    "clsx": "latest",
    "papaparse": "latest"
  }
}
```

**Styling:** Tailwind CSS with a custom theme extending the colour tokens in `1.2`.

**UI components:** Build all components from scratch with Tailwind — do not install shadcn/ui or any third-party component library. Keep the design custom to match D3V3NDRA branding exactly.

---

## 10 · Project File Structure

```
d3vendra-classes/
├── app/
│   ├── (public)/
│   │   └── page.tsx                  # Landing page
│   ├── auth/
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   └── pending/page.tsx
│   ├── dashboard/
│   │   ├── layout.tsx                # Student layout (navbar)
│   │   ├── page.tsx                  # Student dashboard
│   │   ├── scores/page.tsx
│   │   └── announcements/page.tsx
│   ├── admin/
│   │   ├── layout.tsx                # Admin layout (sidebar / mobile drawer)
│   │   ├── page.tsx                  # Admin overview
│   │   ├── students/page.tsx
│   │   ├── materials/page.tsx
│   │   ├── announcements/page.tsx
│   │   ├── scores/page.tsx
│   │   ├── telegram/page.tsx
│   │   └── settings/page.tsx
│   └── api/
│       ├── telegram/webhook/route.ts
│       ├── documents/signed-url/route.ts
│       └── scores/bulk-import/route.ts
├── components/
│   ├── ui/                           # Button, Badge, Card, Modal, Input, Table …
│   ├── layout/                       # Navbar, Sidebar, Footer
│   ├── student/                      # DocumentCard, DocumentViewerModal, ScoreCard, AnnouncementCard
│   └── admin/                        # UploadForm, StudentsTable, ScoresForm, AnalyticsModal …
├── lib/
│   ├── supabase/
│   │   ├── client.ts                 # Browser client
│   │   ├── server.ts                 # Server client (uses service role)
│   │   └── middleware.ts
│   └── telegram/
│       └── bot.ts                    # Webhook handler logic
├── public/
│   └── logo.png                      # D3V3NDRA Logo (copy from assets/branding/Logo.png)
├── styles/
│   └── globals.css
├── tailwind.config.ts                # Brand colours + font registered here
├── middleware.ts                     # Supabase auth + route guards
└── supabase/
    └── schema.sql                    # Full schema from Section 3 above
```

---

## 11 · Route Guards (Middleware)

```typescript
// middleware.ts
import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  // Public routes: /, /auth/*, /api/telegram/webhook (no auth needed)
  const isPublic = ['/auth', '/api/telegram'].some(p => request.nextUrl.pathname.startsWith(p))
    || request.nextUrl.pathname === '/';
  if (isPublic) return NextResponse.next();

  const supabase = createServerClient(/* env vars */);
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) return NextResponse.redirect(new URL('/auth/login', request.url));

  const { data: profile } = await supabase
    .from('profiles')
    .select('role,approved')
    .eq('id', session.user.id)
    .single();

  // Student not yet approved → pending page
  if (profile?.role === 'student' && !profile.approved && !request.nextUrl.pathname.startsWith('/auth/pending'))
    return NextResponse.redirect(new URL('/auth/pending', request.url));

  // Non-admin trying to access /admin
  if (request.nextUrl.pathname.startsWith('/admin') && profile?.role !== 'admin')
    return NextResponse.redirect(new URL('/dashboard', request.url));

  return NextResponse.next();
}

export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'] };
```

---

## 12 · Google AI Studio Prompting Instructions

When pasting this document into Google AI Studio (or any coding AI), prefix it with the following instruction block:

```
You are a senior full-stack Next.js developer. Using the specification below, scaffold the entire D3V3NDRA Classes student portal. Build in this exact order:

1. Set up Next.js 14 App Router project with Tailwind CSS and the brand theme (Section 1 of spec)
2. Set up Supabase: run `supabase/schema.sql`, configure RLS policies, create the `documents` storage bucket (Section 3)
3. Build Supabase auth helpers: `lib/supabase/client.ts`, `lib/supabase/server.ts`, and `middleware.ts` (Section 11)
4. Build all shared UI primitives in `components/ui/` (Button, Badge, Card, Modal, Input, Table, Toast) using ONLY Tailwind — no external component library
5. Build the layout components: Navbar (student) and responsive Sidebar/Drawer (admin) (Section 1.5)
6. Build auth pages: login, register, pending (Section 5.2)
7. Build student-facing pages: dashboard, scores, announcements, and the DocumentViewerModal (Sections 5.3–5.6)
8. Build admin pages: dashboard, students, materials (with view/download analytics), announcements, scores, telegram, settings (Section 6)
9. Build the Telegram webhook edge function (Section 4.3)
10. Build the signed URL API route for document views and conditional downloads

After each major step, verify TypeScript compiles with no errors before continuing. Use the exact hex colour tokens from Section 1.2 in the Tailwind config. Do not use any placeholder/dummy data — wire everything to Supabase from the start.
```

---

## 13 · Vercel Deployment Checklist

- [ ] Connect GitHub repo to Vercel project
- [ ] Set all env vars from Section 8 in Vercel project settings
- [ ] Set Telegram webhook URL after first deploy: `https://{domain}/api/telegram/webhook`
- [ ] Enable Supabase Realtime for tables: `documents`, `announcements`, `scores`
- [ ] Configure Supabase Auth email templates (approval confirmation, password reset)
- [ ] Set Supabase Storage bucket `documents` to private
- [ ] Test: student register → admin approves → student sees materials → Telegram & web upload flows stay in sync end-to-end

---

*Document version: 1.0 · D3V3NDRA Classes · 2026 · All rights reserved.*
