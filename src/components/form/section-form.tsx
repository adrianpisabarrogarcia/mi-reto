import { View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { time, type Activity, type Chore, type DayPeriod, type Meal, type Profile, type SportLevel, type SportMode } from '@/lib/profile';
import type { SectionId } from '@/lib/sections';
import { strings } from '@/lib/strings';

import { Chip, Chips, DayPicker, Field, Input, TimeField, toggle } from './controls';
import { SportScheduleField } from './sport-schedule-field';
import { WeekScheduleField } from './week-schedule-field';

type Props = { id: SectionId; profile: Profile; onChange: (profile: Profile) => void };

const optionsFrom = <T extends string>(labels: Record<T, string>) =>
  (Object.keys(labels) as T[]).map((value) => ({ value, label: labels[value] }));

const newId = () => `${Date.now()}`;

/** Formulario de una sección. Lo comparten el onboarding y Ajustes. */
export function SectionForm({ id, profile, onChange }: Props) {
  const { fields } = strings;
  const patch = <K extends 'sleep' | 'sport' | 'meals' | 'weekend'>(
    key: K,
    changes: Partial<Profile[K]>,
  ) => onChange({ ...profile, [key]: { ...profile[key], ...changes } });

  switch (id) {
    case 'sleep':
      return (
        <>
          <TimeField label={fields.wake} value={profile.sleep.wake} onChange={(wake) => patch('sleep', { wake })} />
          <TimeField label={fields.bed} value={profile.sleep.bed} onChange={(bed) => patch('sleep', { bed })} />
        </>
      );

    case 'work':
    case 'partner':
      return (
        <WeekScheduleField
          key={id}
          value={profile[id]}
          fallback={id === 'work' ? { start: time(9), end: time(18) } : { start: time(20), end: time(22) }}
          onChange={(schedule) => onChange({ ...profile, [id]: schedule })}
        />
      );

    case 'chores': {
      const setChores = (chores: Chore[]) => onChange({ ...profile, chores });
      const add = (name: string) =>
        setChores([...profile.chores, { id: newId(), name, days: [], minutes: 30 }]);
      const update = (choreId: string, changes: Partial<Chore>) =>
        setChores(profile.chores.map((c) => (c.id === choreId ? { ...c, ...changes } : c)));
      return (
        <>
          {profile.chores.map((chore) => (
            <ThemedView key={chore.id} type="backgroundElement" style={{ gap: Spacing.three, padding: Spacing.three, borderRadius: Spacing.three }}>
                <Input placeholder={fields.choreName} value={chore.name} onChangeText={(name) => update(chore.id, { name })} />
                <DayPicker value={chore.days} onChange={(days) => update(chore.id, { days })} />
                <Field label={fields.duration}>
                  <Chips
                    options={[15, 30, 60, 90].map((value) => ({ value, label: fields.minutes(value) }))}
                    isSelected={(value) => chore.minutes === value}
                    onPress={(minutes) => update(chore.id, { minutes })}
                  />
                </Field>
                <Chip label={strings.common.remove} selected={false} onPress={() => setChores(profile.chores.filter((c) => c.id !== chore.id))} />
            </ThemedView>
          ))}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two }}>
            {fields.choreSuggestions
              .filter((name) => !profile.chores.some((c) => c.name === name))
              .map((name) => (
                <Chip key={name} label={`+ ${name}`} selected={false} onPress={() => add(name)} />
              ))}
            <Chip label={`+ ${fields.addChore}`} selected={false} onPress={() => add('')} />
          </View>
        </>
      );
    }

    case 'sport': {
      const { sport } = profile;
      return (
        <>
          <Field label={fields.level}>
            <Chips<SportLevel> options={optionsFrom(strings.levels)} isSelected={(v) => sport.level === v} onPress={(level) => patch('sport', { level })} />
          </Field>
          <Field label={fields.sportMode}>
            <Chips<SportMode> options={optionsFrom(strings.sportModes)} isSelected={(v) => sport.mode === v} onPress={(mode) => patch('sport', { mode })} />
          </Field>
          {sport.mode === 'manual' ? (
            <>
              <SportScheduleField value={sport.schedule} onChange={(schedule) => patch('sport', { schedule })} />
              <ThemedText type="small" themeColor="textSecondary">{fields.manualHelp}</ThemedText>
            </>
          ) : (
            <>
          <Field label={fields.activities}>
            <Chips<Activity> options={optionsFrom(strings.activities)} isSelected={(v) => sport.activities.includes(v)} onPress={(v) => patch('sport', { activities: toggle(sport.activities, v) })} />
          </Field>
          <Field label={fields.daysPerWeek}>
            <Chips options={[1, 2, 3, 4, 5].map((value) => ({ value, label: String(value) }))} isSelected={(v) => sport.daysPerWeek === v} onPress={(daysPerWeek) => patch('sport', { daysPerWeek })} />
          </Field>
            </>
          )}
          <Field label={fields.period}>
            <Chips<DayPeriod> options={optionsFrom(strings.periods)} isSelected={(v) => sport.period === v} onPress={(period) => patch('sport', { period })} />
          </Field>
          <Field label={fields.healthNotes}>
            <Input placeholder={fields.healthNotes} value={sport.healthNotes} onChangeText={(healthNotes) => patch('sport', { healthNotes })} />
            <ThemedText type="small" themeColor="textSecondary">{fields.healthWarning}</ThemedText>
          </Field>
        </>
      );
    }

    case 'meals': {
      const update = (mealId: string, changes: Partial<Meal>) =>
        patch('meals', { items: profile.meals.items.map((m) => (m.id === mealId ? { ...m, ...changes } : m)) });
      return (
        <>
          {profile.meals.items.map((meal) => (
            <View key={meal.id} style={{ gap: Spacing.two }}>
              <Chip label={meal.enabled ? `✓ ${meal.name}` : meal.name} selected={meal.enabled} onPress={() => update(meal.id, { enabled: !meal.enabled })} />
              {meal.enabled && <TimeField label={meal.name} value={meal.time} onChange={(value) => update(meal.id, { time: value })} />}
            </View>
          ))}
          <Field label={fields.avoid}>
            <Input placeholder={fields.avoid} value={profile.meals.avoid} onChangeText={(avoid) => patch('meals', { avoid })} />
          </Field>
        </>
      );
    }

    case 'weekend': {
      const { weekend } = profile;
      return (
        <>
          <Field label={fields.weekendDifferent}>
            <Chips options={[{ value: false, label: fields.no }, { value: true, label: fields.yes }]} isSelected={(v) => weekend.different === v} onPress={(different) => patch('weekend', { different })} />
          </Field>
          {weekend.different && (
            <>
              <TimeField label={fields.wake} value={weekend.wake} onChange={(wake) => patch('weekend', { wake })} />
              <TimeField label={fields.bed} value={weekend.bed} onChange={(bed) => patch('weekend', { bed })} />
            </>
          )}
        </>
      );
    }
  }
}
