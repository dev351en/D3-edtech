export type InstallPromptMode = 'native' | 'ios_guide' | 'manual_guide' | 'none';

export interface MobileInstallEvaluationInput {
  isStandalone: boolean;
  isMobile: boolean;
  isIOS: boolean;
  hasBeforeInstallPrompt: boolean;
  dismissedAt: number | null;
  now?: number;
}

export interface MobileInstallDecision {
  shouldShowPrompt: boolean;
  isInstalled: boolean;
  isMobile: boolean;
  mode: InstallPromptMode;
  reason:
    | 'already_installed'
    | 'desktop_device'
    | 'recently_dismissed'
    | 'mobile_not_installed';
}

export const INSTALL_DISMISS_STORAGE_KEY = 'd3v3ndra_pwa_prompt_dismissed_at';
export const INSTALL_DISMISS_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const MOBILE_UA_REGEX =
  /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini|mobile/i;
const IOS_UA_REGEX = /iphone|ipad|ipod/i;

export function isIOSUserAgent(userAgent: string): boolean {
  return IOS_UA_REGEX.test(userAgent || '');
}

export function isMobileDevice(
  userAgent: string,
  viewportWidth: number,
  hasCoarsePointer = false
): boolean {
  if (MOBILE_UA_REGEX.test(userAgent || '')) {
    return true;
  }
  // Treat narrow mobile viewports (<= 768px) with coarse touch pointer or phone dimensions as mobile
  return viewportWidth > 0 && viewportWidth <= 768 && (hasCoarsePointer || viewportWidth <= 540);
}

export function isAppInstalledDisplayMode(params: {
  matchMediaStandalone: boolean;
  matchMediaFullscreen?: boolean;
  matchMediaMinimalUi?: boolean;
  navigatorStandalone?: boolean;
  referrer?: string;
}): boolean {
  if (params.matchMediaStandalone) return true;
  if (params.matchMediaFullscreen) return true;
  if (params.matchMediaMinimalUi) return true;
  if (params.navigatorStandalone === true) return true;
  if (typeof params.referrer === 'string' && params.referrer.startsWith('android-app://')) {
    return true;
  }
  return false;
}

export function parseDismissedTimestamp(raw: string | null): number | null {
  if (!raw) return null;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  return parsed;
}

export function shouldShowMobileInstallPrompt(
  input: MobileInstallEvaluationInput
): MobileInstallDecision {
  const now = typeof input.now === 'number' ? input.now : Date.now();

  if (input.isStandalone) {
    return {
      shouldShowPrompt: false,
      isInstalled: true,
      isMobile: input.isMobile,
      mode: 'none',
      reason: 'already_installed',
    };
  }

  if (!input.isMobile) {
    return {
      shouldShowPrompt: false,
      isInstalled: false,
      isMobile: false,
      mode: 'none',
      reason: 'desktop_device',
    };
  }

  if (
    input.dismissedAt !== null &&
    now - input.dismissedAt < INSTALL_DISMISS_COOLDOWN_MS
  ) {
    return {
      shouldShowPrompt: false,
      isInstalled: false,
      isMobile: true,
      mode: 'none',
      reason: 'recently_dismissed',
    };
  }

  const mode: InstallPromptMode = input.hasBeforeInstallPrompt
    ? 'native'
    : input.isIOS
      ? 'ios_guide'
      : 'manual_guide';

  return {
    shouldShowPrompt: true,
    isInstalled: false,
    isMobile: true,
    mode,
    reason: 'mobile_not_installed',
  };
}
