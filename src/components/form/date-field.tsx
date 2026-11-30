import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Platform, View } from 'react-native';

import { Button } from '@/components/button';
import { ThemedText } from '@/components/themed-text';
import { dateKey } from '@/lib/progress';

type Props = { label: string; value: string; min: string; onChange: (date: string) => void };

const toDate = (key: string) => {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day, 12);
};

export const longDate = (key: string) =>
  toDate(key).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });

/** Selector de fecha del sistema. */
export function DateField({ label, value, min, onChange }: Props) {
  if (Platform.OS === 'ios') {
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <ThemedText>{label}</ThemedText>
        <DateTimePicker mode="date" display="compact" value={toDate(value)} minimumDate={toDate(min)} onValueChange={(_, date) => onChange(dateKey(date))} />
      </View>
    );
  }
  return (
    <View style={{ flexDirection: 'row' }}>
      <Button
        secondary
        label={`${label}: ${longDate(value)}`}
        onPress={() =>
          DateTimePickerAndroid.open({
            mode: 'date',
            value: toDate(value),
            minimumDate: toDate(min),
            onValueChange: (_, date) => onChange(dateKey(date)),
          })
        }
      />
    </View>
  );
}
