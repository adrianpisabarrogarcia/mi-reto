import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useColorScheme } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { DriveSyncProvider } from '@/lib/drive-sync';
import { ProfileProvider, useProfile } from '@/lib/profile-store';

function Navigator() {
  const onboarded = useProfile().profile !== null;
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={onboarded}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="weight" options={{ headerShown: true, title: '' }} />
        <Stack.Screen name="settings/[section]" options={{ headerShown: true, title: '' }} />
      </Stack.Protected>
      <Stack.Protected guard={!onboarded}>
        <Stack.Screen name="onboarding" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  const scheme = useColorScheme();
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const colors = useTheme();
  const theme = {
    ...base,
    colors: { ...base.colors, primary: colors.accent, background: colors.background, card: colors.background, text: colors.text },
  };
  return (
    <ThemeProvider value={theme}>
      <DriveSyncProvider>
        {(revision) => (
          <ProfileProvider key={revision}>
            <Navigator />
          </ProfileProvider>
        )}
      </DriveSyncProvider>
    </ThemeProvider>
  );
}
