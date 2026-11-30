import * as Haptics from 'expo-haptics';
import { StyleSheet, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';

import { PressableScale } from '@/components/pressable-scale';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Day } from '@/lib/profile';
import { strings } from '@/lib/strings';

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.field}>
      <ThemedText type="smallBold">{label}</ThemedText>
      {children}
    </View>
  );
}

type ChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  accessibilityLabel?: string;
  style?: ViewStyle;
};

export function Chip({ label, selected, onPress, accessibilityLabel, style }: ChipProps) {
  const theme = useTheme();
  return (
    <PressableScale
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected }}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? theme.accent : theme.backgroundElement,
          borderColor: selected ? theme.accent : theme.backgroundSelected,
        },
        style,
      ]}>
      <ThemedText type="smallBold" style={selected && { color: theme.onAccent }}>
        {label}
      </ThemedText>
    </PressableScale>
  );
}

export function Chips<T extends string | number | boolean>(props: {
  options: { value: T; label: string }[];
  isSelected: (value: T) => boolean;
  onPress: (value: T) => void;
}) {
  return (
    <View style={styles.row}>
      {props.options.map((option) => (
        <Chip
          key={String(option.value)}
          label={option.label}
          selected={props.isSelected(option.value)}
          onPress={() => props.onPress(option.value)}
        />
      ))}
    </View>
  );
}

export const toggle = <T,>(list: T[], value: T) =>
  list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

export function DayPicker({ value, onChange }: { value: Day[]; onChange: (days: Day[]) => void }) {
  return (
    <View style={styles.dayRow}>
      {strings.days.map((label, index) => {
        const day = index as Day;
        return (
          <Chip
            key={day}
            label={label}
            style={styles.day}
            accessibilityLabel={strings.dayNames[day]}
            selected={value.includes(day)}
            onPress={() => onChange(toggle(value, day).sort())}
          />
        );
      })}
    </View>
  );
}

export { TimeField } from './time-field';

export function Input(props: TextInputProps) {
  const theme = useTheme();
  return (
    <TextInput
      accessibilityLabel={props.placeholder}
      placeholderTextColor={theme.textSecondary}
      {...props}
      style={[
        styles.input,
        { color: theme.text, backgroundColor: theme.background, borderColor: theme.backgroundSelected },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  field: { gap: Spacing.two },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  chip: {
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: 12,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayRow: { flexDirection: 'row', gap: Spacing.one },
  day: { flex: 1, minWidth: 0, paddingHorizontal: 0 },
  input: { minHeight: 48, borderWidth: 1, borderRadius: 12, paddingHorizontal: Spacing.three, fontSize: 16 },
});
