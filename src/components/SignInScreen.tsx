import React from 'react';
import type { UserProfile } from '../types';
import { PortalProviders } from './PortalProviders';
import { SignIn } from './SignIn';

interface SignInScreenProps {
  onAuthenticated: (token: string, user: UserProfile) => void;
  onBackToHome: () => void;
}

/**
 * The sign-in form is the only part of the public page that needs Ant Design,
 * so it lives behind a lazy import and carries its own providers.
 */
export const SignInScreen: React.FC<SignInScreenProps> = (props) => {
  return (
    <PortalProviders>
      <SignIn {...props} />
    </PortalProviders>
  );
};
