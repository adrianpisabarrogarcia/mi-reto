import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Confetti } from '@/components/confetti';
import { itemIcon, itemTitle } from '@/components/kinds';
import { ProgressRing } from '@/components/progress-ring';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { itemTime, TimelineRow } from '@/components/timeline-row';
import { FeaturedColors, Spacing } from '@/constants/theme';
import { useNow } from '@/hooks/use-now';
import { useDriveSync } from '@/lib/drive-sync';
import type { PlanItem } from '@/lib/plan';
import { overdue, TASK_PREFIX, withTasks } from '@/lib/tasks';
import { withDishes } from '@/lib/menu';
import { buildWeek, MAX_STAGE } from '@/lib/plan';
import { useProfile } from '@/lib/profile-store';
import { dateKey, needsReview, weekday } from '@/lib/progress';
import { strings } from '@/lib/strings';
import { withWeighIn } from '@/lib/history';
import { withWeightDetail } from '@/lib/weigh-in';

export default function Today() {
  const { profile, progress, stage, answerReview, history, toggleDone, menu, weights, tasks, postponeTask } = useProfile();
  const now = useNow();
  const drive = useDriveSync();
  // Cambia cada vez que se completa el día, para lanzar el confeti.
  const [celebration, setCelebration] = useState(0);
  if (!profile) return null;

  const { today } = strings;
  const date = dateKey(now);
  const dayPlan = buildWeek(profile, stage)[weekday(now)];
  const plan = { ...dayPlan, items: withTasks(withDishes(dayPlan.items, menu[date]), tasks, date) };
  const done = withWeighIn(history[date], weights[date] !== undefined)?.done ?? [];
  const total = plan.items.length;
  const completed = plan.items.filter((item) => done.includes(item.id)).length;

  const minute = now.getHours() * 60 + now.getMinutes();
  const pending = plan.items.filter((i) => !i.untimed && !done.includes(i.id));
  // Si hay solapes (comer en el trabajo), manda lo que empezó más tarde.
  const current = pending.findLast((i) => i.start <= minute && minute < i.end);
  const featured = current ?? pending.find((i) => i.start > minute);

  const texts = strings.tasks;
  const late = overdue(tasks, history, date);
  const renderRow = (item: PlanItem) => (
    <TimelineRow
      key={item.id}
      item={withWeightDetail([item], weights[date])[0]}
      done={done.includes(item.id)}
      onToggle={() => toggle(item.id)}
      onEdit={item.kind === 'task' ? () => router.push({ pathname: '/task', params: { id: item.id.slice(TASK_PREFIX.length) } }) : undefined}
    />
  );

  const toggle = (itemId: string) => {
    // Pesarte se completa apuntando el peso.
    if (itemId === 'weight' && !done.includes(itemId)) return router.push('/weight');
    if (itemId === 'weight' && weights[date] !== undefined) return router.push('/weight');
    if (!done.includes(itemId)) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    toggleDone(date, plan.items, itemId);
    const completes = !done.includes(itemId) && completed + 1 === total;
    setCelebration((n) => (completes ? n + 1 : 0));
  };

  const hasHealthNotes = profile.sport.healthNotes.trim() !== '';

  return (
    <Screen
      overlay={celebration > 0 && <Confetti key={celebration} />}
      edges={['top']}
      eyebrow={now.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
      title={today.greeting(now.getHours())}>
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three }}>
        <ProgressRing done={completed} total={total} label={today.progress(completed, total)} />
        <View style={{ flex: 1 }}>
          <ThemedText type="smallBold">{today.progress(completed, total)}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {total > 0 && completed === total ? today.allDone : today.keepGoing}
          </ThemedText>
        </View>
      </Card>

      {drive.status === 'conflict' && (
        <Pressable accessibilityRole="button" onPress={() => router.push('/settings')}>
          <Card>
            <ThemedText type="smallBold">⚠️ {strings.drive.conflictNotice}</ThemedText>
          </Card>
        </Pressable>
      )}

      {featured && (
        <Animated.View key={featured.id} entering={FadeInDown}>
          <Card style={{ backgroundColor: FeaturedColors[featured.kind], padding: Spacing.four, overflow: 'hidden' }}>
            <View style={{ position: 'absolute', right: -30, top: -40, width: 150, height: 150, borderRadius: 75, backgroundColor: '#FFFFFF1F' }} />
            <View style={{ position: 'absolute', right: 40, bottom: -50, width: 100, height: 100, borderRadius: 50, backgroundColor: '#FFFFFF14' }} />
            <ThemedText type="smallBold" style={{ color: '#FFFFFF' }}>
              {current ? today.now : today.next}
            </ThemedText>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three }}>
              <Ionicons name={itemIcon(featured)} size={36} color="#FFFFFF" />
              <View style={{ flex: 1 }}>
                <ThemedText style={{ color: '#FFFFFF', fontSize: 24, lineHeight: 30, fontWeight: 700 }}>
                  {itemTitle(featured)}
                </ThemedText>
                {featured.dish && <ThemedText style={{ color: '#FFFFFF' }}>{featured.dish}</ThemedText>}
                <ThemedText style={{ color: '#FFFFFF' }}>{itemTime(featured)}</ThemedText>
              </View>
            </View>
          </Card>
        </Animated.View>
      )}

      {profile.sport.mode === 'auto' && !hasHealthNotes && needsReview(progress, date) && (
        <Card>
          <ThemedText type="smallBold">{strings.review.title}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">{strings.review.help}</ThemedText>
          {(['advance', 'repeat', 'easier'] as const)
            .filter((a) => (a !== 'advance' || stage < MAX_STAGE) && (a !== 'easier' || stage > 0))
            .map((answer) => (
              <View key={answer} style={{ flexDirection: 'row' }}>
                <Button secondary label={strings.review[answer]} onPress={() => answerReview(answer)} />
              </View>
            ))}
        </Card>
      )}

      {(hasHealthNotes || plan.items.some((i) => i.kind === 'sport')) && (
        <ThemedText type="small" themeColor="textSecondary">{strings.fields.healthWarning}</ThemedText>
      )}
      {plan.outsidePeriod && <ThemedText type="small">{today.outsidePeriod}</ThemedText>}
      {plan.unplaced.map((u, i) => (
        <ThemedText key={i} type="small">⚠️ {strings.plan.noRoom(u.name ?? strings.kinds[u.kind])}</ThemedText>
      ))}

      {late.length > 0 && (
        <Card>
          <ThemedText type="smallBold">{texts.overdueTitle}</ThemedText>
          {late.slice(0, 5).map((task) => (
            <View key={task.id} style={{ gap: Spacing.one }}>
              <ThemedText type="small">{texts.overdueFrom(task.title, task.date.split('-').reverse().slice(0, 2).join('/'))}</ThemedText>
              <View style={{ flexDirection: 'row', gap: Spacing.two }}>
                <Button secondary label={texts.doToday} onPress={() => postponeTask(task.id, date)} />
                <Button secondary label={strings.tasks.edit} onPress={() => router.push({ pathname: '/task', params: { id: task.id } })} />
              </View>
            </View>
          ))}
        </Card>
      )}

      <ThemedText style={{ fontSize: 20, fontWeight: 700 }}>{today.plan}</ThemedText>
      <View style={{ gap: Spacing.two }}>
        {plan.items.filter((item) => !item.untimed).map((item) => renderRow(item))}
      </View>

      {plan.items.some((item) => item.untimed) && (
        <>
          <ThemedText style={{ fontSize: 20, fontWeight: 700 }}>{texts.untimedTitle}</ThemedText>
          <View style={{ gap: Spacing.two }}>
            {plan.items.filter((item) => item.untimed).map((item) => renderRow(item))}
          </View>
        </>
      )}

      <View style={{ flexDirection: 'row' }}>
        <Button secondary label={texts.add} onPress={() => router.push({ pathname: '/task', params: { date } })} />
      </View>
    </Screen>
  );
}
