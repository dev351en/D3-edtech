import React, { useState } from 'react';
import { Alert, Button, Modal, Typography } from 'antd';
import { DownloadOutlined, MobileOutlined } from '@ant-design/icons';
import { usePWAInstall } from '../hooks/usePWAInstall';

const { Text } = Typography;

interface PWAInstallButtonProps {
  variant?: 'light' | 'navy';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'light' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <Button
        type={variant === 'navy' ? 'primary' : 'default'}
        ghost={variant === 'navy'}
        icon={isInstallable ? <DownloadOutlined /> : <MobileOutlined />}
        onClick={handleClick}
      >
        {isInstallable ? 'Install App' : 'Get Mobile App'}
      </Button>

      <Modal
        open={showGuide}
        onCancel={() => setShowGuide(false)}
        title="Install D3V3NDRA Learning Portal"
        footer={[
          <Button key="close" onClick={() => setShowGuide(false)}>
            Close
          </Button>,
          <Button key="ok" type="primary" onClick={() => setShowGuide(false)}>
            Got It
          </Button>,
        ]}
      >
        <div className="flex flex-col gap-4 pt-2 text-sm text-[#141e2e]">
          <Text type="secondary">
            Add the full-screen learning portal to your home screen for quick mobile access.
          </Text>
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
                Launch <strong>D3V3NDRA</strong> directly from your home screen in standalone mode.
              </li>
            </ol>
          )}
          <Alert
            type="info"
            showIcon
            title="Play Protect Ready"
            description="Pre-configured with Trusted Web Activity (TWA) manifest and Digital Asset Links for standalone mobile installation."
          />
        </div>
      </Modal>
    </>
  );
};
