import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import { Card } from '@/components/card';
import { ThemedText } from '@/components/themed-text';
import { LevelColors, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { levelOf, monthGrid } from '@/lib/history';
import { dateKey } from '@/lib/progress';
import { strings } from '@/lib/strings';

type Props = {
  /** Cualquier día del mes que se muestra. */
  month: Date;
  today: string;
  selected: string;
  /** Porcentaje cumplido, o null si el día está sin registrar. */
  percentOf: (date: string) => number | null;
  onSelect: (date: string) => void;
  onMonthChange: (delta: number) => void;
};

export function MonthCalendar({ month, today, selected, percentOf, onSelect, onMonthChange }: Props) {
  const theme = useTheme();
  const year = month.getFullYear();
  const index = month.getMonth();
  const arrow = (delta: number, label: string) => (
    <Pressable accessibilityRole="button" accessibilityLabel={label} style={styles.arrow} onPress={() => onMonthChange(delta)}>
      <Ionicons name={delta < 0 ? 'chevron-back' : 'chevron-forward'} size={24} color={theme.accent} />
    </Pressable>
  );

  return (
    <Card style={{ paddingHorizontal: Spacing.two }}>
      <View style={styles.header}>
        {arrow(-1, strings.calendar.previous)}
        <ThemedText style={styles.month}>
          {`${strings.months[index]} ${year}`}
        </ThemedText>
        {arrow(1, strings.calendar.next)}
      </View>
      <View style={styles.week}>
        {strings.days.map((day) => (
          <ThemedText key={day} type="smallBold" themeColor="textSecondary" style={styles.weekday}>{day}</ThemedText>
        ))}
      </View>
      {monthGrid(year, index).map((week, row) => (
        <View key={row} style={styles.week}>
          {week.map((day, column) => {
            if (day === null) return <View key={column} style={styles.cell} />;
            const date = dateKey(new Date(year, index, day));
            const percent = percentOf(date);
            const color = percent === null ? null : LevelColors[levelOf(percent)];
            const textColor = color?.text ?? (date > today ? theme.textSecondary : theme.text);
            return (
              <Pressable
                key={column}
                onPress={() => onSelect(date)}
                accessibilityRole="button"
                accessibilityLabel={`${day}: ${percent === null ? strings.calendar.status.empty : `${percent} %`}`}
                accessibilityState={{ selected: date === selected }}
                style={[styles.cell, styles.ring, { borderColor: date === selected ? theme.text : 'transparent' }]}>
                <View
                  style={[
                    styles.day,
                    color && { backgroundColor: color.background },
                    !color && date === today && { backgroundColor: theme.accentSoft },
                  ]}>
                  <ThemedText type="smallBold" style={{ color: textColor, lineHeight: 18 }}>{day}</ThemedText>
                  {percent !== null && <ThemedText style={{ color: textColor, fontSize: 10, lineHeight: 13 }}>{percent}%</ThemedText>}
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  arrow: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  month: { fontSize: 18, fontWeight: 700 },
  week: { flexDirection: 'row' },
  weekday: { flex: 1, textAlign: 'center' },
  cell: { flex: 1, height: 52, padding: 2 },
  ring: { borderWidth: 2, borderRadius: 16, padding: 1 },
  day: { flex: 1, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
