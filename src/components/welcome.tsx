import Ionicons from '@expo/vector-icons/Ionicons';
import { View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { DriveCard } from '@/components/drive-card';
import { Illustration } from '@/components/illustration';
import type { IconName } from '@/components/kinds';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { KindColors, Spacing } from '@/constants/theme';
import { googleAvailable } from '@/lib/google-auth';
import { strings } from '@/lib/strings';

const icons: { icon: IconName; color: string }[] = [
  { icon: 'calendar', color: KindColors.work },
  { icon: 'walk', color: KindColors.sport },
  { icon: 'restaurant', color: KindColors.meal },
];

/** Portada del onboarding. */
export function Welcome({ onStart }: { onStart: () => void }) {
  const texts = strings.welcome;
  return (
    <Screen
      title={texts.title}
      help={texts.help}
      footer={
        <View style={{ flexDirection: 'row', padding: Spacing.three }}>
          <Button label={texts.start} onPress={onStart} />
        </View>
      }>
      <Illustration scene="welcome" height={220} />
      <View style={{ gap: Spacing.two }}>
        {texts.features.map((feature, i) => (
          <Animated.View key={feature.title} entering={FadeInDown.delay(250 + i * 120).springify()}>
            <Card style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three }}>
              <Ionicons name={icons[i].icon} size={28} color={icons[i].color} />
              <View style={{ flex: 1 }}>
                <ThemedText type="smallBold">{feature.title}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">{feature.text}</ThemedText>
              </View>
            </Card>
          </Animated.View>
        ))}
      </View>
      {/* En un móvil nuevo se puede recuperar la copia sin repetir las preguntas. */}
      {googleAvailable && <DriveCard />}
    </Screen>
  );
}
