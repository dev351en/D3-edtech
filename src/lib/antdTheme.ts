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
  colorPrimary: '#2563eb',
  colorInfo: '#2563eb',
  colorSuccess: '#16a34a',
  colorWarning: '#d97706',
  colorError: '#dc2626',
  colorTextBase: '#e8edf5',
  colorTextSecondary: '#8a9ab8',
  colorBgLayout: '#0b1220',
  colorBgContainer: '#111828',
  colorBorder: '#243048',
  colorBorderSecondary: '#172540',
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
    bodyBg: '#0b1220',
    headerBg: '#111828',
    headerHeight: 64,
    headerPadding: '0 24px',
    siderBg: '#111828',
    triggerBg: '#0b1220',
    triggerColor: '#e8edf5',
  },
  Menu: {
    itemBorderRadius: 8,
    itemHeight: 40,
    itemMarginInline: 10,
    itemSelectedBg: '#172540',
    itemSelectedColor: '#7aa3e8',
    darkItemBg: '#0b1220',
    darkSubMenuItemBg: '#060a14',
    darkItemSelectedBg: '#2563eb',
  },
  Card: {
    borderRadiusLG: 10,
    headerFontSize: 15,
    headerFontSizeSM: 14,
    paddingLG: 20,
  },
  Table: {
    headerBg: '#111828',
    headerColor: '#8a9ab8',
    headerSplitColor: '#243048',
    borderColor: '#243048',
    rowHoverBg: '#172540',
  },
  Button: {
    fontWeight: 500,
    primaryShadow: '0 2px 0 rgba(37, 99, 235, 0.25)',
  },
  Statistic: {
    titleFontSize: 13,
    contentFontSize: 26,
  },
  Segmented: {
    trackBg: '#111828',
    itemSelectedBg: '#243048',
  },
  Tabs: {
    inkBarColor: '#2563eb',
    itemSelectedColor: '#7aa3e8',
    itemActiveColor: '#7aa3e8',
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
