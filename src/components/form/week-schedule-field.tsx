import { useState } from 'react';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import {
  formatTime,
  scheduleDays,
  setScheduleDays,
  type Day,
  type TimeRange,
  type WeekSchedule,
} from '@/lib/profile';
import { strings } from '@/lib/strings';

import { Chip, DayPicker, Field, TimeField } from './controls';

type Props = {
  value: WeekSchedule;
  fallback: TimeRange;
  onChange: (value: WeekSchedule) => void;
};

/** Elige los días y ajusta el horario de cada uno por separado. */
export function WeekScheduleField({ value, fallback, onChange }: Props) {
  const { fields, dayNames } = strings;
  const [open, setOpen] = useState<Day | null>(null);
  const days = scheduleDays(value);

  return (
    <>
      <Field label={fields.days}>
        <DayPicker value={days} onChange={(next) => onChange(setScheduleDays(value, next, fallback))} />
      </Field>
      {days.map((day) => {
        const range = value[day]!;
        const expanded = open === day;
        const set = (changes: Partial<TimeRange>) => onChange({ ...value, [day]: { ...range, ...changes } });
        return (
          <ThemedView key={day} type="backgroundElement" style={{ gap: Spacing.three, padding: Spacing.three, borderRadius: Spacing.three }}>
            <Chip
              label={`${dayNames[day]}  ${formatTime(range.start)} – ${formatTime(range.end)}  ${expanded ? '▲' : '▼'}`}
              selected={expanded}
              onPress={() => setOpen(expanded ? null : day)}
            />
            {expanded && (
              <>
                <TimeField label={fields.start} value={range.start} onChange={(start) => set({ start })} />
                <TimeField label={fields.end} value={range.end} onChange={(end) => set({ end })} />
                {days.length > 1 && (
                  <>
                    <ThemedText type="small" themeColor="textSecondary">{fields.copyHelp}</ThemedText>
                    <Chip
                      label={fields.copyToAll}
                      selected={false}
                      onPress={() => onChange(Object.fromEntries(days.map((d) => [d, { ...range }])))}
                    />
                  </>
                )}
              </>
            )}
          </ThemedView>
        );
      })}
    </>
  );
}
