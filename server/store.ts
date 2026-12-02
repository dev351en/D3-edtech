import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { hashPassword } from './auth.ts';
import type {
  AnnouncementItem,
  ClassGroup,
  DocumentViewLog,
  FeeInvoice,
  LeaderboardTestCustom,
  MaterialItem,
  ScoreRecord,
  SubjectItem,
  TelegramLogEntry,
  TestAttemptSummary,
  TestQuestionFull,
  UserProfile,
} from '../src/types.ts';
import { isSupabaseStoreEnabled, loadStoreSnapshot, saveStoreSnapshot } from './supabaseStore.ts';

export interface StoredUser extends UserProfile {
  passwordHash: string;
}

export interface StoredTest {
  id: string;
  title: string;
  description: string;
  classId: string;
  subjectId: string;
  durationMinutes: number;
  passingPercent: number;
  maxViolations: number;
  isPublished: boolean;
  opensAt?: string;
  closesAt?: string;
  sourceAsset?: string;
  archived?: boolean;
  questions: TestQuestionFull[];
  totalMarks?: number;
  allowRetest?: boolean;
  createdAt: string;
}

export interface StoredTelegramSession {
  chatId: string;
  state: 'idle' | 'waiting_metadata' | 'awaiting_class' | 'awaiting_subject' | 'awaiting_title' | 'awaiting_downloads' | 'awaiting_confirm';
  tempFileName?: string;
  tempFilePath?: string;
  telegramPdfFileId?: string;
  telegramVideoFileId?: string;
  fileType?: 'pdf' | 'video' | 'video_link';
  mimeType?: string;
  classId?: string;
  className?: string;
  subjectId?: string;
  subjectName?: string;
  title?: string;
  downloadsEnabled?: boolean;
  messageId?: number;
  externalUrl?: string;
  updatedAt: string;
}

export interface ActiveExamSession {
  sessionId: string;
  testId: string;
  studentId: string;
  startedAt: string;
  expiresAt: string;
  durationSeconds: number;
  answers?: Record<string,number>;
  revision?: number;
}

export interface EnquiryRecord {
  id: string;
  studentName: string;
  guardianName: string;
  contactNumber: string;
  studentClass: string;
  subject: string;
  tuitionType: string;
  academicGoal: string;
  message: string;
  status: 'new' | 'contacted' | 'closed';
  createdAt: string;
}

export interface PortalDatabase {
  drive?: import('./drive.ts').DriveState;
  pushDevices?: Record<string, {studentId:string; subscription:import('web-push').PushSubscription}>;
  settings: {
    adminClaimedEmail: string | null;
    adminClaimedHash: string | null;
    instituteUpiId: string;
    instituteUpiName: string;
    defaultMonthlyFee: number;
  };
  classes: ClassGroup[];
  subjects: SubjectItem[];
  users: StoredUser[];
  materials: MaterialItem[];
  homework?: import('../src/types.ts').Homework[];
  telegramVideoFileIds?: Record<string, string>;
  telegramPdfFileIds?: Record<string, string>;
  documentViews: DocumentViewLog[];
  announcements: AnnouncementItem[];
  announcementReads: Record<string, string[]>; // userId -> announcementIds[]
  invoices: Omit<FeeInvoice, 'qrDataUrl'>[];
  tests: StoredTest[];
  activeExamSessions: Record<string, ActiveExamSession>; // `${studentId}:${testId}` -> ActiveExamSession
  attempts: TestAttemptSummary[];
  scores: ScoreRecord[];
  telegramSessions: Record<string, StoredTelegramSession>;
  telegramLogs: TelegramLogEntry[];
  enquiries: EnquiryRecord[];
  /** Leaderboard manipulation overrides per test. */
  leaderboardCustom?: Record<string, LeaderboardTestCustom>;
}

export const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const STORE_PATH = path.resolve(DATA_DIR, 'portal-store.json');

function ensureDirs(): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

/**
 * The full academic structure: Classes 1-12 plus two goal-based groups.
 * The historic class IDs are preserved so existing students, materials, tests
 * and homework stay attached to the classes they were created in.
 */
const GRADE_CLASS_IDS: Record<number, string> = {2:'cls-2',7:'cls-7',10:'cls-10',12:'cls-12'};

function buildPortalClasses(): ClassGroup[] {
  const createdAt = new Date().toISOString();
  const classes: ClassGroup[] = Array.from({ length: 12 }, (_, i) => {
    const grade = i + 1;
    return { id: GRADE_CLASS_IDS[grade] || `cls-${grade}`, name: `Class ${grade}`, grade, createdAt };
  });
  classes.push({ id: 'cls-neetjee', name: 'NEET and JEE Preparation', grade: 13, createdAt });
  classes.push({ id: 'cls-olympiad', name: 'Olympiad Training', grade: 14, createdAt });
  return classes;
}

function buildPortalSubjects(classes: ClassGroup[]): SubjectItem[] {
  const subjects: SubjectItem[] = [];
  for (const cls of classes) {
    const add = (name: string, key: string) => subjects.push({ id: `${cls.id}-${key}`, name, classId: cls.id });
    if (cls.grade <= 8) {
      add('Maths', 'math'); add('Science', 'sci'); add('English', 'eng'); add('Social Studies', 'sst');
    } else if (cls.grade <= 10) {
      add('Mathematics', 'math'); add('Science', 'sci');
    } else if (cls.grade === 11) {
      add('Mathematics', 'math'); add('Physics', 'phy'); add('Chemistry', 'chem');
    } else if (cls.grade === 12) {
      add('Physics', 'phy'); add('Calculus & Algebra', 'math'); add('Chemistry', 'chem');
    } else if (cls.id === 'cls-neetjee') {
      add('NEET Preparation', 'neet'); add('JEE Preparation', 'jee');
    } else {
      add('Olympiad Problem Solving', 'olympiad');
    }
  }
  return subjects;
}

/**
 * Adds missing classes and subjects and consolidates duplicate subject IDs.
 */
export function ensurePortalStructure(): void {
  const store = getStore();
  const classes = buildPortalClasses();
  const known = new Set(store.classes.map((c) => c.id));
  const additions = classes.filter((c) => !known.has(c.id));
  if (additions.length) {
    store.classes = [...store.classes, ...additions];
  }
  const defaults = buildPortalSubjects(store.classes);
  const defaultNames = new Map(defaults.map((subject) => [subject.id, subject.name]));
  const classSubjectIds = new Set(defaultNames.keys());
  const byClassAndName = new Map<string, SubjectItem>();
  const byId = new Set<string>();
  const duplicates = new Map<string, SubjectItem>();

  for (const original of [...store.subjects, ...defaults]) {
    const scopedId = `${original.classId}-${original.id}`;
    const subject = classSubjectIds.has(scopedId) ? { ...original, id: scopedId } : original;
    const name = subject.name.trim().replace(/\s+/g, ' ').toLowerCase();
    // Older seeds use sub-<grade>-math, including Class 12's Calculus & Algebra.
    const legacyMath = subject.id === `sub-${subject.classId.slice(4)}-math`;
    const isCurriculumMath = ['math', 'maths', 'mathematics'].includes(name) ||
      ((legacyMath || defaultNames.has(subject.id)) && name === 'calculus & algebra');
    const key = `${subject.classId}:${isCurriculumMath ? 'mathematics' : name}`;
    const existing = byClassAndName.get(key);
    if (!byId.has(subject.id)) {
      byId.add(subject.id);
      if (!existing) byClassAndName.set(key, subject);
    }
    const kept = existing ?? subject;
    if (original.id !== kept.id) duplicates.set(`${original.classId}:${original.id}`, kept);
  }

  for (const item of [...store.materials, ...store.tests, ...Object.values(store.telegramSessions)]) {
    const subject = item.subjectId && duplicates.get(`${item.classId}:${item.subjectId}`);
    if (subject) item.subjectId = subject.id;
  }

  const subjects = [...byClassAndName.values()];
  const subjectsChanged = subjects.length !== store.subjects.length ||
    subjects.some((subject, index) => subject !== store.subjects[index]);
  if (subjectsChanged) store.subjects = subjects;
  if (additions.length || subjectsChanged) saveStore();
}

function createInitialSeed(): PortalDatabase {
  ensureDirs();
  const now = Date.now();
  const daysAgo = (d: number) => new Date(now - d * 86400_000).toISOString();

  const upiId = process.env.INSTITUTE_UPI_ID || '8779851143@slc';
  const upiName = process.env.INSTITUTE_UPI_NAME || 'D3V3NDRA Classes';

  const classes = buildPortalClasses();
  const subjects = buildPortalSubjects(classes);
  const arjunPasswordHash = hashPassword('12345678');
  const aryanshPasswordHash = hashPassword('12345678');

  const users: StoredUser[] = [
    {
      id: 'stu-arjun-mayank',
      email: 'DSMG7@12',
      passwordHash: arjunPasswordHash,
      fullName: 'Arjun Mayank',
      role: 'student',
      classId: 'cls-7',
      rollNumber: 'DSMG7@12',
      phone: '',
      guardianName: '',
      guardianPhone: '',
      monthlyFee: 3500,
      approved: true,
      createdAt: '2026-09-30T00:00:00.000Z',
    },
    {
      id: 'stu-aryansh-mayank',
      email: 'DSMG2@01',
      passwordHash: aryanshPasswordHash,
      fullName: 'Aryansh Mayank',
      role: 'student',
      classId: 'cls-2',
      rollNumber: 'DSMG2@01',
      phone: '',
      guardianName: '',
      guardianPhone: '',
      monthlyFee: 2500,
      approved: true,
      createdAt: '2026-11-10T00:00:00.000Z',
    },
  ];

  const defaultMonthlyFee = 4000;

  return {
    settings: {
      adminClaimedEmail: null,
      adminClaimedHash: null,
      instituteUpiId: upiId,
      instituteUpiName: upiName,
      defaultMonthlyFee,
    },
    classes,
    subjects,
    users,
    materials: [],
    documentViews: [],
    announcements: [],
    announcementReads: {},
    invoices: [],
    tests: [],
    activeExamSessions: {},
    attempts: [],
    scores: [],
    telegramSessions: {},
    telegramLogs: [],
    enquiries: [],
  };
}

let memoryStore: PortalDatabase | null = null;

export function getStore(): PortalDatabase {
  if (memoryStore) return memoryStore;
  ensureDirs();
  if (fs.existsSync(STORE_PATH)) {
    try {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      memoryStore = JSON.parse(raw) as PortalDatabase;
      let upgraded = false;
      if (!memoryStore.activeExamSessions) {
        memoryStore.activeExamSessions = {};
        upgraded = true;
      }
      if (!Array.isArray(memoryStore.enquiries)) {
        memoryStore.enquiries = [];
        upgraded = true;
      }

      const before = JSON.stringify(memoryStore);
      const students = new Set(['stu-demo', 'stu-aarav', 'stu-ananya', 'stu-rohan', 'stu-meera', 'stu-kabir']);
      const materials = new Set(['mat-1', 'mat-2', 'mat-3', 'mat-4', 'mat-5', 'mat-6', 'mat-7-math', 'mat-7-phy', 'mat-7-chem', 'mat-2-math']);
      const tests = new Set(['tst-10-math', 'tst-12-phy', 'tst-7-math', 'tst-2-math']);
      memoryStore.users = memoryStore.users.filter(row => !students.has(row.id));
      memoryStore.materials = memoryStore.materials.filter(row => !materials.has(row.id));
      memoryStore.tests = memoryStore.tests.filter(row => !tests.has(row.id));
      memoryStore.documentViews = memoryStore.documentViews.filter(row => !materials.has(row.documentId) && !students.has(row.studentId));
      memoryStore.attempts = memoryStore.attempts.filter(row => !tests.has(row.testId) && !students.has(row.studentId));
      memoryStore.scores = memoryStore.scores.filter(row => !tests.has(row.testId ?? '') && !students.has(row.studentId));
      memoryStore.invoices = memoryStore.invoices.filter(row => !students.has(row.studentId));
      for (const [key, session] of Object.entries(memoryStore.activeExamSessions)) {
        if (students.has(session.studentId) || tests.has(session.testId)) delete memoryStore.activeExamSessions[key];
      }
      upgraded ||= before !== JSON.stringify(memoryStore);

      // Environment settings win over the persisted store, so changing
      // INSTITUTE_UPI_ID on the host takes effect without a data migration.
      const envUpiId = process.env.INSTITUTE_UPI_ID?.trim();
      if (envUpiId && memoryStore.settings.instituteUpiId !== envUpiId) {
        memoryStore.settings.instituteUpiId = envUpiId;
        upgraded = true;
      }
      const envUpiName = process.env.INSTITUTE_UPI_NAME?.trim();
      if (envUpiName && memoryStore.settings.instituteUpiName !== envUpiName) {
        memoryStore.settings.instituteUpiName = envUpiName;
        upgraded = true;
      }

      if (upgraded) {
        saveStore();
      }
      return memoryStore;
    } catch (error) {
      memoryStore = null;
      throw error;
    }
  }
  memoryStore = createInitialSeed();
  saveStore();
  return memoryStore;
}

export function saveStore(): void {
  if (!memoryStore) return;
  ensureDirs();
  const tmpPath = `${STORE_PATH}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(memoryStore, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
  scheduleSupabasePersist();
}

// ─── SUPABASE DURABLE STORAGE ────────────────────────────────────────────────
// The local JSON file is a working copy. When Supabase is configured it becomes
// the source of truth so state survives redeploys on hosts without a disk.
const SUPABASE_SYNC_DELAY_MS = 600;
let supabaseSyncTimer: ReturnType<typeof setTimeout> | null = null;
let supabaseSyncInFlight = false;
let supabaseSyncQueued = false;
let supabaseStoreActive = false;
let supabaseStoreError: string | null = null;

/** True only after Supabase hydration actually succeeded. */
export function isSupabaseStoreActive(): boolean {
  return supabaseStoreActive;
}

export function supabaseConfigIssue(): string | null {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url) return 'missing_url';
  if (!url.startsWith('https://')) return 'invalid_url';
  if (!key) return 'missing_service_key';
  if (key.length <= 20) return 'invalid_service_key';
  return null;
}

export function classifySupabaseError(err: unknown): string {
  const message = (err instanceof Error ? err.message : String(err)).toLowerCase();
  if (message.includes('does not exist') || message.includes('42p01') || message.includes('schema cache')) {
    return 'table_missing';
  }
  if (message.includes('permission denied') || message.includes('row-level security') || message.includes('42501')) {
    return 'permission_denied';
  }
  if (message.includes('invalid api key') || message.includes('jwt') || message.includes('unauthorized')) {
    return 'invalid_key';
  }
  if (message.includes('fetch failed') || message.includes('enotfound') || message.includes('timeout')) {
    return 'unreachable';
  }
  return 'error';
}

export interface SupabaseStoreDiagnostics {
  configured: boolean;
  active: boolean;
  reason: string | null;
}

/** Safe-to-expose storage diagnostics (no URLs, keys or error text). */
export function getSupabaseStoreDiagnostics(): SupabaseStoreDiagnostics {
  const configIssue = supabaseConfigIssue();
  return {
    configured: configIssue === null,
    active: supabaseStoreActive,
    reason: supabaseStoreActive ? null : (configIssue ?? supabaseStoreError ?? 'pending'),
  };
}

function isPortalDatabase(value: unknown): value is PortalDatabase {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<PortalDatabase>;
  return Boolean(
    candidate.settings &&
      typeof candidate.settings === 'object' &&
      Array.isArray(candidate.users) &&
      Array.isArray(candidate.classes) &&
      Array.isArray(candidate.subjects) &&
      Array.isArray(candidate.tests)
  );
}

function scheduleSupabasePersist(): void {
  if (!memoryStore || !isSupabaseStoreEnabled()) return;
  if (supabaseSyncTimer) return;
  supabaseSyncTimer = setTimeout(() => {
    supabaseSyncTimer = null;
    void flushSupabasePersist();
  }, SUPABASE_SYNC_DELAY_MS);
}

async function flushSupabasePersist(): Promise<void> {
  if (!memoryStore || !isSupabaseStoreEnabled()) return;
  if (supabaseSyncInFlight) {
    supabaseSyncQueued = true;
    return;
  }
  supabaseSyncInFlight = true;
  try {
    await saveStoreSnapshot(memoryStore);
  } catch (err) {
    console.error('[store] Supabase sync failed:', err instanceof Error ? err.message : err);
  } finally {
    supabaseSyncInFlight = false;
    if (supabaseSyncQueued) {
      supabaseSyncQueued = false;
      scheduleSupabasePersist();
    }
  }
}

/**
 * Pulls the latest state from Supabase into the local working copy.
 * Must be awaited before the first `getStore()` call.
 *
 * If the remote table does not exist yet (or the project is briefly
 * unreachable), it retries in the background for a few minutes so that
 * creating the table is enough — no redeploy required.
 */
const HYDRATION_MAX_RETRIES = 12;
const HYDRATION_RETRY_MS = 20_000;
let hydrationRetries = 0;
let hydrationRetryTimer: ReturnType<typeof setTimeout> | null = null;

function scheduleHydrationRetry(): void {
  if (supabaseStoreActive || hydrationRetryTimer) return;
  if (hydrationRetries >= HYDRATION_MAX_RETRIES) return;
  hydrationRetryTimer = setTimeout(() => {
    hydrationRetryTimer = null;
    hydrationRetries += 1;
    void hydrateStoreFromSupabase();
  }, HYDRATION_RETRY_MS);
}

function markHydrated(): void {
  supabaseStoreActive = true;
  supabaseStoreError = null;
  if (hydrationRetryTimer) {
    clearTimeout(hydrationRetryTimer);
    hydrationRetryTimer = null;
  }
}

export async function hydrateStoreFromSupabase(): Promise<void> {
  const configIssue = supabaseConfigIssue();
  if (configIssue) {
    console.log(`[store] Supabase storage not configured (${configIssue}); using local JSON file.`);
    return;
  }
  try {
    const snapshot = await loadStoreSnapshot<unknown>();
    if (snapshot != null) {
      if (!isPortalDatabase(snapshot)) {
        throw new Error('remote snapshot does not look like a portal database');
      }
      ensureDirs();
      const tmpPath = `${STORE_PATH}.${crypto.randomBytes(4).toString('hex')}.tmp`;
      fs.writeFileSync(tmpPath, JSON.stringify(snapshot, null, 2), 'utf8');
      fs.renameSync(tmpPath, STORE_PATH);
      memoryStore = null;
      markHydrated();
      console.log('[store] Loaded portal state from Supabase.');
      return;
    }
    const db = getStore();
    await saveStoreSnapshot(db);
    markHydrated();
    console.log('[store] Supabase table was empty — uploaded the current local state.');
  } catch (err) {
    supabaseStoreError = classifySupabaseError(err);
    console.error(
      `[store] Supabase hydration failed (${supabaseStoreError}); continuing with the local JSON file:`,
      err instanceof Error ? err.message : err
    );
    if (supabaseStoreError === 'table_missing' || supabaseStoreError === 'unreachable') {
      scheduleHydrationRetry();
    }
  }
}

export function newId(prefix: string): string {
  return `${prefix}-${crypto.randomBytes(6).toString('hex')}`;
}
