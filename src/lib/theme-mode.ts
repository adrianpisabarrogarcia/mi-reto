import { Appearance } from 'react-native';

import { loadThemeMode, storeThemeMode } from './storage';

export type ThemeMode = 'auto' | 'light' | 'dark';
export const themeModes: ThemeMode[] = ['auto', 'light', 'dark'];

/** Aplica el tema a toda la app. En automático manda el ajuste del móvil. */
export const applyThemeMode = (mode: ThemeMode) =>
  Appearance.setColorScheme(mode === 'auto' ? 'unspecified' : mode);

export function saveThemeMode(mode: ThemeMode) {
  storeThemeMode(mode);
  applyThemeMode(mode);
}

export { loadThemeMode };
