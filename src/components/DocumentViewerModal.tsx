import React, { useEffect, useState } from 'react';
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
  const [viewMode, setViewMode] = useState<'reader' | 'native'>('reader');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!material) return;
    let active = true;
    setViewMode('reader');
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
      setError(err instanceof Error ? err.message : 'Could not open native PDF embed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!material || !canDownload || material.fileType !== 'pdf') return;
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
      a.download = material.fileName || `${material.title.replace(/\s+/g, '_')}.pdf`;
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

  return (
    <Modal
      open={Boolean(material)}
      onCancel={onClose}
      width={860}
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
