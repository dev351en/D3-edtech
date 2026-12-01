import React, { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { apiRequest } from './lib/api';
import { initWebVitals } from './lib/web-vitals';
import type { PortalStatus, UserProfile } from './types';
import { AuthScreen } from './components/AuthScreen';
import { MobileInstallPrompt } from './components/MobileInstallPrompt';
import { OfflineIndicator } from './components/OfflineIndicator';
import { AnchoredToastProvider, ToastProvider } from './components/ui/toast';
import { ThemeProvider } from './contexts/ThemeContext';

// The signed-in experience carries Ant Design, Motion and the whole workspace.
// Loading it on demand keeps the public landing page bundle small.
const PortalShell = lazy(() =>
  import('./components/PortalShell').then((module) => ({ default: module.PortalShell }))
);

function PortalFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background text-muted-foreground">
      <span className="font-mono text-sm">Loading your workspace…</span>
    </div>
  );
}

function AppInner() {
  const [status, setStatus] = useState<PortalStatus | null>(null);
  const [token, setToken] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('auth_token');
    }
    return null;
  });
  const [user, setUser] = useState<UserProfile | null>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('auth_user');
      return stored ? JSON.parse(stored) : null;
    }
    return null;
  });

  const fetchStatus = useCallback(() => {
    apiRequest<PortalStatus>('/api/status')
      .then(setStatus)
      .catch(() => {});
  }, []);

  // Initialize Web Vitals tracking
  useEffect(() => {
    initWebVitals();
  }, []);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  const handleAuthenticated = (nextToken: string, nextUser: UserProfile) => {
    setToken(nextToken);
    setUser(nextUser);
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_token', nextToken);
      localStorage.setItem('auth_user', JSON.stringify(nextUser));
    }
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');
    }
    fetchStatus();
  };

  const isSignedIn = Boolean(token && user);

  return (
    <ToastProvider position="top-right">
      <AnchoredToastProvider>
        <div className="isolate min-h-screen bg-background text-foreground">
          {isSignedIn ? (
            <Suspense fallback={<PortalFallback />}>
              <PortalShell
                token={token as string}
                user={user as UserProfile}
                onLogout={handleLogout}
              />
            </Suspense>
          ) : (
            <AuthScreen
              status={status}
              onAuthenticated={handleAuthenticated}
              onRefreshStatus={fetchStatus}
            />
          )}
          <MobileInstallPrompt hasBottomNav={isSignedIn} />
          <OfflineIndicator />
        </div>
      </AnchoredToastProvider>
    </ToastProvider>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppInner />
    </ThemeProvider>
  );
}
