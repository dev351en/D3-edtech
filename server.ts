import 'dotenv/config';
import {trashDriveFile,registerDrive,streamDrive,mediaTicket,availableAsset} from './server/drive.ts';
import {registerNotices,addNotice,runCalendar} from './server/notices.ts';
import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import multer from 'multer';
import QRCode from 'qrcode';
import { createServer as createViteServer } from 'vite';
import {
  hashPassword,
  signSessionToken,
  verifyConstantTimeSecret,
  verifyPassword,
  verifySessionToken,
  type SessionPayload,
} from './server/auth.ts';
import { getStore, getSupabaseStoreDiagnostics, ensurePortalStructure, hydrateStoreFromSupabase, isSupabaseStoreActive, newId, saveStore, UPLOADS_DIR, classifySupabaseError, supabaseConfigIssue } from './server/store.ts';
import { saveStoreSnapshot } from './server/supabaseStore.ts';
import {
  downloadTelegramFile,
  restoreTelegramFile,
  getTelegramBotInfo,
  getTelegramWebhookInfo,
  isTelegramConfigured,
  isTelegramSecretConfigured,
  logTelegramEvent,
  notifyTelegramAdmin,
  registerTelegramWebhook,
  removeTelegramWebhook,
  sendTelegramMessage,
  editTelegramMessage,
  answerCallbackQuery,
  TelegramKeyboards,
  TelegramReplyMarkup,
  telegramAdminChatId,
  telegramBotToken,
} from './server/telegram.ts';
import {
  formatEnquiryNotification,
  formatFileSize,
  formatIndianDateTime,
  formatPaymentNotification,
  formatTelegramHelpMessage,
  resolveTelegramWebhookUrl,
} from './src/lib/telegram.ts';
import { getSupabaseAdmin } from './server/supabaseClient.ts';
import {
  buildUpiPaymentUri,
  calculateTimeSpentSeconds,
  gradeTestAttempt,
  parseTelegramMetadata,
  resolveSubmissionRemarks,
  sanitizeVideoEmbedUrl,
  validateUtrReference,
} from './src/lib/portalLogic.ts';
import {
  buildQuestionAttemptResults,
  buildStudentAnalytics,
} from './src/lib/testAnalytics.ts';
import {
  ACADEMIC_GOAL_OPTIONS,
  CLASS_OPTIONS,
  SUBJECT_OPTIONS,
  TUITION_TYPE_OPTIONS,
} from './src/lib/instituteContent.ts';
import type {
  AdminOverviewStats,
  ExamSubmissionReason,
  FeeInvoice,
  LeaderboardRow,
  MaterialItem,
  OnlineTestSummary,
  PortalStatus,
  StudentLeaderboardView,
  TelegramStatus,
  TestAttemptSummary,
  UserProfile,
} from './src/types.ts';

interface AuthRequest extends Request {
  session?: SessionPayload;
}

async function materialFilePath(mat: MaterialItem, res: Response): Promise<string | null> {
  const resolved = path.join(UPLOADS_DIR, path.basename(mat.filePath || ''));
  if (resolved.startsWith(UPLOADS_DIR + path.sep)) {
    if (fs.existsSync(resolved)) return resolved;
    const store = getStore();
    const fileId = mat.fileType === 'video' ? store.telegramVideoFileIds?.[mat.id] : store.telegramPdfFileIds?.[mat.id];
    if (fileId) {
      if (await restoreTelegramFile(fileId, resolved)) return resolved;
      res.status(502).json({ error: 'Could not retrieve the file from Telegram. Please try again.' });
      return null;
    }
  }
  res.status(404).json({ error: 'File missing on server.' });
  return null;
}

// Connected SSE subscribers for live notifications
interface SseClient {
  id: string;
  userId: string;
  role: 'student' | 'admin';
  classId: string | null;
  res: Response;
}

const sseClients = new Map<string, SseClient>();

function broadcastEvent(
  eventType: string,
  payload: unknown,
  filter?: (client: SseClient) => boolean
): void {
  const data = `event: ${eventType}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const client of sseClients.values()) {
    if (!filter || filter(client)) {
      try {
        client.res.write(data);
      } catch {
        sseClients.delete(client.id);
      }
    }
  }
}

function toPublicProfile(
  u: ReturnType<typeof getStore>['users'][number],
  store: ReturnType<typeof getStore>
): UserProfile {
  const cls = store.classes.find((c) => c.id === u.classId);
  return {
    id: u.id,
    email: u.email,
    fullName: u.fullName,
    role: u.role,
    classId: u.classId,
    className: cls?.name,
    rollNumber: u.rollNumber,
    phone: u.phone,
    guardianName: u.guardianName,
    guardianPhone: u.guardianPhone,
    monthlyFee: u.monthlyFee,
    feeOverride: u.feeOverride ?? null,
    approved: u.approved,
    createdAt: u.createdAt,
  };
}

async function hydrateInvoice(
  inv: ReturnType<typeof getStore>['invoices'][number],
  store: ReturnType<typeof getStore>
): Promise<FeeInvoice> {
  const student = store.users.find((u) => u.id === inv.studentId);
  const cls = student ? store.classes.find((c) => c.id === student.classId) : undefined;
  const qrDataUrl = await QRCode.toDataURL(inv.upiUri, {
    margin: 2,
    width: 260,
    color: { dark: '#032356', light: '#FFFFFF' },
  });
  return {
    ...inv,
    studentName: student?.fullName,
    studentEmail: student?.email,
    className: cls?.name,
    qrDataUrl,
  };
}

function hydrateMaterial(
  m: MaterialItem,
  store: ReturnType<typeof getStore>
): MaterialItem {
  const cls = store.classes.find((c) => c.id === m.classId);
  const sub = store.subjects.find((s) => s.id === m.subjectId);
  const stu = m.studentId ? store.users.find((u) => u.id === m.studentId) : null;
  const views = store.documentViews.filter((v) => v.documentId === m.id);
  return {
    ...m,
    className: cls?.name,
    subjectName: sub?.name,
    studentName: stu?.fullName || null,
    viewCount: views.length,
    downloadCount: views.filter((v) => v.downloaded).length,
  };
}

function requireAuth(req: AuthRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  const payload = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  req.session = payload;
  next();
}

function requireAdmin(req: AuthRequest, res: Response, next: NextFunction): void {
  requireAuth(req, res, () => {
    if (req.session?.role !== 'admin') {
      res.status(403).json({ error: 'Administrator access required.' });
      return;
    }
    next();
  });
}

function requireStudent(req: AuthRequest, res: Response, next: NextFunction): void {
  requireAuth(req, res, () => {
    if (req.session?.role !== 'student') {
      res.status(403).json({ error: 'Student account required.' });
      return;
    }
    next();
  });
}

// Configure safe PDF multer upload strictly inside UPLOADS_DIR
const pdfStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const cleanBase = path
      .basename(file.originalname, path.extname(file.originalname))
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 48);
    cb(null, `${Date.now()}-${cleanBase || 'study_note'}.pdf`);
  },
});

const uploadPdf = multer({
  storage: pdfStorage,
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== '.pdf' || (file.mimetype !== 'application/pdf' && file.mimetype !== 'application/octet-stream')) {
      cb(new Error('Only PDF files (.pdf) are allowed.'));
      return;
    }
    cb(null, true);
  },
});

// Configure avatar upload (images only, max 5MB)
const avatarStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const cleanBase = path
      .basename(file.originalname, path.extname(file.originalname))
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 48);
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${cleanBase || 'avatar'}${ext}`);
  },
});

const uploadAvatar = multer({
  storage: avatarStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const mime = file.mimetype;
    const allowedExt = ['.jpg', '.jpeg', '.png', '.webp'];
    const allowedMime = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedExt.includes(ext) || !allowedMime.includes(mime)) {
      cb(new Error('Only image files (JPG, PNG, WebP) are allowed.'));
      return;
    }
    cb(null, true);
  },
});

// ─── PUBLIC ENQUIRY RATE LIMITING ──────────────────────────────────────────
const ENQUIRY_RATE_LIMIT = 5;
const ENQUIRY_RATE_WINDOW_MS = 10 * 60 * 1000;

// A staged Telegram upload is forgotten after 30 minutes so a half-finished
// upload cannot be published hours later against the wrong file.
const TELEGRAM_SESSION_TTL_MS = 30 * 60 * 1000;
const enquiryAttempts = new Map<string, number[]>();

function isEnquiryRateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (enquiryAttempts.get(key) || []).filter(
    (timestamp) => now - timestamp < ENQUIRY_RATE_WINDOW_MS
  );
  if (recent.length >= ENQUIRY_RATE_LIMIT) {
    enquiryAttempts.set(key, recent);
    return true;
  }
  recent.push(now);
  enquiryAttempts.set(key, recent);
  return false;
}

function normalizeIndianMobile(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\s()-]/g, '')
    .replace(/^\+?91/, '')
    .replace(/^0/, '');
}

async function startServer() {
  const app = express();

  // Render and Vercel terminate TLS in front of the app. Trusting one proxy hop
  // makes `req.protocol` report https (so the Telegram webhook URL is correct)
  // and gives the enquiry rate limiter the real client IP instead of the proxy.
  app.set('trust proxy', 1);

  // Allowed browser origins. Comma-separate FRONTEND_URL to allow more than one
  // (e.g. a Vercel frontend plus the Render-hosted site).
  const allowedOrigins = new Set<string>([
    'https://d3v3ndra-edtech.vercel.app',
    'https://d3v3ndra-classes.vercel.app',
    'https://d3v3ndra.vercel.app',
    'http://localhost:3000',
    'http://localhost:5173',
    ...(process.env.FRONTEND_URL || '')
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean),
  ]);
  // Render sets this automatically; the API also serves the built frontend.
  const selfOrigin = process.env.RENDER_EXTERNAL_URL?.trim();
  if (selfOrigin) allowedOrigins.add(selfOrigin);

  // Vercel preview deployments of the same project, e.g.
  // d3v3ndra-edtech-git-main-user.vercel.app
  const vercelPreview = /^https:\/\/d3v3ndra-edtech(-[a-z0-9-]+)?\.vercel\.app$/i;

  app.use(cors({
    origin(origin, callback) {
      // No Origin header: same-origin navigation, curl, server-to-server.
      if (!origin) return callback(null, true);
      return callback(null, allowedOrigins.has(origin) || vercelPreview.test(origin));
    },
    credentials: true,
  }));
  app.use(express.json({ limit: '4mb' }));

  registerDrive(app,requireAdmin);
  registerNotices(app,requireStudent);
  // Pull durable state from Supabase (if configured) before serving requests.
  await hydrateStoreFromSupabase();

  // Include integrated NCERT science alongside the existing physics and chemistry subjects.
  const initialStore=getStore();
  // Top up the academic structure so older stores gain Classes 1-12, NEET/JEE
  // and Olympiad alongside the subjects each one needs.
  ensurePortalStructure();
  for(const cls of initialStore.classes.filter(c=>c.grade===7)) {
    if(!initialStore.subjects.some(s=>s.classId===cls.id && s.name==='Science')) {
      initialStore.subjects.push({id:`${cls.id}-science`,classId:cls.id,name:'Science'});saveStore();
    }
  }

  // ─── PUBLIC PORTAL STATUS ──────────────────────────────────────────────────
  app.get('/api/status', (_req, res) => {
    runCalendar();
    const store = getStore();
    const supabaseActive = isSupabaseStoreActive();
    const adminConfiguredViaEnv = Boolean(
      process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim().length > 0
    );
    const adminClaimed = adminConfiguredViaEnv || Boolean(store.settings.adminClaimedHash);
    const storageDiag = getSupabaseStoreDiagnostics();

    const status: PortalStatus = {
      mode: supabaseActive ? 'supabase' : 'local',
      adminClaimed,
      adminConfiguredViaEnv,
      instituteUpiId: store.settings.instituteUpiId,
      instituteUpiName: store.settings.instituteUpiName,
      telegramConfigured: isTelegramConfigured(),
      appUrl: process.env.APP_URL || '',
      storage: {
        driver: storageDiag.active ? 'supabase' : 'file',
        configured: storageDiag.configured,
        active: storageDiag.active,
        reason: storageDiag.reason,
      },
      previewStudents: !supabaseActive
        ? store.users
            .filter((u) => u.id === 'stu-demo')
            .map((u) => ({
              email: u.email,
              fullName: u.fullName,
              className: store.classes.find((c) => c.id === u.classId)?.name || 'Class',
            }))
        : undefined,
    };
    res.json(status);
  });

  // ─── PUBLIC ADMISSION ENQUIRY ──────────────────────────────────────────────
  app.post('/api/enquiries', (req, res) => {
    const clientKey = req.ip || req.socket.remoteAddress || 'unknown';
    if (isEnquiryRateLimited(clientKey)) {
      res.status(429).json({
        error: 'Too many enquiries from this connection. Please try again later or call us directly.',
      });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const readText = (key: string, maxLength: number): string =>
      typeof body[key] === 'string' ? body[key].trim().slice(0, maxLength) : '';

    const studentName = readText('studentName', 80);
    const guardianName = readText('guardianName', 80);
    const contactNumber = normalizeIndianMobile(body.contactNumber);
    const studentClass = readText('studentClass', 60);
    const subject = readText('subject', 60);
    const tuitionType = readText('tuitionType', 30);
    const academicGoal = readText('academicGoal', 80);
    const message = readText('message', 500);

    if (studentName.length < 2) {
      res.status(400).json({ error: "Enter the student's name." });
      return;
    }
    if (guardianName.length < 2) {
      res.status(400).json({ error: "Enter the parent's or guardian's name." });
      return;
    }
    if (!/^[6-9]\d{9}$/.test(contactNumber)) {
      res.status(400).json({ error: 'Enter a valid 10-digit Indian mobile number.' });
      return;
    }
    const isKnown = (value: string, options: readonly string[]): boolean =>
      options.some((option) => option === value);
    if (!isKnown(studentClass, CLASS_OPTIONS)) {
      res.status(400).json({ error: "Select the student's class." });
      return;
    }
    if (!isKnown(subject, SUBJECT_OPTIONS)) {
      res.status(400).json({ error: 'Select a subject of interest.' });
      return;
    }
    if (tuitionType.length > 0 && !TUITION_TYPE_OPTIONS.some((option) => option.value === tuitionType)) {
      res.status(400).json({ error: 'Select a preferred tuition type.' });
      return;
    }
    if (!isKnown(academicGoal, ACADEMIC_GOAL_OPTIONS)) {
      res.status(400).json({ error: 'Select an academic goal.' });
      return;
    }

    const store = getStore();
    const record = {
      id: newId('enq'),
      studentName,
      guardianName,
      contactNumber: `+91 ${contactNumber.slice(0, 5)} ${contactNumber.slice(5)}`,
      studentClass,
      subject,
      tuitionType,
      academicGoal,
      message,
      status: 'new' as const,
      createdAt: new Date().toISOString(),
    };
    store.enquiries.push(record);
    saveStore();

    // Fire-and-forget: a Telegram outage must never stop a parent's enquiry
    // from being recorded.
    void notifyTelegramAdmin(formatEnquiryNotification(record));

    res.status(201).json({
      ok: true,
      enquiryId: record.id,
      createdAt: record.createdAt,
    });
  });

  // ─── FIRST-RUN ADMIN SETUP / CLAIM ─────────────────────────────────────────
  // DISABLED in production — only available when ADMIN_CLAIM_SECRET is set
  // and matches the provided secret. This prevents unauthorized public admin takeover.
  app.post('/api/auth/claim-admin', (req, res) => {
    const claimSecret = process.env.ADMIN_CLAIM_SECRET?.trim();
    const providedSecret = String(req.body?.claimSecret || '').trim();
    if (!claimSecret || claimSecret !== providedSecret) {
      res.status(403).json({ error: 'Admin claim is disabled in this environment.' });
      return;
    }

    const store = getStore();
    const envPass = process.env.ADMIN_PASSWORD?.trim();
    if (envPass) {
      res.status(409).json({ error: 'Admin password is already configured via environment secrets.' });
      return;
    }
    if (store.settings.adminClaimedHash) {
      res.status(409).json({ error: 'Admin account has already been claimed. Please sign in.' });
      return;
    }

    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || !email.includes('@')) {
      res.status(400).json({ error: 'Enter a valid admin email address.' });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: 'Choose an admin password with at least 6 characters.' });
      return;
    }

    store.settings.adminClaimedEmail = email;
    store.settings.adminClaimedHash = hashPassword(password);
    saveStore();

    const token = signSessionToken({ userId: 'admin-root', email, role: 'admin' });
    res.status(201).json({
      token,
      user: {
        id: 'admin-root',
        email,
        fullName: 'Devendra Sir (Admin)',
        role: 'admin',
        classId: null,
        rollNumber: 'ADMIN',
        phone: '',
        guardianName: '',
        guardianPhone: '',
        monthlyFee: 0,
        approved: true,
        createdAt: new Date().toISOString(),
      } satisfies UserProfile,
    });
  });

  // ─── LOGIN (ADMIN OR STUDENT) ──────────────────────────────────────────────
  app.post('/api/auth/login', async (req, res) => {
    const store = getStore();
    const rawIdentifier = req.body?.email ?? req.body?.identifier;
    const rawPassword = req.body?.password;
    const email = typeof rawIdentifier === 'string' ? rawIdentifier.trim().toLowerCase() : '';
    const password = typeof rawPassword === 'string' ? rawPassword : '';
    // Decide the role server-side from the identifier. The browser is not
    // trusted to know which accounts are admins, and the admin email can be
    // set via ADMIN_EMAIL or the in-app claim flow. This keeps admin sign-in
    // working even if the client sends no role (or the wrong one).
    const envAdminEmail = (process.env.ADMIN_EMAIL || '3512dev.stuff@gmail.com').trim().toLowerCase();
    const claimedAdminEmail = (store.settings.adminClaimedEmail || '').trim().toLowerCase();
    const isAdminIdentifier =
      email === envAdminEmail || (claimedAdminEmail !== '' && email === claimedAdminEmail);
    const requestedRole = req.body?.role === 'admin' || isAdminIdentifier ? 'admin' : 'student';

    if (!email || !password || email.length > 200 || password.length > 200) {
      res.status(400).json({ error: 'Student ID or email and password are required.' });
      return;
    }

    // 1. Admin login check (env secret always overrides claimed fallback)
    if (requestedRole === 'admin') {
      const envAdminPass = process.env.ADMIN_PASSWORD?.trim();

      if (envAdminPass) {
        if (email === envAdminEmail && verifyConstantTimeSecret(password, envAdminPass)) {
          const token = signSessionToken({ userId: 'admin-root', email, role: 'admin' });
          res.json({
            token,
            user: {
              id: 'admin-root',
              email,
              fullName: 'Devendra Sir (Admin)',
              role: 'admin',
              classId: null,
              rollNumber: 'ADMIN',
              phone: '',
              guardianName: '',
              guardianPhone: '',
              monthlyFee: 0,
              approved: true,
              createdAt: new Date().toISOString(),
            } satisfies UserProfile,
          });
          return;
        }
        res.status(401).json({ error: 'Invalid admin email or password.' });
        return;
      }

      if (!store.settings.adminClaimedHash || !store.settings.adminClaimedEmail) {
        res.status(400).json({ error: 'Complete the first-run Admin Setup first.' });
        return;
      }

      if (
        email === store.settings.adminClaimedEmail &&
        verifyPassword(password, store.settings.adminClaimedHash)
      ) {
        const token = signSessionToken({ userId: 'admin-root', email, role: 'admin' });
        res.json({
          token,
          user: {
            id: 'admin-root',
            email,
            fullName: 'Devendra Sir (Admin)',
            role: 'admin',
            classId: null,
            rollNumber: 'ADMIN',
            phone: '',
            guardianName: '',
            guardianPhone: '',
            monthlyFee: 0,
            approved: true,
            createdAt: new Date().toISOString(),
          } satisfies UserProfile,
        });
        return;
      }

      res.status(401).json({ error: 'Invalid admin email or password.' });
      return;
    }

    // 2. External Supabase Auth if configured
    const supabase = getSupabaseAdmin();
    if (supabase && process.env.SUPABASE_ANON_KEY) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (!error && data.user) {
          const { data: prof } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();
          if (prof) {
            const role = prof.role === 'admin' ? 'admin' : 'student';
            const token = signSessionToken({ userId: prof.id, email: prof.email, role });
            res.json({
              token,
              user: {
                id: prof.id,
                email: prof.email,
                fullName: prof.full_name,
                role,
                classId: prof.class_id,
                rollNumber: prof.roll_number || '',
                phone: prof.phone || '',
                guardianName: prof.guardian_name || '',
                guardianPhone: prof.guardian_phone || '',
                monthlyFee: Number(prof.monthly_fee || 0),
                approved: Boolean(prof.approved),
                createdAt: prof.created_at,
              } satisfies UserProfile,
            });
            return;
          }
        }
      } catch (err) {
        console.error('Supabase login check error:', err);
      }
    }

    // 3. Local server store student check (supports Student ID / Roll Number or Email)
    const student = store.users.find(
      (u) =>
        u.role === 'student' &&
        (u.email.toLowerCase() === email || u.rollNumber.toLowerCase() === email)
    );
    if (!student || !verifyPassword(password, student.passwordHash)) {
      res.status(401).json({ error: 'Invalid student ID, email, or password.' });
      return;
    }
    if (!student.approved) {
      res.status(403).json({ error: 'Your account is currently paused. Contact your teacher.' });
      return;
    }

    const token = signSessionToken({ userId: student.id, email: student.email, role: 'student' });
    res.json({ token, user: toPublicProfile(student, store) });
  });

  // ─── LIVE SERVER-SENT EVENTS (PUSH NOTIFICATIONS) ──────────────────────────
  app.get('/api/events', requireAuth, (req: AuthRequest, res) => {
    const store = getStore();
    const session = req.session!;
    const student =
      session.role === 'student' ? store.users.find((u) => u.id === session.userId) : null;

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    const clientId = newId('sse');
    sseClients.set(clientId, {
      id: clientId,
      userId: session.userId,
      role: session.role,
      classId: student?.classId || null,
      res,
    });

    res.write(`event: connected\ndata: ${JSON.stringify({ ok: true })}\n\n`);

    const keepAlive = setInterval(() => {
      try {
        res.write(': keepalive\n\n');
      } catch {
        clearInterval(keepAlive);
      }
    }, 25000);

    req.on('close', () => {
      clearInterval(keepAlive);
      sseClients.delete(clientId);
    });
  });

  // ─── STUDENT PORTAL ROUTES ─────────────────────────────────────────────────
  app.use('/api', (_req,_res,next)=>{runCalendar();next();});
  setInterval(runCalendar,60000).unref();
  app.get('/api/student/bootstrap', requireStudent, async (req: AuthRequest, res) => {
    const store = getStore();
    const student = store.users.find((u) => u.id === req.session!.userId);
    if (!student) {
      res.status(404).json({ error: 'Student profile not found.' });
      return;
    }

    const subjects = store.subjects.filter((s) => s.classId === student.classId);

    const materials = store.materials
      .filter(
        (m) =>
          m.studentId === student.id ||
          (m.studentId === null && m.classId === student.classId)
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((m) => hydrateMaterial(m, store));

    const readIds = new Set(store.announcementReads[student.id] || []);
    const announcements = store.announcements
      .filter(
        (a) =>
          a.studentId === student.id ||
          a.studentIds?.includes(student.id) ||
          (a.studentId === null && !a.studentIds?.length && (a.classId === null || a.classId === student.classId))
      )
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.createdAt.localeCompare(a.createdAt);
      })
      .map((a) => ({
        ...a,
        className: a.classId ? store.classes.find((c) => c.id === a.classId)?.name || null : null,
        read: readIds.has(a.id),
      }));

    const studentInvoicesRaw = store.invoices
      .filter((inv) => inv.studentId === student.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const invoices = await Promise.all(studentInvoicesRaw.map((inv) => hydrateInvoice(inv, store)));

    const tests: OnlineTestSummary[] = store.tests
      .filter((t) => t.isPublished && t.classId === student.classId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((t) => {
        const attempts = store.attempts
          .filter((at) => at.testId === t.id && at.studentId === student.id)
          .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
        return {
          id: t.id,
          title: t.title,
          description: t.description,
          classId: t.classId,
          className: store.classes.find((c) => c.id === t.classId)?.name,
          subjectId: t.subjectId,
          subjectName: store.subjects.find((s) => s.id === t.subjectId)?.name,
          durationMinutes: t.durationMinutes,
          passingPercent: t.passingPercent,
          maxViolations: t.maxViolations,
          opensAt:t.opensAt, closesAt:t.closesAt,
          isPublished: t.isPublished,
          questionCount: t.questions.length,
          totalMarks: t.totalMarks || t.questions.reduce((acc: number, q: {marks:number}) => acc + q.marks, 0),
          allowRetest: t.allowRetest,
          createdAt: t.createdAt,
          activeAttempt:!!store.activeExamSessions[`${student.id}:${t.id}`],
          attempted: attempts.length > 0,
          latestAttempt: attempts[0] || null,
        };
      });

    const scores = store.scores
      .filter((s) => s.studentId === student.id)
      .sort((a, b) => b.gradedAt.localeCompare(a.gradedAt));

    const classStudentIds = store.users
      .filter((u) => u.role === 'student' && u.classId === student.classId)
      .map((u) => u.id);
    const classStudentSet = new Set(classStudentIds);
    const allClassScores = store.scores.filter((s) => classStudentSet.has(s.studentId));
    const studentAttempts = store.attempts.filter((a) => a.studentId === student.id);
    const className =
      store.classes.find((c) => c.id === student.classId)?.name || 'Assigned Batch';

    const analytics = buildStudentAnalytics({
      studentId: student.id,
      className,
      cohortStudentIds: classStudentIds,
      allClassScores,
      studentAttempts,
      materials,
    });

    res.json({
      profile: toPublicProfile(student, store),
      homework: (store.homework ?? []).filter(h => h.classId === student.classId).map(h=>({...h,feedback:h.feedback?.[student.id] ? {[student.id]:h.feedback[student.id]} : {}})),
      paymentAccount: {
        upiId: store.settings.instituteUpiId,
        qr: await QRCode.toDataURL('upi://pay?' + new URLSearchParams({
          pa: store.settings.instituteUpiId, pn: store.settings.instituteUpiName,
          tn: `Tuition ${student.rollNumber}`, cu: 'INR',
        }).toString().replace(/\+/g, '%20')),
      },
      subjects,
      materials,
      announcements,
      invoices,
      tests,
      scores,
      analytics,
    });
  });

  app.get('/api/student/analytics', requireStudent, (req: AuthRequest, res) => {
    const store = getStore();
    const student = store.users.find((u) => u.id === req.session!.userId);
    if (!student) {
      res.status(404).json({ error: 'Student profile not found.' });
      return;
    }

    const materials = store.materials
      .filter(
        (m) =>
          m.studentId === student.id ||
          (m.studentId === null && m.classId === student.classId)
      )
      .map((m) => hydrateMaterial(m, store));

    const classStudentIds = store.users
      .filter((u) => u.role === 'student' && u.classId === student.classId)
      .map((u) => u.id);
    const classStudentSet = new Set(classStudentIds);
    const allClassScores = store.scores.filter((s) => classStudentSet.has(s.studentId));
    const studentAttempts = store.attempts.filter((a) => a.studentId === student.id);
    const className =
      store.classes.find((c) => c.id === student.classId)?.name || 'Assigned Batch';

    const analytics = buildStudentAnalytics({
      studentId: student.id,
      className,
      cohortStudentIds: classStudentIds,
      allClassScores,
      studentAttempts,
      materials,
    });

    res.json({ analytics });
  });

  app.post('/api/student/announcements/:id/read', requireStudent, (req: AuthRequest, res) => {
    const store = getStore();
    const uid = req.session!.userId;
    const list = store.announcementReads[uid] || [];
    if (!list.includes(req.params.id)) {
      list.push(req.params.id);
      store.announcementReads[uid] = list;
      saveStore();
    }
    res.json({ ok: true });
  });

  app.post('/api/student/announcements/read-all', requireStudent, (req: AuthRequest, res) => {
    const store = getStore();
    const uid = req.session!.userId;
    const student = store.users.find((u) => u.id === uid);
    if (!student) {
      res.status(404).json({ error: 'Student not found.' });
      return;
    }
    const visibleIds = store.announcements
      .filter(
        (a) =>
          a.studentId === student.id ||
          a.studentIds?.includes(student.id) ||
          (a.studentId === null && !a.studentIds?.length && (a.classId === null || a.classId === student.classId))
      )
      .map((a) => a.id);
    store.announcementReads[uid] = Array.from(new Set([...(store.announcementReads[uid] || []), ...visibleIds]));
    saveStore();
    res.json({ ok: true });
  });

  // Update student profile contact details, password, or avatar
  app.patch('/api/student/profile', requireStudent, uploadAvatar.single('avatar'), (req: AuthRequest, res) => {
    const store = getStore();
    const student = store.users.find((u) => u.id === req.session!.userId);
    if (!student) {
      res.status(404).json({ error: 'Student not found.' });
      return;
    }

    if (typeof req.body?.phone === 'string') {
      student.phone = req.body.phone.trim().slice(0, 24);
    }
    if (typeof req.body?.guardianName === 'string') {
      student.guardianName = req.body.guardianName.trim().slice(0, 80);
    }
    if (typeof req.body?.guardianPhone === 'string') {
      student.guardianPhone = req.body.guardianPhone.trim().slice(0, 24);
    }

    if (req.body?.removeAvatar) {
      // Remove avatar
      if (student.avatarPath && !student.avatarPath.startsWith('/assets/')) {
        const oldPath = path.resolve(UPLOADS_DIR, path.basename(student.avatarPath));
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      student.avatarPath = undefined;
    } else if (req.body?.newPassword) {
      const current = String(req.body.currentPassword || '');
      const next = String(req.body.newPassword || '');
      if (!verifyPassword(current, student.passwordHash)) {
        res.status(400).json({ error: 'Current password is incorrect.' });
        return;
      }
      if (next.length < 6) {
        res.status(400).json({ error: 'New password must be at least 6 characters.' });
        return;
      }
      student.passwordHash = hashPassword(next);
    } else if (req.file) {
      // Handle avatar upload
      // Remove old avatar if it exists and is not a default
      if (student.avatarPath && !student.avatarPath.startsWith('/assets/')) {
        const oldPath = path.resolve(UPLOADS_DIR, path.basename(student.avatarPath));
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      student.avatarPath = `/uploads/${req.file.filename}`;
    }

    saveStore();
    res.json({ profile: toPublicProfile(student, store) });
  });

  // Log material view / download
  app.post('/api/student/materials/:id/view', requireStudent, (req: AuthRequest, res) => {
    const store = getStore();
    const student = store.users.find((u) => u.id === req.session!.userId);
    const mat = store.materials.find((m) => m.id === req.params.id);
    if (!student || !mat) {
      res.status(404).json({ error: 'Material not found.' });
      return;
    }
    if (mat.studentId && mat.studentId !== student.id) {
      res.status(403).json({ error: 'Not authorized to access this material.' });
      return;
    }
    if (!mat.studentId && mat.classId !== student.classId) {
      res.status(403).json({ error: 'Not authorized to access this material.' });
      return;
    }

    const downloaded = Boolean(req.body?.downloaded) && mat.downloadEnabled;
    store.documentViews.unshift({
      id: newId('view'),
      documentId: mat.id,
      studentId: student.id,
      studentName: student.fullName,
      studentEmail: student.email,
      viewedAt: new Date().toISOString(),
      downloaded,
    });
    saveStore();
    res.json({ ok: true });
  });

  // Safe inline text preview for mobile/PWA browsers so view-only PDFs never trigger forced browser downloads
  app.get('/api/materials/:id/preview', requireAuth, async (req: AuthRequest, res) => {
    const store = getStore();
    const mat = store.materials.find((m) => m.id === req.params.id);
    if (!mat || mat.fileType !== 'pdf' || (!mat.filePath && !mat.driveId)) {
      res.status(404).json({ error: 'PDF document not found.' });
      return;
    }

    if (req.session!.role === 'student') {
      const student = store.users.find((u) => u.id === req.session!.userId);
      if (!student) {
        res.status(403).json({ error: 'Unauthorized.' });
        return;
      }
      if (mat.studentId && mat.studentId !== student.id) {
        res.status(403).json({ error: 'Not authorized for this document.' });
        return;
      }
      if (!mat.studentId && mat.classId !== student.classId) {
        res.status(403).json({ error: 'Not authorized for this document.' });
        return;
      }
    }

    if (mat.driveId) {res.json({id:mat.id,title:mat.title,fileName:mat.fileName,sizeBytes:availableAsset(mat.driveId)?.size,lines:[]});return;}
    const safeFileName = path.basename(mat.filePath!);
    const resolved = await materialFilePath(mat, res);
    if (!resolved) return;

    const raw = fs.readFileSync(resolved, 'latin1');
    const extracted: string[] = [];
    const regex = /\(([^()]{3,220})\)\s*Tj/g;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(raw)) !== null && extracted.length < 80) {
      const cleaned = match[1].replace(/\\([()\\])/g, '$1').trim();
      if (cleaned) extracted.push(cleaned);
    }

    res.json({
      id: mat.id,
      title: mat.title,
      description: mat.description,
      fileName: mat.fileName || safeFileName,
      sizeBytes: fs.statSync(resolved).size,
      downloadEnabled: mat.downloadEnabled,
      lines: extracted,
    });
  });

  // Stream PDF or video file safely (checks ownership and download permission)
  app.get('/api/materials/:id/file', requireAuth, async (req: AuthRequest, res) => {
    const store = getStore();
    const mat = store.materials.find((m) => m.id === req.params.id);
    if (!mat || (!mat.driveId && (!mat.filePath || (mat.fileType !== 'pdf' && mat.fileType !== 'video')))) {
      res.status(404).json({ error: 'File not found.' });
      return;
    }

    if (req.session!.role === 'student') {
      const student = store.users.find((u) => u.id === req.session!.userId);
      if (!student) {
        res.status(403).json({ error: 'Unauthorized.' });
        return;
      }
      if (mat.studentId && mat.studentId !== student.id) {
        res.status(403).json({ error: 'Not authorized for this document.' });
        return;
      }
      if (!mat.studentId && mat.classId !== student.classId) {
        res.status(403).json({ error: 'Not authorized for this document.' });
        return;
      }
    }

    const wantsDownload = req.query.download === '1';
    if (wantsDownload && req.session!.role === 'student' && !mat.downloadEnabled) {
      res.status(403).json({ error: 'Downloads are disabled for this resource by your teacher.' });
      return;
    }

    if (mat.driveId) {
      if (req.query.ticket==='1') {res.json({ticket:mediaTicket(mat.driveId)});return;}
      await streamDrive(mat.driveId,req,res);return;
    }
    const safeFileName = path.basename(mat.filePath!);
    const resolved = await materialFilePath(mat, res);
    if (!resolved) return;

    const stat = fs.statSync(resolved);
    const fileSize = stat.size;

    // Determine content type
    let contentType = 'application/octet-stream';
    if (mat.fileType === 'pdf') contentType = 'application/pdf';
    else if (mat.fileType === 'video') {
      const ext = path.extname(safeFileName).toLowerCase();
      if (ext === '.mp4') contentType = 'video/mp4';
      else if (ext === '.webm') contentType = 'video/webm';
      else if (ext === '.mov') contentType = 'video/quicktime';
      else contentType = 'video/mp4';
    }

    // Handle Range requests for video streaming
    const range = req.headers.range;
    if (range && mat.fileType === 'video') {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const chunkSize = (end - start) + 1;

      if (start >= fileSize || end >= fileSize) {
        res.status(416).setHeader('Content-Range', `bytes */${fileSize}`).end();
        return;
      }

      res.status(206);
      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Range', `bytes ${start}-${end}/${fileSize}`);
      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Content-Length', chunkSize);
      res.setHeader(
        'Content-Disposition',
        `${wantsDownload ? 'attachment' : 'inline'}; filename="${safeFileName}"`
      );
      fs.createReadStream(resolved, { start, end }).pipe(res);
      return;
    }

    // Full file (PDF or video without range)
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Length', fileSize);
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader(
      'Content-Disposition',
      `${wantsDownload ? 'attachment' : 'inline'}; filename="${safeFileName}"`
    );
    fs.createReadStream(resolved).pipe(res);
  });

  // Student submits 12-digit UTR reference for personalized invoice
  app.post('/api/student/invoices/:id/submit-utr', requireStudent, async (req: AuthRequest, res) => {
    const store = getStore();
    const invoice = store.invoices.find(
      (i) => i.id === req.params.id && i.studentId === req.session!.userId
    );
    if (!invoice) {
      res.status(404).json({ error: 'Fee invoice not found.' });
      return;
    }
    if (invoice.status === 'paid') {
      res.status(400).json({ error: 'This invoice is already verified and paid.' });
      return;
    }

    const validation = validateUtrReference(String(req.body?.utrReference || ''));
    if (!validation.valid) {
      res.status(400).json({ error: validation.error });
      return;
    }

    invoice.utrReference = validation.normalized;
    invoice.paymentNote = String(req.body?.paymentNote || '').trim().slice(0, 140) || null;
    invoice.status = 'pending_verification';
    invoice.submittedAt = new Date().toISOString();
    invoice.adminRemarks = null;
    saveStore();

    const hydrated = await hydrateInvoice(invoice, store);
    broadcastEvent('invoice', hydrated, (c) => c.role === 'admin');

    // Demo records are not real payments, so they must never alert the admin.
    const payingStudent = store.users.find((u) => u.id === invoice.studentId);
    if (payingStudent && payingStudent.id !== 'stu-demo') {
      void notifyTelegramAdmin(
        formatPaymentNotification({
          studentName: payingStudent.fullName,
          className: store.classes.find((c) => c.id === payingStudent.classId)?.name,
          invoiceTitle: invoice.title,
          billingPeriod: invoice.billingPeriod,
          amountInr: invoice.amountInr,
          utrReference: validation.normalized,
          invoiceCode: invoice.invoiceCode,
          paymentNote: invoice.paymentNote,
          submittedAt: invoice.submittedAt ?? new Date().toISOString(),
        })
      );
    }

    res.json({ invoice: hydrated });
  });

  // Start anti-copy online test (NEVER sends correctIndex to browser)
  app.get('/api/student/tests/:id/start', requireStudent, (req: AuthRequest, res) => {
    const store = getStore();
    const student = store.users.find((u) => u.id === req.session!.userId);
    const testObj = store.tests.find((t) => t.id === req.params.id && t.isPublished);
    if (!student || !testObj) {
      res.status(404).json({ error: 'Assessment not found.' });
      return;
    }
    if (testObj.classId !== student.classId) {
      res.status(403).json({ error: 'This assessment is not assigned to your class.' });
      return;
    }

    const nowMs = Date.now();
    const end=testObj.closesAt ? Date.parse(testObj.closesAt) : Infinity;
    if ((testObj.opensAt && nowMs<Date.parse(testObj.opensAt)) || (nowMs>=end && !store.activeExamSessions[`${student.id}:${testObj.id}`])) {res.status(409).json({error:'Outside the scheduled test window.'});return;}
    if (!testObj.allowRetest && store.attempts.some(a=>a.testId===testObj.id && a.studentId===student.id)) {res.status(409).json({error:'Paper already submitted.'});return;}
    const durationSeconds = Math.min(Math.max(60, Math.round(testObj.durationMinutes * 60)),Math.ceil((end-nowMs)/1000));
    const sessionKey = `${student.id}:${testObj.id}`;
    let activeSession = store.activeExamSessions[sessionKey];

    // Resume an in-progress session if it has not yet expired; otherwise start a fresh countdown.
    if (!activeSession) {
      activeSession = {
        sessionId: newId('exm'),
        testId: testObj.id,
        studentId: student.id,
        startedAt: new Date(nowMs).toISOString(),
        expiresAt: new Date(Math.min(end,nowMs + durationSeconds * 1000)).toISOString(),
        durationSeconds,
      };
      store.activeExamSessions[sessionKey] = activeSession;
      saveStore();
    }

    res.json({
      id: testObj.id,
      answers:activeSession.answers || {}, revision:activeSession.revision || 0,
      sessionId: activeSession.sessionId,
      startedAt: activeSession.startedAt,
      expiresAt: activeSession.expiresAt,
      serverNow: new Date(nowMs).toISOString(),
      durationSeconds: activeSession.durationSeconds,
      title: testObj.title,
      description: testObj.description,
      subjectName: store.subjects.find((s) => s.id === testObj.subjectId)?.name || 'General',
      durationMinutes: testObj.durationMinutes,
      passingPercent: testObj.passingPercent,
      maxViolations: testObj.maxViolations,
      questions: testObj.questions.map((q) => ({
        id: q.id,
        imageTicket: q.imageAsset ? mediaTicket(q.imageAsset) : undefined,
        svg: q.svg,
        prompt: q.prompt,
        options: q.options,
        marks: q.marks,
      })),
    });
  });

  app.put(
    '/api/student/tests/:id/draft',
    requireStudent,
    (req: AuthRequest, res) => {
      const session =
        getStore().activeExamSessions[`${req.session!.userId}:${req.params.id}`];
      if (
        !session ||
        session.sessionId !== req.body.sessionId ||
        Date.now() >= Date.parse(session.expiresAt)
      ) {
        res.status(409).json({ error: 'Attempt closed.' });
        return;
      }
      if (
        !Number.isSafeInteger(req.body.revision) ||
        req.body.revision <= (session.revision || 0)
      ) {
        res.status(409).json({ error: 'Older draft.' });
        return;
      }
      const questions =
        getStore().tests.find((t) => t.id === session.testId)?.questions || [];
      const answers = req.body.answers;
      if (
        !answers ||
        typeof answers !== 'object' ||
        Array.isArray(answers) ||
        Object.entries(answers).some(
          ([id, choice]) =>
            !questions.some(
              (q) =>
                q.id === id &&
                typeof choice === 'number' &&
                Number.isInteger(choice) &&
                choice >= 0 &&
                choice < q.options.length
            )
        )
      ) {
        res.status(400).json({ error: 'Invalid answer selection.' });
        return;
      }
      session.answers = req.body.answers;
      session.revision = req.body.revision;
      saveStore();
      res.json({ ok: true });
    }
  );
  // Submit anti-copy test for server-side grading
  app.post('/api/student/tests/:id/submit', requireStudent, (req: AuthRequest, res) => {
    const store = getStore();
    const student = store.users.find((u) => u.id === req.session!.userId);
    const testObj = store.tests.find((t) => t.id === req.params.id && t.isPublished);
    if (!student || !testObj || testObj.classId !== student.classId) {
      res.status(404).json({ error: 'Assessment not found.' });
      return;
    }

    const submitted=store.attempts.find(a=>req.body.sessionId && a.sessionId===req.body.sessionId && a.testId===testObj.id && a.studentId===student.id);
    if (submitted) {
      if (!testObj.allowRetest) {res.json({attempt:submitted});return;}
    }
    let answers =
      req.body?.answers && typeof req.body.answers === 'object'
        ? (req.body.answers as Record<string, number>)
        : {};
    const violationsCount = Math.max(0, Number(req.body?.violationsCount || 0));
    const rawReason = req.body?.submissionReason;
    const requestedAuto = Boolean(req.body?.autoSubmitted);

    const nowMs = Date.now();
    const durationSeconds = Math.max(60, Math.round(testObj.durationMinutes * 60));
    const sessionKey = `${student.id}:${testObj.id}`;
    const activeSession = store.activeExamSessions[sessionKey];
    if (!activeSession || activeSession.sessionId!==req.body.sessionId) {res.status(409).json({error:'No matching active attempt.'});return;}
    const offlineReview=nowMs>=Date.parse(activeSession.expiresAt) && testObj.questions.some(q=>answers[q.id]!==activeSession.answers?.[q.id]);
    const lateAnswers=offlineReview ? answers : undefined;
    if (Date.now()>=Date.parse(activeSession.expiresAt)) answers=activeSession.answers || {};
    const serverExpired = Boolean(
      activeSession && nowMs >= new Date(activeSession.expiresAt).getTime()
    );

    let submissionReason: ExamSubmissionReason;
    if (rawReason === 'time_expired' || rawReason === 'violation_limit' || rawReason === 'manual') {
      submissionReason = rawReason;
    } else if (serverExpired) {
      submissionReason = 'time_expired';
    } else if (requestedAuto) {
      submissionReason = violationsCount >= testObj.maxViolations ? 'violation_limit' : 'time_expired';
    } else {
      submissionReason = 'manual';
    }

    // If server deadline passed even on a manual click, enforce time_expired classification
    if (submissionReason === 'manual' && serverExpired) {
      submissionReason = 'time_expired';
    }

    const autoSubmitted = submissionReason !== 'manual';
    const rawClientElapsed = Number(req.body?.clientTimeSpentSeconds);
    const serverElapsed = activeSession
      ? calculateTimeSpentSeconds(
          new Date(activeSession.startedAt).getTime(),
          nowMs,
          activeSession.durationSeconds
        )
      : 0;
    const timeSpentSeconds =
      submissionReason === 'time_expired'
        ? activeSession?.durationSeconds || durationSeconds
        : Number.isFinite(rawClientElapsed) && rawClientElapsed >= 0
          ? Math.max(serverElapsed, Math.min(durationSeconds, Math.floor(rawClientElapsed)))
          : serverElapsed;

    // Clear active exam session so future retakes receive a fresh countdown
    if (activeSession) {
      delete store.activeExamSessions[sessionKey];
    }

    const graded = gradeTestAttempt(testObj.questions, answers, testObj.passingPercent);
    const subjectName = store.subjects.find((s) => s.id === testObj.subjectId)?.name || 'General';
    const questionResults = buildQuestionAttemptResults(testObj.questions, answers, subjectName);
    const submittedAt = new Date(nowMs).toISOString();

    const attempt = {
      sessionId:activeSession.sessionId, lateAnswers, offlineReview,
      id: newId('att'),
      testId: testObj.id,
      testTitle: testObj.title,
      subjectName,
      studentId: student.id,
      studentName: student.fullName,
      marksScored: graded.marksScored,
      marksTotal: graded.marksTotal,
      percentage: graded.percentage,
      passed: graded.passed,
      violationsCount,
      autoSubmitted,
      submissionReason,
      timeSpentSeconds,
      questionResults,
      submittedAt,
    };

    store.attempts.unshift(attempt);

    const scoreRecord = {
      id: newId('scr'),
      studentId: student.id,
      studentName: student.fullName,
      studentEmail: student.email,
      className: store.classes.find((c) => c.id === student.classId)?.name,
      testId: testObj.id,
      subjectName,
      testName: testObj.title,
      marksScored: graded.marksScored,
      marksTotal: graded.marksTotal,
      percentage: graded.percentage,
      remarks: resolveSubmissionRemarks({
        submissionReason,
        violationsCount,
        passed: graded.passed,
      }),
      gradedAt: submittedAt,
    };

    store.scores.unshift(scoreRecord);
    saveStore();

    broadcastEvent('score', scoreRecord, (c) => c.role === 'admin' || c.userId === student.id);
    res.json({ attempt, score: scoreRecord, graded });
  });

  // ─── ADMIN CONSOLE ROUTES ──────────────────────────────────────────────────
  app.post('/api/admin/homework', requireAdmin, async (req, res) => {
    const store = getStore();
    const { classId, title, instructions, materialId } = req.body ?? {};
    if (!store.classes.some(c => c.id === classId) || typeof title !== 'string' || !title.trim() || title.length > 160 ||
        typeof instructions !== 'string' || !instructions.trim() || instructions.length > 5000) {
      res.status(400).json({ error: 'Choose a class and enter a title and instructions.' });
      return;
    }
    // A teacher assigning homework can also upload the file at the same time.
    // The upload goes to the private Google Drive library, so the material
    // stays available to the class after the assignment is gone.
    let attached = typeof materialId === 'string' && materialId ? materialId : undefined;
    if (req.body?.driveId) {
      const asset = availableAsset(req.body.driveId);
      if (!asset || asset.mime === 'image/jpeg') {
        res.status(400).json({ error: 'Upload a PDF, video or podcast file for this homework.' });
        return;
      }
      const subjectId = req.body.subjectId || store.subjects.find(s => s.classId === classId)?.id || '';
      const mat: MaterialItem = {
        id: newId('mat'),
        title: typeof req.body.materialTitle === 'string' && req.body.materialTitle.trim() ? req.body.materialTitle.trim().slice(0, 160) : title.trim(),
        description: `Homework material for ${store.classes.find(c => c.id === classId)?.name || 'the class'}`,
        classId,
        subjectId,
        studentId: null,
        driveId: req.body.driveId,
        fileName: typeof req.body.fileName === 'string' ? req.body.fileName : undefined,
        fileType: asset.mime === 'application/pdf' ? 'pdf' : asset.mime.startsWith('audio/') ? 'audio' : 'video',
        downloadEnabled: false,
        uploadedVia: 'web',
        createdAt: new Date().toISOString(),
      };
      store.materials.unshift(mat);
      attached = mat.id;
    } else if (attached && !store.materials.some(m => m.id === attached && m.classId === classId && !m.studentId)) {
      res.status(400).json({ error: 'Choose a shared material from the assigned class.' });
      return;
    }
    const item = { id: newId('hw'), classId, title: title.trim(), instructions: instructions.trim(), materialId: attached || undefined, createdAt: new Date().toISOString() };
    (store.homework ??= []).unshift(item);
    saveStore();
    broadcastEvent('homework', { id: item.id }, c => c.classId === classId);
    res.status(201).json({ id: item.id });
  });

  app.delete('/api/admin/homework/:id', requireAdmin, (req, res) => {
    const store = getStore();
    if (!(store.homework ?? []).some((h) => h.id === req.params.id)) {
      res.status(404).json({ error: 'Homework not found.' });
      return;
    }
    // The uploaded material stays in the library: only the assignment goes.
    store.homework = (store.homework ?? []).filter((h) => h.id !== req.params.id);
    saveStore();
    res.json({ ok: true });
  });

  app.patch('/api/admin/enquiries/:id', requireAdmin, (req, res) => {
    const item = getStore().enquiries.find((e) => e.id === req.params.id);
    if (!item || !['new', 'contacted', 'closed'].includes(req.body.status)) {
      res.sendStatus(400);
      return;
    }
    item.status = req.body.status;
    saveStore();
    res.json({ ok: true });
  });
  app.put(
    '/api/admin/homework/:id/feedback/:student',
    requireAdmin,
    (req, res) => {
      const h = getStore().homework?.find((h) => h.id === req.params.id);
      const student = getStore().users.find(
        (u) => u.id === req.params.student && u.role === 'student'
      );
      if (
        !h ||
        !student ||
        student.classId !== h.classId ||
        !['Done', 'Not done'].includes(req.body.status)
      ) {
        res.sendStatus(400);
        return;
      }
      const status = req.body.status,
        note = String(req.body.note || '').slice(0, 500);
      const previous = h.feedback?.[student.id];
      if (previous?.status !== status || previous?.note !== note) {
        (h.feedback ??= {})[student.id] = {
          status,
          note,
          checkedAt: new Date().toISOString(),
        };
        addNotice(
          'Homework checked',
          `${h.title}: ${status}. ${note}`,
          student.id,
          null,
          'homework',
          h.id
        );
        saveStore();
        broadcastEvent('homework', { id: h.id }, (c) => c.userId === student.id);
      }
      res.json({ ok: true });
    }
  );
  app.post('/api/admin/drive/materials', requireAdmin, (req, res) => {
    const { driveId, title, classId, subjectId, studentId, chapter } = req.body;
    const asset = availableAsset(driveId),
      store = getStore();
    if (
      !asset ||
      asset.mime === 'image/jpeg' ||
      !String(title || '').trim() ||
      !store.subjects.some((s) => s.id === subjectId && s.classId === classId) ||
      (studentId &&
        !store.users.some((s) => s.id === studentId && s.classId === classId))
    ) {
      res.sendStatus(400);
      return;
    }
    if (
      store.tests.some(
        (t) =>
          t.sourceAsset === driveId &&
          t.closesAt &&
          Date.parse(t.closesAt) > Date.now()
      )
    ) {
      res
        .status(409)
        .json({ error: 'This paper is locked until its test closes.' });
      return;
    }
    const mat: MaterialItem = {
      id: newId('mat'),
      title: String(title).trim(),
      description: [chapter, req.body.description].filter(Boolean).join(' — '),
      chapter,
      driveId,
      classId,
      subjectId,
      studentId: studentId || null,
      fileName: String(req.body.name || title),
      fileType:
        asset.mime === 'application/pdf'
          ? 'pdf'
          : asset.mime.startsWith('audio/')
            ? 'audio'
            : 'video',
      downloadEnabled: req.body.downloadEnabled === 'on',
      uploadedVia: 'web',
      createdAt: new Date().toISOString(),
    };
    store.materials.unshift(mat);
    saveStore();
    broadcastEvent('material', { id: mat.id }, (c) =>
      studentId ? c.userId === studentId : c.classId === classId
    );
    res.status(201).json({ id: mat.id });
  });
  app.get('/api/admin/bootstrap', requireAdmin, async (_req, res) => {
    const store = getStore();
    const students = store.users
      .filter((u) => u.role === 'student')
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((u) => toPublicProfile(u, store));

    const materials = store.materials
      .slice()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((m) => hydrateMaterial(m, store));

    const announcements = store.announcements
      .slice()
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.createdAt.localeCompare(a.createdAt);
      })
      .map((a) => ({
        ...a,
        className: a.classId ? store.classes.find((c) => c.id === a.classId)?.name || null : null,
        studentName: a.studentId ? store.users.find((u) => u.id === a.studentId)?.fullName || null : null,
      }));

    const invoices = await Promise.all(
      store.invoices
        .slice()
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((inv) => hydrateInvoice(inv, store))
    );

    const tests: OnlineTestSummary[] = store.tests
      .slice()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((t) => ({
        id: t.id,
        title: t.title,
        description: t.description,
        classId: t.classId,
        className: store.classes.find((c) => c.id === t.classId)?.name,
        subjectId: t.subjectId,
        subjectName: store.subjects.find((s) => s.id === t.subjectId)?.name,
        opensAt:t.opensAt,closesAt:t.closesAt,
        durationMinutes: t.durationMinutes,
        passingPercent: t.passingPercent,
        maxViolations: t.maxViolations,
        isPublished: t.isPublished,
        questionCount: t.questions.length,
        totalMarks: t.totalMarks || t.questions.reduce((acc: number, q: {marks:number}) => acc + q.marks, 0),
        allowRetest: t.allowRetest,
        createdAt: t.createdAt,
      }));

    const scores = store.scores
      .slice()
      .sort((a, b) => b.gradedAt.localeCompare(a.gradedAt))
      .map((s) => {
        const stu = store.users.find((u) => u.id === s.studentId);
        return {
          ...s,
          studentName: stu?.fullName || s.studentName || 'Student',
          studentEmail: stu?.email || s.studentEmail || '',
          className: stu ? store.classes.find((c) => c.id === stu.classId)?.name : s.className,
        };
      });

    const recentActivity: AdminOverviewStats['recentActivity'] = [
      ...store.documentViews.slice(0, 4).map((v) => {
        const doc = store.materials.find((m) => m.id === v.documentId);
        return {
          id: v.id,
          label: v.downloaded ? 'Material Downloaded' : 'Material Viewed',
          detail: `${v.studentName} ${v.downloaded ? 'downloaded' : 'opened'} "${doc?.title || 'Note'}"`,
          timestamp: v.viewedAt,
        };
      }),
      ...store.attempts.slice(0, 4).map((at) => ({
        id: at.id,
        label: 'Test Submitted',
        detail: `${at.studentName || 'Student'} scored ${at.marksScored}/${at.marksTotal} (${at.percentage}%) on ${at.testTitle}`,
        timestamp: at.submittedAt,
      })),
      ...invoices
        .filter((i) => i.status === 'pending_verification')
        .slice(0, 4)
        .map((i) => ({
          id: `act-${i.id}`,
          label: 'UTR Payment Awaiting Review',
          detail: `${i.studentName} submitted UTR ${i.utrReference} for ${i.invoiceCode}`,
          timestamp: i.submittedAt || i.createdAt,
        })),
    ]
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
      .slice(0, 8);

    const stats: AdminOverviewStats = {
      totalStudents: students.length,
      totalMaterials: materials.length,
      pendingFeesCount: invoices.filter((i) => i.status === 'pending_verification' || i.status === 'due').length,
      collectedFeesInr: invoices
        .filter((i) => i.status === 'paid')
        .reduce((acc, i) => acc + i.amountInr, 0),
      activeTestsCount: tests.filter((t) => t.isPublished).length,
      announcementsCount: announcements.length,
      recentActivity,
    };

    res.json({
      stats,
      homework: store.homework ?? [],
      classes: store.classes,
      subjects: store.subjects,
      students,
      materials,
      announcements: store.announcements
        .slice()
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((a) => {
          const targets = a.studentIds || (a.studentId ? [a.studentId] : []);
          return {
            ...a,
            className: a.classId ? store.classes.find((c) => c.id === a.classId)?.name || null : null,
            studentName: a.studentId ? store.users.find((u) => u.id === a.studentId)?.fullName || null : null,
            audienceLabel: targets.length
              ? targets.map((id) => store.users.find((u) => u.id === id)?.fullName).filter(Boolean).join(', ')
              : a.classId
                ? store.classes.find((c) => c.id === a.classId)?.name || null
                : 'All Classes',
          };
        }),
      invoices,
      tests,
      attempts: store.attempts,
      scores,
      telegramLogs: store.telegramLogs,
      enquiries: store.enquiries.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      settings: {
        instituteUpiId: store.settings.instituteUpiId,
        instituteUpiName: store.settings.instituteUpiName,
        mode: isSupabaseStoreActive() ? 'supabase' : 'local',
        telegramConfigured: isTelegramConfigured(),
        defaultMonthlyFee: store.settings.defaultMonthlyFee ?? 4000,
      },
    });
  });

  // Create student account with dedicated email ID, password, class, and personalized fee invoice
  app.post('/api/admin/students', requireAdmin, async (req, res) => {
    const store = getStore();
    const fullName = String(req.body?.fullName || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const classId = String(req.body?.classId || '');
    const rollNumber = String(req.body?.rollNumber || '').trim() || `D3V-${Date.now().toString().slice(-4)}`;
    const phone = String(req.body?.phone || '').trim();
    const guardianName = String(req.body?.guardianName || '').trim();
    const guardianPhone = String(req.body?.guardianPhone || '').trim();
    const monthlyFee = Number(req.body?.monthlyFee || 0);

    if (!fullName || !email.includes('@')) {
      res.status(400).json({ error: 'Student full name and a valid email address are required.' });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: 'Student password must be at least 6 characters.' });
      return;
    }
    if (!store.classes.some((c) => c.id === classId)) {
      res.status(400).json({ error: 'Select a valid class for the student.' });
      return;
    }
    if (store.users.some((u) => u.email.toLowerCase() === email)) {
      res.status(409).json({ error: 'A student with this email already exists.' });
      return;
    }
    if (!Number.isFinite(monthlyFee) || monthlyFee <= 0) {
      res.status(400).json({ error: 'Monthly fee must be greater than ₹0.' });
      return;
    }

    let studentId = newId('stu');

    // Sync to External Supabase Auth + Profiles if configured
    const supabase = getSupabaseAdmin();
    if (supabase) {
      try {
        const { data: created, error } = await supabase.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
          user_metadata: { full_name: fullName, role: 'student' },
        });
        if (error) {
          res.status(400).json({ error: `Supabase Auth error: ${error.message}` });
          return;
        }
        if (created.user?.id) {
          studentId = created.user.id;
          await supabase.from('profiles').upsert({
            id: studentId,
            email,
            full_name: fullName,
            role: 'student',
            roll_number: rollNumber,
            phone,
            guardian_name: guardianName,
            guardian_phone: guardianPhone,
            monthly_fee: monthlyFee,
            approved: true,
          });
        }
      } catch (err) {
        console.error('Supabase create student error:', err);
      }
    }

    const newStudent = {
      id: studentId,
      email,
      passwordHash: hashPassword(password),
      fullName,
      role: 'student' as const,
      classId,
      rollNumber,
      phone,
      guardianName,
      guardianPhone,
      monthlyFee,
      approved: true,
      createdAt: new Date().toISOString(),
    };

    store.users.unshift(newStudent);

    // Automatically generate an initial personalized UPI Fee Invoice for this student
    const invoiceCode = `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`;
    const dueDate = new Date(Date.now() + 10 * 86400_000).toISOString().slice(0, 10);
    const billingPeriod = new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });

    const newInvoice = {
      id: newId('inv'),
      studentId,
      invoiceCode,
      title: `${billingPeriod} Personalized Tuition Fee`,
      billingPeriod,
      amountInr: monthlyFee,
      dueDate,
      upiId: store.settings.instituteUpiId,
      upiPayeeName: store.settings.instituteUpiName,
      upiUri: buildUpiPaymentUri({
        pa: store.settings.instituteUpiId,
        pn: store.settings.instituteUpiName,
        am: monthlyFee,
        tn: `${invoiceCode} ${fullName}`,
        tr: invoiceCode.replace(/[^A-Za-z0-9]/g, ''),
      }),
      status: 'due' as const,
      utrReference: null,
      paymentNote: null,
      submittedAt: null,
      verifiedAt: null,
      adminRemarks: null,
      createdAt: new Date().toISOString(),
    };
    store.invoices.unshift(newInvoice);
    addNotice('Fee requested',`${newInvoice.title} is due on ${newInvoice.dueDate}.`,studentId,null,'fees',newInvoice.id);
    saveStore();

    res.status(201).json({
      student: toPublicProfile(newStudent, store),
      invoice: await hydrateInvoice(newInvoice, store),
    });
  });

  app.patch('/api/admin/students/:id', requireAdmin, uploadAvatar.single('avatar'), (req, res) => {
    const store = getStore();
    const stu = store.users.find((u) => u.id === req.params.id && u.role === 'student');
    if (!stu) {
      res.status(404).json({ error: 'Student not found.' });
      return;
    }

    if (typeof req.body?.approved === 'boolean') stu.approved = req.body.approved;
    if (typeof req.body?.classId === 'string' && store.classes.some((c) => c.id === req.body.classId)) {
      stu.classId = req.body.classId;
    }
    if (req.body?.monthlyFee !== undefined) {
      const fee = Number(req.body.monthlyFee);
      if (Number.isFinite(fee) && fee > 0) stu.monthlyFee = fee;
    }
    if (req.body?.feeOverride !== undefined) {
      const fee = req.body.feeOverride === null ? null : Number(req.body.feeOverride);
      if (fee === null || (Number.isFinite(fee) && fee >= 0)) {
        stu.feeOverride = fee;
      }
    }
    if (req.body?.removeAvatar) {
      // Remove avatar
      if (stu.avatarPath && !stu.avatarPath.startsWith('/assets/')) {
        const oldPath = path.resolve(UPLOADS_DIR, path.basename(stu.avatarPath));
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      stu.avatarPath = undefined;
    } else if (req.file) {
      // Handle avatar upload
      // Remove old avatar if it exists and is not a default
      if (stu.avatarPath && !stu.avatarPath.startsWith('/assets/')) {
        const oldPath = path.resolve(UPLOADS_DIR, path.basename(stu.avatarPath));
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      stu.avatarPath = `/uploads/${req.file.filename}`;
    }

    saveStore();
    res.json({ student: toPublicProfile(stu, store) });
  });

  app.delete('/api/admin/students/:id', requireAdmin, (req, res) => {
    const store = getStore();
    const idx = store.users.findIndex((u) => u.id === req.params.id && u.role === 'student');
    if (idx === -1) {
      res.status(404).json({ error: 'Student not found.' });
      return;
    }
    store.users.splice(idx, 1);
    saveStore();
    res.json({ ok: true });
  });

  // Upload PDF note or add reference Video link
  app.post('/api/admin/materials/pdf', requireAdmin, uploadPdf.single('file'), (req, res) => {
    const store = getStore();
    if (!req.file) {
      res.status(400).json({ error: 'Please select a valid PDF file to upload.' });
      return;
    }

    const title = String(req.body?.title || '').trim() || req.file.originalname.replace(/\.pdf$/i, '');
    const description = String(req.body?.description || '').trim();
    const classId = String(req.body?.classId || '');
    const subjectId = String(req.body?.subjectId || '');
    const studentId = req.body?.studentId ? String(req.body.studentId) : null;
    const downloadEnabled = req.body?.downloadEnabled === 'true' || req.body?.downloadEnabled === true;

    if (!store.classes.some((c) => c.id === classId)) {
      res.status(400).json({ error: 'Select a valid target class.' });
      return;
    }

    const mat: MaterialItem = {
      id: newId('mat'),
      title,
      description,
      classId,
      subjectId: subjectId || store.subjects.find((s) => s.classId === classId)?.id || '',
      studentId: studentId || null,
      fileType: 'pdf',
      fileName: req.file.originalname,
      filePath: req.file.filename,
      downloadEnabled,
      uploadedVia: 'web',
      createdAt: new Date().toISOString(),
    };

    store.materials.unshift(mat);
    saveStore();

    const hydrated = hydrateMaterial(mat, store);
    broadcastEvent('material', hydrated, (c) =>
      c.role === 'admin' ||
      (mat.studentId ? c.userId === mat.studentId : c.classId === mat.classId)
    );
    res.status(201).json({ material: hydrated });
  });

  app.post('/api/admin/materials/video', requireAdmin, (req, res) => {
    const store = getStore();
    const title = String(req.body?.title || '').trim();
    const description = String(req.body?.description || '').trim();
    const classId = String(req.body?.classId || '');
    const subjectId = String(req.body?.subjectId || '');
    const studentId = req.body?.studentId ? String(req.body.studentId) : null;
    const embedUrl = sanitizeVideoEmbedUrl(String(req.body?.externalUrl || ''));

    if (!title) {
      res.status(400).json({ error: 'Video title is required.' });
      return;
    }
    if (!embedUrl) {
      res.status(400).json({ error: 'Enter a valid YouTube or Vimeo link.' });
      return;
    }
    if (!store.classes.some((c) => c.id === classId)) {
      res.status(400).json({ error: 'Select a valid target class.' });
      return;
    }

    const mat: MaterialItem = {
      id: newId('mat'),
      title,
      description,
      classId,
      subjectId: subjectId || store.subjects.find((s) => s.classId === classId)?.id || '',
      studentId: studentId || null,
      fileType: 'video_link',
      externalUrl: embedUrl,
      downloadEnabled: false,
      uploadedVia: 'web',
      createdAt: new Date().toISOString(),
    };

    store.materials.unshift(mat);
    saveStore();

    const hydrated = hydrateMaterial(mat, store);
    broadcastEvent('material', hydrated, (c) =>
      c.role === 'admin' ||
      (mat.studentId ? c.userId === mat.studentId : c.classId === mat.classId)
    );
    res.status(201).json({ material: hydrated });
  });

  app.patch('/api/admin/materials/:id', requireAdmin, (req, res) => {
    const store = getStore();
    const mat = store.materials.find((m) => m.id === req.params.id);
    if (!mat) {
      res.status(404).json({ error: 'Material not found.' });
      return;
    }
    if (typeof req.body?.downloadEnabled === 'boolean') {
      mat.downloadEnabled = req.body.downloadEnabled;
    }
    saveStore();
    res.json({ material: hydrateMaterial(mat, store) });
  });

  app.delete('/api/admin/materials/:id', requireAdmin, async (req, res) => {
    const store = getStore();
    const idx = store.materials.findIndex((m) => m.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Material not found.' });
      return;
    }
    const material=store.materials[idx];
    const driveId=material.driveId;
    if (driveId && !store.materials.some(m=>m.id!==material.id && m.driveId===driveId) && !store.tests.some(t=>t.sourceAsset===driveId || t.questions.some(q=>q.imageAsset===driveId))) {
      try {await trashDriveFile(driveId);} catch(error){res.status(502).json({error:(error as Error).message});return;}
      if(store.drive) delete store.drive.assets[driveId];
    }
    store.materials=store.materials.filter(m=>m.id!==material.id);
    if (store.telegramVideoFileIds) delete store.telegramVideoFileIds[req.params.id];
    if (store.telegramPdfFileIds) delete store.telegramPdfFileIds[req.params.id];
    saveStore();
    broadcastEvent('material_deleted', { id: material.id }, (client) =>
      client.role === 'admin' ||
      (material.studentId ? client.userId === material.studentId : client.classId === material.classId)
    );
    res.json({ ok: true });
  });

  app.get('/api/admin/materials/:id/analytics', requireAdmin, (req, res) => {
    const store = getStore();
    const views = store.documentViews
      .filter((v) => v.documentId === req.params.id)
      .sort((a, b) => b.viewedAt.localeCompare(a.viewedAt));
    res.json({ views });
  });

  // Broadcast live notifications & announcements
  app.post('/api/admin/announcements', requireAdmin, (req, res) => {
    const store = getStore();
    const title = String(req.body?.title || '').trim();
    const body = String(req.body?.body || '').trim();
    const classId = req.body?.classId ? String(req.body.classId) : null;
    const rawStudents: string[] = Array.isArray(req.body?.studentIds)
      ? (req.body.studentIds as unknown[]).filter((id): id is string => typeof id === 'string')
      : [];
    const studentIds: string[] = [
      ...new Set(rawStudents),
    ].filter((id) => store.users.some((u) => u.id === id && u.role === 'student'));
    const studentId = req.body?.studentId ? String(req.body.studentId) : null;
    const priority = req.body?.priority === 'urgent' ? 'urgent' : 'normal';
    const pinned = Boolean(req.body?.pinned);

    if (!title || !body) {
      res.status(400).json({ error: 'Notification title and message body are required.' });
      return;
    }
    const targets = studentId ? [studentId] : studentIds;
    if (req.body?.studentId && !store.users.some(u => u.id === studentId && u.role === 'student')) {
      res.status(400).json({ error: 'Choose an existing student.' });
      return;
    }
    if (classId && !store.classes.some(c => c.id === classId)) {
      res.status(400).json({ error: 'Choose an existing class.' });
      return;
    }

    const ann = {
      id: newId('ann'),
      title,
      body,
      // One notice per student when several are picked; a class or all-class
      // notice stays a single record so it can be unpublished for everyone.
      classId: (targets.length ? null : classId) as string | null,
      studentIds: targets.length ? targets : undefined,
      studentId: (targets.length === 1 ? targets[0] : null) as string | null,
      priority: priority as 'normal' | 'urgent',
      pinned,
      createdAt: new Date().toISOString(),
    };

    store.announcements.unshift(ann);
    saveStore();

    const hydrated = {
      ...ann,
      className: ann.classId ? store.classes.find((c) => c.id === ann.classId)?.name || null : null,
      studentName: ann.studentId ? store.users.find((u) => u.id === ann.studentId)?.fullName || null : null,
    };
    const studentNames = targets.map(id => store.users.find(u => u.id === id)?.fullName).filter(Boolean) as string[];
    const audience = targets.length
      ? { kind: 'students' as const, names: studentNames, ids: targets }
      : ann.classId
        ? { kind: 'class' as const, names: [store.classes.find(c => c.id === ann.classId)?.name || 'the class'], ids: [] }
        : { kind: 'all' as const, names: ['All Classes'], ids: [] };

    broadcastEvent('announcement', {...hydrated,audienceLabel:audience.kind === 'all' ? 'All Classes' : audience.names.join(', ')}, (c) => {
      if (c.role === 'admin') return true;
      if (targets.length) return targets.includes(c.userId);
      if (ann.classId) return c.classId === ann.classId;
      return true;
    });
    for (const id of targets) addNotice(ann.title, ann.body, id, null, 'announcements', ann.id, `${ann.id}-${id}`);
    if (!targets.length && ann.classId) addNotice(ann.title, ann.body, null, ann.classId, 'announcements', ann.id, ann.id);

    res.status(201).json({
      announcement: {
        ...hydrated,
        audienceLabel: audience.kind === 'all' ? 'All Classes' : audience.names.join(', '),
      },
    });
  });

  app.patch('/api/admin/announcements/:id', requireAdmin, (req, res) => {
    const store = getStore();
    const ann = store.announcements.find((a) => a.id === req.params.id);
    if (!ann) {
      res.status(404).json({ error: 'Announcement not found.' });
      return;
    }
    if (typeof req.body?.pinned === 'boolean') ann.pinned = req.body.pinned;
    saveStore();
    res.json({ announcement: ann });
  });

  app.delete('/api/admin/announcements/:id', requireAdmin, (req, res) => {
    const store = getStore();
    const idx = store.announcements.findIndex((a) => a.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Announcement not found.' });
      return;
    }
    store.announcements.splice(idx, 1);
    saveStore();
    res.json({ ok: true });
  });

  // Create custom fee invoice or verify / reject UTR payment
  app.post('/api/admin/invoices', requireAdmin, async (req, res) => {
    const store = getStore();
    const studentId = String(req.body?.studentId || '');
    const title = String(req.body?.title || '').trim();
    const billingPeriod = String(req.body?.billingPeriod || '').trim() || 'Current Term';
    const amountInr = Number(req.body?.amountInr || 0);
    const dueDate = String(req.body?.dueDate || '').trim() || new Date(Date.now() + 7 * 86400_000).toISOString().slice(0, 10);
    const upiId = String(req.body?.upiId || store.settings.instituteUpiId).trim();

    const student = store.users.find((u) => u.id === studentId && u.role === 'student');
    if (!student) {
      res.status(400).json({ error: 'Select a valid student.' });
      return;
    }
    if (!title || !Number.isFinite(amountInr) || amountInr <= 0) {
      res.status(400).json({ error: 'Invoice title and positive INR amount are required.' });
      return;
    }
    if (!upiId.includes('@')) {
      res.status(400).json({ error: 'Enter a valid UPI VPA (e.g., institute@upi).' });
      return;
    }

    const invoiceCode = `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`;
    const inv = {
      id: newId('inv'),
      studentId,
      invoiceCode,
      title,
      billingPeriod,
      amountInr,
      dueDate,
      upiId,
      upiPayeeName: store.settings.instituteUpiName,
      upiUri: buildUpiPaymentUri({
        pa: upiId,
        pn: store.settings.instituteUpiName,
        am: amountInr,
        tn: `${invoiceCode} ${title}`,
        tr: invoiceCode.replace(/[^A-Za-z0-9]/g, ''),
      }),
      status: 'due' as const,
      utrReference: null,
      paymentNote: null,
      submittedAt: null,
      verifiedAt: null,
      adminRemarks: null,
      createdAt: new Date().toISOString(),
    };

    store.invoices.unshift(inv);
    addNotice('Fee requested',`${inv.title} is due on ${inv.dueDate}.`,inv.studentId,null,'fees',inv.id);
    saveStore();

    const hydrated = await hydrateInvoice(inv, store);
    broadcastEvent('invoice', hydrated, (c) => c.userId === studentId || c.role === 'admin');
    res.status(201).json({ invoice: hydrated });
  });

  app.patch('/api/admin/invoices/:id/verify', requireAdmin, async (req, res) => {
    const store = getStore();
    const inv = store.invoices.find((i) => i.id === req.params.id);
    if (!inv) {
      res.status(404).json({ error: 'Invoice not found.' });
      return;
    }

    const decision = req.body?.decision === 'reject' ? 'rejected' : 'paid';
    if(inv.status!==decision) addNotice(decision==='paid'?'Payment verified':'Payment requires review',inv.title,inv.studentId,null,'fees',inv.id);
    inv.status = decision;
    inv.adminRemarks = String(req.body?.adminRemarks || '').trim().slice(0, 180) || null;
    inv.verifiedAt = decision === 'paid' ? new Date().toISOString() : null;
    saveStore();

    const hydrated = await hydrateInvoice(inv, store);
    broadcastEvent('invoice', hydrated, (c) => c.userId === inv.studentId || c.role === 'admin');
    res.json({ invoice: hydrated });
  });

  // Edit an individual fee notice (amount, title, due date, status) or delete it.
  app.patch('/api/admin/invoices/:id', requireAdmin, async (req, res) => {
    const store = getStore();
    const inv = store.invoices.find((i) => i.id === req.params.id);
    if (!inv) {
      res.status(404).json({ error: 'Invoice not found.' });
      return;
    }

    if (typeof req.body?.title === 'string') {
      const title = req.body.title.trim();
      if (title) inv.title = title.slice(0, 120);
    }
    if (typeof req.body?.billingPeriod === 'string' && req.body.billingPeriod.trim()) {
      inv.billingPeriod = req.body.billingPeriod.trim().slice(0, 80);
    }
    if (req.body?.amountInr !== undefined) {
      const amount = Number(req.body.amountInr);
      if (!Number.isFinite(amount) || amount <= 0) {
        res.status(400).json({ error: 'Amount must be a positive number.' });
        return;
      }
      inv.amountInr = Math.round(amount);
    }
    if (typeof req.body?.dueDate === 'string' && req.body.dueDate.trim()) {
      if(inv.dueDate!==req.body.dueDate.trim()) addNotice('Fee due date changed',`${inv.title}: ${req.body.dueDate.trim()}`,inv.studentId,null,'fees',inv.id);
      inv.dueDate = req.body.dueDate.trim().slice(0, 40);
    }
    if (req.body?.status !== undefined) {
      const allowed = ['due', 'pending_verification', 'paid', 'rejected'];
      if (!allowed.includes(req.body.status)) {
        res.status(400).json({ error: 'Invalid invoice status.' });
        return;
      }
      if(inv.status!=='paid' && req.body.status==='paid') addNotice('Payment verified',inv.title,inv.studentId,null,'fees',inv.id);
      inv.status = req.body.status as typeof inv.status;
      inv.verifiedAt =
        inv.status === 'paid' ? inv.verifiedAt || new Date().toISOString() : null;
    }
    if (req.body?.adminRemarks !== undefined) {
      inv.adminRemarks =
        String(req.body.adminRemarks || '').trim().slice(0, 180) || null;
    }

    // Keep the QR / UPI intent in sync with the edited amount and title.
    inv.upiUri = buildUpiPaymentUri({
      pa: inv.upiId,
      pn: inv.upiPayeeName,
      am: inv.amountInr,
      tn: `${inv.invoiceCode} ${inv.title}`,
      tr: inv.invoiceCode.replace(/[^A-Za-z0-9]/g, ''),
    });

    saveStore();
    const hydrated = await hydrateInvoice(inv, store);
    broadcastEvent('invoice', hydrated, (c) => c.userId === inv.studentId || c.role === 'admin');
    res.json({ invoice: hydrated });
  });

  app.delete('/api/admin/invoices/:id', requireAdmin, (req, res) => {
    const store = getStore();
    const idx = store.invoices.findIndex((i) => i.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Invoice not found.' });
      return;
    }
    const [removed] = store.invoices.splice(idx, 1);
    saveStore();
    broadcastEvent(
      'invoice',
      { id: removed.id, deleted: true },
      (c) => c.userId === removed.studentId || c.role === 'admin'
    );
    res.json({ ok: true });
  });

  // Update institute UPI configuration
  app.patch('/api/admin/settings/upi', requireAdmin, (req, res) => {
    const store = getStore();
    const upiId = String(req.body?.instituteUpiId || '').trim();
    const upiName = String(req.body?.instituteUpiName || '').trim();
    if (!upiId.includes('@') || !upiName) {
      res.status(400).json({ error: 'Valid UPI ID (name@bank) and Payee Name are required.' });
      return;
    }
    store.settings.instituteUpiId = upiId;
    store.settings.instituteUpiName = upiName;
    // Refresh unpaid invoice URIs
    for (const inv of store.invoices) {
      if (inv.status === 'due' || inv.status === 'rejected') {
        inv.upiId = upiId;
        inv.upiPayeeName = upiName;
        inv.upiUri = buildUpiPaymentUri({
          pa: upiId,
          pn: upiName,
          am: inv.amountInr,
          tn: `${inv.invoiceCode} ${inv.billingPeriod}`,
          tr: inv.invoiceCode.replace(/[^A-Za-z0-9]/g, ''),
        });
      }
    }
    saveStore();
    res.json({ instituteUpiId: upiId, instituteUpiName: upiName });
  });

  // Get default monthly fee
  app.get('/api/admin/settings/default-monthly-fee', requireAdmin, (req, res) => {
    const store = getStore();
    res.json({ defaultMonthlyFee: store.settings.defaultMonthlyFee ?? 4000 });
  });

  // Update default monthly fee
  app.patch('/api/admin/settings/default-monthly-fee', requireAdmin, (req, res) => {
    const store = getStore();
    const fee = Number(req.body?.defaultMonthlyFee);
    if (!Number.isFinite(fee) || fee < 0) {
      res.status(400).json({ error: 'defaultMonthlyFee must be a non-negative number.' });
      return;
    }
    store.settings.defaultMonthlyFee = fee;
    saveStore();
    res.json({ defaultMonthlyFee: fee });
  });

  // Create anti-copy online test
  app.post('/api/admin/tests', requireAdmin, (req, res) => {
    const store = getStore();
    const title = String(req.body?.title || '').trim();
    const description = String(req.body?.description || '').trim();
    const classId = String(req.body?.classId || '');
    const subjectId = String(req.body?.subjectId || '');
    const durationMinutes = Math.max(1, Math.min(180, Number(req.body?.durationMinutes || 15)));
    const passingPercent = Math.max(10, Math.min(100, Number(req.body?.passingPercent || 50)));
    const maxViolations = Math.max(1, Math.min(10, Number(req.body?.maxViolations || 3)));
    const rawQuestions = Array.isArray(req.body?.questions) ? req.body.questions : [];
    const totalMarks = Number(req.body?.totalMarks) || null;
    const allowRetest = req.body?.allowRetest === true;

    if (!title || !store.classes.some((c) => c.id === classId)) {
      res.status(400).json({ error: 'Test title and target class are required.' });
      return;
    }
    if (rawQuestions.length === 0) {
      res.status(400).json({ error: 'Add at least one question to publish a test.' });
      return;
    }

    const {sourceAsset,opensAt,closesAt}=req.body;
    const published=sourceAsset && store.tests.find(t=>t.sourceAsset===sourceAsset && t.classId===classId && t.opensAt===opensAt && t.closesAt===closesAt);
    if (published) {res.json({test:published});return;}
    if (sourceAsset && (!store.subjects.some(s=>s.id===subjectId && s.classId===classId) || !availableAsset(sourceAsset,'application/pdf') || !Number.isFinite(Date.parse(opensAt)) || !(Date.parse(closesAt)>Math.max(Date.now(),Date.parse(opensAt))) || rawQuestions.some((q:any)=>!availableAsset(q.imageAsset,'image/jpeg') || !Number.isInteger(q.correctIndex) || q.correctIndex<0 || q.correctIndex>3))) {res.status(400).json({error:'Invalid PDF, key or schedule.'});return;}
    const questions = rawQuestions.map((q: Record<string, unknown>, idx: number) => {
      const options = Array.isArray(q.options)
        ? q.options.map((o) => String(o || '').trim()).filter(Boolean)
        : [];
      const correctIndex = Number(q.correctIndex || 0);
      return {
        imageAsset: sourceAsset ? String(q.imageAsset) : undefined,
        svg: typeof q.svg === 'string' ? q.svg : undefined,
        id: newId(`q${idx + 1}`),
        prompt: String(q.prompt || '').trim(),
        options,
        correctIndex: Math.max(0, Math.min(Math.max(0, options.length - 1), correctIndex)),
        marks: Math.max(1, Number(q.marks || 2)),
      };
    });

    if (questions.some((q: { prompt: string; options: string[] }) => !q.prompt || q.options.length < 2)) {
      res.status(400).json({ error: 'Every question needs a prompt and at least 2 answer options.' });
      return;
    }

    const testObj = {
      sourceAsset, opensAt:sourceAsset?opensAt:undefined, closesAt:sourceAsset?closesAt:undefined,
      id: newId('tst'),
      title,
      description,
      classId,
      subjectId: subjectId || store.subjects.find((s) => s.classId === classId)?.id || '',
      durationMinutes,
      passingPercent,
      maxViolations,
      totalMarks: totalMarks || questions.reduce((acc: number, q: {marks:number}) => acc + q.marks, 0),
      allowRetest,
      isPublished: true,
      questions,
      createdAt: new Date().toISOString(),
    };

    store.tests.unshift(testObj);
    addNotice('Test published',title,null,classId,'tests',testObj.id);
    broadcastEvent('test_published',{id:testObj.id},c=>c.classId===classId);
    saveStore();
    res.status(201).json({ test: testObj });
  });

  // Update test properties (allowRetest, totalMarks, etc.)
  app.post('/api/admin/tests-update', requireAdmin, (req, res) => {
    const store = getStore();
    const testId = req.body?.id;
    console.log('PATCH test:', testId, 'tests count:', store.tests.length);
    const test = store.tests.find((t) => t.id === testId);
    if (!test) {
      console.log('Test not found, available IDs:', store.tests.map(t => t.id));
      res.status(404).json({ error: 'Test not found.' });
      return;
    }
    if (req.body?.allowRetest !== undefined) {
      test.allowRetest = req.body.allowRetest === true;
    }
    if (req.body?.totalMarks !== undefined) {
      const tm = Number(req.body.totalMarks);
      if (Number.isFinite(tm) && tm > 0) test.totalMarks = tm;
    }
    if (req.body?.isPublished !== undefined) {
      test.isPublished = req.body.isPublished === true;
    }
    saveStore();
    res.json({ ok: true, test });
  });

  // Delete a test (remove it entirely along with its attempts and scores)
  app.delete('/api/admin/tests/:id', requireAdmin, (req, res) => {
    const store = getStore();
    const testId = req.params.testId;
    const testIdx = store.tests.findIndex((t) => t.id === testId);
    if (testIdx === -1) {
      console.log('Test not found for delete:', testId, 'available IDs:', store.tests.map(t => t.id));
      res.status(404).json({ error: 'Test not found.' });
      return;
    }
    const deletedTest = store.tests.splice(testIdx, 1)[0];
    // Remove related attempts and scores
    store.attempts = store.attempts.filter((a) => a.testId !== testId);
    store.scores = store.scores.filter((s) => s.testId !== testId);
    // Remove any active exam sessions for this test
    for (const [key, session] of Object.entries(store.activeExamSessions)) {
      if (session.testId === testId) delete store.activeExamSessions[key];
    }
    saveStore();
    res.json({ ok: true, test: deletedTest });
  });

  // ─── LEADERBOARD MANIPULATOR ─────────────────────────────────────────────────
  // Get leaderboard rows for a test, with custom average, highest marks, and per-student overrides.
  app.get('/api/admin/leaderboard/:testId', requireAdmin, (req, res) => {
    const store = getStore();
    const testId = req.params.testId;
    const test = store.tests.find((t) => t.id === testId);
    if (!test) {
      res.status(404).json({ error: 'Test not found.' });
      return;
    }
    const custom = store.leaderboardCustom?.[testId];
    const customAverage = custom?.customAverageScore ?? null;
    const customHighest = custom?.customHighestMarks ?? null;
    const customPct = custom?.customStudentPercentiles ?? {};
    const customRanks = custom?.customStudentRanks ?? {};

    // Collect all attempts for this test, deduplicated by student (keep best).
    const attempts = store.attempts
      .filter((a) => a.testId === testId)
      .sort((a, b) => b.percentage - a.percentage);

    const bestByStudent = new Map<string, TestAttemptSummary>();
    for (const a of attempts) {
      if (!bestByStudent.has(a.studentId)) bestByStudent.set(a.studentId, a);
    }

    const rows: LeaderboardRow[] = [];
    for (const [studentId, attempt] of bestByStudent) {
      const student = store.users.find((u) => u.id === studentId);
      rows.push({
        studentId,
        studentName: student?.fullName || attempt.studentName || 'Unknown',
        marksScored: attempt.marksScored,
        marksTotal: attempt.marksTotal,
        percentage: attempt.percentage,
        rank: 0, // filled below
        customPercentile: customPct[studentId] ?? undefined,
        customRank: customRanks[studentId] ?? undefined,
      });
    }

    // Rank by percentage descending.
    rows.sort((a, b) => b.percentage - a.percentage);
    for (let i = 0; i < rows.length; i += 1) rows[i].rank = i + 1;

    // Real highest marks from attempts.
    const realHighest = rows.length > 0 ? Math.max(...rows.map((r) => r.marksScored)) : 0;

    res.json({
      testId,
      testTitle: test.title,
      customAverageScore: customAverage,
      customHighestMarks: customHighest,
      realHighestMarks: realHighest,
      rows,
    });
  });

  // Set or clear the custom average score for a test.
  app.patch('/api/admin/leaderboard/:testId/average', requireAdmin, (req, res) => {
    const store = getStore();
    const testId = req.params.testId;
    if (!store.tests.some((t) => t.id === testId)) {
      res.status(404).json({ error: 'Test not found.' });
      return;
    }
    const { customAverageScore } = req.body ?? {};
    if (customAverageScore != null && (typeof customAverageScore !== 'number' || customAverageScore < 0 || customAverageScore > 100)) {
      res.status(400).json({ error: 'customAverageScore must be a number between 0 and 100.' });
      return;
    }
    store.leaderboardCustom ??= {};
    if (customAverageScore == null) {
      delete store.leaderboardCustom[testId]?.customAverageScore;
    } else {
      store.leaderboardCustom[testId] = { ...store.leaderboardCustom[testId], customAverageScore };
    }
    saveStore();
    res.json({ ok: true, customAverageScore: store.leaderboardCustom[testId]?.customAverageScore ?? null });
  });

  // Set or clear the custom highest marks for a test.
  app.patch('/api/admin/leaderboard/:testId/highest', requireAdmin, (req, res) => {
    const store = getStore();
    const testId = req.params.testId;
    if (!store.tests.some((t) => t.id === testId)) {
      res.status(404).json({ error: 'Test not found.' });
      return;
    }
    const { customHighestMarks } = req.body ?? {};
    if (customHighestMarks != null && (typeof customHighestMarks !== 'number' || customHighestMarks < 0 || customHighestMarks > 100)) {
      res.status(400).json({ error: 'customHighestMarks must be a number between 0 and 100.' });
      return;
    }
    store.leaderboardCustom ??= {};
    if (customHighestMarks == null) {
      delete store.leaderboardCustom[testId]?.customHighestMarks;
    } else {
      store.leaderboardCustom[testId] = { ...store.leaderboardCustom[testId], customHighestMarks };
    }
    saveStore();
    res.json({ ok: true, customHighestMarks: store.leaderboardCustom[testId]?.customHighestMarks ?? null });
  });

  // Set or clear a custom percentile for a student on a test.
  app.patch('/api/admin/leaderboard/:testId/student/:studentId/percentile', requireAdmin, (req, res) => {
    const store = getStore();
    const testId = req.params.testId;
    const studentId = req.params.studentId;
    if (!store.tests.some((t) => t.id === testId)) {
      res.status(404).json({ error: 'Test not found.' });
      return;
    }
    if (!store.users.some((u) => u.id === studentId)) {
      res.status(404).json({ error: 'Student not found.' });
      return;
    }
    const { percentile } = req.body ?? {};
    if (percentile != null && (typeof percentile !== 'number' || percentile < 0 || percentile > 100)) {
      res.status(400).json({ error: 'percentile must be a number between 0 and 100.' });
      return;
    }
    store.leaderboardCustom ??= {};
    if (!store.leaderboardCustom[testId]) store.leaderboardCustom[testId] = {};
    if (!store.leaderboardCustom[testId].customStudentPercentiles) store.leaderboardCustom[testId].customStudentPercentiles = {};
    if (percentile == null) {
      delete store.leaderboardCustom[testId].customStudentPercentiles[studentId];
    } else {
      store.leaderboardCustom[testId].customStudentPercentiles[studentId] = percentile;
    }
    saveStore();
    res.json({ ok: true, percentile: store.leaderboardCustom[testId].customStudentPercentiles[studentId] ?? null });
  });

  // Set or clear a custom rank for a student on a test.
  app.patch('/api/admin/leaderboard/:testId/student/:studentId/rank', requireAdmin, (req, res) => {
    const store = getStore();
    const testId = req.params.testId;
    const studentId = req.params.studentId;
    if (!store.tests.some((t) => t.id === testId)) {
      res.status(404).json({ error: 'Test not found.' });
      return;
    }
    if (!store.users.some((u) => u.id === studentId)) {
      res.status(404).json({ error: 'Student not found.' });
      return;
    }
    const { rank } = req.body ?? {};
    if (rank != null && (typeof rank !== 'number' || !Number.isInteger(rank) || rank < 1)) {
      res.status(400).json({ error: 'rank must be a positive integer.' });
      return;
    }
    store.leaderboardCustom ??= {};
    if (!store.leaderboardCustom[testId]) store.leaderboardCustom[testId] = {};
    if (!store.leaderboardCustom[testId].customStudentRanks) store.leaderboardCustom[testId].customStudentRanks = {};
    if (rank == null) {
      delete store.leaderboardCustom[testId].customStudentRanks[studentId];
    } else {
      store.leaderboardCustom[testId].customStudentRanks[studentId] = rank;
    }
    saveStore();
    res.json({ ok: true, rank: store.leaderboardCustom[testId].customStudentRanks[studentId] ?? null });
  });

  // Student view: anonymized leaderboard data — only the student's own row plus aggregates.
  app.get('/api/student/leaderboard/:testId', requireStudent, (req: AuthRequest, res) => {
    const store = getStore();
    const testId = req.params.testId;
    const studentId = req.session!.userId;
    const test = store.tests.find((t) => t.id === testId);
    if (!test) {
      res.status(404).json({ error: 'Test not found.' });
      return;
    }
    const student = store.users.find((u) => u.id === studentId);
    if (!student) {
      res.status(404).json({ error: 'Student not found.' });
      return;
    }
    const custom = store.leaderboardCustom?.[testId];
    const customAverage = custom?.customAverageScore ?? null;
    const customHighest = custom?.customHighestMarks ?? null;
    const customPct = custom?.customStudentPercentiles ?? {};
    const customRanks = custom?.customStudentRanks ?? {};

    const attempts = store.attempts
      .filter((a) => a.testId === testId)
      .sort((a, b) => b.percentage - a.percentage);

    const bestByStudent = new Map<string, TestAttemptSummary>();
    for (const a of attempts) {
      if (!bestByStudent.has(a.studentId)) bestByStudent.set(a.studentId, a);
    }

    const rows: Array<{ studentId: string; percentage: number; marksScored: number; marksTotal: number }> = [];
    for (const [sid, attempt] of bestByStudent) {
      rows.push({
        studentId: sid,
        percentage: attempt.percentage,
        marksScored: attempt.marksScored,
        marksTotal: attempt.marksTotal,
      });
    }

    rows.sort((a, b) => b.percentage - a.percentage);

    const myRow = rows.find((r) => r.studentId === studentId);
    if (!myRow) {
      res.status(404).json({ error: 'You have not attempted this test yet.' });
      return;
    }

    // Compute my rank (default by percentage, or custom override).
    const myCustomRank = customRanks[studentId];
    const defaultRank = rows.findIndex((r) => r.studentId === studentId) + 1;
    const myRank = myCustomRank ?? defaultRank;

    // Highest marks: custom override or real max.
    const realHighest = rows.length > 0 ? Math.max(...rows.map((r) => r.marksScored)) : 0;
    const highestMarks = customHighest ?? realHighest;

    // Average: custom override or real mean.
    const realAverage = rows.length > 0 ? rows.reduce((sum, r) => sum + r.percentage, 0) / rows.length : 0;
    const averageMarks = customAverage != null ? customAverage : Math.round(realAverage * 10) / 10;

    // Percentile: custom override or computed.
    const myCustomPct = customPct[studentId];
    let myPercentile: number | undefined;
    if (myCustomPct != null) {
      myPercentile = myCustomPct;
    } else if (rows.length > 1) {
      const belowOrEqual = rows.filter((r) => r.percentage <= myRow.percentage).length;
      myPercentile = Math.round((belowOrEqual / rows.length) * 1000) / 10;
    }

    const view: StudentLeaderboardView = {
      testId,
      testTitle: test.title,
      highestMarks,
      averageMarks,
      myMarks: myRow.marksScored,
      myPercentage: myRow.percentage,
      myRank,
      myPercentile,
      totalStudents: rows.length,
    };

    res.json(view);
  });

  // ─── ADMIN TELEGRAM CONTROL ────────────────────────────────────────────────

  // ─── ADMIN TELEGRAM CONTROL ────────────────────────────────────────────────
  app.get('/api/admin/telegram', requireAdmin, async (req: AuthRequest, res) => {
    const [bot, webhook] = await Promise.all([getTelegramBotInfo(), getTelegramWebhookInfo()]);
    const resolution = resolveTelegramWebhookUrl([
      { value: process.env.APP_URL, source: 'APP_URL' },
      { value: process.env.RENDER_EXTERNAL_URL, source: 'RENDER_EXTERNAL_URL' },
      { value: `${req.protocol}://${req.get('host')}`, source: 'this request' },
    ]);

    const status: TelegramStatus = {
      configured: isTelegramConfigured(),
      botConfigured: Boolean(telegramBotToken()),
      secretConfigured: isTelegramSecretConfigured(),
      adminChatId: telegramAdminChatId() || null,
      botUsername: bot?.username ?? null,
      botName: bot?.firstName ?? null,
      webhook: webhook
        ? {
            url: webhook.url,
            pendingUpdateCount: webhook.pendingUpdateCount,
            lastErrorAt: webhook.lastErrorAt,
            lastErrorMessage: webhook.lastErrorMessage,
          }
        : null,
      suggestedUrl: resolution.url,
      suggestedUrlReason: resolution.reason,
    };
    res.json({ status });
  });

  app.post('/api/admin/telegram/webhook', requireAdmin, async (req: AuthRequest, res) => {
    const typedUrl = String(req.body?.url || '').trim();
    // An explicitly typed URL must not silently fall back to an env default.
    const resolution = typedUrl
      ? resolveTelegramWebhookUrl([{ value: typedUrl, source: 'the URL you entered' }])
      : resolveTelegramWebhookUrl([
          { value: process.env.APP_URL, source: 'APP_URL' },
          { value: process.env.RENDER_EXTERNAL_URL, source: 'RENDER_EXTERNAL_URL' },
          { value: `${req.protocol}://${req.get('host')}`, source: 'this request' },
        ]);

    if (!resolution.url) {
      res.status(400).json({ error: resolution.reason });
      return;
    }

    const result = await registerTelegramWebhook(resolution.url);
    if (!result.ok) {
      res.status(400).json({ error: result.description });
      return;
    }
    res.json({ ok: true, url: resolution.url, source: resolution.source });
  });

  app.post('/api/admin/telegram/webhook/remove', requireAdmin, async (_req, res) => {
    const result = await removeTelegramWebhook();
    if (!result.ok) {
      res.status(400).json({ error: result.description });
      return;
    }
    res.json({ ok: true });
  });

  app.post('/api/admin/telegram/test', requireAdmin, async (_req, res) => {
    const chatId = telegramAdminChatId();
    if (!chatId) {
      res.status(400).json({ error: 'Set TELEGRAM_ADMIN_CHAT_ID on the server first.' });
      return;
    }
    const result = await sendTelegramMessage(
      chatId,
      [
        'D3V3NDRA portal test message',
        '',
        `Sent ${formatIndianDateTime(new Date().toISOString())} IST.`,
        'If you can read this, TELEGRAM_BOT_TOKEN and TELEGRAM_ADMIN_CHAT_ID are working.',
      ].join('\n')
    );
    if (!result.ok) {
      res.status(400).json({ error: result.description });
      return;
    }
    res.json({ ok: true });
  });

  // ─── SYNC TO SUPABASE (Admin) ──────────────────────────────────────────────
  // Pushes local JSON state to Supabase. Use after cleaning demo data or when re-enabling Supabase.
  app.post('/api/admin/sync-to-supabase', requireAdmin, async (_req, res) => {
    const configIssue = supabaseConfigIssue();
    if (configIssue) {
      res.status(400).json({ error: `Supabase not configured: ${configIssue}` });
      return;
    }
    try {
      const store = getStore();
      await saveStoreSnapshot(store);
      res.json({ ok: true, message: 'Local data pushed to Supabase' });
    } catch (err) {
      const errMsg = classifySupabaseError(err);
      console.error('[admin] Sync to Supabase failed:', err);
      res.status(500).json({ error: `Sync failed: ${errMsg}` });
    }
  });

  // ─── TELEGRAM BOT WEBHOOK ──────────────────────────────────────────────────
  // Telegram delivers updates here. Replies go out through sendMessage: the
  // HTTP response body is ignored by Telegram, so it is only used for logs.
  app.post('/api/telegram/webhook', async (req, res) => {
    const configuredSecret = (process.env.TELEGRAM_WEBHOOK_SECRET || '').trim();
    if (configuredSecret) {
      const incomingSecret = String(req.headers['x-telegram-bot-api-secret-token'] || '');
      if (!verifyConstantTimeSecret(incomingSecret, configuredSecret)) {
        res.status(403).json({ error: 'Invalid webhook secret.' });
        return;
      }
    }

    const store = getStore();
    const msg = req.body?.message;
    const callbackQuery = req.body?.callback_query;

    // Determine chatId from message or callback query
    const chatId = msg
      ? String(msg.chat?.id ?? '')
      : callbackQuery
        ? String(callbackQuery.message?.chat?.id ?? '')
        : '';

    // Acknowledge with 200 as soon as the request is authenticated: Telegram
    // retries non-2xx responses, so a rejected chat would loop forever.
    if (!chatId) {
      res.json({ ok: true, ignored: 'no-message' });
      return;
    }

    const allowedChatId = telegramAdminChatId();
    if (allowedChatId && chatId !== allowedChatId) {
      logTelegramEvent({
        chatId,
        action: 'Unauthorized message',
        status: 'rejected',
        summary: 'Ignored a message from a chat that is not TELEGRAM_ADMIN_CHAT_ID.',
      });
      res.json({ ok: true, ignored: 'chat-not-allowed' });
      return;
    }

    const reply = async (text: string, replyMarkup?: TelegramReplyMarkup) => {
      return sendTelegramMessage(chatId, text, replyMarkup);
    };

    const edit = async (messageId: number, text: string, replyMarkup?: TelegramReplyMarkup) => {
      return editTelegramMessage(chatId, messageId, text, replyMarkup);
    };

    // Handle callback queries (inline keyboard button presses)
    if (callbackQuery) {
      const cqId = String(callbackQuery.id || '');
      const cqData = String(callbackQuery.data || '');
      const cqMessage = callbackQuery.message;
      const cqMessageId = cqMessage?.message_id;

      const session = store.telegramSessions[chatId];

      // Handle callback data
      if (cqData.startsWith('class:')) {
        const classId = cqData.slice(6);
        const matchedClass = store.classes.find((c) => c.id === classId);
        if (!matchedClass) {
          await answerCallbackQuery(cqId, 'Class not found.', true);
          res.json({ ok: true });
          return;
        }
        const subjects = store.subjects.filter((s) => s.classId === classId);
        if (subjects.length === 0) {
          await answerCallbackQuery(cqId, 'No subjects for this class.', true);
          res.json({ ok: true });
          return;
        }
        store.telegramSessions[chatId] = {
          ...session,
          state: 'awaiting_subject',
          classId,
          className: matchedClass.name,
          updatedAt: new Date().toISOString(),
        };
        saveStore();
        await edit(cqMessageId!, `Class: ${matchedClass.name}\n\nSelect subject:`, TelegramKeyboards.subjectSelection(subjects.map(s => ({ id: s.id, name: s.name }))));
        await answerCallbackQuery(cqId);
        res.json({ ok: true });
        return;
      }

      if (cqData.startsWith('subject:')) {
        const subjectId = cqData.slice(8);
        const matchedSubject = store.subjects.find((s) => s.id === subjectId);
        if (!matchedSubject || matchedSubject.classId !== session?.classId) {
          await answerCallbackQuery(cqId, 'Subject not found.', true);
          res.json({ ok: true });
          return;
        }
        store.telegramSessions[chatId] = {
          ...session,
          state: 'awaiting_title',
          subjectId,
          subjectName: matchedSubject.name,
          updatedAt: new Date().toISOString(),
        };
        saveStore();
        // Send a new message with force_reply for title input (editMessageText doesn't support force_reply)
        const sent = await reply(`Class: ${session?.className}\nSubject: ${matchedSubject.name}\n\nEnter a title for this resource:`, TelegramKeyboards.titleInput());
        if (sent.ok && sent.result && typeof sent.result === 'object' && 'message_id' in sent.result) {
          store.telegramSessions[chatId].messageId = (sent.result as { message_id: number }).message_id;
          saveStore();
        }
        await answerCallbackQuery(cqId);
        res.json({ ok: true });
        return;
      }

      if (cqData.startsWith('downloads:')) {
        const downloadsEnabled = cqData.slice(10) === 'true';
        store.telegramSessions[chatId] = {
          ...session,
          state: 'awaiting_confirm',
          downloadsEnabled,
          updatedAt: new Date().toISOString(),
        };
        saveStore();
        await edit(
          cqMessageId!,
          `Class: ${session?.className}\nSubject: ${session?.subjectName}\nTitle: ${session?.title || '(not set)'}\nDownloads: ${downloadsEnabled ? 'Enabled' : 'Disabled'}\n\nConfirm and publish?`,
          TelegramKeyboards.confirmPublish()
        );
        await answerCallbackQuery(cqId);
        res.json({ ok: true });
        return;
      }

      if (cqData === 'publish:confirm') {
        if (!session?.classId || !session?.subjectId || !session?.title || !session?.tempFilePath) {
          await answerCallbackQuery(cqId, 'Missing information. Please start over.', true);
          res.json({ ok: true });
          return;
        }

        const matchedClass = store.classes.find((c) => c.id === session.classId);
        const matchedSubject = store.subjects.find((s) => s.id === session.subjectId);
        if (!matchedClass || !matchedSubject) {
          await answerCallbackQuery(cqId, 'Class or subject not found.', true);
          res.json({ ok: true });
          return;
        }

        const storedFile = session.tempFilePath;
        const storedPath = storedFile ? path.resolve(UPLOADS_DIR, path.basename(storedFile)) : '';
        if (!storedPath || !storedPath.startsWith(UPLOADS_DIR + path.sep) || (!fs.existsSync(storedPath) && !session.telegramPdfFileId && !session.telegramVideoFileId)) {
          store.telegramSessions[chatId] = { chatId, state: 'idle', updatedAt: new Date().toISOString() };
          saveStore();
          await answerCallbackQuery(cqId, 'File missing. Please upload again.', true);
          res.json({ ok: true });
          return;
        }

        const mat: MaterialItem = {
          id: newId('mat'),
          title: session.title,
          description: `Uploaded via Teacher Telegram Bot (${matchedClass.name} · ${matchedSubject.name})`,
          classId: matchedClass.id,
          subjectId: matchedSubject.id,
          studentId: null,
          fileType: session.fileType || 'pdf',
          fileName: session.tempFileName || 'telegram-file',
          filePath: storedFile!,
          downloadEnabled: session.downloadsEnabled ?? true,
          uploadedVia: 'telegram',
          createdAt: new Date().toISOString(),
        };

        const legacyMatches = session.telegramPdfFileId ? store.materials.filter(old =>
          old.uploadedVia === 'telegram' && old.fileType === 'pdf' && !old.studentId &&
          old.classId === mat.classId && old.subjectId === mat.subjectId && old.title === mat.title &&
          old.fileName === mat.fileName && !store.telegramPdfFileIds?.[old.id] &&
          old.filePath && !fs.existsSync(path.join(UPLOADS_DIR, path.basename(old.filePath)))
        ) : [];
        if (legacyMatches.length === 1) {
          mat.id = legacyMatches[0].id;
          legacyMatches[0].filePath = storedFile;
          mat.downloadEnabled = legacyMatches[0].downloadEnabled;
        } else {
          store.materials.unshift(mat);
        }
        if (session.telegramVideoFileId) (store.telegramVideoFileIds ??= {})[mat.id] = session.telegramVideoFileId;
        if (session.telegramPdfFileId) {
          (store.telegramPdfFileIds ??= {})[mat.id] = session.telegramPdfFileId;
        }
        store.telegramSessions[chatId] = { chatId, state: 'idle', updatedAt: new Date().toISOString() };
        logTelegramEvent({
          chatId,
          action: session.fileType === 'video' ? 'Video published' : 'PDF published',
          fileName: mat.fileName || storedFile!,
          status: 'published',
          summary: `Published "${mat.title}" to ${matchedClass.name} · ${matchedSubject.name}`,
        });
        saveStore();

        broadcastEvent('material', hydrateMaterial(mat, store), (c) => c.role === 'admin' || c.classId === matchedClass.id);

        await edit(cqMessageId!, `✅ Published "${mat.title}" to ${matchedClass.name} · ${matchedSubject.name}.\nDownloads ${session.downloadsEnabled ? 'enabled' : 'disabled'}.`);
        await answerCallbackQuery(cqId);
        res.json({ ok: true, published: true });
        return;
      }

      // Navigation: back buttons
      if (cqData === 'back:class') {
        store.telegramSessions[chatId] = { ...session, chatId, state: 'awaiting_class', updatedAt: new Date().toISOString() };
        saveStore();
        await edit(cqMessageId!, 'Select class:', TelegramKeyboards.classSelection(store.classes.map(c => ({ id: c.id, name: c.name }))));
        await answerCallbackQuery(cqId);
        res.json({ ok: true });
        return;
      }

      if (cqData === 'back:subject') {
        store.telegramSessions[chatId] = { ...session, state: 'awaiting_class', subjectId: undefined, subjectName: undefined, updatedAt: new Date().toISOString() };
        saveStore();
        await edit(cqMessageId!, `Class: ${session?.className}\n\nSelect subject:`, TelegramKeyboards.subjectSelection(store.subjects.filter(s => s.classId === session?.classId).map(s => ({ id: s.id, name: s.name }))));
        await answerCallbackQuery(cqId);
        res.json({ ok: true });
        return;
      }

      if (cqData === 'back:title') {
        store.telegramSessions[chatId] = { ...session, state: 'awaiting_subject', title: undefined, updatedAt: new Date().toISOString() };
        saveStore();
        await edit(cqMessageId!, `Class: ${session?.className}\nSubject: ${session?.subjectName}\n\nEnter a title for this resource:`, TelegramKeyboards.titleInput());
        await answerCallbackQuery(cqId);
        res.json({ ok: true });
        return;
      }

      if (cqData === 'back:downloads') {
        store.telegramSessions[chatId] = { ...session, state: 'awaiting_title', downloadsEnabled: undefined, updatedAt: new Date().toISOString() };
        saveStore();
        await edit(cqMessageId!, `Class: ${session?.className}\nSubject: ${session?.subjectName}\n\nEnter a title for this resource:`, TelegramKeyboards.titleInput());
        await answerCallbackQuery(cqId);
        res.json({ ok: true });
        return;
      }

      if (cqData === 'cancel') {
        store.telegramSessions[chatId] = { chatId, state: 'idle', updatedAt: new Date().toISOString() };
        saveStore();
        await edit(cqMessageId!, 'Upload cancelled. Send a PDF or video to start again.');
        await answerCallbackQuery(cqId);
        res.json({ ok: true });
        return;
      }

      if (cqData === 'status') {
        const activeSession = store.telegramSessions[chatId];
        const waiting = activeSession?.state !== 'idle';
        await answerCallbackQuery(cqId);
        await reply(
          [
            'D3V3NDRA teacher bot is online.',
            waiting
              ? `Upload in progress: ${activeSession?.tempFileName || 'file'} (step: ${activeSession?.state})`
              : 'No upload in progress. Send a PDF or video to publish a resource.',
          ].join('\n')
        );
        res.json({ ok: true });
        return;
      }

      if (cqData === 'help:pdf' || cqData === 'help:video') {
        await answerCallbackQuery(cqId);
        await reply(formatTelegramHelpMessage());
        res.json({ ok: true });
        return;
      }

      // Unknown callback
      await answerCallbackQuery(cqId, 'Unknown action.', true);
      res.json({ ok: true });
      return;
    }

    // Handle regular messages (text, documents, videos)
    const text = typeof msg.text === 'string' ? msg.text.trim() : '';
    const command = text.startsWith('/') ? text.split(/[\s@]/)[0].toLowerCase() : '';

    if (command) {
      if (command === '/status') {
        const activeSession = store.telegramSessions[chatId];
        const waiting = activeSession?.state !== 'idle';
        await reply(
          [
            'D3V3NDRA teacher bot is online.',
            waiting
              ? `Upload in progress: ${activeSession?.tempFileName || 'file'} (step: ${activeSession?.state})`
              : 'No upload in progress. Send a PDF or video to publish a resource.',
          ].join('\n')
        );
      } else {
        await reply(formatTelegramHelpMessage());
      }
      res.json({ ok: true, replied: true });
      return;
    }

    // Handle file uploads (PDF documents, videos)
    if (msg.document || msg.video || msg.video_note) {
      let fileId: string;
      let fileName: string;
      let mimeType: string;
      let fileType: 'pdf' | 'video';

      if (msg.document) {
        fileId = String(msg.document.file_id || '');
        fileName = String(msg.document.file_name || 'telegram-file');
        mimeType = String(msg.document.mime_type || '');
        fileType = mimeType === 'application/pdf' || /\.pdf$/i.test(fileName) ? 'pdf' : 'video';
      } else if (msg.video) {
        fileId = String(msg.video.file_id || '');
        fileName = String(msg.video.file_name || `video-${Date.now()}.mp4`);
        mimeType = String(msg.video.mime_type || 'video/mp4');
        fileType = 'video';
      } else {
        // video_note (round video message)
        fileId = String(msg.video_note!.file_id || '');
        fileName = `video-note-${Date.now()}.mp4`;
        mimeType = 'video/mp4';
        fileType = 'video';
      }

      const isPdf = fileType === 'pdf';
      if (!isPdf && !mimeType.startsWith('video/')) {
        await reply('I can only publish PDF notes or video files. Please send a PDF or video.', TelegramKeyboards.help());
        res.json({ ok: true, rejected: 'unsupported-type' });
        return;
      }

      const download = await downloadTelegramFile(fileId, fileName, UPLOADS_DIR, mimeType);
      if (!download.ok) {
        logTelegramEvent({
          chatId,
          action: 'File download failed',
          fileName,
          status: 'failed',
          summary: download.description,
        });
        await reply(`I could not download "${fileName}".\n${download.description}`);
        res.json({ ok: true, error: download.description });
        return;
      }

      // Start the inline keyboard flow
      store.telegramSessions[chatId] = {
        chatId,
        state: 'awaiting_class',
        tempFileName: fileName,
        tempFilePath: download.storedName,
        telegramVideoFileId: isPdf ? undefined : fileId,
        telegramPdfFileId: isPdf ? fileId : undefined,
        fileType,
        mimeType: download.mimeType,
        updatedAt: new Date().toISOString(),
      };
      logTelegramEvent({
        chatId,
        action: 'File received',
        fileName,
        status: 'received',
        summary: `Saved ${formatFileSize(download.bytes)} (${download.mimeType}); select Class.`,
      });
      saveStore();

      const sent = await sendTelegramMessage(
        chatId,
        `Got "${fileName}" (${formatFileSize(download.bytes)}).\n\nSelect class:`,
        TelegramKeyboards.classSelection(store.classes.map(c => ({ id: c.id, name: c.name })))
      );
      if (sent.ok && sent.result && typeof sent.result === 'object' && 'message_id' in sent.result) {
        store.telegramSessions[chatId].messageId = (sent.result as { message_id: number }).message_id;
        saveStore();
      }

      res.json({ ok: true, staged: true });
      return;
    }

    // Handle text input for title (when in awaiting_title state)
    const session = store.telegramSessions[chatId];
    if (text && session?.state === 'awaiting_title') {
      const sessionAgeMs = Date.now() - new Date(session.updatedAt).getTime();
      if (!Number.isFinite(sessionAgeMs) || sessionAgeMs > TELEGRAM_SESSION_TTL_MS) {
        store.telegramSessions[chatId] = { chatId, state: 'idle', updatedAt: new Date().toISOString() };
        saveStore();
        await reply('That upload expired. Please send the file again.');
        res.json({ ok: true, error: 'session-expired' });
        return;
      }

      if (text.length > 120) {
        await reply('Title too long (max 120 characters). Please enter a shorter title.', TelegramKeyboards.titleInput());
        res.json({ ok: true, error: 'title-too-long' });
        return;
      }

      store.telegramSessions[chatId] = {
        ...session,
        state: 'awaiting_downloads',
        title: text,
        updatedAt: new Date().toISOString(),
      };
      saveStore();

      await edit(
        session.messageId!,
        `Class: ${session.className}\nSubject: ${session.subjectName}\nTitle: ${text}\n\nEnable downloads for students?`,
        TelegramKeyboards.downloadsToggle()
      );
      res.json({ ok: true });
      return;
    }

    // Never leave the teacher guessing: answer anything else with instructions.
    await reply(
      text
        ? formatTelegramHelpMessage()
        : 'I can only publish PDF notes or videos. Send a file, or /help for instructions.',
      TelegramKeyboards.help()
    );
    res.json({ ok: true });
  });

  // Error handler for multer & unexpected errors
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('API Error:', err.message);
    res.status(400).json({ error: err.message || 'Request failed.' });
  });

  const httpServer = http.createServer(app);

  // ─── VITE DEV MIDDLEWARE OR PRODUCTION STATIC ──────────────────────────────
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const disableHmr = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: disableHmr ? false : { server: httpServer },
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use((req,res,next)=>{
      if (req.accepts('html') || ['/release.json','/sw.js','/registerSW.js'].includes(req.path)) {
        res.set('Cache-Control','no-cache');
      }
      next();
    });
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT || 3000);
  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`D3V3NDRA Classes Portal server listening on http://localhost:${PORT}`);
  });
}

startServer();
