import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Chips, Input } from '@/components/form/controls';
import { DateField } from '@/components/form/date-field';
import { TimeField } from '@/components/form/time-field';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useNow } from '@/hooks/use-now';
import { addDays } from '@/lib/menu';
import { time as at } from '@/lib/profile';
import { useProfile } from '@/lib/profile-store';
import { dateKey } from '@/lib/progress';
import { strings } from '@/lib/strings';
import { cleanTitle, MAX_TITLE, newTaskId, postponeOptions, taskItemId } from '@/lib/tasks';

/** Crear, editar, posponer o borrar una tarea. Se abre con ?date=… (nueva) o ?id=… (existente). */
export default function TaskScreen() {
  const params = useLocalSearchParams<{ date?: string; id?: string }>();
  const { tasks, history, saveTask, deleteTask, postponeTask } = useProfile();
  const today = dateKey(useNow());
  const existing = tasks.find((t) => t.id === params.id);
  const texts = strings.tasks;

  const [title, setTitle] = useState(existing?.title ?? '');
  const [date, setDate] = useState(existing?.date ?? (params.date && params.date >= today ? params.date : today));
  const [timed, setTimed] = useState(existing?.time !== undefined);
  const [time, setTime] = useState(existing?.time ?? at(new Date().getHours() + 1 > 23 ? 23 : new Date().getHours() + 1));

  const done = existing ? (history[existing.date]?.done.includes(taskItemId(existing.id)) ?? false) : false;
  const valid = cleanTitle(title).length > 0;

  return (
    <Screen
      edges={['top', 'bottom']}
      title={existing ? texts.edit : texts.newTitle}
      footer={
        <View style={{ flexDirection: 'row', padding: Spacing.three }}>
          <Button
            label={texts.save}
            disabled={!valid}
            onPress={() => {
              saveTask({ id: existing?.id ?? newTaskId(), title: cleanTitle(title), date, time: timed ? time : undefined });
              router.back();
            }}
          />
        </View>
      }>
      <Input placeholder={texts.placeholder} value={title} maxLength={MAX_TITLE} autoFocus={!existing} onChangeText={setTitle} />
      <DateField label={texts.date} value={date} min={existing && existing.date < today ? existing.date : today} onChange={setDate} />
      <Chips
        options={[{ value: false, label: texts.noTime }, { value: true, label: texts.withTime }]}
        isSelected={(value) => timed === value}
        onPress={setTimed}
      />
      {timed && <TimeField label={texts.time} value={time} onChange={setTime} />}

      {existing && (
        <Card>
          <ThemedText type="smallBold">{texts.postpone}</ThemedText>
          {done ? (
            <ThemedText type="small" themeColor="textSecondary">{texts.done}</ThemedText>
          ) : (
            <>
              <Chips<string>
                options={postponeOptions(today).map((o) => ({
                  value: o.date,
                  label: o.days === 1 ? texts.tomorrow : texts.inDays(o.days),
                }))}
                isSelected={() => false}
                onPress={(next) => {
                  postponeTask(existing.id, next);
                  router.back();
                }}
              />
              <DateField
                label={texts.other}
                value={date > today ? date : addDays(today, 1)}
                min={addDays(today, 1)}
                onChange={(next) => {
                  postponeTask(existing.id, next);
                  router.back();
                }}
              />
            </>
          )}
          <View style={{ flexDirection: 'row' }}>
            <Button
              secondary
              label={texts.delete}
              onPress={() => {
                deleteTask(existing.id);
                router.back();
              }}
            />
          </View>
        </Card>
      )}
    </Screen>
  );
}
