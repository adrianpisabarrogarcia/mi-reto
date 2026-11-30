import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

const SIZE = 96;
const WIDTH = 10;
const RADIUS = (SIZE - WIDTH) / 2;
const LENGTH = 2 * Math.PI * RADIUS;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export function ProgressRing({ done, total, label }: { done: number; total: number; label: string }) {
  const theme = useTheme();
  const ratio = total ? done / total : 0;
  const value = useSharedValue(0);
  useEffect(() => {
    value.set(withTiming(ratio, { duration: 700 }));
  }, [ratio, value]);
  const arc = useAnimatedProps(() => ({ strokeDashoffset: LENGTH * (1 - value.get()) }));
  const circle = { cx: SIZE / 2, cy: SIZE / 2, r: RADIUS, strokeWidth: WIDTH, fill: 'none' };
  return (
    <View accessible accessibilityLabel={label} style={{ width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={SIZE} height={SIZE} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle {...circle} stroke={theme.backgroundSelected} />
        {done > 0 && (
          <AnimatedCircle {...circle} stroke={theme.accent} strokeLinecap="round" strokeDasharray={`${LENGTH} ${LENGTH}`} animatedProps={arc} />
        )}
      </Svg>
      <ThemedText style={{ fontSize: 22, fontWeight: 700 }}>{done}/{total}</ThemedText>
    </View>
  );
}
