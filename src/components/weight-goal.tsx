import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Input } from '@/components/form/controls';
import { DateField, longDate } from '@/components/form/date-field';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { addDays } from '@/lib/menu';
import { useProfile } from '@/lib/profile-store';
import { strings } from '@/lib/strings';
import { formatKg, goalProgress, isTooFast, parseWeight, suggestedDate, weeklyPace } from '@/lib/weight';

/** Pregunta qué peso se quiere alcanzar y cuándo, y muestra cuánto falta. */
export function WeightGoalCard({ current, today }: { current: number; today: string }) {
  const { goal, saveGoal } = useProfile();
  const theme = useTheme();
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState('');
  const [date, setDate] = useState(() => addDays(today, 90));
  const texts = strings.goal;

  if (goal && !editing) {
    const progress = goalProgress(goal, current, today);
    const percent = Math.floor(progress.ratio * 100);
    return (
      <Card>
        <ThemedText type="smallBold">{texts.summary(formatKg(goal.target), longDate(goal.date))}</ThemedText>
        <View style={{ height: 10, borderRadius: 5, overflow: 'hidden', backgroundColor: theme.backgroundSelected }}>
          <View style={{ height: 10, width: `${percent}%`, backgroundColor: theme.accent }} />
        </View>
        <ThemedText type="small">{texts.progress(percent, formatKg(goal.startKg))}</ThemedText>
        {progress.status === 'onTheWay' && (
          <ThemedText type="small">
            {texts.onTheWay(formatKg(progress.remaining), progress.daysLeft, Math.abs(progress.pace).toFixed(2).replace('.', ','), progress.pace < 0)}
          </ThemedText>
        )}
        {progress.status === 'reached' && <ThemedText type="small">{texts.reached}</ThemedText>}
        {progress.status === 'expired' && <ThemedText type="small">{texts.expired(formatKg(progress.remaining))}</ThemedText>}
        {progress.status === 'tooFast' && (
          <ThemedText type="small">{texts.behind(longDate(suggestedDate(current, goal.target, today)))}</ThemedText>
        )}
        <View style={{ flexDirection: 'row' }}>
          <Button
            secondary
            label={texts.edit}
            onPress={() => {
              setText(formatKg(goal.target));
              setDate(goal.date > today ? goal.date : addDays(today, 90));
              setEditing(true);
            }}
          />
        </View>
      </Card>
    );
  }

  const target = parseWeight(text);
  const tooFast = target !== null && isTooFast(weeklyPace(current, target, today, date));
  const same = target !== null && target === current;
  const suggestion = target === null ? null : suggestedDate(current, target, today);
  const close = () => {
    setEditing(false);
    setText('');
  };

  return (
    <Card>
      <ThemedText type="smallBold">{texts.question}</ThemedText>
      <Input placeholder={texts.placeholder} keyboardType="decimal-pad" maxLength={5} value={text} onChangeText={setText} />
      {text !== '' && target === null && <ThemedText type="small">{strings.weight.invalid}</ThemedText>}
      <ThemedText type="smallBold">{texts.when}</ThemedText>
      <DateField label={texts.date} value={date} min={addDays(today, 7)} onChange={setDate} />
      {same && <ThemedText type="small">{texts.same}</ThemedText>}
      {tooFast && suggestion && (
        <>
          <ThemedText type="small" accessibilityLiveRegion="polite">{texts.tooFast}</ThemedText>
          <View style={{ flexDirection: 'row' }}>
            <Button secondary label={texts.useDate(longDate(suggestion))} onPress={() => setDate(suggestion)} />
          </View>
        </>
      )}
      <ThemedText type="small" themeColor="textSecondary">{texts.advice}</ThemedText>
      <View style={{ flexDirection: 'row' }}>
        <Button
          label={texts.save}
          disabled={target === null || tooFast || same}
          onPress={() => {
            saveGoal({ target: target!, date, startKg: current, startDate: today });
            close();
          }}
        />
      </View>
      {goal && (
        <>
          <View style={{ flexDirection: 'row' }}>
            <Button secondary label={texts.cancel} onPress={close} />
          </View>
          <View style={{ flexDirection: 'row' }}>
            <Button secondary label={texts.remove} onPress={() => { saveGoal(null); close(); }} />
          </View>
        </>
      )}
    </Card>
  );
}
