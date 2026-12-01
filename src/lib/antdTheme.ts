import type { ThemeConfig } from 'antd';
import { theme } from 'antd';

/**
 * Light theme tokens — cool paper surfaces, indigo primary
 */
const lightTokens = {
  colorPrimary: '#4f46e5',
  colorInfo: '#4f46e5',
  colorSuccess: '#15803d',
  colorWarning: '#d97706',
  colorError: '#e11d48',
  colorTextBase: '#171a2b',
  colorTextSecondary: '#565e78',
  colorTextTertiary: '#626b85',
  colorTextQuaternary: '#9aa3c0',
  colorTextDescription: '#565e78',
  colorTextPlaceholder: '#9aa3c0',
  colorTextLabel: '#3f4560',
  colorTextHeading: '#171a2b',
  colorBgLayout: '#f6f7fb',
  colorBgContainer: '#ffffff',
  colorBorder: '#e7e9f2',
  colorBorderSecondary: '#eef0f6',
  borderRadius: 14,
  borderRadiusLG: 18,
  borderRadiusSM: 10,
  fontFamily:
    "'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  fontFamilyCode: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  fontSize: 14,
  controlHeight: 40,
  controlHeightLG: 46,
  boxShadowTertiary:
    '0 1px 2px 0 rgba(23, 26, 43, 0.04), 0 2px 8px -2px rgba(23, 26, 43, 0.06), 0 4px 16px -8px rgba(79, 70, 229, 0.08)',
};

/**
 * Dark theme tokens
 */
const darkTokens = {
  colorPrimary: '#818cf8',
  colorInfo: '#818cf8',
  colorSuccess: '#34d399',
  colorWarning: '#fbbf24',
  colorError: '#fb7185',
  colorTextBase: '#eceef8',
  colorTextSecondary: '#aab2cc',
  colorTextTertiary: '#9aa3c0',
  colorTextQuaternary: '#7c86a6',
  colorTextDescription: '#aab2cc',
  colorTextPlaceholder: '#7c86a6',
  colorTextLabel: '#c6cdea',
  colorTextHeading: '#eceef8',
  colorBgLayout: '#0b0d17',
  colorBgContainer: '#141728',
  colorBorder: '#262b42',
  colorBorderSecondary: '#1f2438',
  borderRadius: 14,
  borderRadiusLG: 18,
  borderRadiusSM: 10,
  fontFamily:
    "'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  fontFamilyCode: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  fontSize: 14,
  controlHeight: 40,
  controlHeightLG: 46,
  boxShadowTertiary:
    '0 1px 2px 0 rgba(0, 0, 0, 0.4), 0 2px 8px -2px rgba(0, 0, 0, 0.4), 0 4px 16px -8px rgba(129, 140, 248, 0.12)',
};

/**
 * Light theme component overrides
 */
const lightComponents = {
  Layout: {
    bodyBg: '#f6f7fb',
    headerBg: '#ffffff',
    headerHeight: 72,
    headerPadding: '0 24px',
    siderBg: '#ffffff',
    triggerBg: '#eef0f6',
    triggerColor: '#171a2b',
  },
  Menu: {
    itemBorderRadius: 10,
    itemHeight: 44,
    itemMarginInline: 12,
    itemSelectedBg: '#e0e7ff',
    itemSelectedColor: '#4338ca',
    darkItemBg: '#0b0d17',
    darkSubMenuItemBg: '#10131f',
    darkItemSelectedBg: '#23264a',
  },
  Card: {
    borderRadiusLG: 18,
    headerFontSize: 16,
    headerFontSizeSM: 14,
    paddingLG: 24,
  },
  Table: {
    headerBg: '#f1f2f8',
    headerColor: '#626b85',
    headerSplitColor: '#e7e9f2',
    borderColor: '#e7e9f2',
    rowHoverBg: '#f2f4fe',
  },
  Button: {
    fontWeight: 600,
    primaryShadow: '0 2px 8px -2px rgba(79, 70, 229, 0.45)',
    borderRadius: 12,
  },
  Statistic: {
    titleFontSize: 14,
    contentFontSize: 32,
  },
  Segmented: {
    trackBg: '#e7e9f2',
    itemSelectedBg: '#ffffff',
    borderRadius: 12,
  },
  Tabs: {
    inkBarColor: '#4f46e5',
    itemSelectedColor: '#4338ca',
    itemActiveColor: '#4f46e5',
    itemMargin: 16,
  },
  Input: {
    borderRadius: 12,
    controlHeight: 40,
    controlHeightLG: 46,
  },
  Select: {
    borderRadius: 12,
    controlHeight: 40,
    controlHeightLG: 46,
    optionSelectedBg: '#e0e7ff',
  },
};

/**
 * Dark theme component overrides
 */
const darkComponents = {
  Layout: {
    bodyBg: '#0b0d17',
    headerBg: '#141728',
    headerHeight: 72,
    headerPadding: '0 24px',
    siderBg: '#10131f',
    triggerBg: '#0b0d17',
    triggerColor: '#eceef8',
  },
  Menu: {
    itemBorderRadius: 10,
    itemHeight: 44,
    itemMarginInline: 12,
    itemSelectedBg: '#23264a',
    itemSelectedColor: '#a5b4fc',
    darkItemBg: '#0b0d17',
    darkSubMenuItemBg: '#10131f',
    darkItemSelectedBg: '#23264a',
    darkItemSelectedColor: '#a5b4fc',
  },
  Card: {
    borderRadiusLG: 18,
    headerFontSize: 16,
    headerFontSizeSM: 14,
    paddingLG: 24,
  },
  Table: {
    headerBg: '#141728',
    headerColor: '#9aa3c0',
    headerSplitColor: '#262b42',
    borderColor: '#262b42',
    rowHoverBg: '#1a1e30',
  },
  Button: {
    fontWeight: 600,
    primaryShadow: '0 2px 10px -2px rgba(129, 140, 248, 0.35)',
    borderRadius: 12,
  },
  Statistic: {
    titleFontSize: 14,
    contentFontSize: 32,
  },
  Segmented: {
    trackBg: '#161a2b',
    itemSelectedBg: '#2c3149',
    borderRadius: 12,
  },
  Tabs: {
    inkBarColor: '#818cf8',
    itemSelectedColor: '#a5b4fc',
    itemActiveColor: '#a5b4fc',
    itemMargin: 16,
  },
  Input: {
    borderRadius: 12,
    controlHeight: 40,
    controlHeightLG: 46,
  },
  Select: {
    borderRadius: 12,
    controlHeight: 40,
    controlHeightLG: 46,
    optionSelectedBg: '#23264a',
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
