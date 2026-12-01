import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { Button } from './ui/button';
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
} from './ui/dialog';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface MobileInstallPromptProps {
  /** Offset cleanly above the mobile bottom navigation bar when signed in */
  hasBottomNav?: boolean;
}

/**
 * Mobile install nudge.
 *
 * Built from Tailwind + coss primitives rather than Ant Design: this component
 * sits on the public landing page, so importing antd here would drag the whole
 * framework onto first paint. The `usePWAInstall` hook keeps its
 * `beforeinstallprompt` listener mounted from the first render, which is why
 * this component is not lazy-loaded.
 */
export const MobileInstallPrompt: React.FC<MobileInstallPromptProps> = ({
  hasBottomNav = false,
}) => {
  const {
    isInstallable,
    isInstalled,
    isIOS,
    shouldShowMobilePrompt,
    decisionSource,
    install,
    dismissMobilePrompt,
  } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [installing, setInstalling] = useState(false);

  if (isInstalled || !shouldShowMobilePrompt) {
    return null;
  }

  const handleInstallClick = async () => {
    if (!isInstallable) {
      setShowGuide(true);
      return;
    }
    setInstalling(true);
    try {
      await install();
    } finally {
      setInstalling(false);
    }
  };

  return (
    <>
      <aside
        aria-label="Install D3V3NDRA Classes App"
        data-testid="mobile-install-prompt"
        data-sw-source={decisionSource}
        data-enter="fade-up"
        className={`fixed inset-x-3 z-40 md:hidden ${
          hasBottomNav ? 'bottom-[74px]' : 'bottom-4'
        }`}
      >
        <div className="mx-auto flex max-w-md items-center gap-3 rounded-xl border border-border bg-card px-3 py-2.5 shadow-lg">
          <img
            src="/images/logo-light.png"
            alt=""
            width={40}
            height={40}
            className="size-10 shrink-0 rounded-lg border border-border bg-card object-contain p-0.5"
          />
          <div className="min-w-0 flex-1">
            <p className="m-0 truncate text-xs font-semibold text-foreground">
              Install D3V3NDRA App
            </p>
            <p className="m-0 truncate text-[11px] text-muted-foreground">
              {isIOS
                ? 'Add to Home Screen for app mode.'
                : 'Quick access to notes & assessments.'}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Button type="button" size="xs" loading={installing} onClick={handleInstallClick}>
              {!installing && (isIOS && !isInstallable ? <Share aria-hidden="true" /> : <Download aria-hidden="true" />)}
              <span>Install</span>
            </Button>
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              onClick={dismissMobilePrompt}
              aria-label="Dismiss install prompt"
            >
              <X aria-hidden="true" />
            </Button>
          </div>
        </div>
      </aside>

      <Dialog open={showGuide} onOpenChange={setShowGuide}>
        <DialogPopup className="max-w-md">
          <DialogHeader>
            <DialogTitle>Install D3V3NDRA on Your Phone</DialogTitle>
            <DialogDescription>
              Three taps, then the portal opens full-screen from your home screen.
            </DialogDescription>
          </DialogHeader>
          <DialogPanel className="flex flex-col gap-4 text-sm text-foreground">
            {isIOS ? (
              <ol className="list-decimal space-y-2 ps-5">
                <li>
                  Tap the <strong>Share</strong> icon in your Safari bottom toolbar.
                </li>
                <li>
                  Scroll down and tap <strong>Add to Home Screen</strong>.
                </li>
                <li>
                  Tap <strong>Add</strong> to launch D3V3NDRA in standalone app mode.
                </li>
              </ol>
            ) : (
              <ol className="list-decimal space-y-2 ps-5">
                <li>
                  Tap the browser menu icon (<strong>⋮</strong>) in Chrome or Edge.
                </li>
                <li>
                  Select <strong>Install App</strong> or <strong>Add to Home Screen</strong>.
                </li>
                <li>
                  Confirm installation to open <strong>D3V3NDRA</strong> in standalone mode.
                </li>
              </ol>
            )}
            <div className="rounded-lg border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
              <p className="m-0 font-semibold text-foreground">Standalone experience</p>
              <p className="m-0 mt-1">
                Once installed, this prompt hides automatically and your library, exams, and fee QR
                open full-screen directly from your home screen.
              </p>
            </div>
          </DialogPanel>
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="ghost" />}>Close</DialogClose>
            <Button
              type="button"
              onClick={() => {
                setShowGuide(false);
                dismissMobilePrompt();
              }}
            >
              Got it
            </Button>
          </DialogFooter>
        </DialogPopup>
      </Dialog>
    </>
  );
};
