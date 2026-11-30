import React from 'react';
import { App as AntdApp, ConfigProvider } from 'antd';
import { StyleProvider } from '@ant-design/cssinjs';
import { MotionConfig } from 'motion/react';
import { antdDarkTheme, antdLightTheme } from '../lib/antdTheme';
import { useTheme } from '../contexts/ThemeContext';

/**
 * Ant Design, its CSS-in-JS runtime and Motion are only needed once a visitor
 * opens the sign-in screen or the portal. Keeping them in this module means the
 * public landing page never downloads them: only the lazy `SignInScreen` and
 * `PortalShell` chunks import this file.
 *
 * `StyleProvider layer` puts Ant's runtime CSS inside `@layer antd`, which sits
 * below Tailwind's utility layer (see src/index.css). Without it Ant's global
 * `a`/`button` rules outrank utility classes such as `bg-primary` or
 * `text-white/70`.
 */
export const PortalProviders: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { resolvedTheme } = useTheme();
  const antdTheme = resolvedTheme === 'dark' ? antdDarkTheme : antdLightTheme;

  return (
    <StyleProvider layer>
      <ConfigProvider theme={antdTheme}>
        <AntdApp>
          <MotionConfig reducedMotion="user">{children}</MotionConfig>
        </AntdApp>
      </ConfigProvider>
    </StyleProvider>
  );
};
