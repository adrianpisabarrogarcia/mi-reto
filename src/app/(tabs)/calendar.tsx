import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/button';
import { MonthCalendar } from '@/components/month-calendar';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { TimelineRow } from '@/components/timeline-row';
import { LevelColors, Spacing } from '@/constants/theme';
import { useNow } from '@/hooks/use-now';
import { countDone, dayItems, dayPercent, dayStatus, levels, withWeighIn } from '@/lib/history';
import { TASK_PREFIX, tasksOn, withTasks } from '@/lib/tasks';
import { withDishes } from '@/lib/menu';
import { buildWeek } from '@/lib/plan';
import { useProfile } from '@/lib/profile-store';
import { dateKey, weekday } from '@/lib/progress';
import { strings } from '@/lib/strings';
import { withWeightDetail } from '@/lib/weigh-in';

const parseDate = (key: string) => {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
};

export default function Calendar() {
  const { profile, stage, history, toggleDone, markDay, menu, weights, tasks } = useProfile();
  const today = dateKey(useNow());
  const [selected, setSelected] = useState(today);
  const [month, setMonth] = useState(() => parseDate(today));
  if (!profile) return null;

  const { calendar } = strings;
  const week = buildWeek(profile, stage);
  const itemsOf = (date: string) =>
    dayItems(history[date], date, today, withTasks(withDishes(week[weekday(parseDate(date))].items, menu[date]), tasks, date));
  const recordOf = (date: string) => withWeighIn(history[date], weights[date] !== undefined);
  const statusOf = (date: string) => dayStatus(recordOf(date), itemsOf(date));

  const percentOf = (date: string) =>
    statusOf(date) === 'empty' ? null : dayPercent(recordOf(date), itemsOf(date));

  const monthPrefix = dateKey(month).slice(0, 8);
  // Incluye los días en los que solo se apuntó el peso.
  const percents = [...new Set([...Object.keys(history), ...Object.keys(weights)])]
    .filter((date) => date.startsWith(monthPrefix) && date <= today)
    .map(percentOf)
    .filter((percent) => percent !== null);
  const average = percents.length
    ? Math.round(percents.reduce((sum, percent) => sum + percent, 0) / percents.length)
    : 0;

  const changeMonth = (delta: number) => {
    const next = new Date(month.getFullYear(), month.getMonth() + delta, 1);
    setMonth(next);
    const key = dateKey(next);
    setSelected(today.startsWith(key.slice(0, 8)) ? today : key);
  };

  const record = recordOf(selected);
  const items = itemsOf(selected);
  const isFuture = selected > today;

  return (
    <Screen edges={['top']} title={calendar.title}>
      <MonthCalendar
        month={month}
        today={today}
        selected={selected}
        percentOf={percentOf}
        onSelect={setSelected}
        onMonthChange={changeMonth}
      />

      <View style={{ gap: Spacing.two }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.three }}>
          {levels.map((level) => (
            <View key={level} style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.one }}>
              <View style={{ width: 14, height: 14, borderRadius: 5, backgroundColor: LevelColors[level].background }} />
              <ThemedText type="small">{calendar.levels[level]}</ThemedText>
            </View>
          ))}
        </View>
        <ThemedText type="small" themeColor="textSecondary">
          {calendar.summary(percents.length, average, percents.filter((p) => p === 100).length)}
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
        {selected < today && !history[selected]?.items && (
          <ThemedText type="small" themeColor="textSecondary">{calendar.estimated}</ThemedText>
        )}
      </View>

      {isFuture && (
        <>
          {tasksOn(tasks, selected).map((task) => (
            <TimelineRow
              key={task.id}
              item={withTasks([], [task], selected)[0]}
              done={false}
              onToggle={() => router.push({ pathname: '/task', params: { id: task.id } })}
              onEdit={() => router.push({ pathname: '/task', params: { id: task.id } })}
            />
          ))}
          {tasksOn(tasks, selected).length === 0 && <ThemedText type="small" themeColor="textSecondary">{strings.tasks.emptyDay}</ThemedText>}
          <View style={{ flexDirection: 'row' }}>
            <Button label={strings.tasks.add} onPress={() => router.push({ pathname: '/task', params: { date: selected } })} />
          </View>
        </>
      )}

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
                item={withWeightDetail([item], weights[selected])[0]}
                onEdit={item.kind === 'task' ? () => router.push({ pathname: '/task', params: { id: item.id.slice(TASK_PREFIX.length) } }) : undefined}
                done={record?.done.includes(item.id) ?? false}
                onToggle={() => {
                  // Sin peso apuntado, se abre Peso en ese día.
                  const needsWeight = item.id === 'weight' && (!record?.done.includes(item.id) || weights[selected] !== undefined);
                  if (needsWeight) router.push({ pathname: '/weight', params: { date: selected } });
                  else toggleDone(selected, items, item.id);
                }}
              />
            ))}
          </View>
          {selected === today && (
            <View style={{ flexDirection: 'row' }}>
              <Button secondary label={strings.tasks.add} onPress={() => router.push({ pathname: '/task', params: { date: selected } })} />
            </View>
          )}
          {history[selected] && (
            <View style={{ flexDirection: 'row' }}>
              <Button secondary label={calendar.clear} onPress={() => markDay(selected, items, 'clear')} />
            </View>
          )}
        </>
      )}
    </Screen>
  );
}
