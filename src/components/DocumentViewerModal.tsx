import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Alert, Button, Card, Modal, Skeleton, Space, Tag, Typography } from 'antd';
import {
  DownloadOutlined,
  FilePdfOutlined,
  LockOutlined,
  PlaySquareOutlined,
  SafetyCertificateOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
  FullscreenOutlined,
  FullscreenExitOutlined,
} from '@ant-design/icons';
import { apiUrl, apiRequest, fetchAuthorizedBlob } from '../lib/api';
import { formatShortDate } from '../lib/portalLogic';
import type { MaterialItem } from '../types';

const { Text, Title } = Typography;

interface PdfPreviewPayload {
  id: string;
  title: string;
  description: string;
  fileName: string;
  sizeBytes: number;
  downloadEnabled: boolean;
  lines: string[];
}

interface DocumentViewerModalProps {
  material: MaterialItem | null;
  token: string;
  role: 'student' | 'admin';
  onClose: () => void;
}

export const DocumentViewerModal: React.FC<DocumentViewerModalProps> = ({
  material,
  token,
  role,
  onClose,
}) => {
  const [preview, setPreview] = useState<PdfPreviewPayload | null>(null);
  const [nativeBlobUrl, setNativeBlobUrl] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'reader' | 'native' | 'video'>('reader');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [pdfScale, setPdfScale] = useState(1);
  const videoRef = useRef<HTMLVideoElement>(null);
  const pdfIframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (!material) return;
    let active = true;
    setViewMode(material.fileType === 'video' ? 'video' : 'reader');
    setPreview(null);
    setNativeBlobUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setPdfScale(1);

    if (role === 'student') {
      apiRequest(`/api/student/materials/${material.id}/view`, {
        method: 'POST',
        token,
        body: { downloaded: false },
      }).catch(() => {});
    }

    if (material.fileType === 'video' || material.fileType==='audio') {
      setError(null);
      setLoading(true);
      (material.driveId ? apiRequest<{ticket:string}>(`/api/materials/${material.id}/file?ticket=1`,{token}).then(r=>apiUrl(`/api/drive/media/${r.ticket}`)) : fetchAuthorizedBlob(`/api/materials/${material.id}/file`, token).then(blob=>URL.createObjectURL(blob)))
        .then(url => { if (active) setNativeBlobUrl(url);else URL.revokeObjectURL(url); })
        .catch(err => { if (active) setError(err.message || 'Unable to load video.'); })
        .finally(() => { if (active) setLoading(false); });
    }
    if (material.fileType === 'pdf') {
      setLoading(true);
      setError(null);
      Promise.all([
        apiRequest<PdfPreviewPayload>(`/api/materials/${material.id}/preview`, { token }),
        fetchAuthorizedBlob(`/api/materials/${material.id}/file`, token),
      ]).then(([data, blob]) => {
          if (!active) return;
          setPreview(data);
          setNativeBlobUrl(URL.createObjectURL(blob));
        })
        .catch((err) => {
          if (!active) return;
          setError(err instanceof Error ? err.message : 'Unable to load PDF preview.');
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }

    return () => {
      active = false;
    };
  }, [material, token, role]);

  useEffect(() => {
    return () => {
      if (nativeBlobUrl) URL.revokeObjectURL(nativeBlobUrl);
    };
  }, [nativeBlobUrl]);

  // PDF zoom handlers
  const zoomIn = useCallback(() => setPdfScale((s) => Math.min(s + 0.25, 3)), []);
  const zoomOut = useCallback(() => setPdfScale((s) => Math.max(s - 0.25, 0.5)), []);
  const zoomReset = useCallback(() => setPdfScale(1), []);
  const zoomFitWidth = useCallback(() => {
    if (pdfIframeRef.current) {
      const containerWidth = pdfIframeRef.current.parentElement?.clientWidth || 800;
      const pdfWidth = 800; // approximate
      setPdfScale(Math.min(containerWidth / pdfWidth, 2));
    }
  }, []);

  const canDownload = Boolean(material && (role === 'admin' || material.downloadEnabled));

  const openNativeEmbed = async () => {
    if (!material || !canDownload) return;
    if (nativeBlobUrl) {
      setViewMode('native');
      setPdfScale(1);
      return;
    }
    setLoading(true);
    try {
      const blob = await fetchAuthorizedBlob(`/api/materials/${material.id}/file`, token);
      const url = URL.createObjectURL(blob);
      setNativeBlobUrl(url);
      setViewMode('native');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not open native embed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!material || !canDownload) return;
    setDownloading(true);
    try {
      const blob = await fetchAuthorizedBlob(
        `/api/materials/${material.id}/file?download=1`,
        token
      );
      if (role === 'student') {
        await apiRequest(`/api/student/materials/${material.id}/view`, {
          method: 'POST',
          token,
          body: { downloaded: true },
        }).catch(() => {});
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const ext = material.fileType === 'video' ? '.mp4' : '.pdf';
      a.download = material.fileName || `${material.title.replace(/\s+/g, '_')}${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Download failed.');
    } finally {
      setDownloading(false);
    }
  };

  const handleVideoError = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const target = e.currentTarget;
    setError(`Video playback failed: ${target.error?.message || 'Unknown error'}`);
  };

  // Keyboard shortcuts for video
  useEffect(() => {
    if (material?.fileType !== 'video') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!videoRef.current) return;
      const video = videoRef.current;
      switch (e.key) {
        case ' ':
        case 'k':
          e.preventDefault();
          video.paused ? video.play() : video.pause();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          video.currentTime = Math.max(0, video.currentTime - 10);
          break;
        case 'ArrowRight':
          e.preventDefault();
          video.currentTime = Math.min(video.duration, video.currentTime + 10);
          break;
        case 'ArrowUp':
          e.preventDefault();
          video.volume = Math.min(1, video.volume + 0.1);
          break;
        case 'ArrowDown':
          e.preventDefault();
          video.volume = Math.max(0, video.volume - 0.1);
          break;
        case 'f':
          e.preventDefault();
          if (video.requestFullscreen) video.requestFullscreen();
          break;
        case 'm':
          video.muted = !video.muted;
          break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [material?.fileType]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Modal
      open={Boolean(material)}
      onCancel={onClose}
      width={960}
      centered
      destroyOnHidden
      title={
        material ? (
          <div className="flex flex-col gap-1 pe-6">
            <Space size={8}>
              {material.fileType === 'pdf' ? (
                <FilePdfOutlined className="text-[var(--primary)]" />
              ) : (
                <PlaySquareOutlined className="text-[var(--primary)]" />
              )}
              <span className="font-semibold text-foreground">{material.title}</span>
            </Space>
            <Text type="secondary" className="text-xs font-normal">
              {material.subjectName || 'Study Resource'} · {material.className || 'Class'} ·{' '}
              {formatShortDate(material.createdAt)}
            </Text>
          </div>
        ) : null
      }
      footer={
        material ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              {material.fileType === 'pdf' && !canDownload && (
                <Tag icon={<LockOutlined />} color="warning" className="m-0">
                  Protected View-Only
                </Tag>
              )}
            </div>
            <Space>
              <Button onClick={onClose}>Close</Button>
              {material.fileType === 'pdf' && canDownload && (
                <>
                  <Button
                    onClick={() =>
                      viewMode === 'reader' ? openNativeEmbed() : setViewMode('reader')
                    }
                  >
                    {viewMode === 'reader' ? 'Raw PDF Frame' : 'Clean Reader'}
                  </Button>
                  <Button
                    type="primary"
                    icon={<DownloadOutlined />}
                    loading={downloading}
                    onClick={handleDownload}
                  >
                    Download PDF
                  </Button>
                </>
              )}
              {material.fileType === 'video' && canDownload && (
                <>
                  <Button
                    type="primary"
                    icon={<DownloadOutlined />}
                    loading={downloading}
                    onClick={handleDownload}
                  >
                    Download Video
                  </Button>
                </>
              )}
            </Space>
          </div>
        ) : null
      }
    >
      {material && (
        <div
          className={`pt-2 ${!canDownload ? 'exam-protected' : ''}`}
          onContextMenu={!canDownload ? (e) => e.preventDefault() : undefined}
        >
          {material.fileType === 'pdf' ? (
            <div className="flex flex-col gap-4">
              {loading && <Skeleton active paragraph={{ rows: 6 }} />}

              {error && !loading && <Alert type="error" showIcon title={error} />}

              {/* PDF Toolbar */}
              {!loading && !error && (
                <div className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-lg bg-muted/50 border border-border">
                  <div className="flex items-center gap-2">
                    <SafetyCertificateOutlined className="text-primary" />
                    <Text strong className="text-xs text-primary">
                      D3V3NDRA Official PDF Study Document
                    </Text>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      size="small"
                      type="default"
                      icon={<ZoomOutOutlined />}
                      onClick={zoomOut}
                      disabled={pdfScale <= 0.5}
                      aria-label="Zoom out"
                    />
                    <span className="px-2 text-sm font-mono tabular-nums text-foreground">
                      {Math.round(pdfScale * 100)}%
                    </span>
                    <Button
                      size="small"
                      type="default"
                      icon={<ZoomInOutlined />}
                      onClick={zoomIn}
                      disabled={pdfScale >= 3}
                      aria-label="Zoom in"
                    />
                    <Button
                      size="small"
                      type="default"
                      onClick={zoomReset}
                      aria-label="Reset zoom"
                    >
                      100%
                    </Button>
                    <Button
                      size="small"
                      type="default"
                      onClick={zoomFitWidth}
                      aria-label="Fit width"
                    >
                      Fit Width
                    </Button>
                  </div>
                </div>
              )}

              {/* Native PDF embed (iframe) - "Raw PDF Frame" */}
              {!loading && !error && viewMode === 'native' && nativeBlobUrl && (
                <div className="h-[65vh] w-full overflow-hidden rounded-lg border border-border">
                  <iframe
                    ref={pdfIframeRef}
                    title={material.title}
                    src={nativeBlobUrl}
                    className="size-full border-0"
                    style={{ transform: `scale(${pdfScale})`, transformOrigin: 'top center', width: `${100 / pdfScale}%` }}
                  />
                </div>
              )}

              {/* Clean Reader mode - shows original PDF pages via iframe with branding overlay */}
              {!loading && !error && viewMode === 'reader' && nativeBlobUrl && (
                <div className="h-[65vh] w-full overflow-hidden rounded-lg border border-border relative">
                  <iframe
                    ref={pdfIframeRef}
                    title={material.title}
                    src={nativeBlobUrl}
                    className="size-full border-0"
                    style={{ transform: `scale(${pdfScale})`, transformOrigin: 'top center', width: `${100 / pdfScale}%` }}
                  />
                  {/* D3V3NDRA branding overlay at bottom */}
                  <div className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-background/95 via-background/80 to-transparent flex items-center justify-between px-4 pointer-events-none dark:from-background/95 dark:via-background/80">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground pointer-events-auto">
                      <FilePdfOutlined className="text-primary" size={12} />
                      <span className="font-medium text-foreground">D3V3NDRA Classes</span>
                      <span className="text-muted-foreground/50">|</span>
                      <span>{material.className || 'Class'} · {material.subjectName || 'Subject'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{material.fileName || 'PDF Document'}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Preview card (extracted text) - kept for reference but not primary view */}
              {!loading && !error && viewMode === 'reader' && preview && (
                <Card
                  size="small"
                  className="border-border bg-card"
                  title={
                    <Space size={8}>
                      <SafetyCertificateOutlined className="text-primary" />
                      <Text strong className="text-xs">
                        Extracted Text Preview (for search/reference)
                      </Text>
                    </Space>
                  }
                  extra={
                    <Text type="secondary" className="font-mono text-xs tabular-nums">
                      {(preview.sizeBytes / 1024).toFixed(1)} KB
                    </Text>
                  }
                >
                  <div className="flex flex-col gap-3">
                    <div>
                      <Title level={5} className="!mb-1 !text-foreground">
                        {preview.title}
                      </Title>
                      {preview.description && (
                        <Text type="secondary" className="text-sm">
                          {preview.description}
                        </Text>
                      )}
                    </div>

                    {preview.lines.length > 0 ? (
                      <div className="flex flex-col gap-2 rounded-lg border border-border bg-card p-5 text-sm leading-relaxed text-foreground max-h-[300px] overflow-y-auto">
                        {preview.lines.map((line, i) => (
                          <p
                            key={i}
                            className={
                              i === 0
                                ? 'm-0 text-xs font-semibold tracking-wide text-primary'
                                : i === 1
                                  ? 'm-0 pt-1 text-base font-bold text-foreground'
                                  : 'm-0 text-sm text-foreground'
                            }
                          >
                            {line}
                          </p>
                        ))}
                      </div>
                    ) : (
                      <Alert
                        type="info"
                        showIcon
                        title={preview.fileName}
                        description={
                          canDownload
                            ? 'This PDF uses graphical or scanned pages. Use the viewer above or Download PDF to inspect the full document.'
                            : 'View-only protection is active for this graphical document.'
                        }
                      />
                    )}
                  </div>
                </Card>
              )}
            </div>
          ) : material.fileType==='audio' ? (<div>{error || (loading?'Loading podcast...':<audio aria-label={material.title} controls src={nativeBlobUrl || undefined}/>)}</div>) : material.fileType === 'video' ? (
            <div className="flex flex-col gap-4">
              {error && <Alert type="error" showIcon title={error} />}

              <div className="aspect-video w-full overflow-hidden rounded-lg border border-border bg-background relative">
                <video
                  ref={videoRef}
                  src={nativeBlobUrl ?? undefined}
                  playsInline
                  controls
                  controlsList="nodownload"
                  onError={handleVideoError}
                  className="size-full"
                />
                {/* D3V3NDRA branding overlay on video */}
                <div className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-background/90 via-background/60 to-transparent flex items-center justify-between px-4 pointer-events-none">
                  <div className="flex items-center gap-2 text-xs text-foreground/90 pointer-events-auto">
                    <PlaySquareOutlined className="text-primary" size={12} />
                    <span className="font-medium">D3V3NDRA Classes</span>
                    <span className="text-muted-foreground/40">|</span>
                    <span>{material.className || 'Class'} · {material.subjectName || 'Subject'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground/70">
                    <span>{material.fileName || 'Video Lesson'}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg bg-muted/50 border border-border">
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span>Playback speed:</span>
                  <select
                    defaultValue="1"
                    onChange={(e) => { if (videoRef.current) videoRef.current.playbackRate = parseFloat(e.target.value); }}
                    className="px-2 py-1 text-sm border border-border rounded bg-background"
                  >
                    <option value="0.5">0.5×</option>
                    <option value="0.75">0.75×</option>
                    <option value="1" selected>1× (Normal)</option>
                    <option value="1.25">1.25×</option>
                    <option value="1.5">1.5×</option>
                    <option value="2">2×</option>
                  </select>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <Text type="secondary" className="text-xs">
                    Keyboard: Space/K=Play/Pause • ←/→=Seek 10s • ↑/↓=Volume • F=Fullscreen • M=Mute
                  </Text>
                </div>
              </div>

              {material.description && (
                <Text type="secondary" className="text-sm">
                  {material.description}
                </Text>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="aspect-video w-full overflow-hidden rounded-lg border border-border bg-background relative">
                <iframe
                  title={material.title}
                  src={material.externalUrl}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="size-full border-0"
                />
                {/* D3V3NDRA branding overlay on external video */}
                <div className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-background/90 via-background/60 to-transparent flex items-center justify-between px-4 pointer-events-none">
                  <div className="flex items-center gap-2 text-xs text-foreground/90 pointer-events-auto">
                    <PlaySquareOutlined className="text-primary" size={12} />
                    <span className="font-medium">D3V3NDRA Classes</span>
                    <span className="text-muted-foreground/40">|</span>
                    <span>{material.className || 'Class'} · {material.subjectName || 'Subject'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground/70">
                    <span>External Video (YouTube/embed)</span>
                  </div>
                </div>
              </div>
              {material.description && (
                <Text type="secondary" className="text-sm">
                  {material.description}
                </Text>
              )}
              <Alert
                type="info"
                showIcon
                title="External video"
                description="Playback speed and download controls are not available for external embeds. Open the video on YouTube for those options."
              />
            </div>
          )}
        </div>
      )}
    </Modal>
  );
};
