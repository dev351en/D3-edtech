import crypto from 'node:crypto';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import type { Request, Response, Express, RequestHandler } from 'express';
import { getStore, saveStore } from './store.ts';

export interface DriveAsset {
  size: number;
  mime: string;
  ready: boolean;
  created: number;
}
export interface DriveState {
  folder: string;
  credential: string;
  assets: Record<string, DriveAsset>;
}
const states = new Map<string, { expiry: number; portal: string }>();
const limit = 1_000_000_000_000;
const folderName = 'D3V3NDRA Classes';
const scope = 'https://www.googleapis.com/auth/drive.file';
const api = 'https://www.googleapis.com/drive/v3/files';
const config = () => ({
  client_id: process.env.GOOGLE_DRIVE_CLIENT_ID || '',
  client_secret: process.env.GOOGLE_DRIVE_CLIENT_SECRET || '',
  redirect_uri: process.env.GOOGLE_DRIVE_REDIRECT_URI || '',
});
function secret() {
  if (!process.env.SESSION_SECRET)
    throw new Error('Configure SESSION_SECRET first.');
  return crypto
    .createHash('sha256')
    .update('drive:' + process.env.SESSION_SECRET)
    .digest();
}
function seal(value: string) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', secret(), iv);
  const data = Buffer.concat([cipher.update(value), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), data]).toString('base64url');
}
function unseal(value: string) {
  const bytes = Buffer.from(value, 'base64');
  const cipher = crypto.createDecipheriv(
    'aes-256-gcm',
    secret(),
    bytes.subarray(0, 12)
  );
  cipher.setAuthTag(bytes.subarray(12, 28));
  return Buffer.concat([
    cipher.update(bytes.subarray(28)),
    cipher.final(),
  ]).toString();
}
async function exchange(fields: Record<string, string>) {
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({ ...config(), ...fields }),
  });
  if (!response.ok)
    throw new Error(
      'Google authorization failed. Reconnect Drive from Materials.'
    );
  return (await response.json()) as {
    access_token: string;
    refresh_token?: string;
  };
}
function drive() {
  const state = getStore().drive;
  if (!state) throw new Error('Connect Google Drive first.');
  return state;
}
async function headers() {
  const credential = drive().credential;
  if (
    !access ||
    access.credential !== credential ||
    access.until <= Date.now()
  ) {
    const value = exchange({
      grant_type: 'refresh_token',
      refresh_token: unseal(credential),
    }).then((tokens) => tokens.access_token);
    access = { value, credential, until: Date.now() + 45 * 60000 };
    value.catch(() => {
      if (access?.value === value) access = undefined;
    });
  }
  return { Authorization: `Bearer ${await access.value}` };
}
let access:
  { credential: string; value: Promise<string>; until: number } | undefined;
export function availableAsset(id: unknown, mime?: string) {
  if (typeof id !== 'string') return;
  const asset = getStore().drive?.assets[id];
  if (asset?.ready && (!mime || asset.mime === mime)) return asset;
}
export async function trashDriveFile(id:string) {
  const response=await fetch(`${api}/${encodeURIComponent(id)}`,{method:'PATCH',headers:{...await headers(),'Content-Type':'application/json'},body:JSON.stringify({trashed:true})});
  if (!response.ok && response.status!==404) throw Error('Google Drive could not move this file to Trash. The library entry was kept.');
}
export async function streamDrive(id: string, req: Request, res: Response) {
  try {
    const response = await fetch(`${api}/${encodeURIComponent(id)}?alt=media`, {
      headers: {
        ...(await headers()),
        ...(req.headers.range ? { Range: req.headers.range } : {}),
      },
    });
    if (!response.ok || !response.body) {
      res.sendStatus(response.status);
      return;
    }
    res.status(response.status).set('Cache-Control', 'private, no-store');
    for (const key of [
      'content-type',
      'content-length',
      'content-range',
      'accept-ranges',
    ]) {
      const value = response.headers.get(key);
      if (value) res.set(key, value);
    }
    await pipeline(Readable.fromWeb(response.body as any), res);
  } catch {
    if (!res.headersSent)
      res.status(502).json({ error: 'Drive file unavailable.' });
  }
}
export function mediaTicket(id: string) {
  return seal(JSON.stringify({ id, exp: Date.now() + 4 * 3600000 }));
}
export function registerDrive(app: Express, admin: RequestHandler) {
  function route(
    fn: (req: Request, res: Response) => Promise<void>
  ): RequestHandler {
    return (req, res) => {
      void fn(req, res).catch((e) =>
        res.status(400).json({ error: e.message })
      );
    };
  }
  app.get('/api/admin/drive', admin, (_req, res) =>
    res.json({ connected: !!getStore().drive })
  );
  app.post(
    '/api/admin/drive/connect',
    admin,
    route(async (req, res) => {
      const { client_id, client_secret, redirect_uri } = config();
      if (!client_id || !client_secret || !redirect_uri)
        throw new Error(
          'Configure the Google Drive OAuth client ID, secret and redirect URI on the server.'
        );
      secret();
      const state = crypto.randomUUID();
      for (const [key, { expiry }] of states)
        if (expiry < Date.now()) states.delete(key);
      const apiOrigin = new URL(redirect_uri).origin;
      const allowed = new Set([
        apiOrigin,
        ...(process.env.FRONTEND_URL || '').split(',').map((s) => s.trim()),
      ]);
      const origin = req.headers.origin;
      states.set(state, {
        expiry: Date.now() + 600000,
        portal: origin && allowed.has(origin) ? origin : apiOrigin,
      });
      res.json({
        url:
          'https://accounts.google.com/o/oauth2/v2/auth?' +
          new URLSearchParams({
            client_id,
            redirect_uri,
            state,
            scope,
            response_type: 'code',
            access_type: 'offline',
            prompt: 'consent',
          }),
      });
    })
  );
  app.get(
    '/api/drive/callback',
    route(async (req, res) => {
      const state = String(req.query.state);
      const pending = states.get(state);
      states.delete(state);
      if (!pending || pending.expiry < Date.now())
        throw new Error('Authorization expired. Start again from Materials.');
      const tokens = await exchange({
        code: String(req.query.code),
        grant_type: 'authorization_code',
      });
      if (!tokens.refresh_token)
        throw new Error('Google did not grant offline access.');
      const authorization = { Authorization: `Bearer ${tokens.access_token}` };
      const previous = getStore().drive;
      let folder = previous?.folder;
      if (folder) {
        if (!(await fetch(`${api}/${folder}`, { headers: authorization })).ok)
          throw new Error(
            'Reconnect the Google account that owns the class folder.'
          );
      } else {
        const created = await fetch(api, {
          method: 'POST',
          headers: { ...authorization, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: folderName,
            mimeType: 'application/vnd.google-apps.folder',
          }),
        });
        if (!created.ok) throw new Error('Could not create class folder.');
        folder = (await created.json()).id;
      }
      getStore().drive = {
        folder: folder!,
        credential: seal(tokens.refresh_token),
        assets: previous?.assets || {},
      };
      saveStore();
      res.redirect(303, `${pending.portal}/?drive=connected`);
    })
  );
  app.post(
    '/api/admin/drive/uploads',
    admin,
    route(async (req, res) => {
      const { size, mime, name } = req.body;
      if (
        !Number.isSafeInteger(size) ||
        size < 1 ||
        !/^(application\/pdf|video\/[\w.+-]+|audio\/[\w.+-]+|image\/jpeg)$/.test(
          mime
        )
      )
        throw new Error('Select a PDF, audio or video file.');
      const authorization = await headers();
      // A Google resumable session expires after a week. Reconcile abandoned
      // reservations without removing any file that actually reached My Drive.
      const state = drive();
      for (const [key, asset] of Object.entries(state.assets)) {
        if (asset.ready || Date.now() - asset.created < 8 * 86400000) continue;
        const check = await fetch(`${api}/${key}?fields=size,trashed`, {
          headers: authorization,
        });
        if (check.status === 404) delete state.assets[key];
        else if (check.ok) {
          const meta = await check.json();
          if (meta.trashed) delete state.assets[key];
          else if (Number(meta.size) === asset.size) asset.ready = true;
        }
      }
      const ids = await fetch(`${api}/generateIds?count=1`, {
        headers: authorization,
      });
      if (!ids.ok) throw new Error('Drive cannot allocate a file.');
      const [id] = (await ids.json()).ids;
      if (
        Object.values(state.assets).reduce((sum, a) => sum + a.size, 0) + size >
        limit
      )
        throw new Error('1 TB library cap reached.');
      state.assets[id] = { size, mime, ready: false, created: Date.now() };
      saveStore();
      try {
        const response = await fetch(
          'https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable',
          {
            method: 'POST',
            headers: {
              ...authorization,
              'Content-Type': 'application/json',
              ...(req.headers.origin ? { Origin: req.headers.origin } : {}),
              'X-Upload-Content-Type': mime,
              'X-Upload-Content-Length': String(size),
            },
            body: JSON.stringify({
              id,
              name: String(name).slice(0, 250),
              mimeType: mime,
              parents: [state.folder],
            }),
          }
        );
        const url = response.headers.get('location');
        if (!response.ok || !url)
          throw new Error('Could not start a Drive upload.');
        res.json({ id, url });
      } catch (e) {
        delete state.assets[id];
        saveStore();
        throw e;
      }
    })
  );
  app.post(
    '/api/admin/drive/uploads/:id/finish',
    admin,
    route(async (req, res) => {
      const state = drive(),
        id = String(req.params.id),
        asset = state.assets[id];
      if (!asset) throw new Error('Unknown upload.');
      const r = await fetch(
        `${api}/${id}?fields=size,mimeType,parents,trashed`,
        { headers: await headers() }
      );
      if (!r.ok) throw new Error('Upload has not completed.');
      const meta = await r.json();
      if (
        meta.trashed ||
        Number(meta.size) !== asset.size ||
        meta.mimeType !== asset.mime ||
        !meta.parents?.includes(state.folder)
      )
        throw new Error('Uploaded file does not match reservation.');
      asset.ready = true;
      saveStore();
      res.json({ id });
    })
  );
  app.get('/api/drive/media/:ticket', async (req, res) => {
    try {
      const { id, exp } = JSON.parse(unseal(req.params.ticket));
      if (exp < Date.now() || !availableAsset(id)) {
        res.sendStatus(403);
        return;
      }
      await streamDrive(id, req, res);
    } catch {
      res.sendStatus(403);
    }
  });
}
