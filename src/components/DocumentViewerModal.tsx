import React, { useEffect, useRef, useState } from 'react';
import { Alert, Button, Card, Modal, Skeleton, Space, Tag, Typography } from 'antd';
import {
  DownloadOutlined,
  FilePdfOutlined,
  LockOutlined,
  PlaySquareOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import { apiRequest, fetchAuthorizedBlob } from '../lib/api';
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
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!material) return;
    let active = true;
    setViewMode(material.fileType === 'video' ? 'video' : 'reader');
    setPreview(null);
    setNativeBlobUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });

    if (role === 'student') {
      apiRequest(`/api/student/materials/${material.id}/view`, {
        method: 'POST',
        token,
        body: { downloaded: false },
      }).catch(() => {});
    }

    if (material.fileType === 'pdf') {
      setLoading(true);
      setError(null);
      apiRequest<PdfPreviewPayload>(`/api/materials/${material.id}/preview`, { token })
        .then((data) => {
          if (!active) return;
          setPreview(data);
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

  const canDownload = Boolean(material && (role === 'admin' || material.downloadEnabled));

  const openNativeEmbed = async () => {
    if (!material || !canDownload) return;
    if (nativeBlobUrl) {
      setViewMode('native');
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

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Modal
      open={Boolean(material)}
      onCancel={onClose}
      width={900}
      centered
      destroyOnHidden
      title={
        material ? (
          <div className="flex flex-col gap-1 pe-6">
            <Space size={8}>
              {material.fileType === 'pdf' ? (
                <FilePdfOutlined className="text-[#1677ff]" />
              ) : (
                <PlaySquareOutlined className="text-[#1677ff]" />
              )}
              <span className="font-semibold text-[#141e2e]">{material.title}</span>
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

              {!loading && !error && viewMode === 'native' && nativeBlobUrl && (
                <div className="h-[60vh] w-full overflow-hidden rounded-lg border border-[#e6ebf2]">
                  <iframe
                    title={material.title}
                    src={nativeBlobUrl}
                    className="size-full border-0"
                  />
                </div>
              )}

              {!loading && !error && viewMode === 'reader' && preview && (
                <Card
                  size="small"
                  className="border-[#e6ebf2] bg-[#fafbfd]"
                  title={
                    <Space size={8}>
                      <SafetyCertificateOutlined className="text-[#1677ff]" />
                      <Text strong className="text-xs">
                        D3V3NDRA Official PDF Study Document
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
                      <Title level={5} className="!mb-1 !text-[#141e2e]">
                        {preview.title}
                      </Title>
                      {preview.description && (
                        <Text type="secondary" className="text-sm">
                          {preview.description}
                        </Text>
                      )}
                    </div>

                    {preview.lines.length > 0 ? (
                      <div className="flex flex-col gap-2 rounded-lg border border-[#e6ebf2] bg-white p-5 text-sm leading-relaxed text-[#141e2e]">
                        {preview.lines.map((line, i) => (
                          <p
                            key={i}
                            className={
                              i === 0
                                ? 'm-0 text-xs font-semibold tracking-wide text-[#1677ff]'
                                : i === 1
                                  ? 'm-0 pt-1 text-base font-bold text-[#141e2e]'
                                  : 'm-0 text-sm text-[#141e2e]'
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
                            ? 'This PDF uses graphical or scanned pages. Use Download PDF or Raw PDF Frame below to inspect the full document.'
                            : 'View-only protection is active for this graphical document.'
                        }
                      />
                    )}
                  </div>
                </Card>
              )}
            </div>
          ) : material.fileType === 'video' ? (
            <div className="flex flex-col gap-4">
              {error && <Alert type="error" showIcon title={error} />}

              <div className="aspect-video w-full overflow-hidden rounded-lg border border-[#e6ebf2] bg-black">
                <video
                  ref={videoRef}
                  src={`${apiUrl(`/api/materials/${material.id}/file`)}`}
                  controls
                  controlsList="nodownload noplaybackrate nofullscreen"
                  onError={handleVideoError}
                  className="size-full"
                />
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
                <div className="flex items-center gap-2">
                  <Text type="secondary" className="text-xs">
                    Press 'f' for fullscreen, arrow keys to seek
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
              <div className="aspect-video w-full overflow-hidden rounded-lg border border-[#e6ebf2] bg-black">
                <iframe
                  title={material.title}
                  src={material.externalUrl}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="size-full border-0"
                />
              </div>
              {material.description && (
                <Text type="secondary" className="text-sm">
                  {material.description}
                </Text>
              )}
            </div>
          )}
        </div>
      )}
    </Modal>
  );
};

// Helper to get API URL (same as in api.ts)
function apiUrl(path: string): string {
  const RAW_API_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.trim() ?? '';
  const API_BASE = RAW_API_BASE.replace(/\/+$/, '');
  if (!API_BASE) return path;
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`;
}