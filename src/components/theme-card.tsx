import { useState } from 'react';

import { Card } from '@/components/card';
import { Chips } from '@/components/form/controls';
import { ThemedText } from '@/components/themed-text';
import { strings } from '@/lib/strings';
import { loadThemeMode, saveThemeMode, themeModes, type ThemeMode } from '@/lib/theme-mode';

export function ThemeCard() {
  const [mode, setMode] = useState(loadThemeMode);
  const texts = strings.theme;
  return (
    <Card>
      <ThemedText type="smallBold">{texts.title}</ThemedText>
      <Chips<ThemeMode>
        options={themeModes.map((value) => ({ value, label: texts.modes[value] }))}
        isSelected={(value) => value === mode}
        onPress={(value) => {
          saveThemeMode(value);
          setMode(value);
        }}
      />
      <ThemedText type="small" themeColor="textSecondary">{texts.help}</ThemedText>
    </Card>
  );
}
