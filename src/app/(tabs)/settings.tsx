import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { AboutCard } from '@/components/about-card';
import { Card } from '@/components/card';
import { DriveCard } from '@/components/drive-card';
import { sectionIcons } from '@/components/kinds';
import { Screen } from '@/components/screen';
import { ThemeCard } from '@/components/theme-card';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { sectionIds } from '@/lib/sections';
import { strings } from '@/lib/strings';

export default function Settings() {
  const theme = useTheme();
  return (
    <Screen edges={['top']} title={strings.settings.title} help={strings.settings.help}>
      <View style={{ gap: Spacing.two }}>
        {sectionIds.map((section) => (
          <Pressable
            key={section}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/settings/[section]', params: { section } })}>
            <Card style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three }}>
              <Ionicons name={sectionIcons[section]} size={24} color={theme.accent} />
              <ThemedText style={{ flex: 1 }}>{strings.sections[section].title}</ThemedText>
              <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />
            </Card>
          </Pressable>
        ))}
      </View>
      <ThemeCard />
      <DriveCard />
      <AboutCard />
    </Screen>
  );
}
