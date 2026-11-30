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
  work: '#5B7DB1',
  partner: '#C26A7C',
  meal: '#C8743F',
  sport: '#3F8F6B',
  chore: '#8A72B5',
  bed: '#5D6699',
} as const;

/** Color de cada día en el calendario. Llevan además un símbolo, para no depender del color. */
export const StatusColors = {
  full: { background: '#35705A', text: '#FFFFFF', symbol: '✓' },
  partial: { background: '#F2C14E', text: '#2B2000', symbol: '½' },
  missed: { background: '#B4483C', text: '#FFFFFF', symbol: '✕' },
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
