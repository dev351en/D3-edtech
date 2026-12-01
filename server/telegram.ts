/**
 * Telegram Bot API client for the server.
 *
 * All HTTP calls funnel through `callTelegram` so timeouts, error reporting and
 * log entries behave the same everywhere. Nothing here throws into a request
 * handler: a Telegram outage must never fail an enquiry or a payment.
 */

import fs from 'node:fs';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { getStore, newId, saveStore, UPLOADS_DIR } from './store.ts';
import {
  sanitizeTelegramFileName,
  TELEGRAM_MAX_FILE_BYTES,
  formatFileSize,
} from '../src/lib/telegram.ts';
import type { TelegramLogEntry } from '../src/types.ts';

const DEFAULT_API_BASE = 'https://api.telegram.org';
const REQUEST_TIMEOUT_MS = 12_000;
const DOWNLOAD_TIMEOUT_MS = 45_000;
const LOG_LIMIT = 60;

export function telegramBotToken(): string {
  return (process.env.TELEGRAM_BOT_TOKEN || '').trim();
}

/** Overridable so the integration can be exercised against a local fake API. */
export function telegramApiBase(): string {
  return ((process.env.TELEGRAM_API_BASE || '').trim() || DEFAULT_API_BASE).replace(/\/+$/, '');
}

export function telegramAdminChatId(): string {
  return (process.env.TELEGRAM_ADMIN_CHAT_ID || '').trim();
}

export function isTelegramConfigured(): boolean {
  return Boolean(telegramBotToken() && telegramAdminChatId());
}

export function isTelegramSecretConfigured(): boolean {
  return Boolean((process.env.TELEGRAM_WEBHOOK_SECRET || '').trim());
}

export function logTelegramEvent(entry: {
  chatId?: string;
  action: string;
  fileName?: string;
  status: TelegramLogEntry['status'];
  summary: string;
}): void {
  try {
    const store = getStore();
    store.telegramLogs.unshift({
      id: newId('tg'),
      chatId: entry.chatId || 'system',
      action: entry.action,
      fileName: entry.fileName || '-',
      status: entry.status,
      summary: entry.summary,
      createdAt: new Date().toISOString(),
    });
    if (store.telegramLogs.length > LOG_LIMIT) {
      store.telegramLogs.length = LOG_LIMIT;
    }
    saveStore();
  } catch (error) {
    // Logging must never break the caller.
    console.error('[telegram] could not record event:', error);
  }
}

export type TelegramCallResult<T> =
  | { ok: true; result: T | null }
  | { ok: false; description: string };

interface TelegramEnvelope<T> {
  ok?: boolean;
  result?: T;
  description?: string;
}

async function callTelegram<T>(
  method: string,
  payload: Record<string, unknown> = {},
  timeoutMs: number = REQUEST_TIMEOUT_MS
): Promise<TelegramCallResult<T>> {
  const token = telegramBotToken();
  if (!token) {
    return { ok: false, description: 'TELEGRAM_BOT_TOKEN is not set on the server.' };
  }

  try {
    const response = await fetch(`${telegramApiBase()}/bot${token}/${method}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(timeoutMs),
    });
    const data = (await response.json().catch(() => null)) as TelegramEnvelope<T> | null;
    if (!response.ok || !data?.ok) {
      const description = data?.description || `Telegram returned HTTP ${response.status}.`;
      logTelegramEvent({
        action: `Telegram ${method} failed`,
        status: 'failed',
        summary: description,
      });
      return { ok: false, description };
    }
    return { ok: true, result: data.result ?? null };
  } catch (error) {
    const description =
      error instanceof Error && error.name === 'TimeoutError'
        ? `Telegram did not answer ${method} in time.`
        : error instanceof Error
          ? error.message
          : 'Telegram request failed.';
    logTelegramEvent({ action: `Telegram ${method} failed`, status: 'failed', summary: description });
    return { ok: false, description };
  }
}

/** Telegram Bot API reply_markup — supports inline_keyboard, force_reply, etc. */
export interface TelegramReplyMarkup {
  inline_keyboard?: Array<Array<{ text: string; callback_data: string }>>;
  force_reply?: boolean;
  input_field_placeholder?: string;
  selective?: boolean;
  resize_keyboard?: boolean;
  one_time_keyboard?: boolean;
}

/** Sends plain text with optional inline keyboard / force_reply. */
export async function sendTelegramMessage(
  chatId: string,
  text: string,
  replyMarkup?: TelegramReplyMarkup
): Promise<TelegramCallResult<unknown>> {
  const target = String(chatId || '').trim();
  const body = String(text || '').trim();
  if (!target || !body) {
    return { ok: false, description: 'Telegram chat id and message text are required.' };
  }
  const payload: Record<string, unknown> = {
    chat_id: target,
    text: body.slice(0, 4000),
    disable_web_page_preview: true,
  };
  if (replyMarkup) payload.reply_markup = replyMarkup;
  return callTelegram('sendMessage', payload);
}

/** Edits an existing message (text + keyboard). */
export async function editTelegramMessage(
  chatId: string,
  messageId: number,
  text: string,
  replyMarkup?: TelegramReplyMarkup
): Promise<TelegramCallResult<unknown>> {
  const target = String(chatId || '').trim();
  const body = String(text || '').trim();
  if (!target || !body || !messageId) {
    return { ok: false, description: 'chat_id, message_id, and text are required.' };
  }
  const payload: Record<string, unknown> = {
    chat_id: target,
    message_id: messageId,
    text: body.slice(0, 4000),
  };
  if (replyMarkup) payload.reply_markup = replyMarkup;
  return callTelegram('editMessageText', payload);
}

/** Answers a callback query (button press). */
export async function answerCallbackQuery(
  callbackQueryId: string,
  text?: string,
  showAlert = false
): Promise<TelegramCallResult<unknown>> {
  if (!callbackQueryId) {
    return { ok: false, description: 'callback_query_id is required.' };
  }
  return callTelegram('answerCallbackQuery', {
    callback_query_id: callbackQueryId,
    text: text?.slice(0, 200),
    show_alert: showAlert,
  });
}

/** Alerts the configured admin chat. Silently no-ops when Telegram is not set up. */
export async function notifyTelegramAdmin(text: string): Promise<boolean> {
  const chatId = telegramAdminChatId();
  if (!chatId || !telegramBotToken()) return false;
  const result = await sendTelegramMessage(chatId, text);
  return result.ok;
}

export interface TelegramBotInfo {
  id: number;
  username: string | null;
  firstName: string | null;
}

let botInfoCache: { value: TelegramBotInfo | null; at: number } | null = null;

export async function getTelegramBotInfo(force = false): Promise<TelegramBotInfo | null> {
  if (!telegramBotToken()) return null;
  const now = Date.now();
  if (!force && botInfoCache && now - botInfoCache.at < 10 * 60_000) {
    return botInfoCache.value;
  }
  const response = await callTelegram<{ id: number; username?: string; first_name?: string }>('getMe');
  const value = response.ok && response.result
    ? {
        id: response.result.id,
        username: response.result.username ?? null,
        firstName: response.result.first_name ?? null,
      }
    : null;
  botInfoCache = { value, at: now };
  return value;
}

export interface TelegramWebhookInfo {
  url: string;
  pendingUpdateCount: number;
  lastErrorAt: string | null;
  lastErrorMessage: string | null;
}

export async function getTelegramWebhookInfo(): Promise<TelegramWebhookInfo | null> {
  const response = await callTelegram<{
    url?: string;
    pending_update_count?: number;
    last_error_date?: number;
    last_error_message?: string;
  }>('getWebhookInfo');
  if (!response.ok) return null;
  const info = response.result;
  if (!info) return null;
  return {
    url: info.url || '',
    pendingUpdateCount: info.pending_update_count ?? 0,
    lastErrorAt: info.last_error_date
      ? new Date(info.last_error_date * 1000).toISOString()
      : null,
    lastErrorMessage: info.last_error_message ?? null,
  };
}

export async function registerTelegramWebhook(
  url: string
): Promise<TelegramCallResult<unknown>> {
  const payload: Record<string, unknown> = {
    url,
    allowed_updates: ['message', 'callback_query'],
    drop_pending_updates: false,
  };
  const secret = (process.env.TELEGRAM_WEBHOOK_SECRET || '').trim();
  if (secret) payload.secret_token = secret;
  const response = await callTelegram('setWebhook', payload);
  if (response.ok) {
    logTelegramEvent({
      action: 'Webhook registered',
      status: 'sent',
      summary: `Telegram will deliver messages to ${url}`,
    });
  }
  return response;
}

export async function removeTelegramWebhook(): Promise<TelegramCallResult<unknown>> {
  const response = await callTelegram('deleteWebhook', { drop_pending_updates: false });
  if (response.ok) {
    logTelegramEvent({
      action: 'Webhook removed',
      status: 'sent',
      summary: 'Telegram will stop delivering messages until a webhook is registered again.',
    });
  }
  return response;
}

export type TelegramDownloadResult =
  | { ok: true; storedName: string; bytes: number; mimeType: string }
  | { ok: false; description: string };

/**
 * Downloads a file (document, video, video_note) from Telegram and stores it.
 */
export async function downloadTelegramFile(
  fileId: string,
  originalName: string,
  uploadsDir: string,
  expectedMimeType?: string
): Promise<TelegramDownloadResult> {
  const token = telegramBotToken();
  if (!token) return { ok: false, description: 'TELEGRAM_BOT_TOKEN is not set on the server.' };

  const fileResponse = await callTelegram<{ file_path?: string; file_size?: number; mime_type?: string }>('getFile', {
    file_id: fileId,
  });
  if (!fileResponse.ok) return { ok: false, description: fileResponse.description };

  const filePath = fileResponse.result?.file_path;
  const mimeType = fileResponse.result?.mime_type || expectedMimeType || '';
  if (!filePath) {
    return { ok: false, description: 'Telegram did not return a download path for that file.' };
  }

  const declaredSize = fileResponse.result?.file_size ?? 0;
  if (declaredSize > TELEGRAM_MAX_FILE_BYTES) {
    return {
      ok: false,
      description: `That file is ${formatFileSize(declaredSize)}; the bot can only download files up to ${formatFileSize(TELEGRAM_MAX_FILE_BYTES)}.`,
    };
  }

  try {
    const response = await fetch(`${telegramApiBase()}/file/bot${token}/${filePath}`, {
      signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS),
    });
    if (!response.ok) {
      return {
        ok: false,
        description: `Telegram file download failed with HTTP ${response.status}.`,
      };
    }
    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.length === 0) {
      return { ok: false, description: 'Telegram returned an empty file.' };
    }
    if (buffer.length > TELEGRAM_MAX_FILE_BYTES) {
      return {
        ok: false,
        description: `That file is ${formatFileSize(buffer.length)}; the bot can only download files up to ${formatFileSize(TELEGRAM_MAX_FILE_BYTES)}.`,
      };
    }

    const storedName = `${randomUUID()}-${sanitizeTelegramFileName(originalName)}`;
    const destination = path.resolve(uploadsDir, storedName);
    if (!destination.startsWith(uploadsDir + path.sep)) {
      return { ok: false, description: 'Refused to write the file outside the uploads folder.' };
    }
    fs.writeFileSync(destination, buffer);
    return { ok: true, storedName, bytes: buffer.length, mimeType };
  } catch (error) {
    return {
      ok: false,
      description:
        error instanceof Error && error.name === 'TimeoutError'
          ? 'Downloading the file from Telegram timed out.'
          : error instanceof Error
            ? error.message
            : 'Downloading the file from Telegram failed.',
    };
  }
}

/** Inline keyboard builders for the upload flow */
const pendingPdfReads = new Map<string, Promise<boolean>>();

export function restoreTelegramPdf(fileId: string, destination: string): Promise<boolean> {
  const pending = pendingPdfReads.get(destination);
  if (pending) return pending;
  const restore = (async () => {
    const dir = path.dirname(destination);
    const file = await downloadTelegramFile(fileId, 'cache.pdf', dir, 'application/pdf');
    if (!file.ok) return false;
    const temporary = path.join(dir, file.storedName);
    try {
      await fs.promises.rename(temporary, destination);
      return true;
    } finally {
      await fs.promises.rm(temporary, { force: true });
    }
  })().catch(() => false).finally(() => pendingPdfReads.delete(destination));
  pendingPdfReads.set(destination, restore);
  return restore;
}

export const TelegramKeyboards = {
  classSelection(classes: Array<{ id: string; name: string }>) {
    const rows = classes.map((c) => [{
      text: c.name,
      callback_data: `class:${c.id}`,
    }]);
    // Add cancel row
    rows.push([{ text: '❌ Cancel', callback_data: 'cancel' }]);
    return { inline_keyboard: rows };
  },

  subjectSelection(subjects: Array<{ id: string; name: string }>) {
    const rows = subjects.map((s) => [{
      text: s.name,
      callback_data: `subject:${s.id}`,
    }]);
    rows.push([{ text: '⬅ Back', callback_data: 'back:class' }, { text: '❌ Cancel', callback_data: 'cancel' }]);
    return { inline_keyboard: rows };
  },

  titleInput() {
    return {
      inline_keyboard: [
        [{ text: '⬅ Back', callback_data: 'back:subject' }, { text: '❌ Cancel', callback_data: 'cancel' }],
      ],
      force_reply: true,
      input_field_placeholder: 'Enter a title for this resource...',
    };
  },

  downloadsToggle() {
    return {
      inline_keyboard: [
        [
          { text: '✅ Downloads Enabled', callback_data: 'downloads:true' },
          { text: '🔒 Downloads Disabled', callback_data: 'downloads:false' },
        ],
        [{ text: '⬅ Back', callback_data: 'back:title' }, { text: '❌ Cancel', callback_data: 'cancel' }],
      ],
    };
  },

  confirmPublish() {
    return {
      inline_keyboard: [
        [
          { text: '🚀 Publish Now', callback_data: 'publish:confirm' },
          { text: '✏️ Edit', callback_data: 'back:downloads' },
        ],
        [{ text: '❌ Cancel', callback_data: 'cancel' }],
      ],
    };
  },

  help() {
    return {
      inline_keyboard: [
        [{ text: '📤 Upload PDF', callback_data: 'help:pdf' }],
        [{ text: '🎬 Upload Video', callback_data: 'help:video' }],
        [{ text: '📊 Status', callback_data: 'status' }],
      ],
    };
  },
};

/** Session state for the inline keyboard flow */
export interface TelegramSessionState {
  step: 'idle' | 'awaiting_class' | 'awaiting_subject' | 'awaiting_title' | 'awaiting_downloads' | 'awaiting_confirm';
  fileId?: string;
  fileName?: string;
  fileType?: 'pdf' | 'video';
  mimeType?: string;
  classId?: string;
  className?: string;
  subjectId?: string;
  subjectName?: string;
  title?: string;
  downloadsEnabled?: boolean;
  messageId?: number; // The message with the inline keyboard
  updatedAt: string;
}
