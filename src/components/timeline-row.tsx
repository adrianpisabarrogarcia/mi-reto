import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import { itemIcon, itemTitle } from '@/components/kinds';
import { ThemedText } from '@/components/themed-text';
import { KindColors, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { PlanItem } from '@/lib/plan';
import { formatTime } from '@/lib/profile';
import { strings } from '@/lib/strings';

export const itemTime = (item: PlanItem) =>
  item.kind === 'wake' || item.kind === 'bed' || item.kind === 'meal'
    ? formatTime(item.start % 1440)
    : `${formatTime(item.start % 1440)} – ${formatTime(item.end % 1440)}`;

type Props = { item: PlanItem; done: boolean; onToggle: () => void };

export function TimelineRow({ item, done, onToggle }: Props) {
  const theme = useTheme();
  const color = KindColors[item.kind];
  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: done }}
      style={({ pressed }) => [styles.row, { backgroundColor: theme.backgroundElement }, pressed && { opacity: 0.7 }]}>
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
      <Ionicons name={done ? 'checkmark-circle' : 'ellipse-outline'} size={30} color={done ? theme.accent : theme.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, padding: 12, borderRadius: 18, minHeight: 68 },
  icon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1 },
  done: { textDecorationLine: 'line-through' },
});
