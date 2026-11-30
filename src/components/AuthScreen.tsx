import React, { lazy, Suspense, useEffect, useState } from 'react';
import type { PortalStatus, UserProfile } from '../types';
import { installInPageNavigation } from '../lib/inPageNav';
import { LandingHeader } from './landing/LandingHeader';
import { LandingHero } from './landing/LandingHero';
import { LandingClasses } from './landing/LandingClasses';
import { LandingEducator } from './landing/LandingEducator';
import { LandingResults } from './landing/LandingResults';
import { LandingAdmissions, LandingFaq } from './landing/LandingAdmissions';
import { LandingPortalAccess } from './landing/LandingPortalAccess';
import { LandingFooter } from './landing/LandingFooter';
import {
  LandingHeroSkeleton,
  LandingClassesSkeleton,
  LandingEducatorSkeleton,
  LandingResultsSkeleton,
  LandingAdmissionsSkeleton,
  LandingPortalAccessSkeleton,
  LandingFaqSkeleton,
} from './landing/LandingSkeletons';

// Ant Design powers the sign-in form, so it is fetched only when the visitor
// actually opens `#signin`. The landing page itself ships without it.
const SignInScreen = lazy(() =>
  import('./SignInScreen').then((module) => ({ default: module.SignInScreen }))
);

interface AuthScreenProps {
  status: PortalStatus | null;
  onAuthenticated: (token: string, user: UserProfile) => void;
  onRefreshStatus: () => void;
}

/**
 * Public marketing landing page for D3V3NDRA Classes.
 *
 * The page presents the institute's academic offering, achievements and admissions form,
 * and embeds a link to the learner/administrator sign-in page for existing portal users.
 */
export const AuthScreen: React.FC<AuthScreenProps> = ({
  status,
  onAuthenticated,
  onRefreshStatus,
}) => {
  const [showSignIn, setShowSignIn] = useState(false);

  // Handle hash-based routing for signin page
  useEffect(() => {
    const checkHash = () => {
      setShowSignIn(window.location.hash === '#signin');
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, []);

  // Single delegated handler for every same-page anchor.
  useEffect(() => installInPageNavigation(), []);

  const handleBackToHome = () => {
    window.location.hash = '';
    setShowSignIn(false);
  };

  // Show skeleton loaders while status is being fetched
  if (status === null) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <LandingHeader />
        <main id="main-content" tabIndex={-1}>
          <LandingHeroSkeleton />
          <LandingClassesSkeleton />
          <LandingEducatorSkeleton />
          <LandingResultsSkeleton />
          <LandingAdmissionsSkeleton />
          <LandingPortalAccessSkeleton />
          <LandingFaqSkeleton />
        </main>
        <LandingFooter />
      </div>
    );
  }

  if (showSignIn) {
    return (
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-background text-muted-foreground">
            <span className="font-mono text-sm">Loading sign in…</span>
          </div>
        }
      >
        <SignInScreen
          onAuthenticated={onAuthenticated}
          onBackToHome={handleBackToHome}
        />
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <LandingHeader />

      <main id="main-content" tabIndex={-1}>
        <LandingHero />
        <LandingClasses />
        <LandingEducator />
        <LandingResults />
        <LandingAdmissions />
        <LandingPortalAccess />
        <LandingFaq />
      </main>

      <LandingFooter />
    </div>
  );
};