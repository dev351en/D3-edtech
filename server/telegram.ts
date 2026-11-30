/**
 * Telegram Bot API client for the server.
 *
 * All HTTP calls funnel through `callTelegram` so timeouts, error reporting and
 * log entries behave the same everywhere. Nothing here throws into a request
 * handler: a Telegram outage must never fail an enquiry or a payment.
 */

import fs from 'node:fs';
import path from 'node:path';
import { getStore, newId, saveStore } from './store.ts';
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

/** Sends plain text (no parse_mode) so message content can never break markup. */
export async function sendTelegramMessage(
  chatId: string,
  text: string
): Promise<TelegramCallResult<unknown>> {
  const target = String(chatId || '').trim();
  const body = String(text || '').trim();
  if (!target || !body) {
    return { ok: false, description: 'Telegram chat id and message text are required.' };
  }
  return callTelegram('sendMessage', {
    chat_id: target,
    text: body.slice(0, 4000),
    disable_web_page_preview: true,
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
    allowed_updates: ['message'],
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
  | { ok: true; storedName: string; bytes: number }
  | { ok: false; description: string };

/**
 * Downloads a document the teacher sent to the bot and stores it in the uploads
 * directory under a sanitized name. Telegram only serves files up to 20 MB.
 */
export async function downloadTelegramFile(
  fileId: string,
  originalName: string,
  uploadsDir: string
): Promise<TelegramDownloadResult> {
  const token = telegramBotToken();
  if (!token) return { ok: false, description: 'TELEGRAM_BOT_TOKEN is not set on the server.' };

  const fileResponse = await callTelegram<{ file_path?: string; file_size?: number }>('getFile', {
    file_id: fileId,
  });
  if (!fileResponse.ok) return { ok: false, description: fileResponse.description };

  const filePath = fileResponse.result?.file_path;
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

    const storedName = `${Date.now()}-${sanitizeTelegramFileName(originalName)}`;
    const destination = path.resolve(uploadsDir, storedName);
    if (!destination.startsWith(uploadsDir + path.sep)) {
      return { ok: false, description: 'Refused to write the file outside the uploads folder.' };
    }
    fs.writeFileSync(destination, buffer);
    return { ok: true, storedName, bytes: buffer.length };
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
