import React, { useState } from 'react';
import { Alert, Button, Card, Form, Input, Space, Tag, Typography } from 'antd';
import {
  ArrowRightOutlined,
  BarChartOutlined,
  BookOutlined,
  CheckCircleOutlined,
  LockOutlined,
  QrcodeOutlined,
  SafetyCertificateOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { apiRequest } from '../../lib/api';
import type { PortalStatus, UserProfile } from '../../types';
import { SectionHeading } from './LandingPrimitives';

const { Text } = Typography;

const PORTAL_MODULES = [
  {
    icon: BookOutlined,
    title: 'Curriculum Library',
    detail: 'Structured chapter PDFs, formula sheets, and recorded video lessons by batch.',
  },
  {
    icon: SafetyCertificateOutlined,
    title: 'Proctored Assessments',
    detail: 'Timed anti-copy online exams with live countdown auto-submit and instant grading.',
  },
  {
    icon: BarChartOutlined,
    title: 'Performance Analytics',
    detail: 'Historical score trends, cohort percentile rank, and prioritized focus topics.',
  },
  {
    icon: QrcodeOutlined,
    title: 'Tuition & UPI Ledger',
    detail: 'Dedicated UPI QR codes per invoice with UTR verification and digital receipts.',
  },
];

interface LandingPortalAccessProps {
  status: PortalStatus | null;
  onAuthenticated: (token: string, user: UserProfile) => void;
  onRefreshStatus: () => void;
}

export const LandingPortalAccess: React.FC<LandingPortalAccessProps> = ({
  status,
  onAuthenticated,
  onRefreshStatus,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setError(null);

    if (!email.trim() || !password) {
      setError('Enter your student ID/email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{ token: string; user: UserProfile }>('/api/auth/login', {
        method: 'POST',
        body: { email: email.trim(), password },
      });
      onAuthenticated(res.token, res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const quickFillStudent = (studentEmail: string) => {
    setEmail(studentEmail);
    setPassword('student123');
    setError(null);
  };

  return (
    <section
      id="portal-access"
      className="scroll-mt-24 border-b border-border bg-background py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_0.95fr] lg:items-start">
          <div className="flex flex-col gap-5">
            <SectionHeading
              eyebrow="Student & administrator portal"
              title="Already enrolled? Step into your workspace"
              description="Every learner receives a secure portal with the curriculum library, proctored assessments, performance analytics, and a verified UPI fee ledger."
            />

            <div className="grid gap-3 sm:grid-cols-2">
              {PORTAL_MODULES.map((mod) => {
                const Icon = mod.icon;
                return (
                  <div
                    key={mod.title}
                    className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 shadow-sm"
                  >
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="text-base" />
                    </div>
                    <div className="min-w-0">
                      <Text strong className="block !text-[13.5px] text-foreground">
                        {mod.title}
                      </Text>
                      <p className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">
                        {mod.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <Space size="middle" wrap className="text-xs text-muted-foreground">
              <Space size={6}>
                <CheckCircleOutlined className="text-success" />
                <span>Structured batches</span>
              </Space>
              <Space size={6}>
                <CheckCircleOutlined className="text-success" />
                <span>Server-graded timed exams</span>
              </Space>
              <Space size={6}>
                <CheckCircleOutlined className="text-success" />
                <span>Verified UPI receipts</span>
              </Space>
            </Space>
          </div>

          <Card
            className="border-border shadow-sm"
            style={{ background: 'var(--card)' }}
          >
            <div className="p-5 sm:p-6">
              <div className="mb-5">
                <h3 className="m-0 font-heading text-lg font-bold text-foreground">
                  Sign in to your workspace
                </h3>
                <Text type="secondary" className="mt-1 block text-sm">
                  Enter the learner ID or email and password issued by D3V3NDRA Classes.
                </Text>
              </div>

              <Form layout="vertical" onFinish={handleSubmit} requiredMark={false}>
                <Form.Item label="Student ID or email" className="mb-4">
                  <Input
                    id="login-email"
                    size="large"
                    prefix={<UserOutlined className="text-muted-foreground" />}
                    type="text"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. DSMG7@12 or student email"
                    aria-label="Student ID or email"
                  />
                </Form.Item>

                <Form.Item label="Password" className="mb-4">
                  <Input.Password
                    id="login-password"
                    size="large"
                    prefix={<LockOutlined className="text-muted-foreground" />}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    aria-label="Password"
                  />
                </Form.Item>

                {error && <Alert type="error" showIcon title={error} className="mb-4" />}

                <Button
                  type="primary"
                  htmlType="submit"
                  size="large"
                  block
                  loading={submitting}
                  icon={<ArrowRightOutlined />}
                  iconPlacement="end"
                >
                  Sign in
                </Button>
              </Form>

              {/*
                Public preview. The server only ever publishes the non-personal
                demo account here — no real student's name, class or fees.
              */}
              {status?.previewStudents && status.previewStudents.length > 0 && (
                <div className="flex flex-col gap-2 border-t border-border pt-4">
                  <Text type="secondary" className="text-xs">
                    Try the portal with the demo account · Password:{' '}
                    <Text code className="text-xs">
                      student123
                    </Text>
                  </Text>
                  <div className="flex flex-col overflow-hidden rounded-lg border border-border">
                    {status.previewStudents.map((stu) => (
                      <button
                        key={stu.email}
                        type="button"
                        onClick={() => quickFillStudent(stu.email)}
                        className="flex w-full cursor-pointer items-center justify-between gap-3 bg-card px-3.5 py-2.5 text-left transition-colors duration-[var(--dur-fast)] ease-[var(--ease-smooth)] hover:bg-muted"
                      >
                        <div className="min-w-0">
                          <Text strong className="block truncate !text-xs text-foreground">
                            {stu.fullName}
                          </Text>
                          <Text type="secondary" className="block truncate text-xs">
                            {stu.email} · {stu.className}
                          </Text>
                        </div>
                        <Tag color="blue" className="m-0 font-mono">
                          Demo
                        </Tag>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
};