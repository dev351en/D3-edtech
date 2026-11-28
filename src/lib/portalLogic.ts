export interface UpiPaymentParams {
  pa: string;
  pn: string;
  am: number;
  tn: string;
  tr?: string;
}

export interface GradeableQuestion {
  id: string;
  correctIndex: number;
  marks: number;
}

export interface GradedResult {
  marksScored: number;
  marksTotal: number;
  percentage: number;
  passed: boolean;
  correctCount: number;
  totalQuestions: number;
}

export interface ParsedTelegramMetadata {
  className: string;
  subjectName: string;
  title: string;
  downloadEnabled: boolean;
}

export interface ProctorViolationOutcome {
  violationsCount: number;
  remainingChances: number;
  shouldAutoSubmit: boolean;
}

/**
 * Generates an NPCI-compliant UPI payment deep link / QR payload string.
 */
export function buildUpiPaymentUri(params: UpiPaymentParams): string {
  const pa = params.pa.trim();
  const pn = params.pn.trim() || 'D3V3NDRA Classes';
  const amount = Number(params.am);

  if (!pa || !pa.includes('@')) {
    throw new Error('Valid UPI VPA (e.g., name@upi) is required.');
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error('Payment amount must be a positive number.');
  }

  const query = new URLSearchParams();
  query.set('pa', pa);
  query.set('pn', pn);
  query.set('am', amount.toFixed(2));
  query.set('cu', 'INR');
  if (params.tn.trim()) {
    query.set('tn', params.tn.trim().slice(0, 80));
  }
  if (params.tr && params.tr.trim()) {
    query.set('tr', params.tr.trim().slice(0, 35));
  }

  return `upi://pay?${query.toString()}`;
}

/**
 * Validates UPI UTR / transaction reference numbers (12 to 22 alphanumeric chars).
 */
export function validateUtrReference(utr: string): { valid: boolean; normalized: string; error?: string } {
  const normalized = utr.trim().toUpperCase().replace(/\s+/g, '');
  if (!normalized) {
    return { valid: false, normalized, error: 'Enter your 12-digit UPI UTR / Reference number.' };
  }
  if (!/^[A-Z0-9]{12,22}$/.test(normalized)) {
    return {
      valid: false,
      normalized,
      error: 'UTR must be 12–22 letters or digits with no special symbols.',
    };
  }
  return { valid: true, normalized };
}

/**
 * Pure server-side MCQ exam grading engine.
 */
export function gradeTestAttempt(
  questions: GradeableQuestion[],
  answers: Record<string, number>,
  passingPercent: number
): GradedResult {
  let marksScored = 0;
  let marksTotal = 0;
  let correctCount = 0;

  for (const q of questions) {
    const qMarks = Number.isFinite(q.marks) && q.marks > 0 ? q.marks : 1;
    marksTotal += qMarks;
    const selected = answers[q.id];
    if (typeof selected === 'number' && selected === q.correctIndex) {
      marksScored += qMarks;
      correctCount += 1;
    }
  }

  const percentage =
    marksTotal > 0 ? Math.round((marksScored / marksTotal) * 10000) / 100 : 0;
  const passed = percentage >= passingPercent;

  return {
    marksScored,
    marksTotal,
    percentage,
    passed,
    correctCount,
    totalQuestions: questions.length,
  };
}

/**
 * Evaluates anti-copy / tab-switch violation strike count against test limit.
 */
export function evaluateProctorViolation(
  currentViolations: number,
  maxViolations: number
): ProctorViolationOutcome {
  const safeMax = Math.max(1, Math.floor(maxViolations));
  const nextCount = Math.max(0, Math.floor(currentViolations)) + 1;
  const remainingChances = Math.max(0, safeMax - nextCount);
  return {
    violationsCount: nextCount,
    remainingChances,
    shouldAutoSubmit: nextCount >= safeMax,
  };
}

/**
 * Parses structured teacher reply from Telegram Bot upload session.
 */
export function parseTelegramMetadata(text: string): ParsedTelegramMetadata | null {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  let className = '';
  let subjectName = '';
  let title = '';
  let downloadEnabled = false;

  for (const line of lines) {
    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) continue;
    const key = line.slice(0, colonIdx).trim().toLowerCase();
    const val = line.slice(colonIdx + 1).trim();

    if (key === 'class') className = val;
    else if (key === 'subject') subjectName = val;
    else if (key === 'title') title = val;
    else if (key === 'downloads' || key === 'download') {
      downloadEnabled = ['yes', 'true', '1', 'allow', 'enabled'].includes(val.toLowerCase());
    }
  }

  if (!className || !subjectName || !title) {
    return null;
  }

  return { className, subjectName, title, downloadEnabled };
}

/**
 * Sanitizes external video links (YouTube / Vimeo) to safe HTTPS embed URLs.
 * Rejects javascript:, data:, or non-HTTPS schemes.
 */
export function sanitizeVideoEmbedUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return null;
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');

  if (host === 'youtube.com' || host === 'm.youtube.com') {
    if (parsed.pathname.startsWith('/embed/')) {
      const id = parsed.pathname.split('/')[2];
      if (id && /^[A-Za-z0-9_-]{6,20}$/.test(id)) {
        return `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1`;
      }
    }
    const v = parsed.searchParams.get('v');
    if (v && /^[A-Za-z0-9_-]{6,20}$/.test(v)) {
      return `https://www.youtube.com/embed/${v}?rel=0&modestbranding=1`;
    }
    if (parsed.pathname.startsWith('/shorts/')) {
      const id = parsed.pathname.split('/')[2];
      if (id && /^[A-Za-z0-9_-]{6,20}$/.test(id)) {
        return `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1`;
      }
    }
    return null;
  }

  if (host === 'youtu.be') {
    const id = parsed.pathname.slice(1).split('/')[0];
    if (id && /^[A-Za-z0-9_-]{6,20}$/.test(id)) {
      return `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1`;
    }
    return null;
  }

  if (host === 'vimeo.com') {
    const id = parsed.pathname.slice(1).split('/')[0];
    if (id && /^\d{5,15}$/.test(id)) {
      return `https://player.vimeo.com/video/${id}`;
    }
    return null;
  }

  return null;
}

export function formatInr(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safe);
}

export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export type ExamTimerPhase = 'normal' | 'warning' | 'critical' | 'expired';

export function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Computes exact remaining exam seconds from an absolute deadline timestamp,
 * compensating for optional server-to-client clock offset so background tab
 * throttling cannot pause or extend the timer.
 */
export function computeRemainingSeconds(
  expiresAtMs: number,
  nowMs: number,
  clockOffsetMs = 0
): number {
  if (!Number.isFinite(expiresAtMs) || !Number.isFinite(nowMs)) return 0;
  const adjustedNow = nowMs + (Number.isFinite(clockOffsetMs) ? clockOffsetMs : 0);
  const remainingMs = expiresAtMs - adjustedNow;
  if (remainingMs <= 0) return 0;
  return Math.ceil(remainingMs / 1000);
}

/**
 * Classifies active exam timer urgency phase for UI styling and milestone alerts.
 */
export function getExamTimerPhase(
  remainingSeconds: number,
  totalDurationSeconds: number
): ExamTimerPhase {
  const safeRemaining = Math.max(0, Math.floor(remainingSeconds));
  if (safeRemaining <= 0) return 'expired';

  const safeTotal = Math.max(1, Math.floor(totalDurationSeconds));
  const criticalThreshold = Math.min(60, Math.max(15, Math.floor(safeTotal * 0.1)));
  const warningThreshold = Math.min(300, Math.max(30, Math.floor(safeTotal * 0.2)));

  if (safeRemaining <= criticalThreshold) return 'critical';
  if (safeRemaining <= warningThreshold) return 'warning';
  return 'normal';
}

/**
 * Returns remaining time percentage in [0, 100] rounded to 1 decimal place.
 */
export function getExamProgressPercent(
  remainingSeconds: number,
  totalDurationSeconds: number
): number {
  if (!Number.isFinite(totalDurationSeconds) || totalDurationSeconds <= 0) return 0;
  const ratio = Math.max(0, Math.min(1, remainingSeconds / totalDurationSeconds));
  return Math.round(ratio * 1000) / 10;
}

/**
 * Calculates clamped time spent on an assessment in seconds.
 */
export function calculateTimeSpentSeconds(
  startedAtMs: number,
  submittedAtMs: number,
  maxDurationSeconds: number
): number {
  const safeMax = Math.max(0, Math.floor(maxDurationSeconds));
  if (!Number.isFinite(startedAtMs) || !Number.isFinite(submittedAtMs)) return 0;
  const elapsed = Math.floor((submittedAtMs - startedAtMs) / 1000);
  return Math.max(0, Math.min(safeMax, elapsed));
}

export function formatDurationLabel(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  if (hours > 0) {
    return `${hours}h ${String(mins).padStart(2, '0')}m`;
  }
  if (mins > 0) {
    return `${mins}m ${String(secs).padStart(2, '0')}s`;
  }
  return `${secs}s`;
}

export function resolveSubmissionRemarks(params: {
  submissionReason: 'manual' | 'time_expired' | 'violation_limit';
  violationsCount: number;
  passed: boolean;
}): string {
  const strikes = Math.max(0, Math.floor(params.violationsCount));
  if (params.submissionReason === 'time_expired') {
    return strikes > 0
      ? `Auto-submitted when exam timer expired (${strikes} proctor warning(s)).`
      : 'Auto-submitted when exam timer expired.';
  }
  if (params.submissionReason === 'violation_limit') {
    return `Auto-submitted after reaching ${strikes} proctor violation(s).`;
  }
  if (strikes > 0) {
    return `Completed with ${strikes} proctor warning(s).`;
  }
  return params.passed
    ? 'Passed proctored assessment cleanly.'
    : 'Needs revision on missed concepts.';
}
