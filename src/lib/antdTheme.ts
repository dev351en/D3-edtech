import type { ThemeConfig } from 'antd';
import { theme } from 'antd';

/**
 * Light theme tokens
 */
const lightTokens = {
  colorPrimary: '#1e3a5f',
  colorInfo: '#1e3a5f',
  colorSuccess: '#166534',
  colorWarning: '#b45309',
  colorError: '#b91c1c',
  colorTextBase: '#1a1a2e',
  colorTextSecondary: '#5f5f70',
  colorTextTertiary: '#5f5f70',
  colorTextQuaternary: '#6b6b7a',
  colorTextDescription: '#5f5f70',
  colorTextPlaceholder: '#6b6b7a',
  colorTextLabel: '#4a4a5a',
  colorTextHeading: '#1a1a2e',
  colorBgLayout: '#faf9f6',
  colorBgContainer: '#ffffff',
  colorBorder: '#e8e4dc',
  colorBorderSecondary: '#e8e4dc',
  borderRadius: 10,
  borderRadiusLG: 14,
  borderRadiusSM: 8,
  fontFamily:
    "'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  fontFamilyCode: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  fontSize: 14,
  controlHeight: 40,
  controlHeightLG: 46,
  boxShadowTertiary:
    '0 1px 2px 0 rgba(26, 26, 46, 0.03), 0 1px 6px -1px rgba(26, 26, 46, 0.02), 0 2px 4px 0 rgba(26, 26, 46, 0.02)',
};

/**
 * Dark theme tokens
 */
const darkTokens = {
  colorPrimary: '#60a5fa',
  colorInfo: '#60a5fa',
  colorSuccess: '#22c55e',
  colorWarning: '#f59e0b',
  colorError: '#ef4444',
  colorTextBase: '#f0efe8',
  colorTextSecondary: '#a5a5b0',
  colorTextTertiary: '#a5a5b0',
  colorTextQuaternary: '#8a8a9a',
  colorTextDescription: '#a5a5b0',
  colorTextPlaceholder: '#8a8a9a',
  colorTextLabel: '#c8c8d2',
  colorTextHeading: '#f0efe8',
  colorBgLayout: '#0c0e14',
  colorBgContainer: '#13161e',
  colorBorder: '#2a2e3a',
  colorBorderSecondary: '#1e2a3e',
  borderRadius: 10,
  borderRadiusLG: 14,
  borderRadiusSM: 8,
  fontFamily:
    "'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  fontFamilyCode: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  fontSize: 14,
  controlHeight: 40,
  controlHeightLG: 46,
  boxShadowTertiary:
    '0 1px 2px 0 rgba(0, 0, 0, 0.3), 0 1px 6px -1px rgba(0, 0, 0, 0.2), 0 2px 4px 0 rgba(0, 0, 0, 0.2)',
};

/**
 * Light theme component overrides
 */
const lightComponents = {
  Layout: {
    bodyBg: '#faf9f6',
    headerBg: '#ffffff',
    headerHeight: 72,
    headerPadding: '0 24px',
    siderBg: '#ffffff',
    triggerBg: '#f3f1ec',
    triggerColor: '#1a1a2e',
  },
  Menu: {
    itemBorderRadius: 10,
    itemHeight: 44,
    itemMarginInline: 12,
    itemSelectedBg: '#e8eef5',
    itemSelectedColor: '#1e3a5f',
    darkItemBg: '#0c0e14',
    darkSubMenuItemBg: '#0a0c11',
    darkItemSelectedBg: '#3b82f6',
  },
  Card: {
    borderRadiusLG: 14,
    headerFontSize: 16,
    headerFontSizeSM: 14,
    paddingLG: 24,
  },
  Table: {
    headerBg: '#f3f1ec',
    headerColor: '#6b6b7a',
    headerSplitColor: '#e8e4dc',
    borderColor: '#e8e4dc',
    rowHoverBg: '#f8fafc',
  },
  Button: {
    fontWeight: 600,
    primaryShadow: '0 2px 0 rgba(30, 58, 95, 0.12)',
    borderRadius: 10,
  },
  Statistic: {
    titleFontSize: 14,
    contentFontSize: 32,
  },
  Segmented: {
    trackBg: '#e8e4dc',
    itemSelectedBg: '#ffffff',
    borderRadius: 10,
  },
  Tabs: {
    inkBarColor: '#1e3a5f',
    itemSelectedColor: '#1e3a5f',
    itemActiveColor: '#1e3a5f',
    itemMargin: 16,
  },
  Input: {
    borderRadius: 10,
    controlHeight: 40,
    controlHeightLG: 46,
  },
  Select: {
    borderRadius: 10,
    controlHeight: 40,
    controlHeightLG: 46,
    optionSelectedBg: '#e8eef5',
  },
};

/**
 * Dark theme component overrides
 */
const darkComponents = {
  Layout: {
    bodyBg: '#0c0e14',
    headerBg: '#13161e',
    headerHeight: 72,
    headerPadding: '0 24px',
    siderBg: '#13161e',
    triggerBg: '#0c0e14',
    triggerColor: '#f0efe8',
  },
  Menu: {
    itemBorderRadius: 10,
    itemHeight: 44,
    itemMarginInline: 12,
    itemSelectedBg: '#1e2a3e',
    itemSelectedColor: '#60a5fa',
    darkItemBg: '#0c0e14',
    darkSubMenuItemBg: '#0a0c11',
    darkItemSelectedBg: '#1e2a3e',
    darkItemSelectedColor: '#60a5fa',
  },
  Card: {
    borderRadiusLG: 14,
    headerFontSize: 16,
    headerFontSizeSM: 14,
    paddingLG: 24,
  },
  Table: {
    headerBg: '#13161e',
    headerColor: '#8a8a9a',
    headerSplitColor: '#2a2e3a',
    borderColor: '#2a2e3a',
    rowHoverBg: '#1a1e28',
  },
  Button: {
    fontWeight: 600,
    primaryShadow: '0 2px 0 rgba(96, 165, 250, 0.25)',
    borderRadius: 10,
  },
  Statistic: {
    titleFontSize: 14,
    contentFontSize: 32,
  },
  Segmented: {
    trackBg: '#1a1e28',
    itemSelectedBg: '#2a2e3a',
    borderRadius: 10,
  },
  Tabs: {
    inkBarColor: '#60a5fa',
    itemSelectedColor: '#60a5fa',
    itemActiveColor: '#60a5fa',
    itemMargin: 16,
  },
  Input: {
    borderRadius: 10,
    controlHeight: 40,
    controlHeightLG: 46,
  },
  Select: {
    borderRadius: 10,
    controlHeight: 40,
    controlHeightLG: 46,
    optionSelectedBg: '#1e2a3e',
  },
};

/**
 * Light theme configuration
 */
export const antdLightTheme: ThemeConfig = {
  algorithm: theme.defaultAlgorithm,
  cssVar: { key: 'd3v-antd' },
  token: lightTokens,
  components: lightComponents,
};

/**
 * Dark theme configuration
 */
export const antdDarkTheme: ThemeConfig = {
  algorithm: theme.darkAlgorithm,
  cssVar: { key: 'd3v-antd' },
  token: darkTokens,
  components: darkComponents,
};

/**
 * Combined theme export for backward compatibility
 * @deprecated Use antdLightTheme or antdDarkTheme directly
 */
export const antdCorporateTheme = antdLightTheme;