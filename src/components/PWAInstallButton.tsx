import React, { useState } from 'react';
import { Download, ShieldCheck, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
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

interface PWAInstallButtonProps {
  variant?: 'light' | 'navy';
}

/**
 * Header install entry point. Kept on the Tailwind + coss stack because it
 * renders on the public landing page, where Ant Design would otherwise be
 * pulled in for one button and one modal.
 */
export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'light' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [installing, setInstalling] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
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
      <Button
        type="button"
        size="sm"
        variant={variant === 'navy' ? 'default' : 'outline'}
        loading={installing}
        onClick={handleClick}
      >
        {!installing &&
          (isInstallable ? <Download aria-hidden="true" /> : <Smartphone aria-hidden="true" />)}
        {isInstallable ? 'Install App' : 'Get Mobile App'}
      </Button>

      <Dialog open={showGuide} onOpenChange={setShowGuide}>
        <DialogPopup className="max-w-md">
          <DialogHeader>
            <DialogTitle>Install D3V3NDRA Learning Portal</DialogTitle>
            <DialogDescription>
              Add the full-screen learning portal to your home screen for quick mobile access.
            </DialogDescription>
          </DialogHeader>
          <DialogPanel className="flex flex-col gap-4 text-sm text-foreground">
            {isIOS ? (
              <ol className="list-decimal space-y-2 ps-5">
                <li>
                  Open this portal in <strong>Safari</strong> on iPhone or iPad.
                </li>
                <li>
                  Tap the <strong>Share</strong> icon in the bottom toolbar.
                </li>
                <li>
                  Scroll down and tap <strong>Add to Home Screen</strong>.
                </li>
              </ol>
            ) : (
              <ol className="list-decimal space-y-2 ps-5">
                <li>
                  Open this portal in <strong>Chrome</strong> or <strong>Edge</strong> on Android or
                  desktop.
                </li>
                <li>
                  Open the browser menu and select <strong>Install App</strong> or{' '}
                  <strong>Add to Home Screen</strong>.
                </li>
                <li>
                  Launch <strong>D3V3NDRA</strong> directly from your home screen in standalone
                  mode.
                </li>
              </ol>
            )}
            <Alert variant="info">
              <ShieldCheck aria-hidden="true" />
              <AlertTitle>Play Protect Ready</AlertTitle>
              <AlertDescription>
                Pre-configured with Trusted Web Activity (TWA) manifest and Digital Asset Links for
                standalone mobile installation.
              </AlertDescription>
            </Alert>
          </DialogPanel>
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="ghost" />}>Close</DialogClose>
            <DialogClose render={<Button type="button" />}>Got It</DialogClose>
          </DialogFooter>
        </DialogPopup>
      </Dialog>
    </>
  );
};
