import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Input } from '@/components/form/controls';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { WeightGoalCard } from '@/components/weight-goal';
import { WeightInsights } from '@/components/weight-insights';
import { Spacing } from '@/constants/theme';
import { useNow } from '@/hooks/use-now';
import { useTheme } from '@/hooks/use-theme';
import { addDays } from '@/lib/menu';
import { useProfile } from '@/lib/profile-store';
import { dateKey } from '@/lib/progress';
import { strings } from '@/lib/strings';
import { entries, formatKg, parseWeight } from '@/lib/weight';

const LIST_ENTRIES = 60;

const readable = (date: string) => {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
};

export default function WeightScreen() {
  const { weights, saveWeight, goal } = useProfile();
  const theme = useTheme();
  const today = dateKey(useNow());
  // null = hoy, para que la pestaña no se quede en el día anterior al pasar la medianoche.
  const [chosen, setDate] = useState<string | null>(null);
  const date = chosen ?? today;
  // Desde el calendario se puede pedir un día concreto.
  const { date: asked } = useLocalSearchParams<{ date?: string }>();
  const [seen, setSeen] = useState<string | undefined>(undefined);
  // null = sin tocar: se muestra lo que ya hay guardado para esa fecha.
  const [typed, setTyped] = useState<string | null>(null);
  if (asked !== seen) {
    setSeen(asked);
    if (asked && asked <= today) {
      setDate(asked);
      setTyped(null);
    }
  }

  const texts = strings.weight;
  const saved = weights[date];
  const text = typed ?? (saved === undefined ? '' : formatKg(saved));
  const kg = parseWeight(text);
  const list = entries(weights);
  const latest = list.at(-1);

  const goTo = (next: string) => {
    setDate(next === today ? null : next);
    setTyped(null);
  };
  const arrow = (delta: number, label: string, disabled: boolean) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={() => goTo(addDays(date, delta))}
      style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.3 : 1 }}>
      <Ionicons name={delta < 0 ? 'chevron-back' : 'chevron-forward'} size={24} color={theme.accent} />
    </Pressable>
  );

  return (
    <Screen edges={['top']} title={texts.title} help={texts.help}>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          {arrow(-1, texts.previousDay, false)}
          <ThemedText type="smallBold" style={{ flex: 1, textAlign: 'center' }}>
            {date === today ? texts.today : readable(date)}
          </ThemedText>
          {arrow(1, texts.nextDay, date >= today)}
        </View>
        <Input placeholder={texts.placeholder} keyboardType="decimal-pad" maxLength={5} value={text} onChangeText={setTyped} />
        {text !== '' && kg === null && <ThemedText type="small">{texts.invalid}</ThemedText>}
        <View style={{ flexDirection: 'row' }}>
          <Button
            label={texts.save}
            disabled={kg === null || kg === saved}
            onPress={() => {
              saveWeight(date, kg);
              setTyped(null);
            }}
          />
        </View>
        {saved !== undefined && (
          <View style={{ flexDirection: 'row' }}>
            <Button
              secondary
              label={texts.remove}
              onPress={() => {
                saveWeight(date, null);
                setTyped(null);
              }}
            />
          </View>
        )}
      </Card>

      {latest && <WeightGoalCard current={latest.kg} today={today} />}

      {latest ? (
        <>
          <WeightInsights list={list} today={today} target={goal?.target} />
          <ThemedText style={{ fontSize: 20, fontWeight: 700 }}>{texts.history}</ThemedText>
          <View style={{ gap: Spacing.two }}>
            {list.slice(-LIST_ENTRIES).reverse().map((entry) => (
              <Pressable key={entry.date} accessibilityRole="button" onPress={() => goTo(entry.date)}>
                <Card style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <ThemedText>{readable(entry.date)}</ThemedText>
                  <ThemedText type="smallBold">{formatKg(entry.kg)} kg</ThemedText>
                </Card>
              </Pressable>
            ))}
          </View>
        </>
      ) : (
        <ThemedText themeColor="textSecondary">{texts.empty}</ThemedText>
      )}
    </Screen>
  );
}
