export const Colors = {
  // Primary brand colors
  cream: '#FFEDA8',
  pink: '#FC89AC',
  mint: '#9FE2BF',

  // Extended palette
  creamDark: '#F5E090',
  pinkDark: '#F07095',
  mintDark: '#8AD4AA',

  // Semantic colors
  primary: '#FC89AC',
  secondary: '#FFEDA8',
  accent: '#9FE2BF',

  // UI colors
  background: '#FFFDF5',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  card: '#FFFFFF',
  cardElevated: '#FFFFFF',

  // Text colors
  text: '#2D2D2D',
  textSecondary: '#4A4A4A',
  textLight: '#6B6B6B',
  textMuted: '#999999',
  textInverse: '#FFFFFF',

  // Border colors
  border: '#FC89AC20',
  borderLight: '#FC89AC10',
  borderMedium: '#FC89AC30',
  borderFocus: '#FC89AC',

  // Status colors
  success: '#9FE2BF',
  successDark: '#8AD4AA',
  warning: '#FFEDA8',
  warningDark: '#F5E090',
  error: '#EF4444',
  errorLight: '#FEE2E2',

  // Gradient definitions
  gradientPrimary: ['#FC89AC', '#F07095'],
  gradientSecondary: ['#FFEDA8', '#FC89AC'],
  gradientAccent: ['#9FE2BF', '#8AD4AA'],
  gradientRomantic: ['#FFEDA8', '#FC89AC', '#9FE2BF'],
  gradientSurface: ['#FFFFFF', '#FFFDF5'],

  // Shadow colors
  shadowPink: 'rgba(252, 137, 172, 0.15)',
  shadowMint: 'rgba(159, 226, 191, 0.15)',
  shadowGlow: 'rgba(252, 137, 172, 0.3)',
}

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
}

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  full: 9999,
}

export const Typography = {
  fontFamily: 'System',
  fontFamilyDisplay: 'System',
  fontFamilyMonospace: 'Menlo, Monaco, monospace',

  // Font sizes
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  display: 40,

  // Font weights
  light: '300',
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',

  // Line heights
  lineHeightTight: 1.2,
  lineHeightNormal: 1.5,
  lineHeightRelaxed: 1.7,
}

export const Shadows = {
  sm: {
    shadowColor: Colors.pink,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: Colors.pink,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 4,
  },
  lg: {
    shadowColor: Colors.pink,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 8,
  },
  glow: {
    shadowColor: Colors.pink,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 30,
    elevation: 10,
  },
  glowMint: {
    shadowColor: Colors.mint,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 30,
    elevation: 10,
  },
}

export const Animation = {
  fast: 200,
  normal: 300,
  slow: 500,
  spring: {
    damping: 15,
    stiffness: 150,
  },
}

export const ZIndex = {
  base: 0,
  dropdown: 100,
  modal: 200,
  toast: 300,
  tooltip: 400,
}