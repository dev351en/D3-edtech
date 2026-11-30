import React, { lazy, Suspense } from 'react';
import type { UserProfile } from '../types';
import { PortalProviders } from './PortalProviders';

// Each role only downloads the screens it actually uses.
const StudentPortal = lazy(() =>
  import('./StudentPortal').then((module) => ({ default: module.StudentPortal }))
);
const AdminConsole = lazy(() =>
  import('./AdminConsole').then((module) => ({ default: module.AdminConsole }))
);

interface PortalShellProps {
  token: string;
  user: UserProfile;
  onLogout: () => void;
}

function PortalFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background text-muted-foreground">
      <span className="font-mono text-sm">Loading your workspace…</span>
    </div>
  );
}

/**
 * Everything behind the login: Ant Design providers plus the role-specific
 * workspace, loaded on demand so the landing page ships without them.
 */
export const PortalShell: React.FC<PortalShellProps> = ({ token, user, onLogout }) => {
  return (
    <PortalProviders>
      <Suspense fallback={<PortalFallback />}>
        {user.role === 'admin' ? (
          <AdminConsole token={token} adminUser={user} onLogout={onLogout} />
        ) : (
          <StudentPortal token={token} initialUser={user} onLogout={onLogout} />
        )}
      </Suspense>
    </PortalProviders>
  );
};
