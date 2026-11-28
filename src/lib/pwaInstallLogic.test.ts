import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INSTALL_DISMISS_COOLDOWN_MS,
  isAppInstalledDisplayMode,
  isIOSUserAgent,
  isMobileDevice,
  parseDismissedTimestamp,
  shouldShowMobileInstallPrompt,
} from './pwaInstallLogic.ts';

test('isMobileDevice distinguishes mobile user agents and narrow viewports from desktop browsers', () => {
  const androidUa =
    'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36';
  const iosUa =
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
  const desktopUa =
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36';

  assert.equal(isMobileDevice(androidUa, 412, true), true);
  assert.equal(isMobileDevice(iosUa, 390, true), true);
  assert.equal(isIOSUserAgent(iosUa), true);
  assert.equal(isIOSUserAgent(androidUa), false);
  assert.equal(isMobileDevice(desktopUa, 1440, false), false);
  assert.equal(isMobileDevice(desktopUa, 390, false), true);
  assert.equal(isMobileDevice(desktopUa, 700, true), true);
  assert.equal(isMobileDevice(desktopUa, 700, false), false);
});

test('isAppInstalledDisplayMode detects standalone, iOS standalone, and Android TWA launch modes', () => {
  assert.equal(
    isAppInstalledDisplayMode({ matchMediaStandalone: true }),
    true
  );
  assert.equal(
    isAppInstalledDisplayMode({ matchMediaStandalone: false, navigatorStandalone: true }),
    true
  );
  assert.equal(
    isAppInstalledDisplayMode({
      matchMediaStandalone: false,
      referrer: 'android-app://com.d3v3ndra.portal',
    }),
    true
  );
  assert.equal(
    isAppInstalledDisplayMode({
      matchMediaStandalone: false,
      navigatorStandalone: false,
      referrer: 'https://google.com',
    }),
    false
  );
});

test('shouldShowMobileInstallPrompt returns native, ios_guide, or manual_guide only when uninstalled on mobile', () => {
  const now = 1_800_000_000_000;

  // Uninstalled Android mobile with beforeinstallprompt
  const nativeDecision = shouldShowMobileInstallPrompt({
    isStandalone: false,
    isMobile: true,
    isIOS: false,
    hasBeforeInstallPrompt: true,
    dismissedAt: null,
    now,
  });
  assert.equal(nativeDecision.shouldShowPrompt, true);
  assert.equal(nativeDecision.mode, 'native');
  assert.equal(nativeDecision.reason, 'mobile_not_installed');

  // Uninstalled iOS Safari mobile
  const iosDecision = shouldShowMobileInstallPrompt({
    isStandalone: false,
    isMobile: true,
    isIOS: true,
    hasBeforeInstallPrompt: false,
    dismissedAt: null,
    now,
  });
  assert.equal(iosDecision.shouldShowPrompt, true);
  assert.equal(iosDecision.mode, 'ios_guide');

  // Already installed -> suppress
  const installedDecision = shouldShowMobileInstallPrompt({
    isStandalone: true,
    isMobile: true,
    isIOS: false,
    hasBeforeInstallPrompt: true,
    dismissedAt: null,
    now,
  });
  assert.equal(installedDecision.shouldShowPrompt, false);
  assert.equal(installedDecision.reason, 'already_installed');

  // Desktop browser -> suppress mobile banner
  const desktopDecision = shouldShowMobileInstallPrompt({
    isStandalone: false,
    isMobile: false,
    isIOS: false,
    hasBeforeInstallPrompt: true,
    dismissedAt: null,
    now,
  });
  assert.equal(desktopDecision.shouldShowPrompt, false);
  assert.equal(desktopDecision.reason, 'desktop_device');

  // Recently dismissed within 7-day cooldown -> suppress
  const dismissedDecision = shouldShowMobileInstallPrompt({
    isStandalone: false,
    isMobile: true,
    isIOS: false,
    hasBeforeInstallPrompt: true,
    dismissedAt: now - 1000 * 60 * 60 * 24, // 1 day ago
    now,
  });
  assert.equal(dismissedDecision.shouldShowPrompt, false);
  assert.equal(dismissedDecision.reason, 'recently_dismissed');

  // Dismissal older than 7-day cooldown -> eligible again
  const expiredDismissDecision = shouldShowMobileInstallPrompt({
    isStandalone: false,
    isMobile: true,
    isIOS: false,
    hasBeforeInstallPrompt: false,
    dismissedAt: now - INSTALL_DISMISS_COOLDOWN_MS - 1000,
    now,
  });
  assert.equal(expiredDismissDecision.shouldShowPrompt, true);
  assert.equal(expiredDismissDecision.mode, 'manual_guide');
});

test('parseDismissedTimestamp safely handles missing or invalid values', () => {
  assert.equal(parseDismissedTimestamp(null), null);
  assert.equal(parseDismissedTimestamp('not-a-number'), null);
  assert.equal(parseDismissedTimestamp('-100'), null);
  assert.equal(parseDismissedTimestamp('1795000000000'), 1795000000000);
});
