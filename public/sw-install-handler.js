/**
 * Service Worker Install-State Event Handler for D3V3NDRA Classes Portal
 *
 * Loaded by the Workbox service worker via `importScripts('/sw-install-handler.js')`.
 * Detects whether the application is running outside standalone/installed mode on a
 * mobile device and notifies window clients to display the 'Install App' prompt.
 */

const INSTALL_STATE_CACHE = 'd3v3ndra-pwa-install-state-v1';
self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const response = await fetch('/', {cache: 'reload'});
    if (response.ok) await (await caches.open('portal-pages')).put('/', response);
  })().catch(() => {}));
});
const INSTALL_STATE_KEY = '/__pwa_install_state__';
const DISMISS_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

async function readInstallState() {
  try {
    const cache = await caches.open(INSTALL_STATE_CACHE);
    const res = await cache.match(INSTALL_STATE_KEY);
    if (!res) {
      return { installed: false, dismissedAt: null };
    }
    const parsed = await res.json();
    return {
      installed: Boolean(parsed && parsed.installed),
      dismissedAt: typeof parsed?.dismissedAt === 'number' ? parsed.dismissedAt : null,
    };
  } catch {
    return { installed: false, dismissedAt: null };
  }
}

async function writeInstallState(nextState) {
  try {
    const cache = await caches.open(INSTALL_STATE_CACHE);
    await cache.put(
      INSTALL_STATE_KEY,
      new Response(JSON.stringify(nextState), {
        headers: { 'Content-Type': 'application/json' },
      })
    );
  } catch {
    // Ignore storage quota errors in private browsing modes
  }
}

function evaluateInstallPrompt(payload, persistedState) {
  const now = typeof payload?.now === 'number' ? payload.now : Date.now();
  const isStandalone = Boolean(payload?.isStandalone);
  const isMobile = Boolean(payload?.isMobile);
  const isIOS = Boolean(payload?.isIOS);
  const hasBeforeInstallPrompt = Boolean(payload?.hasBeforeInstallPrompt);
  const clientDismissedAt =
    typeof payload?.dismissedAt === 'number' && Number.isFinite(payload.dismissedAt)
      ? payload.dismissedAt
      : null;

  const effectiveDismissedAt = Math.max(
    clientDismissedAt || 0,
    persistedState.dismissedAt || 0
  );

  // If the user is currently running in standalone mode, the app is installed.
  const isInstalled = isStandalone || Boolean(persistedState.installed);

  if (isInstalled) {
    return {
      shouldShowPrompt: false,
      isInstalled: true,
      isMobile,
      mode: 'none',
      reason: 'already_installed',
    };
  }

  if (!isMobile) {
    return {
      shouldShowPrompt: false,
      isInstalled: false,
      isMobile: false,
      mode: 'none',
      reason: 'desktop_device',
    };
  }

  if (effectiveDismissedAt > 0 && now - effectiveDismissedAt < DISMISS_COOLDOWN_MS) {
    return {
      shouldShowPrompt: false,
      isInstalled: false,
      isMobile: true,
      mode: 'none',
      reason: 'recently_dismissed',
    };
  }

  const mode = hasBeforeInstallPrompt
    ? 'native'
    : isIOS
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

// Broadcast an install-status probe to all controlled windows whenever the SW activates
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      try {
        await self.clients.claim();
        const windowClients = await self.clients.matchAll({
          type: 'window',
          includeUncontrolled: true,
        });
        for (const client of windowClients) {
          client.postMessage({ type: 'SW_CHECK_INSTALL_STATUS' });
        }
      } catch {
        // Non-fatal in constrained worker environments
      }
    })()
  );
});

// Handle install-status detection and cross-tab sync events from window clients
self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object' || typeof data.type !== 'string') {
    return;
  }

  if (data.type === 'CHECK_INSTALL_STATUS') {
    event.waitUntil(
      (async () => {
        const persisted = await readInstallState();
        // If a mobile user opens the browser tab after previously uninstalling,
        // only trust `isStandalone` or an explicit `appinstalled` flag in this session.
        const effectivePersisted = data.forceUninstalledCheck
          ? { ...persisted, installed: false }
          : persisted;

        if (data.isStandalone && !persisted.installed) {
          await writeInstallState({ ...persisted, installed: true });
        }

        const decision = evaluateInstallPrompt(data, effectivePersisted);
        if (event.source && typeof event.source.postMessage === 'function') {
          event.source.postMessage({
            type: 'SW_INSTALL_PROMPT_DECISION',
            ...decision,
          });
        }
      })()
    );
    return;
  }

  if (data.type === 'APP_INSTALLED') {
    event.waitUntil(
      (async () => {
        const persisted = await readInstallState();
        await writeInstallState({ ...persisted, installed: true });
        const windowClients = await self.clients.matchAll({
          type: 'window',
          includeUncontrolled: true,
        });
        for (const client of windowClients) {
          client.postMessage({
            type: 'SW_INSTALL_PROMPT_DECISION',
            shouldShowPrompt: false,
            isInstalled: true,
            isMobile: Boolean(data.isMobile),
            mode: 'none',
            reason: 'app_installed_event',
          });
        }
      })()
    );
    return;
  }

  if (data.type === 'DISMISS_INSTALL_PROMPT') {
    event.waitUntil(
      (async () => {
        const persisted = await readInstallState();
        const dismissedAt = typeof data.dismissedAt === 'number' ? data.dismissedAt : Date.now();
        await writeInstallState({ ...persisted, dismissedAt });
        const windowClients = await self.clients.matchAll({
          type: 'window',
          includeUncontrolled: true,
        });
        for (const client of windowClients) {
          client.postMessage({
            type: 'SW_INSTALL_PROMPT_DECISION',
            shouldShowPrompt: false,
            isInstalled: Boolean(persisted.installed),
            isMobile: true,
            mode: 'none',
            reason: 'recently_dismissed',
          });
        }
      })()
    );
  }
});
