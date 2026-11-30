import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Input } from '@/components/form/controls';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { WeightGoalCard } from '@/components/weight-goal';
import { WeightChart } from '@/components/weight-chart';
import { Spacing } from '@/constants/theme';
import { useNow } from '@/hooks/use-now';
import { useTheme } from '@/hooks/use-theme';
import { addDays } from '@/lib/menu';
import { useProfile } from '@/lib/profile-store';
import { dateKey } from '@/lib/progress';
import { strings } from '@/lib/strings';
import { entries, formatChange, formatKg, parseWeight, weekAverage } from '@/lib/weight';

const CHART_ENTRIES = 30;
const LIST_ENTRIES = 60;

const readable = (date: string) => {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
};

export default function WeightScreen() {
  const { weights, saveWeight, goal } = useProfile();
  const theme = useTheme();
  const today = dateKey(useNow());
  const [date, setDate] = useState(today);
  // null = sin tocar: se muestra lo que ya hay guardado para esa fecha.
  const [typed, setTyped] = useState<string | null>(null);

  const texts = strings.weight;
  const saved = weights[date];
  const text = typed ?? (saved === undefined ? '' : formatKg(saved));
  const kg = parseWeight(text);
  const list = entries(weights);
  const latest = list.at(-1);
  const average = latest ? weekAverage(weights, latest.date) : null;

  const goTo = (next: string) => {
    setDate(next);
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
    <Screen edges={['bottom']} title={texts.title} help={texts.help}>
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
          <Card>
            <ThemedText type="smallBold">{texts.latest(formatKg(latest.kg))}</ThemedText>
            {average !== null && <ThemedText type="small">{texts.average(formatKg(average))}</ThemedText>}
            {list.length > 1 && (
              <ThemedText type="small">{texts.change(formatChange(latest.kg - list[0].kg))}</ThemedText>
            )}
            <WeightChart target={goal?.target} list={list.slice(-CHART_ENTRIES)} label={texts.latest(formatKg(latest.kg))} />
            <ThemedText type="small" themeColor="textSecondary">{texts.chartHelp}{goal ? ` ${strings.goal.chartHelp}` : ''}</ThemedText>
          </Card>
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
