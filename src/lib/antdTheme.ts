import type { ThemeConfig } from 'antd';
import { theme } from 'antd';

/**
 * Light theme tokens (default)
 */
const lightTokens = {
  colorPrimary: '#1677ff',
  colorInfo: '#1677ff',
  colorSuccess: '#16a34a',
  colorWarning: '#d97706',
  colorError: '#dc2626',
  colorTextBase: '#141e2e',
  colorTextSecondary: '#526075',
  colorBgLayout: '#f5f7fa',
  colorBgContainer: '#ffffff',
  colorBorder: '#d9e0ea',
  colorBorderSecondary: '#e8edf4',
  borderRadius: 8,
  borderRadiusLG: 10,
  borderRadiusSM: 6,
  fontFamily:
    "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
  fontFamilyCode: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  fontSize: 14,
  controlHeight: 36,
  controlHeightLG: 42,
  boxShadowTertiary:
    '0 1px 2px 0 rgba(15, 23, 42, 0.03), 0 1px 6px -1px rgba(15, 23, 42, 0.02), 0 2px 4px 0 rgba(15, 23, 42, 0.02)',
};

/**
 * Dark theme tokens
 */
const darkTokens = {
  colorPrimary: '#3b82f6',
  colorInfo: '#3b82f6',
  colorSuccess: '#22c55e',
  colorWarning: '#f59e0b',
  colorError: '#ef4444',
  colorTextBase: '#f1f5f9',
  colorTextSecondary: '#94a3b8',
  colorBgLayout: '#0f172a',
  colorBgContainer: '#1e293b',
  colorBorder: '#334155',
  colorBorderSecondary: '#1e293b',
  borderRadius: 8,
  borderRadiusLG: 10,
  borderRadiusSM: 6,
  fontFamily:
    "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
  fontFamilyCode: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  fontSize: 14,
  controlHeight: 36,
  controlHeightLG: 42,
  boxShadowTertiary:
    '0 1px 2px 0 rgba(0, 0, 0, 0.3), 0 1px 6px -1px rgba(0, 0, 0, 0.2), 0 2px 4px 0 rgba(0, 0, 0, 0.2)',
};

/**
 * Light theme component overrides
 */
const lightComponents = {
  Layout: {
    bodyBg: '#f5f7fa',
    headerBg: '#ffffff',
    headerHeight: 64,
    headerPadding: '0 24px',
    siderBg: '#ffffff',
    triggerBg: '#f8fafc',
    triggerColor: '#141e2e',
  },
  Menu: {
    itemBorderRadius: 8,
    itemHeight: 40,
    itemMarginInline: 10,
    itemSelectedBg: '#e6f4ff',
    itemSelectedColor: '#1677ff',
    darkItemBg: '#001529',
    darkSubMenuItemBg: '#000c17',
    darkItemSelectedBg: '#1677ff',
  },
  Card: {
    borderRadiusLG: 10,
    headerFontSize: 15,
    headerFontSizeSM: 14,
    paddingLG: 20,
  },
  Table: {
    headerBg: '#f8fafc',
    headerColor: '#475569',
    headerSplitColor: '#e8edf4',
    borderColor: '#edf1f7',
    rowHoverBg: '#f5f9ff',
  },
  Button: {
    fontWeight: 500,
    primaryShadow: '0 2px 0 rgba(22, 119, 255, 0.12)',
  },
  Statistic: {
    titleFontSize: 13,
    contentFontSize: 26,
  },
  Segmented: {
    trackBg: '#eef2f6',
    itemSelectedBg: '#ffffff',
  },
  Tabs: {
    inkBarColor: '#1677ff',
    itemSelectedColor: '#1677ff',
    itemActiveColor: '#1677ff',
  },
};

/**
 * Dark theme component overrides
 */
const darkComponents = {
  Layout: {
    bodyBg: '#0f172a',
    headerBg: '#1e293b',
    headerHeight: 64,
    headerPadding: '0 24px',
    siderBg: '#1e293b',
    triggerBg: '#0f172a',
    triggerColor: '#f1f5f9',
  },
  Menu: {
    itemBorderRadius: 8,
    itemHeight: 40,
    itemMarginInline: 10,
    itemSelectedBg: '#1e3a5f',
    itemSelectedColor: '#60a5fa',
    darkItemBg: '#0f172a',
    darkSubMenuItemBg: '#020617',
    darkItemSelectedBg: '#3b82f6',
  },
  Card: {
    borderRadiusLG: 10,
    headerFontSize: 15,
    headerFontSizeSM: 14,
    paddingLG: 20,
  },
  Table: {
    headerBg: '#1e293b',
    headerColor: '#94a3b8',
    headerSplitColor: '#334155',
    borderColor: '#334155',
    rowHoverBg: '#1e3a5f',
  },
  Button: {
    fontWeight: 500,
    primaryShadow: '0 2px 0 rgba(59, 130, 246, 0.3)',
  },
  Statistic: {
    titleFontSize: 13,
    contentFontSize: 26,
  },
  Segmented: {
    trackBg: '#1e293b',
    itemSelectedBg: '#334155',
  },
  Tabs: {
    inkBarColor: '#3b82f6',
    itemSelectedColor: '#60a5fa',
    itemActiveColor: '#60a5fa',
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
