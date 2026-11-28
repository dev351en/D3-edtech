import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildUpiPaymentUri,
  calculateTimeSpentSeconds,
  computeRemainingSeconds,
  evaluateProctorViolation,
  formatCountdown,
  formatDurationLabel,
  getExamProgressPercent,
  getExamTimerPhase,
  gradeTestAttempt,
  parseTelegramMetadata,
  resolveSubmissionRemarks,
  sanitizeVideoEmbedUrl,
  validateUtrReference,
} from './portalLogic';

test('buildUpiPaymentUri produces NPCI-compliant INR URI with exact decimal amount', () => {
  const uri = buildUpiPaymentUri({
    pa: 'd3v3ndra@upi',
    pn: 'D3V3NDRA Classes',
    am: 4500,
    tn: 'November Tuition Fee - INV-101',
    tr: 'INV101',
  });

  assert.ok(uri.startsWith('upi://pay?'));
  const params = new URLSearchParams(uri.replace('upi://pay?', ''));
  assert.equal(params.get('pa'), 'd3v3ndra@upi');
  assert.equal(params.get('pn'), 'D3V3NDRA Classes');
  assert.equal(params.get('am'), '4500.00');
  assert.equal(params.get('cu'), 'INR');
  assert.equal(params.get('tr'), 'INV101');
});

test('buildUpiPaymentUri rejects invalid VPA or non-positive amounts', () => {
  assert.throws(() =>
    buildUpiPaymentUri({ pa: 'invalid-upi', pn: 'Test', am: 500, tn: 'Fee' })
  );
  assert.throws(() =>
    buildUpiPaymentUri({ pa: 'ok@upi', pn: 'Test', am: 0, tn: 'Fee' })
  );
});

test('validateUtrReference enforces 12-22 alphanumeric format and normalizes whitespace', () => {
  assert.equal(validateUtrReference(' 432198765432 ').valid, true);
  assert.equal(validateUtrReference('432198765432').normalized, '432198765432');
  assert.equal(validateUtrReference('12345').valid, false);
  assert.equal(validateUtrReference('4321-9876-5432').valid, false);
});

test('gradeTestAttempt computes exact marks, percentage, and pass threshold', () => {
  const questions = [
    { id: 'q1', correctIndex: 1, marks: 2 },
    { id: 'q2', correctIndex: 0, marks: 2 },
    { id: 'q3', correctIndex: 3, marks: 1 },
  ];

  const passRes = gradeTestAttempt(questions, { q1: 1, q2: 0, q3: 2 }, 60);
  assert.equal(passRes.marksScored, 4);
  assert.equal(passRes.marksTotal, 5);
  assert.equal(passRes.percentage, 80);
  assert.equal(passRes.passed, true);
  assert.equal(passRes.correctCount, 2);

  const failRes = gradeTestAttempt(questions, { q1: 0, q2: 2 }, 40);
  assert.equal(failRes.marksScored, 0);
  assert.equal(failRes.passed, false);
});

test('evaluateProctorViolation locks and triggers auto-submit at threshold', () => {
  const first = evaluateProctorViolation(0, 3);
  assert.equal(first.violationsCount, 1);
  assert.equal(first.remainingChances, 2);
  assert.equal(first.shouldAutoSubmit, false);

  const finalStrike = evaluateProctorViolation(2, 3);
  assert.equal(finalStrike.violationsCount, 3);
  assert.equal(finalStrike.remainingChances, 0);
  assert.equal(finalStrike.shouldAutoSubmit, true);
});

test('parseTelegramMetadata extracts Class, Subject, Title, and Downloads flag', () => {
  const parsed = parseTelegramMetadata(
    'Class: Class 10\nSubject: Mathematics\nTitle: Quadratic Equations Formula Sheet\nDownloads: yes'
  );
  assert.deepEqual(parsed, {
    className: 'Class 10',
    subjectName: 'Mathematics',
    title: 'Quadratic Equations Formula Sheet',
    downloadEnabled: true,
  });

  assert.equal(parseTelegramMetadata('Class: Class 10\nTitle: Missing Subject'), null);
});

test('sanitizeVideoEmbedUrl converts valid YouTube URLs and rejects unsafe schemes', () => {
  assert.equal(
    sanitizeVideoEmbedUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ'),
    'https://www.youtube.com/embed/dQw4w9WgXcQ?rel=0&modestbranding=1'
  );
  assert.equal(
    sanitizeVideoEmbedUrl('https://youtu.be/M7lc1UVf-VE'),
    'https://www.youtube.com/embed/M7lc1UVf-VE?rel=0&modestbranding=1'
  );
  assert.equal(sanitizeVideoEmbedUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeVideoEmbedUrl('data:text/html,<script>alert(1)</script>'), null);
});

test('formatCountdown formats minutes, seconds, and hours cleanly', () => {
  assert.equal(formatCountdown(125), '02:05');
  assert.equal(formatCountdown(0), '00:00');
  assert.equal(formatCountdown(-10), '00:00');
  assert.equal(formatCountdown(3600), '01:00:00');
  assert.equal(formatCountdown(3665), '01:01:05');
});

test('computeRemainingSeconds uses deadline timestamps with clock offset and clamps at zero', () => {
  const base = 1_700_000_000_000;
  const expiresAt = base + 90_000; // 90 seconds from base
  assert.equal(computeRemainingSeconds(expiresAt, base), 90);
  assert.equal(computeRemainingSeconds(expiresAt, base + 89_500), 1);
  assert.equal(computeRemainingSeconds(expiresAt, base + 90_000), 0);
  assert.equal(computeRemainingSeconds(expiresAt, base + 95_000), 0);
  // Client clock is 5s behind server (clockOffsetMs = +5000) -> 85s left
  assert.equal(computeRemainingSeconds(expiresAt, base, 5000), 85);
});

test('getExamTimerPhase classifies normal, warning, critical, and expired states', () => {
  // 15-minute (900s) exam: warning <= 180s, critical <= 60s
  assert.equal(getExamTimerPhase(600, 900), 'normal');
  assert.equal(getExamTimerPhase(180, 900), 'warning');
  assert.equal(getExamTimerPhase(60, 900), 'critical');
  assert.equal(getExamTimerPhase(1, 900), 'critical');
  assert.equal(getExamTimerPhase(0, 900), 'expired');

  // 1-minute (60s) exam: warning <= 30s, critical <= 15s
  assert.equal(getExamTimerPhase(45, 60), 'normal');
  assert.equal(getExamTimerPhase(25, 60), 'warning');
  assert.equal(getExamTimerPhase(15, 60), 'critical');
  assert.equal(getExamTimerPhase(0, 60), 'expired');
});

test('getExamProgressPercent, calculateTimeSpentSeconds, and formatDurationLabel work accurately', () => {
  assert.equal(getExamProgressPercent(450, 900), 50);
  assert.equal(getExamProgressPercent(0, 900), 0);
  assert.equal(getExamProgressPercent(1000, 900), 100);

  const start = 1_700_000_000_000;
  assert.equal(calculateTimeSpentSeconds(start, start + 125_000, 900), 125);
  assert.equal(calculateTimeSpentSeconds(start, start + 1_200_000, 900), 900);
  assert.equal(calculateTimeSpentSeconds(start, start - 5_000, 900), 0);

  assert.equal(formatDurationLabel(45), '45s');
  assert.equal(formatDurationLabel(125), '2m 05s');
  assert.equal(formatDurationLabel(3900), '1h 05m');
});

test('resolveSubmissionRemarks distinguishes timer expiration from proctor violations', () => {
  assert.equal(
    resolveSubmissionRemarks({ submissionReason: 'time_expired', violationsCount: 0, passed: true }),
    'Auto-submitted when exam timer expired.'
  );
  assert.equal(
    resolveSubmissionRemarks({ submissionReason: 'time_expired', violationsCount: 1, passed: false }),
    'Auto-submitted when exam timer expired (1 proctor warning(s)).'
  );
  assert.equal(
    resolveSubmissionRemarks({ submissionReason: 'violation_limit', violationsCount: 3, passed: false }),
    'Auto-submitted after reaching 3 proctor violation(s).'
  );
  assert.equal(
    resolveSubmissionRemarks({ submissionReason: 'manual', violationsCount: 0, passed: true }),
    'Passed proctored assessment cleanly.'
  );
});
