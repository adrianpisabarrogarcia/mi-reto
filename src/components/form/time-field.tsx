import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatTime, type Time } from '@/lib/profile';

type Props = { label: string; value: Time; onChange: (value: Time) => void };

const toDate = (value: Time) => new Date(2000, 0, 1, Math.floor(value / 60), value % 60);
const fromDate = (date: Date): Time => date.getHours() * 60 + date.getMinutes();

/** Fila con la hora; al tocarla se abre el reloj del sistema. */
export function TimeField({ label, value, onChange }: Props) {
  const theme = useTheme();
  const row = [styles.row, { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }];

  if (Platform.OS === 'ios') {
    return (
      <View style={row}>
        <ThemedText>{label}</ThemedText>
        <DateTimePicker mode="time" display="compact" value={toDate(value)} onValueChange={(_, date) => onChange(fromDate(date))} />
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${formatTime(value)}`}
      style={row}
      onPress={() =>
        DateTimePickerAndroid.open({
          mode: 'time',
          is24Hour: true,
          value: toDate(value),
          onValueChange: (_, date) => onChange(fromDate(date)),
        })
      }>
      <ThemedText>{label}</ThemedText>
      <View style={[styles.pill, { backgroundColor: theme.accentSoft }]}>
        <Ionicons name="time-outline" size={18} color={theme.accent} />
        <ThemedText style={styles.time}>{formatTime(value)}</ThemedText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.two, minHeight: 60, paddingHorizontal: Spacing.three, borderRadius: 18, borderWidth: 1 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14 },
  time: { fontSize: 20, lineHeight: 28, fontWeight: 700, fontVariant: ['tabular-nums'] },
});
