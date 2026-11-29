import React, { useEffect } from 'react';
import type { PortalStatus, UserProfile } from '../types';
import { installInPageNavigation } from '../lib/inPageNav';
import { LandingHeader } from './landing/LandingHeader';
import { LandingHero } from './landing/LandingHero';
import { LandingClasses } from './landing/LandingClasses';
import { LandingEducator, LandingPhilosophy, LandingTimeline } from './landing/LandingStory';
import { LandingHowWeTeach, LandingResults, LandingWhatYouGet } from './landing/LandingOfferings';
import { LandingAdmissions, LandingFaq } from './landing/LandingAdmissions';
import { LandingPortalAccess } from './landing/LandingPortalAccess';
import { LandingFooter } from './landing/LandingFooter';

interface AuthScreenProps {
  status: PortalStatus | null;
  onAuthenticated: (token: string, user: UserProfile) => void;
  onRefreshStatus: () => void;
}

/**
 * Public marketing landing page for D3V3NDRA Classes.
 *
 * The page doubles as the unauthenticated entry point: it presents the
 * institute's academic offering, achievements and admissions form, and
 * embeds the learner/administrator sign-in card for existing portal users.
 */
export const AuthScreen: React.FC<AuthScreenProps> = ({
  status,
  onAuthenticated,
  onRefreshStatus,
}) => {
  /*
   * One delegated handler for every same-page anchor. It closes any overlay
   * first, then scrolls and moves focus — the fix for the mobile sheet links
   * that used to set the hash without moving the page.
   */
  useEffect(() => installInPageNavigation(), []);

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
        <LandingHowWeTeach />
        <LandingResults />
        <LandingWhatYouGet />
        <LandingPhilosophy />
        <LandingTimeline />
        <LandingAdmissions />
        <LandingPortalAccess
          status={status}
          onAuthenticated={onAuthenticated}
          onRefreshStatus={onRefreshStatus}
        />
        <LandingFaq />
      </main>

      <LandingFooter />
    </div>
  );
};
