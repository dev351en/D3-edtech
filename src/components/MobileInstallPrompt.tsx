import React, { useState } from 'react';
import { Alert, Button, Card, Modal, Typography } from 'antd';
import { CloseOutlined, DownloadOutlined, ShareAltOutlined } from '@ant-design/icons';
import { AnimatePresence, motion } from 'motion/react';
import { usePWAInstall } from '../hooks/usePWAInstall';

const { Text } = Typography;

interface MobileInstallPromptProps {
  /** Offset cleanly above the mobile bottom navigation bar when signed in */
  hasBottomNav?: boolean;
}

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
    if (isInstallable) {
      setInstalling(true);
      try {
        await install();
      } finally {
        setInstalling(false);
      }
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <AnimatePresence>
        <motion.aside
          key="mobile-install-prompt"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          aria-label="Install D3V3NDRA Classes App"
          data-testid="mobile-install-prompt"
          data-sw-source={decisionSource}
          className={`fixed inset-x-3 z-40 md:hidden ${
            hasBottomNav ? 'bottom-[74px]' : 'bottom-4'
          }`}
        >
          <Card
            size="small"
            className="mx-auto max-w-md border-[#d9e0ea] shadow-lg"
            styles={{ body: { padding: '10px 12px' } }}
          >
            <div className="flex items-center gap-3">
              <img
                src="/pwa-192x192.png"
                alt="D3V3NDRA App Icon"
                className="size-10 shrink-0 rounded-lg border border-[#e6ebf2] bg-white object-contain p-0.5"
              />
              <div className="min-w-0 flex-1">
                <Text strong className="block truncate text-xs text-[#141e2e]">
                  Install D3V3NDRA App
                </Text>
                <Text type="secondary" className="block truncate text-[11px]">
                  {isIOS
                    ? 'Add to Home Screen for app mode.'
                    : 'Quick access to notes & assessments.'}
                </Text>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  type="primary"
                  size="small"
                  loading={installing}
                  icon={isIOS && !isInstallable ? <ShareAltOutlined /> : <DownloadOutlined />}
                  onClick={handleInstallClick}
                >
                  Install App
                </Button>
                <Button
                  type="text"
                  size="small"
                  icon={<CloseOutlined />}
                  onClick={dismissMobilePrompt}
                  aria-label="Dismiss install prompt"
                />
              </div>
            </div>
          </Card>
        </motion.aside>
      </AnimatePresence>

      <Modal
        open={showGuide}
        onCancel={() => setShowGuide(false)}
        title="Install D3V3NDRA on Your Phone"
        footer={[
          <Button key="close" onClick={() => setShowGuide(false)}>
            Close
          </Button>,
          <Button
            key="ok"
            type="primary"
            onClick={() => {
              setShowGuide(false);
              dismissMobilePrompt();
            }}
          >
            Got It
          </Button>,
        ]}
      >
        <div className="flex flex-col gap-4 pt-2 text-sm text-[#141e2e]">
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
          <Alert
            type="info"
            showIcon
            title="Standalone Experience"
            description="Once installed, this prompt hides automatically and your library, exams, and fee QR open full-screen directly from your home screen."
          />
        </div>
      </Modal>
    </>
  );
};
