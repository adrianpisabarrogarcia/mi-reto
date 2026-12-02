import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInLeft, FadeInRight } from 'react-native-reanimated';

import { AiMenu } from '@/components/ai-menu';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Chip, Input } from '@/components/form/controls';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { KindColors, Spacing } from '@/constants/theme';
import { useNow } from '@/hooks/use-now';
import { useTheme } from '@/hooks/use-theme';
import { addDays, canCopyPreviousWeek, copyPreviousWeek, emptyDays, repeatDish, setDish, suggestions, weekDates } from '@/lib/menu';
import { formatTime } from '@/lib/profile';
import { useProfile } from '@/lib/profile-store';
import { dateKey } from '@/lib/progress';
import { strings } from '@/lib/strings';

const shortDate = (date: string) => {
  const [, month, day] = date.split('-').map(Number);
  return `${day} de ${strings.months[month - 1].toLocaleLowerCase('es')}`;
};

export default function WeeklyMenu() {
  const { profile, menu, saveMenu } = useProfile();
  const theme = useTheme();
  const today = dateKey(useNow());
  // `direction` indica desde qué lado entran las comidas: 1 hacia delante, -1 hacia atrás.
  const [{ selected, direction }, setSelection] = useState({ selected: today, direction: 1 });
  const setSelected = (date: string) =>
    setSelection({ selected: date, direction: date < selected ? -1 : 1 });
  if (!profile) return null;

  const texts = strings.menu;
  const dates = weekDates(selected);
  const meals = profile.meals.items.filter((m) => m.enabled).sort((a, b) => a.time - b.time);
  const plannedOn = (date: string) => meals.filter((m) => menu[date]?.[m.id]?.trim()).length;
  const planned = dates.reduce((sum, date) => sum + plannedOn(date), 0);

  const arrow = (delta: number, label: string) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      style={styles.arrow}
      onPress={() => setSelected(addDays(selected, delta * 7))}>
      <Ionicons name={delta < 0 ? 'chevron-back' : 'chevron-forward'} size={24} color={theme.accent} />
    </Pressable>
  );

  return (
    <Screen edges={['top']} title={texts.title} help={texts.help}>
      <Card style={{ paddingHorizontal: Spacing.two }}>
        <View style={styles.header}>
          {arrow(-1, texts.previous)}
          <View style={{ flex: 1, alignItems: 'center' }}>
            <ThemedText type="smallBold">{texts.week(shortDate(dates[0]), shortDate(dates[6]))}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {texts.planned(planned, meals.length * 7)}
            </ThemedText>
          </View>
          {arrow(1, texts.next)}
        </View>
        <View style={styles.days}>
          {dates.map((date, index) => {
            const active = date === selected;
            const filled = plannedOn(date);
            const color = active ? theme.onAccent : theme.text;
            return (
              <Pressable
                key={date}
                onPress={() => setSelected(date)}
                accessibilityRole="button"
                accessibilityLabel={`${strings.dayNames[index]} ${shortDate(date)}: ${texts.planned(filled, meals.length)}`}
                accessibilityState={{ selected: active }}
                style={[
                  styles.day,
                  { borderColor: date === today ? theme.accent : 'transparent' },
                  active && { backgroundColor: theme.accent },
                ]}>
                <ThemedText type="small" style={{ color }}>{strings.days[index]}</ThemedText>
                <ThemedText type="smallBold" style={{ color }}>{Number(date.slice(8))}</ThemedText>
                <ThemedText style={{ color, fontSize: 10, lineHeight: 13 }}>
                  {filled === meals.length && filled > 0 ? '✓' : `${filled}/${meals.length}`}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>
      </Card>

      {!dates.includes(today) && <Chip label={texts.thisWeek} selected={false} onPress={() => setSelected(today)} />}
      {profile.meals.avoid.trim() !== '' && (
        <ThemedText type="small">{texts.avoid(profile.meals.avoid.trim())}</ThemedText>
      )}

      <AiMenu
        key={dates[0]}
        requests={dates
          .map((date, index) => ({
            date,
            dayName: strings.dayNames[index],
            meals: meals.filter((m) => !menu[date]?.[m.id]?.trim()),
          }))
          .filter((r) => r.date >= today && r.meals.length > 0)}
        menu={menu}
        avoid={profile.meals.avoid}
        onAccept={saveMenu}
      />

      <View>
        <Animated.View
          key={selected}
          entering={(direction > 0 ? FadeInRight : FadeInLeft).duration(320)}
          style={styles.meals}>
          {meals.map((meal) => {
        const dish = menu[selected]?.[meal.id] ?? '';
        const options = suggestions(menu, meal.id, dish);
        return (
          <Card key={meal.id}>
            <View style={styles.mealHeader}>
              <Ionicons name="restaurant" size={20} color={KindColors.meal} />
              <ThemedText type="smallBold" style={{ flex: 1 }}>{meal.name}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">{formatTime(meal.time)}</ThemedText>
            </View>
            <Input
              placeholder={texts.placeholder(meal.name)}
              value={dish}
              onChangeText={(text) => saveMenu(setDish(menu, selected, meal.id, text))}
            />
            {dish.trim() !== '' && emptyDays(menu, dates, meal.id, today).length > 0 && (
              <View style={{ flexDirection: 'row' }}>
                <Button
                  secondary
                  label={texts.repeat(emptyDays(menu, dates, meal.id, today).length)}
                  onPress={() => saveMenu(repeatDish(menu, dates, meal.id, dish, today))}
                />
              </View>
            )}
            {options.length > 0 && (
              <View style={styles.suggestions}>
                {options.map((option) => (
                  <Chip key={option} label={option} selected={false} onPress={() => saveMenu(setDish(menu, selected, meal.id, option))} />
                ))}
              </View>
            )}
          </Card>
        );
          })}
        </Animated.View>
      </View>

      {canCopyPreviousWeek(menu, dates) && (
        <View style={{ gap: Spacing.two }}>
          <View style={{ flexDirection: 'row' }}>
            <Button secondary label={texts.copy} onPress={() => saveMenu(copyPreviousWeek(menu, dates))} />
          </View>
          <ThemedText type="small" themeColor="textSecondary">{texts.copyHelp}</ThemedText>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  meals: { gap: Spacing.four },
  header: { flexDirection: 'row', alignItems: 'center' },
  arrow: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  days: { flexDirection: 'row', gap: 2 },
  day: { flex: 1, alignItems: 'center', paddingVertical: Spacing.two, borderRadius: 14, borderWidth: 2 },
  mealHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  suggestions: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
});
