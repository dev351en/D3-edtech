/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { App as AntdApp, ConfigProvider } from 'antd';
import { MotionConfig } from 'motion/react';
import { antdLightTheme, antdDarkTheme } from './lib/antdTheme';
import { apiRequest } from './lib/api';
import type { PortalStatus, UserProfile } from './types';
import { AuthScreen } from './components/AuthScreen';
import { StudentPortal } from './components/StudentPortal';
import { AdminConsole } from './components/AdminConsole';
import { MobileInstallPrompt } from './components/MobileInstallPrompt';
import { OfflineIndicator } from './components/OfflineIndicator';
import { AnchoredToastProvider, ToastProvider } from './components/ui/toast';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';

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
                ) : user.role === 'admin' ? (
                  <AdminConsole token={token} adminUser={user} onLogout={handleLogout} />
                ) : (
                  <StudentPortal token={token} initialUser={user} onLogout={handleLogout} />
                )}
                <MobileInstallPrompt hasBottomNav={isSignedIn} />
                <OfflineIndicator />
              </div>
            </AnchoredToastProvider>
          </ToastProvider>
        </MotionConfig>
      </AntdApp>
    </ConfigProvider>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppInner />
    </ThemeProvider>
  );
}
