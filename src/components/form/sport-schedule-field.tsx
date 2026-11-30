import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { setSportDays, type Activity, type Day, type Profile, type Session } from '@/lib/profile';
import { strings } from '@/lib/strings';

import { Chips, DayPicker, Field } from './controls';

type Schedule = Profile['sport']['schedule'];

const activities = Object.keys(strings.activities) as Activity[];
const durations = [20, 30, 45, 60, 90];

/** Elige los días de deporte y, para cada uno, qué deporte y cuánto tiempo. */
export function SportScheduleField({ value, onChange }: { value: Schedule; onChange: (value: Schedule) => void }) {
  const days = (Object.keys(value).map(Number) as Day[]).sort((a, b) => a - b);
  const { fields, dayNames } = strings;

  return (
    <>
      <Field label={fields.sportDays}>
        <DayPicker value={days} onChange={(next) => onChange(setSportDays(value, next))} />
      </Field>
      {days.map((day) => {
        const session = value[day]!;
        const set = (changes: Partial<Session>) => onChange({ ...value, [day]: { ...session, ...changes } });
        return (
          <ThemedView key={day} type="backgroundElement" style={{ gap: Spacing.three, padding: Spacing.three, borderRadius: Spacing.three }}>
            <ThemedText type="smallBold">{dayNames[day]}</ThemedText>
            <Chips<Activity>
              options={activities.map((a) => ({ value: a, label: strings.activities[a] }))}
              isSelected={(a) => session.activity === a}
              onPress={(activity) => set({ activity })}
            />
            <Field label={fields.duration}>
              <Chips
                options={durations.map((m) => ({ value: m, label: fields.minutes(m) }))}
                isSelected={(m) => session.minutes === m}
                onPress={(minutes) => set({ minutes })}
              />
            </Field>
          </ThemedView>
        );
      })}
    </>
  );
}
