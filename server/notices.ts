import { sendNotification } from 'web-push';
import type { Express, RequestHandler } from 'express';
import type { AnnouncementItem } from '../src/types.ts';
import { getStore, newId, saveStore } from './store.ts';

function vapid() {
  const publicKey = process.env.VAPID_PUBLIC_KEY,
    privateKey = process.env.VAPID_PRIVATE_KEY,
    subject = process.env.VAPID_SUBJECT;
  return publicKey && privateKey && subject
    ? { publicKey, privateKey, subject }
    : undefined;
}
export function registerNotices(app: Express, student: RequestHandler) {
  app.get('/api/student/push', student, (_req, res) =>
    res.json({ key: vapid()?.publicKey })
  );
  app.post('/api/student/push', student, (req, res) => {
    const { endpoint, keys } = req.body;
    let url: URL;
    try {
      url = new URL(endpoint);
    } catch {
      res.sendStatus(400);
      return;
    }
    if (
      !vapid() ||
      url.origin !== 'https://fcm.googleapis.com' ||
      !keys?.p256dh ||
      !keys?.auth
    ) {
      res.status(400).json({ error: 'Android Chrome push is unavailable.' });
      return;
    }
    (getStore().pushDevices ??= {})[endpoint] = {
      studentId: (req as any).session.userId,
      subscription: { endpoint, keys },
    };
    saveStore();
    res.json({ ok: true });
  });
}
export function addNotice(
  title: string,
  body: string,
  studentId: string | null,
  classId: string | null,
  destination: AnnouncementItem['destination'],
  itemId: string,
  id = newId('notice')
) {
  const store = getStore();
  if (store.announcements.some((a) => a.id === id)) return;
  store.announcements.unshift({
    id,
    title,
    body,
    studentId,
    classId,
    destination,
    itemId,
    createdAt: new Date().toISOString(),
    priority: 'normal',
    pinned: false,
  });
  const vapidDetails = vapid();
  if (!vapidDetails) return;
  for (const device of Object.values(store.pushDevices || {})) {
    if (
      studentId
        ? device.studentId !== studentId
        : !store.users.some(
            (u) => u.id === device.studentId && u.classId === classId
          )
    )
      continue;
    void sendNotification(
      device.subscription,
      JSON.stringify({
        title: 'D3V3NDRA Classes',
          body: `${title}. Open your student inbox for details.`,
        id,
        destination,
        itemId,
      }),
      { vapidDetails }
    ).catch((err) => {
      if (
        (err.statusCode === 410 || err.statusCode === 404) &&
        store.pushDevices
      ) {
        delete store.pushDevices[device.subscription.endpoint];
        saveStore();
      }
    });
  }
}
export function runCalendar() {
  const store = getStore();
  let dirty = false;
  for (const t of store.tests) {
    if (
      !t.sourceAsset ||
      !t.closesAt ||
      t.archived ||
      Date.parse(t.closesAt) > Date.now()
    )
      continue;
    store.materials.unshift({
      id: newId('past'),
      classId: t.classId,
      studentId: null,
      subjectId: t.subjectId,
      title: t.title,
      description: 'Completed paper and answer key',
      category: 'past',
      driveId: t.sourceAsset,
      fileName: t.title + '.pdf',
      fileType: 'pdf',
      downloadEnabled: true,
      uploadedVia: 'web',
      createdAt: t.closesAt,
    });
    t.archived = true;
    dirty = true;
  }
  const tomorrow = new Date(Date.now() + 86400000 + 19800000)
    .toISOString()
    .slice(0, 10);
  for (const inv of store.invoices) {
    const id = `due-${inv.id}-${tomorrow}`;
    if (
      inv.status !== 'due' ||
      inv.dueDate !== tomorrow ||
      store.announcements.some((a) => a.id === id)
    )
      continue;
    addNotice(
      'Fee due tomorrow',
      `${inv.title} is due on ${tomorrow}.`,
      inv.studentId,
      null,
      'fees',
      inv.id,
      id
    );
    dirty = true;
  }
  if (dirty) saveStore();
}
