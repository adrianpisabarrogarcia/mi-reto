import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { PressableScale } from '@/components/pressable-scale';
import { itemIcon, itemTitle } from '@/components/kinds';
import { ThemedText } from '@/components/themed-text';
import { KindColors, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { PlanItem } from '@/lib/plan';
import { formatTime } from '@/lib/profile';
import { strings } from '@/lib/strings';

export const itemTime = (item: PlanItem) =>
  item.kind === 'wake' || item.kind === 'weight' || item.kind === 'bed' || item.kind === 'meal'
    ? formatTime(item.start % 1440)
    : `${formatTime(item.start % 1440)} – ${formatTime(item.end % 1440)}`;

type Props = { item: PlanItem; done: boolean; onToggle: () => void };

export function TimelineRow({ item, done, onToggle }: Props) {
  const theme = useTheme();
  const color = KindColors[item.kind];
  return (
    <PressableScale
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: done }}
      style={[styles.row, { backgroundColor: theme.backgroundElement }]}>
      <View style={[styles.icon, { backgroundColor: `${color}26` }]}>
        <Ionicons name={itemIcon(item)} size={22} color={color} />
      </View>
      <View style={styles.text}>
        <ThemedText style={done && styles.done} themeColor={done ? 'textSecondary' : 'text'}>{itemTitle(item)}</ThemedText>
        {item.dish && <ThemedText type="small">{item.dish}</ThemedText>}
        <ThemedText type="small" themeColor="textSecondary">
          {itemTime(item)}
          {item.kind === 'sport' ? ` · ${strings.fields.minutes(item.end - item.start)}` : ''}
        </ThemedText>
      </View>
      {/* La key hace que la marca aparezca con un rebote al cambiar. */}
      <Animated.View key={String(done)} entering={ZoomIn.springify().damping(11)}>
        <Ionicons name={done ? 'checkmark-circle' : 'ellipse-outline'} size={30} color={done ? theme.accent : theme.textSecondary} />
      </Animated.View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, padding: 12, borderRadius: 18, minHeight: 68 },
  icon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1 },
  done: { textDecorationLine: 'line-through' },
});
