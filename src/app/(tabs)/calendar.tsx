import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/button';
import { MonthCalendar } from '@/components/month-calendar';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { TimelineRow } from '@/components/timeline-row';
import { Spacing, StatusColors } from '@/constants/theme';
import { useNow } from '@/hooks/use-now';
import { countDone, dayItems, dayStatus } from '@/lib/history';
import { buildWeek } from '@/lib/plan';
import { useProfile } from '@/lib/profile-store';
import { dateKey, weekday } from '@/lib/progress';
import { strings } from '@/lib/strings';

const parseDate = (key: string) => {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
};

export default function Calendar() {
  const { profile, stage, history, toggleDone, markDay } = useProfile();
  const today = dateKey(useNow());
  const [selected, setSelected] = useState(today);
  const [month, setMonth] = useState(() => parseDate(today));
  if (!profile) return null;

  const { calendar } = strings;
  const week = buildWeek(profile, stage);
  const itemsOf = (date: string) =>
    dayItems(history[date], date, today, week[weekday(parseDate(date))].items);
  const statusOf = (date: string) => dayStatus(history[date], itemsOf(date));

  const monthPrefix = dateKey(month).slice(0, 8);
  const monthStatuses = Object.keys(history)
    .filter((date) => date.startsWith(monthPrefix))
    .map(statusOf);
  const count = (status: string) => monthStatuses.filter((s) => s === status).length;

  const changeMonth = (delta: number) => {
    const next = new Date(month.getFullYear(), month.getMonth() + delta, 1);
    setMonth(next);
    const key = dateKey(next);
    setSelected(today.startsWith(key.slice(0, 8)) ? today : key);
  };

  const record = history[selected];
  const items = itemsOf(selected);
  const isFuture = selected > today;

  return (
    <Screen edges={['top']} title={calendar.title}>
      <MonthCalendar
        month={month}
        today={today}
        selected={selected}
        statusOf={statusOf}
        onSelect={setSelected}
        onMonthChange={changeMonth}
      />

      <View style={{ gap: Spacing.two }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.three }}>
          {(['full', 'partial', 'missed'] as const).map((status) => (
            <View key={status} style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.one }}>
              <View style={{ width: 14, height: 14, borderRadius: 5, backgroundColor: StatusColors[status].background }} />
              <ThemedText type="small">{StatusColors[status].symbol} {calendar.status[status]}</ThemedText>
            </View>
          ))}
        </View>
        <ThemedText type="small" themeColor="textSecondary">
          {calendar.summary(count('full'), count('partial'), count('missed'))}
        </ThemedText>
      </View>

      <View style={{ gap: Spacing.one }}>
        <ThemedText style={{ fontSize: 20, fontWeight: 700 }}>
          {parseDate(selected).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
        </ThemedText>
        <ThemedText themeColor="textSecondary">
          {isFuture
            ? calendar.future
            : `${calendar.status[statusOf(selected)]} · ${strings.today.progress(countDone(record, items), items.length)}`}
        </ThemedText>
        {selected < today && !record?.items && (
          <ThemedText type="small" themeColor="textSecondary">{calendar.estimated}</ThemedText>
        )}
      </View>

      {!isFuture && (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two }}>
            <Button label={calendar.all} onPress={() => markDay(selected, items, 'all')} />
            <Button secondary label={calendar.missed} onPress={() => markDay(selected, items, 'missed')} />
          </View>
          <View style={{ gap: Spacing.two }}>
            {items.map((item) => (
              <TimelineRow
                key={item.id}
                item={item}
                done={record?.done.includes(item.id) ?? false}
                onToggle={() => toggleDone(selected, items, item.id)}
              />
            ))}
          </View>
          {record && (
            <View style={{ flexDirection: 'row' }}>
              <Button secondary label={calendar.clear} onPress={() => markDay(selected, items, 'clear')} />
            </View>
          )}
        </>
      )}
    </Screen>
  );
}
