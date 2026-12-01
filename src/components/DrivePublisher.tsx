import { useEffect, useState, useRef, type FormEvent } from 'react';
import { apiRequest } from '../lib/api';
import { uploadDrive } from '../lib/driveUpload';
import { ncertChapters } from '../lib/ncertChapters';
import type { ClassGroup, SubjectItem, UserProfile } from '../types';

interface Page {
  blob: Blob;
  url: string;
}
async function readPaper(file: File) {
  const pdf = await import('pdfjs-dist');
  pdf.GlobalWorkerOptions.workerSrc = (
    await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
  ).default;
  const task = pdf.getDocument({ data: await file.arrayBuffer() });
  const doc = await task.promise;
  const pages: Page[] = [];
  try {
    if (doc.numPages < 3)
      throw new Error(
        'Include at least one question page and two final answer-key pages.',
      );
    let key = '';
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      if (i > doc.numPages - 2) {
        const text = await page.getTextContent();
        key +=
          ' ' +
          text.items.map((item) => ('str' in item ? item.str : '')).join(' ');
      } else {
        const canvas = document.createElement('canvas');
        const viewport = page.getViewport({
          scale: 1500 / page.getViewport({ scale: 1 }).width,
        });
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvas, viewport }).promise;
        const blob = await new Promise<Blob>((resolve, reject) =>
          canvas.toBlob(
            (b) => (b ? resolve(b) : reject(Error('Could not render page.'))),
            'image/jpeg',
            0.86,
          ),
        );
        pages.push({ blob, url: URL.createObjectURL(blob) });
        canvas.width = canvas.height = 0;
      }
      page.cleanup();
    }
    return {
      pages,
      key: [...key.matchAll(/\b(?:Q\s*)?(\d+)\s*[.)\]:=-]?\s*\(?([A-D])\b/gi)]
        .map((m) => `${m[1]} ${m[2].toUpperCase()}`)
        .join('\n'),
    };
  } catch (error) {
    pages.forEach((p) => URL.revokeObjectURL(p.url));
    throw error;
  } finally {
    await task.destroy();
  }
}
function parseKey(text: string, count: number) {
  const answers = new Map<number, number>();
  for (const row of text.trim().split(/[\n,;]+/)) {
    const m = row.trim().match(/^(\d+)\s*[.):=-]?\s*([A-D])$/i);
    if (!m) throw Error('Enter key entries as 1 A, 2 B, …');
    const n = Number(m[1]);
    if (n < 1 || n > count || answers.has(n))
      throw Error(`Duplicate or out-of-range question: ${n}.`);
    answers.set(n, 'ABCD'.indexOf(m[2].toUpperCase()));
  }
  return Array.from({ length: count }, (_, i) => {
    const answer = answers.get(i + 1);
    if (answer === undefined)
      throw Error(`Missing answer for question ${i + 1}.`);
    return answer;
  });
}
interface Props {
  token: string;
  classes: ClassGroup[];
  subjects: SubjectItem[];
  students: UserProfile[];
  refresh: () => Promise<void>;
  paper?: boolean;
}
export function DrivePublisher({
  token,
  classes,
  subjects,
  students,
  refresh,
  paper,
}: Props) {
  const [connected, setConnected] = useState(false),
    [message, setMessage] = useState('');
  const [classId, setClass] = useState(''),
    [subjectId, setSubject] = useState('');
  const [busy, setBusy] = useState(false),
    [file, setFile] = useState<File | null>(null);
  const [kind, setKind] = useState('application/pdf');
  const [pages, setPages] = useState<Page[]>([]),
    [key, setKey] = useState(''),
    [preview, setPreview] = useState(0);
  const uploaded = useRef(new WeakMap<Blob, string>());
  async function uploadOnce(
    blob: Blob,
    name: string,
    onProgress?: (n: number) => void,
  ) {
    const previous = uploaded.current.get(blob);
    if (previous) return previous;
    const id = await uploadDrive(blob, name, token, onProgress);
    uploaded.current.set(blob, id);
    return id;
  }
  useEffect(() => {
    apiRequest<{ connected: boolean }>('/api/admin/drive', { token })
      .then((r) => setConnected(r.connected))
      .catch((e) => setMessage(e.message));
  }, [token]);
  useEffect(
    () => () => pages.forEach((p) => URL.revokeObjectURL(p.url)),
    [pages],
  );
  const choices = ncertChapters(
    classes.find((c) => c.id === classId)?.grade || 0,
    subjects.find((s) => s.id === subjectId)?.name || '',
  );
  async function choose(f?: File) {
    setFile(f || null);
    setPages([]);
    setKey('');
    setPreview(0);
    setMessage('');
    if (!paper || !f) return;
    setBusy(true);
    try {
      const result = await readPaper(f);
      setPages(result.pages);
      setKey(result.key);
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function publish(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!file || busy) return;
    const form = e.currentTarget,
      fields = Object.fromEntries(new FormData(form));
    setBusy(true);
    try {
      const answers = paper ? parseKey(key, pages.length) : [];
      const opensAt = paper
        ? new Date(`${fields.start}:00+05:30`).toISOString()
        : undefined;
      const closesAt = paper
        ? new Date(`${fields.end}:00+05:30`).toISOString()
        : undefined;
      if (
        paper &&
        (!pages.length ||
          Date.parse(closesAt!) <= Math.max(Date.parse(opensAt!), Date.now()))
      )
        throw Error(
          'Choose a closing time after the opening time and in the future.',
        );
      const id = await uploadOnce(file, file.name, (n) =>
        setMessage(`Uploading ${n}%`),
      );
      if (paper) {
        const questions = [];
        for (const [i, page] of pages.entries()) {
          setMessage(`Uploading question ${i + 1} of ${pages.length}`);
          questions.push({
            imageAsset: await uploadOnce(
              page.blob,
              `${file.name} Q${i + 1}.jpg`,
            ),
            prompt: `Question ${i + 1}`,
            options: ['A', 'B', 'C', 'D'],
            marks: 2,
            correctIndex: answers[i],
          });
        }
        await apiRequest('/api/admin/tests', {
          method: 'POST',
          token,
          body: {
            ...fields,
            classId,
            subjectId,
            opensAt,
            closesAt,
            sourceAsset: id,
            questions,
          },
        });
      } else
        await apiRequest('/api/admin/drive/materials', {
          method: 'POST',
          token,
          body: { ...fields, classId, subjectId, driveId: id, name: file.name },
        });
      form.reset();
      setFile(null);
      setPages([]);
      setClass('');
      setSubject('');
      await refresh();
      setMessage(paper ? 'Test scheduled.' : 'Published to the library.');
    } catch (error) {
      setMessage((error as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const today = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
  return (
    <section className="space-y-3 rounded-xl border bg-card p-5">
      <h2 className="font-semibold">
        {paper ? 'Schedule a PDF test' : 'Google Drive library'}
      </h2>
      {!paper && (
        <p className="text-sm text-muted-foreground">
          Upload PDFs, videos, and podcasts to your private Google Drive. The 1
          TB limit is for the whole class library, not each file.
        </p>
      )}
      <button
        disabled={busy}
        className="text-primary underline"
        onClick={async () => {
          try {
            const { url } = await apiRequest<{ url: string }>(
              '/api/admin/drive/connect',
              { token, method: 'POST' },
            );
            location.assign(url);
          } catch (e) {
            setMessage((e as Error).message);
          }
        }}
      >
        {connected ? 'Reconnect Google Drive' : 'Connect Google Drive'}
      </button>
      {connected && (
        <form onSubmit={publish}>
          <fieldset
            disabled={busy}
            className="grid gap-3 [&_input]:block [&_select]:block [&_textarea]:block [&_select]:max-w-full [&_input]:max-w-full [&_input]:rounded [&_select]:rounded [&_textarea]:rounded [&_input]:border [&_select]:border [&_textarea]:border [&_input]:p-2 [&_select]:p-2 [&_textarea]:p-2"
          >
            <label>
              Title
              <input required name="title" maxLength={160} />
            </label>
            <label>
              Class
              <select
                aria-label="Class"
                required
                value={classId}
                onChange={(e) => {
                  setClass(e.target.value);
                  setSubject('');
                }}
              >
                <option value="">Choose class</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Subject
              <select
                aria-label="Subject"
                required
                value={subjectId}
                onChange={(e) => setSubject(e.target.value)}
              >
                <option value="">Choose subject</option>
                {subjects
                  .filter((s) => s.classId === classId)
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
              </select>
            </label>
            {!paper && (
              <>
                <label>
                  Audience
                  <select name="studentId" key={classId}>
                    <option value="">Entire class</option>
                    {students
                      .filter((s) => s.classId === classId)
                      .map((s) => (
                        <option value={s.id} key={s.id}>
                          {s.fullName}
                        </option>
                      ))}
                  </select>
                </label>
                <label>
                  Chapter
                  <select
                    key={subjectId}
                    name="chapter"
                    required={
                      choices.length > 0 &&
                      !!file &&
                      /^(video|audio)\//.test(file.type)
                    }
                  >
                    <option value="">General resource</option>
                    {choices.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Description (optional)
                  <textarea name="description" maxLength={2000} />
                </label>
                <label>
                  <input type="checkbox" name="downloadEnabled" /> Allow
                  downloads
                </label>
              </>
            )}
            {!paper && (
              <label>
                Upload type
                <select
                  value={kind}
                  onChange={(e) => {
                    setKind(e.target.value);
                    setFile(null);
                  }}
                >
                  <option value="application/pdf">PDF notes</option>
                  <option value="video/*">Video lesson</option>
                  <option value="audio/*">Podcast / audio</option>
                </select>
              </label>
            )}
            <label>
              {paper
                ? 'Combined question paper and key'
                : kind === 'audio/*'
                  ? 'Choose podcast or audio file'
                  : kind === 'video/*'
                    ? 'Choose video file'
                    : 'Choose PDF file'}
              <input
                required
                key={kind}
                type="file"
                accept={paper ? 'application/pdf' : kind}
                onChange={(e) => void choose(e.target.files?.[0])}
              />
            </label>
            {paper && (
              <>
                <details>
                  <summary>Worksheet creation prompt</summary>
                  <p>
                    Create one portrait page per question, numbered
                    consecutively. Include all diagrams and four labelled
                    choices A–D on that page. Use readable text and no cover or
                    blank pages. Append exactly two answer-key pages with one
                    numbered letter per question. Never indicate correct answers
                    on question pages.
                  </p>
                </details>
                <label>
                  Opens (IST)
                  <input
                    required
                    type="datetime-local"
                    name="start"
                    defaultValue={today + 'T09:00'}
                  />
                </label>
                <label>
                  Closes (IST)
                  <input
                    required
                    type="datetime-local"
                    name="end"
                    defaultValue={today + 'T17:00'}
                  />
                </label>
                <label>
                  Time per attempt (minutes)
                  <input
                    required
                    type="number"
                    min="1"
                    max="180"
                    name="durationMinutes"
                    defaultValue={60}
                  />
                </label>
                {pages.length > 0 && (
                  <>
                    <label>
                      Preview question
                      <select
                        value={preview}
                        onChange={(e) => setPreview(Number(e.target.value))}
                      >
                        {pages.map((_, i) => (
                          <option key={i} value={i}>
                            {i + 1}
                          </option>
                        ))}
                      </select>
                    </label>
                    <img
                      className="max-h-96 object-contain"
                      alt={`Question ${preview + 1}`}
                      src={pages[preview]?.url}
                    />
                    <label>
                      Confirm or correct the detected key
                      <textarea
                        required
                        rows={5}
                        value={key}
                        onChange={(e) => setKey(e.target.value)}
                      />
                    </label>
                  </>
                )}
              </>
            )}
            <button
              className="justify-self-start rounded bg-primary px-4 py-2 text-primary-foreground"
              disabled={paper && !pages.length}
            >
              {paper ? 'Confirm key and schedule' : 'Publish material'}
            </button>
          </fieldset>
        </form>
      )}
      <p role="status">{busy && !message ? 'Processing…' : message}</p>
    </section>
  );
}
