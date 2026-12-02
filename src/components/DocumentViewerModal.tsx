import { useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { apiRequest, apiUrl, fetchAuthorizedBlob } from '../lib/api';
import type { MaterialItem } from '../types';
import { ChevronLeft, ChevronRight, Download, Maximize, Minimize, Scan, X, ZoomIn, ZoomOut } from 'lucide-react';

const viewerControl = 'inline-flex size-11 shrink-0 items-center justify-center rounded-md hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-40';

interface Props {
  material: MaterialItem | null;
  token: string;
  role: 'student' | 'admin';
  onClose: () => void;
}

function PdfReader({ url }: { url: string }) {
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [page, setPage] = useState(1),
    [zoom, setZoom] = useState(1),
    [width, setWidth] = useState(0);
  const [error, setError] = useState('');
  const viewport = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = viewport.current!;
    const observer = new ResizeObserver(() => setWidth(element.clientWidth));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    let active = true;
    let task:
      ReturnType<(typeof import('pdfjs-dist'))['getDocument']> | undefined;
    (async () => {
      const pdf = await import('pdfjs-dist');
      pdf.GlobalWorkerOptions.workerSrc = (
        await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
      ).default;
      if (!active) return;
      task = pdf.getDocument({ url });
      const document = await task.promise;
      if (active) setDoc(document);
    })().catch((e) => {
      if (active) setError(e.message);
    });
    return () => {
      active = false;
      void task?.destroy();
    };
  }, [url]);
  useEffect(() => {
    if (!doc || !width || !canvas.current) return;
    let active = true;
    let render: import('pdfjs-dist').RenderTask | undefined;
    (async () => {
      const pdfPage = await doc.getPage(page);
      if (!active) return;
      const base = pdfPage.getViewport({ scale: 1 });
      const view = pdfPage.getViewport({
        scale: (Math.max(1, width - 24) * zoom) / base.width,
      });
      const ratio = Math.min(
        window.devicePixelRatio || 1,
        2,
        Math.sqrt(12000000 / (view.width * view.height)),
      );
      const el = canvas.current!;
      el.width = Math.ceil(view.width * ratio);
      el.height = Math.ceil(view.height * ratio);
      el.style.width = `${view.width}px`;
      el.style.height = `${view.height}px`;
      render = pdfPage.render({
        canvas: el,
        viewport: view,
        transform: [ratio, 0, 0, ratio, 0, 0],
      });
      await render.promise;
    })().catch((e) => {
      if (active) setError(e.message);
    });
    return () => {
      active = false;
      render?.cancel();
    };
  }, [doc, width, page, zoom]);
  return (
    <>
      <nav
        aria-label="PDF controls"
        className="flex flex-wrap items-center justify-center gap-1 border-b py-1"
      >
        <button type="button" className={viewerControl} aria-label="Previous page" title="Previous page" disabled={page <= 1} onClick={() => setPage(page - 1)}>
          <ChevronLeft size={20} aria-hidden="true" />
        </button>
        <span className="text-sm tabular-nums" aria-live="polite" aria-label={`Page ${page} of ${doc?.numPages ?? 'unknown'}`}>
          {page} / {doc?.numPages ?? '…'}
        </span>
        <button
          type="button"
          className={viewerControl}
          aria-label="Next page"
          title="Next page"
          disabled={!doc || page >= doc.numPages}
          onClick={() => setPage(page + 1)}
        >
          <ChevronRight size={20} aria-hidden="true" />
        </button>
        <button
          type="button"
          className={viewerControl}
          aria-label="Zoom out"
          title="Zoom out"
          disabled={zoom <= 0.5}
          onClick={() => setZoom(zoom - 0.25)}
        >
          <ZoomOut size={19} aria-hidden="true" />
        </button>
        <button type="button" className={viewerControl} aria-label="Fit to width" title="Fit to width" onClick={() => setZoom(1)}>
          <Scan size={19} aria-hidden="true" />
        </button>
        <button
          type="button"
          className={viewerControl}
          aria-label="Zoom in"
          title="Zoom in"
          disabled={zoom >= 3}
          onClick={() => setZoom(zoom + 0.25)}
        >
          <ZoomIn size={19} aria-hidden="true" />
        </button>
      </nav>
      <div
        ref={viewport}
        className="min-h-0 flex-1 overflow-auto bg-muted p-2"
        tabIndex={0}
        aria-label="PDF page"
      >
        {error ? (
          <p role="alert">{error}</p>
        ) : (
          <>
            {!doc && 'Opening PDF…'}
            <canvas
              ref={canvas}
              className="mx-auto block max-w-none bg-white"
              aria-label={`Page ${page}`}
            />
          </>
        )}
      </div>
    </>
  );
}

function Viewer({
  material,
  token,
  role,
  onClose,
}: Props & { material: MaterialItem }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [url, setUrl] = useState(''),
    [error, setError] = useState(''),
    [full, setFull] = useState(false);
  const file = `/api/materials/${material.id}/file`;
  useEffect(() => {
    const d = dialog.current!;
    d.showModal();
    const change = () => setFull(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', change);
    return () => {
      document.removeEventListener('fullscreenchange', change);
      d.close();
    };
  }, []);
  useEffect(() => {
    let active = true,
      objectUrl = '';
    if (role === 'student')
      void apiRequest(`/api/student/materials/${material.id}/view`, {
        token,
        method: 'POST',
        body: { downloaded: false },
      }).catch(() => {});
    if (material.fileType !== 'video_link')
      (async () => {
        if (material.driveId) {
          const r = await apiRequest<{ ticket: string }>(`${file}?ticket=1`, {
            token,
          });
          if (active) setUrl(apiUrl(`/api/drive/media/${r.ticket}`));
        } else {
          const blob = await fetchAuthorizedBlob(file, token);
          if (active) {
            objectUrl = URL.createObjectURL(blob);
            setUrl(objectUrl);
          }
        }
      })().catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [material, token, file, role]);
  async function download() {
    try {
      const blob = await fetchAuthorizedBlob(`${file}?download=1`, token);
      const href = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = href;
      a.download = material.fileName || material.title;
      a.click();
      setTimeout(() => URL.revokeObjectURL(href), 30000);
      if (role === 'student')
        await apiRequest(`/api/student/materials/${material.id}/view`, {
          method: 'POST',
          token,
          body: { downloaded: true },
        });
    } catch (e) {
      setError((e as Error).message);
    }
  }
  return (
    <dialog
      ref={dialog}
      aria-label={material.title}
      onCancel={onClose}
      className="m-auto max-h-none max-w-none overflow-hidden rounded-lg bg-background p-0 text-foreground backdrop:bg-black/70"
      style={{
        width: full ? '100vw' : 'min(96vw, 1050px)',
        height: full ? '100dvh' : '90dvh',
      }}
    >
      <div className="flex h-full flex-col bg-background text-foreground">
        <header className="flex items-center gap-1 border-b px-3 py-1">
          <strong className="min-w-0 flex-1 truncate">{material.title}</strong>
          {(role === 'admin' || material.downloadEnabled) &&
            material.fileType !== 'video_link' && (
              <button type="button" className={viewerControl} aria-label="Download" title="Download" onClick={download}>
                <Download size={19} aria-hidden="true" />
              </button>
            )}
          <button
            type="button"
            className={viewerControl}
            aria-label={full ? 'Exit full screen' : 'Full screen'}
            title={full ? 'Exit full screen' : 'Full screen'}
            onClick={async () => {
              if (document.fullscreenElement) await document.exitFullscreen();
              else if (full) setFull(false);
              else
                try {
                  await dialog.current!.firstElementChild!.requestFullscreen();
                } catch {
                  setFull(true);
                }
            }}
          >
            {full ? <Minimize size={19} aria-hidden="true" /> : <Maximize size={19} aria-hidden="true" />}
          </button>
          <button type="button" className={viewerControl} aria-label="Close viewer" title="Close viewer" onClick={onClose}>
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        {error ? (
          <p role="alert" className="p-4">
            {error}
          </p>
        ) : material.fileType === 'video_link' ? (
          <div className="m-auto p-4">
            This lesson is hosted externally.{' '}
            <a
              className="underline"
              href={material.externalUrl
                ?.replace(
                  /youtube\.com\/embed\/([^?]+).*/,
                  'youtube.com/watch?v=$1',
                )
                .replace('player.vimeo.com/video/', 'vimeo.com/')}
              target="_blank"
              rel="noreferrer"
            >
              Open original video
            </a>
          </div>
        ) : !url ? (
          <p className="m-auto">Opening file…</p>
        ) : material.fileType === 'pdf' ? (
          <PdfReader url={url} />
        ) : material.fileType === 'audio' ? (
          <audio
            controls
            className="m-auto w-4/5"
            src={url}
            onError={() =>
              setError('This browser could not play the audio file.')
            }
          />
        ) : (
          <video
            controls
            playsInline
            preload="metadata"
            className="min-h-0 w-full flex-1 bg-black object-contain"
            src={url}
            onError={() =>
              setError('This browser could not play the video file.')
            }
          />
        )}
      </div>
    </dialog>
  );
}
export function DocumentViewerModal(props: Props) {
  return props.material ? (
    <Viewer key={props.material.id} {...props} material={props.material} />
  ) : null;
}
