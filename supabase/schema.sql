-- D3V3NDRA Classes Student & Admin Portal — Full Supabase PostgreSQL Schema
-- Run this script once in your Supabase SQL Editor.

create extension if not exists pgcrypto;

-- 1. Classes / Batches
create table if not exists public.classes (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  grade      int  not null,
  created_at timestamptz not null default now()
);

-- 2. Subjects
create table if not exists public.subjects (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  class_id   uuid references public.classes(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- 3. Profiles (linked 1-to-1 with auth.users)
create table if not exists public.profiles (
  id             uuid primary key references auth.users(id) on delete cascade,
  email          text not null unique,
  full_name      text not null,
  role           text not null check (role in ('student', 'admin')),
  class_id       uuid references public.classes(id),
  roll_number    text,
  phone          text,
  guardian_name  text,
  guardian_phone text,
  monthly_fee    numeric(10,2) not null default 0,
  approved       boolean not null default true,
  created_at     timestamptz not null default now()
);

-- 4. Study Materials (PDF notes & reference videos; class-wide or individual student)
create table if not exists public.documents (
  id               uuid primary key default gen_random_uuid(),
  title            text not null,
  description      text,
  subject_id       uuid references public.subjects(id) on delete set null,
  class_id         uuid references public.classes(id) on delete set null,
  student_id       uuid references public.profiles(id) on delete cascade,
  file_path        text not null default '',
  file_type        text not null check (file_type in ('pdf', 'video_link', 'image', 'other')),
  external_url     text,
  download_enabled boolean not null default false,
  uploaded_via     text not null default 'web' check (uploaded_via in ('telegram', 'web')),
  telegram_msg_id  bigint,
  created_at       timestamptz not null default now()
);

-- 5. Document Views & Downloads Analytics
create table if not exists public.document_views (
  id          uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents(id) on delete cascade,
  student_id  uuid not null references public.profiles(id) on delete cascade,
  viewed_at   timestamptz not null default now(),
  downloaded  boolean not null default false
);

-- 6. Announcements & Push Notifications
create table if not exists public.announcements (
  id         uuid primary key default gen_random_uuid(),
  title      text not null,
  body       text not null,
  class_id   uuid references public.classes(id) on delete set null,
  student_id uuid references public.profiles(id) on delete cascade,
  priority   text not null default 'normal' check (priority in ('normal', 'urgent')),
  pinned     boolean not null default false,
  created_at timestamptz not null default now()
);

-- 7. Personalized Fee Invoices & UPI UTR Verification
create table if not exists public.fee_invoices (
  id                uuid primary key default gen_random_uuid(),
  student_id        uuid not null references public.profiles(id) on delete cascade,
  invoice_code      text not null unique,
  title             text not null,
  billing_period    text not null,
  amount_inr        numeric(10,2) not null,
  due_date          date not null,
  upi_id            text not null,
  upi_payee_name    text not null default 'D3V3NDRA Classes',
  status            text not null default 'due' check (status in ('due', 'pending_verification', 'paid', 'rejected')),
  utr_reference     text,
  payment_note      text,
  submitted_at      timestamptz,
  verified_at       timestamptz,
  admin_remarks     text,
  created_at        timestamptz not null default now()
);

-- 8. Anti-Copy Online Tests & Questions
create table if not exists public.tests (
  id               uuid primary key default gen_random_uuid(),
  title            text not null,
  description      text,
  class_id         uuid references public.classes(id) on delete cascade,
  subject_id       uuid references public.subjects(id) on delete set null,
  duration_minutes int not null default 30,
  passing_percent  int not null default 40,
  max_violations   int not null default 3,
  is_published     boolean not null default true,
  created_at       timestamptz not null default now()
);

create table if not exists public.test_questions (
  id            uuid primary key default gen_random_uuid(),
  test_id       uuid not null references public.tests(id) on delete cascade,
  prompt        text not null,
  options       jsonb not null, -- string[]
  correct_index int not null,
  marks         int not null default 1,
  sort_order    int not null default 0
);

create table if not exists public.test_attempts (
  id               uuid primary key default gen_random_uuid(),
  test_id          uuid not null references public.tests(id) on delete cascade,
  student_id       uuid not null references public.profiles(id) on delete cascade,
  answers          jsonb not null default '{}'::jsonb,
  marks_scored     numeric(6,2) not null default 0,
  marks_total      numeric(6,2) not null default 0,
  percentage       numeric(5,2) not null default 0,
  passed           boolean not null default false,
  violations_count int not null default 0,
  auto_submitted   boolean not null default false,
  submitted_at     timestamptz not null default now()
);

-- 9. Standalone / Graded Scores Ledger
create table if not exists public.scores (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references public.profiles(id) on delete cascade,
  test_id     uuid references public.tests(id) on delete set null,
  subject_id  uuid references public.subjects(id) on delete set null,
  test_name   text not null,
  marks_scored numeric(6,2) not null,
  marks_total  numeric(6,2) not null,
  remarks     text,
  graded_at   timestamptz not null default now()
);

-- 10. Telegram Upload State Machine
create table if not exists public.telegram_sessions (
  chat_id    bigint primary key,
  state      text not null check (state in ('idle', 'waiting_metadata')),
  temp_path  text,
  file_type  text,
  file_name  text,
  updated_at timestamptz not null default now()
);

-- Row-Level Security Policies
alter table public.profiles enable row level security;
alter table public.documents enable row level security;
alter table public.document_views enable row level security;
alter table public.announcements enable row level security;
alter table public.fee_invoices enable row level security;
alter table public.tests enable row level security;
alter table public.test_attempts enable row level security;
alter table public.scores enable row level security;

create policy "student_reads_own_profile" on public.profiles
  for select using (auth.uid() = id);

create policy "student_reads_scoped_docs" on public.documents
  for select using (
    (student_id = auth.uid()) or
    (student_id is null and class_id = (select class_id from public.profiles where id = auth.uid()))
  );

create policy "student_reads_own_invoices" on public.fee_invoices
  for select using (student_id = auth.uid());

create policy "student_reads_scoped_announcements" on public.announcements
  for select using (
    student_id = auth.uid() or
    (student_id is null and (class_id is null or class_id = (select class_id from public.profiles where id = auth.uid())))
  );

create policy "student_reads_own_scores" on public.scores
  for select using (student_id = auth.uid());

create policy "student_reads_own_attempts" on public.test_attempts
  for select using (student_id = auth.uid());

-- ─────────────────────────────────────────────────────────────────────────────
-- 11. Durable portal state (used by the running app)
-- The Node server keeps its portal database as one JSON document and mirrors it
-- into this row, so state survives redeploys on hosts without a persistent disk
-- (e.g. Render free tier). Server-only: access is via the service_role key.
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.portal_state (
  id         text primary key,
  data       jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.portal_state enable row level security;

revoke all on public.portal_state from anon, authenticated;
grant all on public.portal_state to service_role;

create or replace function public.touch_portal_state()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists portal_state_touch on public.portal_state;
create trigger portal_state_touch
  before update on public.portal_state
  for each row
  execute function public.touch_portal_state();
