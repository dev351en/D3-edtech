/**
 * Pure helpers for the Telegram integration.
 *
 * Everything here is free of Node and browser APIs so the server, the admin
 * console and the test suite can share exactly one implementation. The actual
 * HTTP calls live in `server/telegram.ts`.
 */

import { TUITION_TYPE_OPTIONS } from './instituteContent';
import type { EnquiryRecord } from '../types';

/** Telegram Bot API refuses `getFile` downloads above 20 MB. */
export const TELEGRAM_MAX_FILE_BYTES = 20 * 1024 * 1024;

/** Telegram rejects webhook URLs that are not HTTPS (localhost excepted). */
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

export function formatIndianDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'unknown time';
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

export function formatInr(amount: number): string {
  const rounded = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `₹${new Intl.NumberFormat('en-IN').format(rounded)}`;
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function truncateText(value: string, max: number): string {
  const text = String(value ?? '').trim();
  if (text.length <= max) return text;
  return `${text.slice(0, Math.max(0, max - 1)).trimEnd()}…`;
}

function tuitionTypeLabel(value: string): string {
  return TUITION_TYPE_OPTIONS.find((option) => option.value === value)?.label ?? value;
}

/**
 * Admin alert for a public admission enquiry. Only fields the visitor actually
 * submitted are included — nothing is inferred or invented.
 */
export function formatEnquiryNotification(enquiry: EnquiryRecord): string {
  const lines = ['New admission enquiry', '', `Student: ${enquiry.studentName}`];
  if (enquiry.guardianName) lines.push(`Guardian: ${enquiry.guardianName}`);
  lines.push(`Contact: ${enquiry.contactNumber}`);
  lines.push(`Class: ${enquiry.studentClass}`);
  lines.push(`Subject: ${enquiry.subject}`);
  if (enquiry.tuitionType) lines.push(`Format: ${tuitionTypeLabel(enquiry.tuitionType)}`);
  lines.push(`Goal: ${enquiry.academicGoal}`);
  if (enquiry.message) lines.push(`Note: ${truncateText(enquiry.message, 280)}`);
  lines.push('', `Reference: ${enquiry.id}`);
  lines.push(`Received: ${formatIndianDateTime(enquiry.createdAt)} IST`);
  return lines.join('\n');
}

export interface TelegramPaymentSummary {
  studentName: string;
  className?: string;
  invoiceTitle: string;
  billingPeriod?: string;
  amountInr: number;
  utrReference: string;
  invoiceCode: string;
  paymentNote?: string | null;
  submittedAt: string;
}

/** Admin alert for a student's UPI payment proof, so verification is not missed. */
export function formatPaymentNotification(payment: TelegramPaymentSummary): string {
  const who = payment.className
    ? `${payment.studentName} (${payment.className})`
    : payment.studentName;
  const lines = [
    'Fee payment submitted — verify',
    '',
    `Student: ${who}`,
    `Invoice: ${payment.invoiceTitle}`,
  ];
  if (payment.billingPeriod) lines.push(`Period: ${payment.billingPeriod}`);
  lines.push(`Amount: ${formatInr(payment.amountInr)}`);
  lines.push(`UTR: ${payment.utrReference}`);
  if (payment.paymentNote) lines.push(`Student note: ${truncateText(payment.paymentNote, 200)}`);
  lines.push('', `Reference: ${payment.invoiceCode}`);
  lines.push(`Submitted: ${formatIndianDateTime(payment.submittedAt)} IST`);
  return lines.join('\n');
}

export function formatTelegramHelpMessage(): string {
  return [
    'D3V3NDRA teacher bot',
    '',
    'Send a PDF note and I will ask for its class, subject and title, then publish it to the portal.',
    '',
    'Reply format:',
    'Class: Class 10',
    'Subject: Mathematics',
    'Title: Chapter 4 Notes',
    'Downloads: yes',
    '',
    'Commands: /help, /status',
  ].join('\n');
}

/**
 * Makes an uploaded file name safe to store on disk: no directories, no
 * control characters, no unicode look-alikes, and a bounded length.
 */
export function sanitizeTelegramFileName(raw: string, fallback = 'telegram-note.pdf'): string {
  const base = String(raw ?? '')
    .split(/[\\/]/)
    .pop() ?? '';
  const extensionMatch = base.match(/\.([A-Za-z0-9]{1,8})$/);
  const extension = extensionMatch ? `.${extensionMatch[1].toLowerCase()}` : '';
  const stem = (extension ? base.slice(0, -extension.length) : base)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9._-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^[.\-_]+|[.\-_]+$/g, '')
    .slice(0, 80);
  if (!stem) return fallback;
  return `${stem}${extension}`;
}

export interface WebhookUrlCandidate {
  /** Raw configured value, e.g. process.env.APP_URL */
  value?: string | null;
  /** Where the value came from, used in the human-readable reason. */
  source: string;
}

export interface WebhookUrlResolution {
  url: string | null;
  /** Why no URL could be produced. Null when `url` is set. */
  reason: string | null;
  source: string | null;
}

/**
 * Picks the first usable public base URL and appends the webhook path.
 *
 * Telegram only accepts HTTPS (localhost is allowed so the flow can be tested
 * locally), so an `http://` production URL is reported rather than silently
 * registered and rejected.
 */
export function resolveTelegramWebhookUrl(
  candidates: WebhookUrlCandidate[],
  webhookPath = '/api/telegram/webhook'
): WebhookUrlResolution {
  let firstProblem: { reason: string; source: string } | null = null;

  for (const candidate of candidates) {
    const value = String(candidate.value ?? '').trim();
    if (!value) continue;

    if (!/^https?:\/\//i.test(value)) {
      firstProblem ??= {
        reason: `${candidate.source} must start with https:// (got "${value}").`,
        source: candidate.source,
      };
      continue;
    }

    let parsed: URL;
    try {
      parsed = new URL(value);
    } catch {
      firstProblem ??= { reason: `${candidate.source} is not a valid URL.`, source: candidate.source };
      continue;
    }

    if (parsed.protocol !== 'https:' && !LOCAL_HOSTS.has(parsed.hostname)) {
      firstProblem ??= {
        reason: `Telegram requires an HTTPS webhook URL, but ${candidate.source} is http://${parsed.host}.`,
        source: candidate.source,
      };
      continue;
    }

    let basePath = parsed.pathname.replace(/\/+$/, '');
    // Accept a pasted full webhook URL as well as a bare origin.
    if (basePath.endsWith(webhookPath)) basePath = basePath.slice(0, -webhookPath.length);
    return {
      url: `${parsed.origin}${basePath}${webhookPath}`,
      reason: null,
      source: candidate.source,
    };
  }

  return {
    url: null,
    reason:
      firstProblem?.reason ??
      'Set APP_URL to this server\'s public HTTPS URL, then register the webhook again.',
    source: firstProblem?.source ?? null,
  };
}
