/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#1E2A24',
    background: '#F7F4EE',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#E6E1D6',
    textSecondary: '#5F6B64',
    accent: '#35705A',
    onAccent: '#FFFFFF',
    accentSoft: '#E1EEE6',
  },
  dark: {
    text: '#EEF2EF',
    background: '#111513',
    backgroundElement: '#1B211E',
    backgroundSelected: '#303934',
    textSecondary: '#A8B4AD',
    accent: '#8CCBAE',
    onAccent: '#0F231A',
    accentSoft: '#22352C',
  },
} as const;

/** Color de cada tipo de actividad. */
export const KindColors = {
  wake: '#C98A2E',
  weight: '#2F8F9D',
  task: '#B8872B',
  work: '#5B7DB1',
  partner: '#C26A7C',
  meal: '#C8743F',
  sport: '#3F8F6B',
  chore: '#8A72B5',
  bed: '#5D6699',
} as const;

/** Fondo de la tarjeta destacada: tonos oscuros para que el texto blanco se lea bien. */
export const FeaturedColors = {
  wake: '#8F5E14',
  weight: '#1F6570',
  task: '#7A5A14',
  work: '#3F5F91',
  partner: '#9C4458',
  meal: '#96502A',
  sport: '#2F6B4F',
  chore: '#66508F',
  bed: '#444C7D',
} as const;

/** Escala del calendario según el porcentaje cumplido. Cada día muestra también la cifra. */
export const LevelColors = {
  zero: { background: '#B4483C', text: '#FFFFFF' },
  low: { background: '#E8784A', text: '#2B0F00' },
  medium: { background: '#F2A63B', text: '#2B1800' },
  good: { background: '#F4D35E', text: '#2B2300' },
  high: { background: '#A8CF7A', text: '#14260A' },
  full: { background: '#2F6B4F', text: '#FFFFFF' },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
