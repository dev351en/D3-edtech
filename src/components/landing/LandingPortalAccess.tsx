import React, { useState } from 'react';
import { Alert, Button, Form, Input, Tag, Typography } from 'antd';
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
    <section id="portal-access" className="bg-muted/40 py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:items-start lg:gap-12">
          <div className="flex flex-col gap-6">
            <SectionHeading
              eyebrow="Student & administrator portal"
              title="Already enrolled? Step into your workspace"
              description="Every learner receives a secure portal with the curriculum library, proctored assessments, performance analytics, and a verified UPI fee ledger."
            />

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {PORTAL_MODULES.map((mod) => {
                const Icon = mod.icon;
                return (
                  <div
                    key={mod.title}
                    className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 shadow-sm"
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="text-[15px]" />
                    </span>
                    <div className="min-w-0">
                      <Text strong className="block !text-[13px] text-foreground">
                        {mod.title}
                      </Text>
                      <p className="m-0 mt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">
                        {mod.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <ul className="m-0 flex list-none flex-wrap gap-x-5 gap-y-2 p-0">
              {['Structured batches', 'Server-graded timed exams', 'Verified UPI receipts'].map(
                (item) => (
                  <li key={item} className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground">
                    <CheckCircleOutlined className="text-success" />
                    {item}
                  </li>
                )
              )}
            </ul>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
            <div>
              <h3 className="m-0 font-heading text-[16px] font-bold text-foreground">
                Sign in to your workspace
              </h3>
              <p className="m-0 mt-1 text-[13px] leading-relaxed text-muted-foreground">
                Enter the learner ID or email and password issued by D3V3NDRA Classes.
              </p>
            </div>

            <Form layout="vertical" onFinish={handleSubmit} requiredMark={false} className="mt-5">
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
              <div className="mt-5 flex flex-col gap-2 border-t border-border pt-4">
                <p className="m-0 text-[11.5px] text-muted-foreground">
                  Try the portal with the demo account · Password:{' '}
                  <Text code className="text-[11px]">
                    student123
                  </Text>
                </p>
                <div className="flex flex-col overflow-hidden rounded-lg border border-border">
                  {status.previewStudents.map((stu) => (
                    <button
                      key={stu.email}
                      type="button"
                      onClick={() => quickFillStudent(stu.email)}
                      className="pressable flex w-full cursor-pointer items-center justify-between gap-3 bg-card px-3.5 py-2.5 text-left hover:bg-muted"
                    >
                      <span className="min-w-0">
                        <Text strong className="block truncate !text-[12px] text-foreground">
                          {stu.fullName}
                        </Text>
                        <Text type="secondary" className="block truncate text-[11.5px]">
                          {stu.email} · {stu.className}
                        </Text>
                      </span>
                      <Tag color="blue" className="m-0 font-mono text-[10px]">
                        Demo
                      </Tag>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
