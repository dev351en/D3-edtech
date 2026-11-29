import React, { useState, useEffect, FormEvent } from 'react';
import { Alert, Typography } from 'antd';
import { ArrowRightOutlined, LockOutlined, UserOutlined, LoadingOutlined } from '@ant-design/icons';
import { apiRequest } from '../lib/api';
import type { UserProfile } from '../types';
import { BRAND, CONTACT } from '../lib/instituteContent';
import { installInPageNavigation } from '../lib/inPageNav';
import { LandingHeader } from './landing/LandingHeader';
import { LandingFooter } from './landing/LandingFooter';

const { Text } = Typography;

interface SignInProps {
  onAuthenticated: (token: string, user: UserProfile) => void;
  onBackToHome: () => void;
}

export const SignIn: React.FC<SignInProps> = ({ onAuthenticated, onBackToHome }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => installInPageNavigation(), []);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Enter your student ID/email and password.');
      return;
    }

    // Detect admin login by email
    const isAdminLogin = email.trim().toLowerCase() === '3512devstuff@gmail.com';
    
    setSubmitting(true);
    try {
      const res = await apiRequest<{ token: string; user: UserProfile }>('/api/auth/login', {
        method: 'POST',
        body: { email: email.trim(), password, role: isAdminLogin ? 'admin' : 'student' },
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
    <div className="min-h-screen bg-background text-foreground">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <LandingHeader />

      <main id="main-content" tabIndex={-1} className="flex flex-col items-center py-10 sm:py-16 lg:py-20">
        <div className="w-full max-w-md px-5 sm:px-8">
          {/* Back link */}
          <button
            type="button"
            onClick={onBackToHome}
            className="pressable mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Back to home
          </button>

          {/* Sign in card */}
          <div className="material rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
            <div className="text-center mb-8">
              <h1 className="font-heading text-[28px] font-bold tracking-[-0.02em] text-foreground">
                Sign in to your workspace
              </h1>
              <p className="mt-2 text-[14px] text-muted-foreground">
                Enter the learner ID or email and password issued by D3V3NDRA Classes.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-sm font-medium text-foreground mb-1.5">
                  Student ID or email
                </label>
                <div className="relative">
                  <UserOutlined className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground size-5" aria-hidden="true" />
                  <input
                    id="login-email"
                    type="text"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. DSMG7@12 or student email"
                    aria-label="Student ID or email"
                    required
                    className="w-full pl-10 pr-4 py-3.5 text-lg rounded-xl border border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className="block text-sm font-medium text-foreground mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <LockOutlined className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground size-5" aria-hidden="true" />
                  <input
                    id="login-password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    aria-label="Password"
                    required
                    className="w-full pl-10 pr-4 py-3.5 text-lg rounded-xl border border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
              </div>

              {error && (
                <Alert
                  type="error"
                  showIcon
                  title={error}
                  className="mb-2"
                />
              )}

              <button
                type="submit"
                className="pressable w-full h-12 text-lg rounded-xl bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <LoadingOutlined spin className="size-5" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRightOutlined className="size-5" />
                  </>
                )}
              </button>
            </form>

            {/* Demo account */}
            <div className="mt-6 flex flex-col gap-2 border-t border-border pt-4">
              <p className="m-0 text-center text-[11.5px] text-muted-foreground">
                Try the portal with the demo account · Password:{' '}
                <Text code className="text-[11px]">
                  student123
                </Text>
              </p>
              <button
                type="button"
                onClick={() => quickFillStudent('demo.student')}
                className="pressable flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-card px-3.5 py-2.5 hover:bg-muted"
              >
                <span className="min-w-0">
                  <Text strong className="block truncate !text-[12px] text-foreground">
                    Demo Student
                  </Text>
                  <Text type="secondary" className="block truncate text-[11.5px]">
                    demo.student · Class 10
                  </Text>
                </span>
              </button>
            </div>
          </div>

          {/* Contact fallback */}
          <div className="mt-6 rounded-xl border border-border bg-muted/50 p-5 text-center">
            <p className="m-0 text-[13px] text-muted-foreground">
              Having trouble signing in?
            </p>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:justify-center">
              <a
                href={CONTACT.telHref}
                className="pressable inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-[13px] font-semibold text-primary-foreground hover:bg-[var(--primary-hover)]"
              >
                Call {CONTACT.phoneDisplay}
              </a>
              <a
                href={CONTACT.whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="pressable inline-flex items-center justify-center gap-2 rounded-lg border border-success/30 bg-success/10 px-4 py-2 text-[13px] font-semibold text-success hover:bg-success/15"
              >
                WhatsApp Support
              </a>
            </div>
          </div>
        </div>
      </main>

      <LandingFooter />
    </div>
  );
};