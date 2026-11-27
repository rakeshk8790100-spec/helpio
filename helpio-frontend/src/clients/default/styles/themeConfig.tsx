import type { ThemeConfig } from 'antd'
import { theme as antdTheme } from 'antd'

/* ─────────────────────────────────────────
   Brand palette (single source of truth)
   ───────────────────────────────────────── */
export const BRAND = {
  primary:    '#4f46e5',   // Indigo 600: the app's tint (flat, iOS-style)
  primaryHov: '#4338ca',   // Indigo 700: pressed
  secondary:  '#8b5cf6',   // Violet 500
  accent:     '#a78bfa',   // Violet 400
  success:    '#10b981',   // Emerald 500 (switches, success)
  warning:    '#f59e0b',   // Amber 500
  error:      '#dc2626',   // Red 600
  info:       '#0ea5e9',   // Sky 500

  /* Neutral greys: Tailwind slate, the same family the components use */
  neutral50:  '#f8fafc',
  neutral100: '#f1f5f9',
  neutral200: '#e2e8f0',
  neutral300: '#cbd5e1',
  neutral400: '#94a3b8',
  neutral500: '#64748b',
  neutral600: '#475569',
  neutral700: '#334155',
  neutral800: '#1e293b',
  neutral900: '#0f172a',

  /* Surface colours */
  surfaceLight: '#ffffff',
  surfaceDark:  '#0f0f17',
  bgLight:      '#f1f5f9',   // Slate 100 ≈ iOS grouped background
  bgDark:       '#050507',

  /* Typography: the device's system font (SF Pro on Apple), Inter only as a fallback name */
  fontFamily: `-apple-system, BlinkMacSystemFont, 'SF Pro Text', system-ui, 'Segoe UI', Roboto, Inter, 'Helvetica Neue', Arial, sans-serif`,
  fontMono:   `'SF Mono', ui-monospace, 'JetBrains Mono', Menlo, monospace`,

  /* Border radius */
  radiusSm:  8,
  radiusMd:  12,
  radiusLg:  16,
  radiusXl:  20,
  radiusFull: 9999,

  /* Motion */
  durationFast: '0.15s',
  durationBase: '0.25s',
  durationSlow: '0.35s',
}

/* ─────────────────────────────────────────
   Shared token overrides (light + dark)
   ───────────────────────────────────────── */
const sharedTokens: ThemeConfig['token'] = {
  /* Brand */
  colorPrimary:          BRAND.primary,
  colorSuccess:          BRAND.success,
  colorWarning:          BRAND.warning,
  colorError:            BRAND.error,
  colorInfo:             BRAND.info,

  /* Typography */
  fontFamily:            BRAND.fontFamily,
  fontFamilyCode:        BRAND.fontMono,
  fontSize:              16,
  fontSizeSM:            13,
  fontSizeLG:            17,
  fontSizeXL:            20,
  fontSizeHeading1:      36,
  fontSizeHeading2:      28,
  fontSizeHeading3:      22,
  fontSizeHeading4:      18,
  fontSizeHeading5:      16,

  /* Line height */
  lineHeight:            1.4,
  lineHeightLG:          1.35,
  lineHeightSM:          1.35,

  /* Spacing */
  padding:               16,
  paddingSM:             12,
  paddingXS:             8,
  paddingLG:             24,
  margin:                16,
  marginSM:              12,
  marginXS:              8,
  marginLG:              24,

  /* Border */
  borderRadius:          BRAND.radiusMd,
  borderRadiusSM:        BRAND.radiusSm,
  borderRadiusLG:        BRAND.radiusLg,
  borderRadiusOuter:     BRAND.radiusMd,

  /* Motion */
  motionDurationFast:    BRAND.durationFast,
  motionDurationMid:     BRAND.durationBase,
  motionDurationSlow:    BRAND.durationSlow,
  motionEaseInOut:       'cubic-bezier(0.4, 0, 0.2, 1)',
  motionEaseOut:         'cubic-bezier(0, 0, 0.2, 1)',
  motionEaseInBack:      'cubic-bezier(0.71, -0.46, 0.88, 0.6)',


  /* Sizing */
  controlHeight:         44,
  controlHeightSM:       36,
  controlHeightLG:       50,
  wireframe:             false,
}

/* ─────────────────────────────────────────
   Component-level overrides
   ───────────────────────────────────────── */
const components: ThemeConfig['components'] = {
  // Flat, iOS-style: 50 / 44 / 36px tall, no shadow
  Button: {
    borderRadius:        12,
    borderRadiusLG:      14,
    borderRadiusSM:      10,
    fontWeight:          600,
    controlHeight:       44,
    controlHeightSM:     36,
    controlHeightLG:     50,
    contentFontSize:     16,
    contentFontSizeLG:   17,
    contentFontSizeSM:   15,
    paddingContentHorizontal: 20,
    primaryShadow:       'none',
    defaultShadow:       'none',
    dangerShadow:        'none',
  },

  // 16px text everywhere: iPhones zoom into any input under 16px
  Input: {
    borderRadius:        12,
    controlHeight:       44,
    controlHeightSM:     36,
    controlHeightLG:     50,
    inputFontSize:       16,
    inputFontSizeLG:     16,
    inputFontSizeSM:     16,
    paddingBlock:        10,
    paddingInline:       14,
    activeShadow:        'none',
  },

  InputNumber: {
    borderRadius:        12,
    controlHeight:       44,
    controlHeightLG:     50,
    inputFontSize:       16,
    inputFontSizeLG:     16,
    activeShadow:        'none',
  },

  Select: {
    borderRadius:        12,
    controlHeight:       44,
    controlHeightSM:     36,
    controlHeightLG:     50,
    fontSize:            16,
    optionHeight:        44,
    optionFontSize:      16,
    optionPadding:       '10px 12px',
    activeOutlineColor:  'transparent',
  },

  // iOS segmented control: grey track, white thumb
  Segmented: {
    borderRadius:        10,
    borderRadiusSM:      8,
    controlHeight:       36,
    trackBg:             'rgba(203, 213, 225, 0.55)',
    trackPadding:        2,
    itemSelectedBg:      '#ffffff',
    itemColor:           BRAND.neutral700,
    itemHoverColor:      BRAND.neutral900,
    itemSelectedColor:   BRAND.neutral900,
    fontSize:            15,
  },

  // iOS switch: green when on
  Switch: {
    colorPrimary:        BRAND.success,
    colorPrimaryHover:   BRAND.success,
    trackHeight:         31,
    trackMinWidth:       51,
    handleSize:          27,
  },

  Card: {
    borderRadius:        BRAND.radiusLg,
    paddingLG:           20,
  },

  Modal: {
    borderRadius:        BRAND.radiusXl,
  },

  Drawer: {
    borderRadius:        BRAND.radiusLg,
  },

  Table: {
    borderRadius:        BRAND.radiusMd,
    headerBg:            'transparent',
  },

  Tabs: {
    borderRadius:        BRAND.radiusMd,
    inkBarColor:         BRAND.primary,
    itemActiveColor:     BRAND.primary,
    itemSelectedColor:   BRAND.primary,
  },

  Form: {
    labelFontSize:       14,
    itemMarginBottom:    20,
  },

  Tag: {
    borderRadius:        BRAND.radiusFull,
  },

  Badge: {
    borderRadius:        BRAND.radiusFull,
  },

  Tooltip: {
    borderRadius:        BRAND.radiusMd,
  },

  Notification: {
    borderRadius:        BRAND.radiusLg,
  },

  Message: {
    borderRadius:        BRAND.radiusFull,
  },

  Alert: {
    borderRadiusLG:      14,
  },
}

/* ─────────────────────────────────────────
   Light theme
   ───────────────────────────────────────── */
export const lightTheme: ThemeConfig = {
  algorithm: antdTheme.defaultAlgorithm,
  token: {
    ...sharedTokens,
    colorBgBase:          BRAND.surfaceLight,
    colorTextBase:        BRAND.neutral900,
    colorBgContainer:     BRAND.surfaceLight,
    colorBgElevated:      BRAND.surfaceLight,
    colorBgLayout:        BRAND.bgLight,
    colorBorder:          BRAND.neutral200,
    colorBorderSecondary: BRAND.neutral100,
    colorText:            BRAND.neutral700,
    colorTextSecondary:   BRAND.neutral500,
    colorTextTertiary:    BRAND.neutral400,
    colorTextDisabled:    BRAND.neutral300,
    colorFill:            BRAND.neutral100,
    colorFillSecondary:   BRAND.neutral50,
    colorSplit:           BRAND.neutral100,
    // Soft, diffuse shadows for menus and popovers (iOS-like), none on controls
    boxShadow:
      '0 1px 2px rgba(15,23,42,0.06)',
    boxShadowSecondary:
      '0 12px 32px rgba(15,23,42,0.14), 0 2px 6px rgba(15,23,42,0.06)',
  },
  components,
}
