import Constants from 'expo-constants';
import { Linking, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { ThemedText } from '@/components/themed-text';
import { strings } from '@/lib/strings';

const AUTHOR_URL = 'https://github.com/adrianpisabarrogarcia';
const REPO_URL = `${AUTHOR_URL}/mi-reto`;

export function AboutCard() {
  const texts = strings.about;
  const link = (label: string, url: string) => (
    <View style={{ flexDirection: 'row' }}>
      <Button secondary label={label} onPress={() => void Linking.openURL(url).catch(console.warn)} />
    </View>
  );

  return (
    <Card>
      <ThemedText type="smallBold">{texts.title}</ThemedText>
      <ThemedText>{Constants.expoConfig?.name}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">{texts.description}</ThemedText>
      <ThemedText type="small">{texts.version(Constants.expoConfig?.version ?? '—')}</ThemedText>
      <ThemedText type="small">{texts.author}</ThemedText>
      <ThemedText type="small">{texts.stack}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">{texts.health}</ThemedText>
      {link(texts.profile, AUTHOR_URL)}
      {link(texts.source, REPO_URL)}
    </Card>
  );
}
