import Ionicons from '@expo/vector-icons/Ionicons';
import { View } from 'react-native';

import { Card } from '@/components/card';
import { itemIcon, itemTitle } from '@/components/kinds';
import { itemTime } from '@/components/timeline-row';
import { ThemedText } from '@/components/themed-text';
import { KindColors, Spacing } from '@/constants/theme';
import { buildWeek, missingSessions } from '@/lib/plan';
import type { Profile } from '@/lib/profile';
import { strings } from '@/lib/strings';

/** Resumen del deporte de la semana y de lo que no ha encontrado hueco. */
export function WeekPreview({ profile, stage }: { profile: Profile; stage: number }) {
  const week = buildWeek(profile, stage);
  const missing = missingSessions(profile, stage, week);
  return (
    <>
      {week.map((plan, day) => {
        const sport = plan.items.find((item) => item.kind === 'sport');
        return (
          <Card key={day}>
            <ThemedText type="smallBold">{strings.dayNames[day]}</ThemedText>
            {sport ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
                <Ionicons name={itemIcon(sport)} size={20} color={KindColors.sport} />
                <ThemedText>{itemTitle(sport)} · {itemTime(sport)}</ThemedText>
              </View>
            ) : (
              <ThemedText themeColor="textSecondary">{strings.plan.rest}</ThemedText>
            )}
            {plan.unplaced.map((u, i) => (
              <ThemedText key={i} type="small">⚠️ {strings.plan.noRoom(u.name ?? strings.kinds[u.kind])}</ThemedText>
            ))}
          </Card>
        );
      })}
      {missing > 0 && <ThemedText type="small">⚠️ {strings.plan.missingSport(missing)}</ThemedText>}
    </>
  );
}
