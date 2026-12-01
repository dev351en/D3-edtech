import { apiRequest } from './api';

export async function uploadDrive(
  file: Blob,
  name: string,
  token: string,
  onProgress?: (percent: number) => void
) {
  const { url, id } = await apiRequest<{ url: string; id: string }>(
    '/api/admin/drive/uploads',
    { method: 'POST', token, body: { name, size: file.size, mime: file.type } }
  );
  let offset = 0,
    failures = 0;
  while (offset < file.size) {
    const end = Math.min(file.size, offset + 8 * 1024 * 1024);
    try {
      const result = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Range': `bytes ${offset}-${end - 1}/${file.size}` },
        body: file.slice(offset, end),
      });
      if (result.status !== 308 && !result.ok)
        throw new Error('Drive rejected this upload.');
      offset = end;
      failures = 0;
    } catch (error) {
      if (++failures > 3) throw error;
      if (!navigator.onLine)
        await new Promise<void>((resolve) =>
          window.addEventListener('online', () => resolve(), { once: true })
        );
      const check = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Range': `bytes */${file.size}` },
      });
      if (check.ok) offset = file.size;
      else if (check.status === 308)
        offset = Number(check.headers.get('range')?.split('-')[1] ?? -1) + 1;
      else throw error;
    }
    onProgress?.(Math.floor((100 * offset) / file.size));
  }
  await apiRequest(`/api/admin/drive/uploads/${id}/finish`, {
    token,
    method: 'POST',
  });
  return id;
}
