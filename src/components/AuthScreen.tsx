import React, { useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Col,
  Divider,
  Form,
  Input,
  Layout,
  Row,
  Segmented,
  Space,
  Tag,
  Typography,
} from 'antd';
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
import { apiRequest } from '../lib/api';
import { formatInr } from '../lib/portalLogic';
import type { PortalStatus, UserProfile } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

const { Header, Content, Footer } = Layout;
const { Title, Text, Paragraph } = Typography;

interface AuthScreenProps {
  status: PortalStatus | null;
  onAuthenticated: (token: string, user: UserProfile) => void;
  onRefreshStatus: () => void;
}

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

export const AuthScreen: React.FC<AuthScreenProps> = ({
  status,
  onAuthenticated,
  onRefreshStatus,
}) => {
  const [roleTab, setRoleTab] = useState<'student' | 'admin'>('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const needsAdminClaim = roleTab === 'admin' && status !== null && !status.adminClaimed;

  const handleSubmit = async () => {
    setError(null);

    if (!email.trim() || !password) {
      setError(
        roleTab === 'admin'
          ? 'Enter your administrator email address and password.'
          : 'Enter your learner ID or email and password.'
      );
      return;
    }

    if (needsAdminClaim) {
      if (password.length < 6) {
        setError('Choose a password with at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (needsAdminClaim) {
        const res = await apiRequest<{ token: string; user: UserProfile }>(
          '/api/auth/claim-admin',
          {
            method: 'POST',
            body: { email: email.trim(), password },
          }
        );
        onRefreshStatus();
        onAuthenticated(res.token, res.user);
      } else {
        const res = await apiRequest<{ token: string; user: UserProfile }>(
          '/api/auth/login',
          {
            method: 'POST',
            body: { email: email.trim(), password, role: roleTab },
          }
        );
        onAuthenticated(res.token, res.user);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const quickFillStudent = (studentEmail: string) => {
    setRoleTab('student');
    setEmail(studentEmail);
    setPassword('student123');
    setError(null);
  };

  return (
    <Layout className="min-h-screen bg-[#f5f7fa]">
      <a href="#portal-signin-form" className="skip-link">
        Skip to sign in
      </a>

      <Header className="sticky top-0 z-30 flex h-16 items-center border-b border-[#e6ebf2] bg-white px-5 sm:px-8">
        <div className="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/assets/aistudio/image_b4e16012.png"
              alt="D3V3NDRA Edtech Solutions"
              referrerPolicy="no-referrer"
              className="size-8 rounded-md border border-[#e6ebf2] bg-white object-contain p-0.5"
            />
            <div className="flex items-center gap-2.5 leading-tight">
              <Text strong className="text-[16px] tracking-tight text-[#141e2e]">
                D3V3NDRA Learning Portal
              </Text>
              <Tag color="blue" className="m-0 hidden sm:inline-flex">
                Enterprise LMS
              </Tag>
            </div>
          </div>

          <PWAInstallButton variant="light" />
        </div>
      </Header>

      <Content className="mx-auto flex w-full max-w-[1200px] flex-1 items-center px-5 py-10 sm:px-8 lg:py-14">
        <Row gutter={[40, 32]} align="middle" className="w-full">
          {/* Left Corporate LMS Overview (13 cols) */}
          <Col xs={24} lg={13}>
            <div className="flex flex-col gap-6">
              <div>
                <Tag color="processing" className="mb-3 font-mono text-xs">
                  D3V3NDRA EDTECH SOLUTIONS
                </Tag>
                <Title
                  level={1}
                  className="!mb-3 !text-[30px] !leading-[1.15] !font-bold !tracking-tight !text-[#141e2e] sm:!text-[40px]"
                >
                  Corporate &amp; Academic Learning Portal
                </Title>
                <Paragraph className="!mb-0 max-w-xl !text-[15px] !leading-relaxed !text-[#526075]">
                  Centralized workspace for Classes 1 to 12 curriculum delivery, proctored online
                  assessments, cohort percentile analytics, and verified UPI tuition management.
                </Paragraph>
              </div>

              <Row gutter={[14, 14]}>
                {PORTAL_MODULES.map((mod) => {
                  const Icon = mod.icon;
                  return (
                    <Col xs={24} sm={12} key={mod.title}>
                      <Card
                        size="small"
                        className="h-full border-[#e6ebf2] shadow-none"
                        styles={{ body: { padding: 16 } }}
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#e6f4ff] text-[#1677ff]">
                            <Icon className="text-base" />
                          </div>
                          <div className="min-w-0">
                            <Text strong className="block text-sm text-[#141e2e]">
                              {mod.title}
                            </Text>
                            <Text type="secondary" className="mt-1 block text-xs leading-relaxed">
                              {mod.detail}
                            </Text>
                          </div>
                        </div>
                      </Card>
                    </Col>
                  );
                })}
              </Row>

              <Space size="middle" wrap className="text-xs text-[#526075]">
                <Space size={6}>
                  <CheckCircleOutlined className="text-[#16a34a]" />
                  <span>Classes 1 to 12 Batches</span>
                </Space>
                <Space size={6}>
                  <CheckCircleOutlined className="text-[#16a34a]" />
                  <span>Server-Graded Timed Exams</span>
                </Space>
                <Space size={6}>
                  <CheckCircleOutlined className="text-[#16a34a]" />
                  <span>Verified UPI Receipts</span>
                </Space>
              </Space>
            </div>
          </Col>

          {/* Right Enterprise Sign-In Card (11 cols) */}
          <Col xs={24} lg={11} id="portal-signin-form">
            <Card
              className="border-[#e6ebf2] shadow-sm"
              styles={{ body: { padding: '28px 28px 24px' } }}
            >
              <div className="flex flex-col gap-5">
                <Segmented
                  block
                  size="large"
                  value={roleTab}
                  onChange={(val) => {
                    setRoleTab(val as 'student' | 'admin');
                    setError(null);
                  }}
                  options={[
                    { label: 'Learner Portal', value: 'student' },
                    { label: 'Administrator', value: 'admin' },
                  ]}
                />

                <div>
                  <Title level={4} className="!mb-1 !text-[#141e2e]">
                    {needsAdminClaim
                      ? 'Initialize Administrator Account'
                      : roleTab === 'admin'
                        ? 'Administrator Console Sign In'
                        : 'Sign in to your workspace'}
                  </Title>
                  <Text type="secondary" className="text-xs sm:text-sm">
                    {needsAdminClaim
                      ? 'Configure your administrator email and password to unlock management tools.'
                      : roleTab === 'admin'
                        ? 'Manage learners, courses, proctored assessments, fees, and broadcasts.'
                        : 'Enter the learner ID or email and password issued by D3V3NDRA Classes.'}
                  </Text>
                </div>

                <Form layout="vertical" onFinish={handleSubmit} requiredMark={false}>
                  <Form.Item
                    label={roleTab === 'admin' ? 'Administrator Email' : 'Student ID or email'}
                    className="mb-4"
                  >
                    <Input
                      id="login-email"
                      size="large"
                      prefix={<UserOutlined className="text-[#94a3b8]" />}
                      type={roleTab === 'admin' ? 'email' : 'text'}
                      autoComplete={roleTab === 'admin' ? 'email' : 'username'}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={
                        roleTab === 'admin' ? 'admin@d3v3ndra.edu' : 'e.g. DSMG7@12 or student email'
                      }
                      aria-label={roleTab === 'admin' ? 'Administrator Email' : 'Student ID or email'}
                    />
                  </Form.Item>

                  <Form.Item
                    label={needsAdminClaim ? 'Create Password' : 'Password'}
                    className="mb-4"
                  >
                    <Input.Password
                      id="login-password"
                      size="large"
                      prefix={<LockOutlined className="text-[#94a3b8]" />}
                      autoComplete={needsAdminClaim ? 'new-password' : 'current-password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      aria-label="Password"
                    />
                  </Form.Item>

                  {needsAdminClaim && (
                    <Form.Item label="Confirm Password" className="mb-4">
                      <Input.Password
                        id="confirm-admin-password"
                        size="large"
                        prefix={<LockOutlined className="text-[#94a3b8]" />}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                      />
                    </Form.Item>
                  )}

                  {error && (
                    <Alert
                      type="error"
                      showIcon
                      title={error}
                      className="mb-4"
                    />
                  )}

                  <Button
                    type="primary"
                    htmlType="submit"
                    size="large"
                    block
                    loading={submitting}
                    icon={<ArrowRightOutlined />}
                    iconPlacement="end"
                  >
                    {needsAdminClaim
                      ? 'Create Admin Account'
                      : roleTab === 'admin'
                        ? 'Enter Admin Console'
                        : 'Sign in'}
                  </Button>
                </Form>

                {roleTab === 'student' &&
                  status?.previewStudents &&
                  status.previewStudents.length > 0 && (
                    <>
                      <Divider className="!my-1" />
                      <div className="flex flex-col gap-2">
                        <Text type="secondary" className="text-xs">
                          Quick preview accounts · Password:{' '}
                          <Text code className="text-xs">
                            student123
                          </Text>
                        </Text>
                        <div className="flex flex-col divide-y divide-[#edf1f7] overflow-hidden rounded-lg border border-[#e6ebf2]">
                          {status.previewStudents.map((stu) => (
                            <button
                              key={stu.email}
                              type="button"
                              onClick={() => quickFillStudent(stu.email)}
                              className="flex w-full cursor-pointer items-center justify-between gap-3 bg-white px-3.5 py-2.5 text-left transition-colors hover:bg-[#f5f9ff]"
                            >
                              <div className="min-w-0">
                                <Text strong className="block truncate text-xs text-[#141e2e]">
                                  {stu.fullName}
                                </Text>
                                <Text type="secondary" className="block truncate text-xs">
                                  {stu.email} · {stu.className}
                                </Text>
                              </div>
                              <Tag color="blue" className="m-0 font-mono">
                                {formatInr(stu.monthlyFee)}/mo
                              </Tag>
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
              </div>
            </Card>
          </Col>
        </Row>
      </Content>

      <Footer className="border-t border-[#e6ebf2] bg-white px-5 py-4 text-center sm:px-8">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-2 text-xs text-[#526075] sm:flex-row">
          <span>© 2026 D3V3NDRA Edtech Solutions</span>
          <span>Enterprise Learning Management Portal · Web &amp; Mobile App</span>
        </div>
      </Footer>
    </Layout>
  );
};
