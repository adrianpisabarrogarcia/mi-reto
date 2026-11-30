import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

const SIZE = 96;
const WIDTH = 10;
const RADIUS = (SIZE - WIDTH) / 2;
const LENGTH = 2 * Math.PI * RADIUS;

export function ProgressRing({ done, total, label }: { done: number; total: number; label: string }) {
  const theme = useTheme();
  const ratio = total ? done / total : 0;
  const circle = { cx: SIZE / 2, cy: SIZE / 2, r: RADIUS, strokeWidth: WIDTH, fill: 'none' };
  return (
    <View accessible accessibilityLabel={label} style={{ width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={SIZE} height={SIZE} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle {...circle} stroke={theme.backgroundSelected} />
        {done > 0 && (
          <Circle {...circle} stroke={theme.accent} strokeLinecap="round" strokeDasharray={`${LENGTH * ratio} ${LENGTH}`} />
        )}
      </Svg>
      <ThemedText style={{ fontSize: 22, fontWeight: 700 }}>{done}/{total}</ThemedText>
    </View>
  );
}
