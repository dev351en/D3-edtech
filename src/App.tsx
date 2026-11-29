/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { App as AntdApp, ConfigProvider } from 'antd';
import { StyleProvider } from '@ant-design/cssinjs';
import { MotionConfig } from 'motion/react';
import { antdLightTheme, antdDarkTheme } from './lib/antdTheme';
import { apiRequest } from './lib/api';
import type { PortalStatus, UserProfile } from './types';
import { AuthScreen } from './components/AuthScreen';
import { MobileInstallPrompt } from './components/MobileInstallPrompt';
import { OfflineIndicator } from './components/OfflineIndicator';
import { AnchoredToastProvider, ToastProvider } from './components/ui/toast';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';

// The signed-in experiences are only needed after authentication. Loading them
// on demand keeps the public landing page bundle small.
const StudentPortal = lazy(() =>
  import('./components/StudentPortal').then((module) => ({ default: module.StudentPortal }))
);
const AdminConsole = lazy(() =>
  import('./components/AdminConsole').then((module) => ({ default: module.AdminConsole }))
);

function PortalFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background text-muted-foreground">
      <span className="font-mono text-sm">Loading your workspace…</span>
    </div>
  );
}

// Inner app component that has access to theme context
function AppInner() {
  const { resolvedTheme } = useTheme();
  const [status, setStatus] = useState<PortalStatus | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);

  const fetchStatus = useCallback(() => {
    apiRequest<PortalStatus>('/api/status')
      .then(setStatus)
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  const handleAuthenticated = (nextToken: string, nextUser: UserProfile) => {
    setToken(nextToken);
    setUser(nextUser);
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    fetchStatus();
  };

  const isSignedIn = Boolean(token && user);

  // Select theme based on resolved theme
  const antdTheme = resolvedTheme === 'dark' ? antdDarkTheme : antdLightTheme;

  return (
    // `layer` makes Ant Design inject its runtime CSS inside `@layer antd`,
    // which sits below Tailwind's utility layer (see src/index.css). Without
    // it Ant's global `a`/`button` rules outrank utility classes such as
    // `bg-primary` or `text-white/70`.
    <StyleProvider layer>
      <ConfigProvider theme={antdTheme}>
        <AntdApp>
          <MotionConfig reducedMotion="user">
            <ToastProvider position="top-right">
              <AnchoredToastProvider>
                <div className="isolate min-h-screen bg-background text-foreground">
                  {!token || !user ? (
                    <AuthScreen
                      status={status}
                      onAuthenticated={handleAuthenticated}
                      onRefreshStatus={fetchStatus}
                    />
                  ) : (
                    <Suspense fallback={<PortalFallback />}>
                      {user.role === 'admin' ? (
                        <AdminConsole token={token} adminUser={user} onLogout={handleLogout} />
                      ) : (
                        <StudentPortal token={token} initialUser={user} onLogout={handleLogout} />
                      )}
                    </Suspense>
                  )}
                  <MobileInstallPrompt hasBottomNav={isSignedIn} />
                  <OfflineIndicator />
                </div>
              </AnchoredToastProvider>
            </ToastProvider>
          </MotionConfig>
        </AntdApp>
      </ConfigProvider>
    </StyleProvider>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppInner />
    </ThemeProvider>
  );
}
