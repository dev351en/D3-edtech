import { useCallback, useEffect, useRef, useState } from 'react';
import {
  INSTALL_DISMISS_STORAGE_KEY,
  isAppInstalledDisplayMode,
  isIOSUserAgent,
  isMobileDevice,
  parseDismissedTimestamp,
  shouldShowMobileInstallPrompt,
  type InstallPromptMode,
} from '../lib/pwaInstallLogic';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface SwDecisionMessage {
  type: 'SW_INSTALL_PROMPT_DECISION';
  shouldShowPrompt: boolean;
  isInstalled: boolean;
  isMobile: boolean;
  mode: InstallPromptMode;
  reason?: string;
}

function getCurrentEnvironment(hasBeforeInstallPrompt: boolean) {
  const ua = typeof window !== 'undefined' ? window.navigator.userAgent || '' : '';
  const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const hasCoarsePointer =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(pointer: coarse)').matches
      : false;

  const isStandalone =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? isAppInstalledDisplayMode({
          matchMediaStandalone: window.matchMedia('(display-mode: standalone)').matches,
          matchMediaFullscreen: window.matchMedia('(display-mode: fullscreen)').matches,
          matchMediaMinimalUi: window.matchMedia('(display-mode: minimal-ui)').matches,
          navigatorStandalone: (window.navigator as unknown as { standalone?: boolean }).standalone,
          referrer: typeof document !== 'undefined' ? document.referrer : '',
        })
      : false;

  const isMobile = isMobileDevice(ua, viewportWidth, hasCoarsePointer);
  const isIOS = isIOSUserAgent(ua);

  let dismissedAt: number | null = null;
  try {
    dismissedAt = parseDismissedTimestamp(window.localStorage.getItem(INSTALL_DISMISS_STORAGE_KEY));
  } catch {
    dismissedAt = null;
  }

  return {
    isStandalone,
    isMobile,
    isIOS,
    hasBeforeInstallPrompt,
    dismissedAt,
    now: Date.now(),
  };
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [shouldShowMobilePrompt, setShouldShowMobilePrompt] = useState(false);
  const [promptMode, setPromptMode] = useState<InstallPromptMode>('none');
  const [decisionSource, setDecisionSource] = useState<'service-worker' | 'client'>('client');

  const deferredPromptRef = useRef<BeforeInstallPromptEvent | null>(null);
  const swRespondedRef = useRef(false);

  const postToServiceWorker = useCallback(async (message: Record<string, unknown>) => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
      return false;
    }
    try {
      const controller = navigator.serviceWorker.controller;
      if (controller) {
        controller.postMessage(message);
        return true;
      }
      const registration = await navigator.serviceWorker.ready;
      if (registration?.active) {
        registration.active.postMessage(message);
        return true;
      }
    } catch {
      // Service worker unavailable (e.g., restricted iframe or private mode)
    }
    return false;
  }, []);

  const syncInstallStatus = useCallback(
    async (hasPromptOverride?: boolean) => {
      const hasPrompt =
        typeof hasPromptOverride === 'boolean'
          ? hasPromptOverride
          : Boolean(deferredPromptRef.current);
      const env = getCurrentEnvironment(hasPrompt);

      setIsInstalled(env.isStandalone);
      setIsMobile(env.isMobile);
      setIsIOS(env.isIOS);

      // Ask the active Service Worker event handler to evaluate & reply with a decision
      const sentToSw = await postToServiceWorker({
        type: 'CHECK_INSTALL_STATUS',
        ...env,
        forceUninstalledCheck: !env.isStandalone,
      });

      // Apply immediate client fallback if SW isn't active yet so mobile users never wait on first paint
      if (!sentToSw || !swRespondedRef.current) {
        const localDecision = shouldShowMobileInstallPrompt(env);
        setShouldShowMobilePrompt(localDecision.shouldShowPrompt);
        setPromptMode(localDecision.mode);
      }
    },
    [postToServiceWorker]
  );

  useEffect(() => {
    void syncInstallStatus();

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      const promptEvent = e as BeforeInstallPromptEvent;
      deferredPromptRef.current = promptEvent;
      setDeferredPrompt(promptEvent);
      void syncInstallStatus(true);
    };

    const handleAppInstalled = () => {
      deferredPromptRef.current = null;
      setDeferredPrompt(null);
      setIsInstalled(true);
      setShouldShowMobilePrompt(false);
      setPromptMode('none');
      void postToServiceWorker({
        type: 'APP_INSTALLED',
        isMobile: getCurrentEnvironment(false).isMobile,
      });
    };

    const handleSwMessage = (event: MessageEvent) => {
      const data = event.data as
        | { type?: string }
        | SwDecisionMessage
        | null
        | undefined;
      if (!data || typeof data !== 'object' || typeof data.type !== 'string') {
        return;
      }

      if (data.type === 'SW_CHECK_INSTALL_STATUS') {
        void syncInstallStatus();
        return;
      }

      if (data.type === 'SW_INSTALL_PROMPT_DECISION') {
        const decision = data as SwDecisionMessage;
        swRespondedRef.current = true;
        setDecisionSource('service-worker');
        setIsInstalled(Boolean(decision.isInstalled));
        setIsMobile(Boolean(decision.isMobile));
        setShouldShowMobilePrompt(Boolean(decision.shouldShowPrompt));
        setPromptMode(decision.mode || 'none');
      }
    };

    const handleViewportOrModeChange = () => {
      void syncInstallStatus();
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener('resize', handleViewportOrModeChange);

    const standaloneQuery = window.matchMedia?.('(display-mode: standalone)');
    standaloneQuery?.addEventListener?.('change', handleViewportOrModeChange);

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', handleSwMessage);
      navigator.serviceWorker.addEventListener('controllerchange', handleViewportOrModeChange);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('resize', handleViewportOrModeChange);
      standaloneQuery?.removeEventListener?.('change', handleViewportOrModeChange);
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('message', handleSwMessage);
        navigator.serviceWorker.removeEventListener('controllerchange', handleViewportOrModeChange);
      }
    };
  }, [postToServiceWorker, syncInstallStatus]);

  const install = useCallback(async () => {
    const promptEvent = deferredPromptRef.current;
    if (!promptEvent) return false;
    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    if (outcome === 'accepted') {
      deferredPromptRef.current = null;
      setDeferredPrompt(null);
      setIsInstalled(true);
      setShouldShowMobilePrompt(false);
      setPromptMode('none');
      void postToServiceWorker({
        type: 'APP_INSTALLED',
        isMobile: getCurrentEnvironment(false).isMobile,
      });
      return true;
    }
    return false;
  }, [postToServiceWorker]);

  const dismissMobilePrompt = useCallback(() => {
    const now = Date.now();
    try {
      window.localStorage.setItem(INSTALL_DISMISS_STORAGE_KEY, String(now));
    } catch {
      // Ignore storage failures in private browsing
    }
    setShouldShowMobilePrompt(false);
    setPromptMode('none');
    void postToServiceWorker({
      type: 'DISMISS_INSTALL_PROMPT',
      dismissedAt: now,
    });
  }, [postToServiceWorker]);

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    isMobile,
    shouldShowMobilePrompt,
    promptMode,
    decisionSource,
    install,
    dismissMobilePrompt,
  };
}
