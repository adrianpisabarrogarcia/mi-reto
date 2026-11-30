import { Appearance, Platform } from 'react-native';

import { loadThemeMode, storeThemeMode } from './storage';

export type ThemeMode = 'auto' | 'light' | 'dark';
export const themeModes: ThemeMode[] = ['auto', 'light', 'dark'];

/** Aplica el tema a toda la app. En automático manda el ajuste del móvil. */
export function applyThemeMode(mode: ThemeMode) {
  if (Platform.OS === 'web') return;
  Appearance.setColorScheme(mode === 'auto' ? 'unspecified' : mode);
}

/** Aplica al arrancar lo que se eligió. En la web no hay nada que restaurar. */
export function restoreThemeMode() {
  if (Platform.OS !== 'web') applyThemeMode(loadThemeMode());
}

export function saveThemeMode(mode: ThemeMode) {
  storeThemeMode(mode);
  applyThemeMode(mode);
}

export { loadThemeMode };
