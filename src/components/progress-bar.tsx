import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { useTheme } from '@/hooks/use-theme';

/** Barra que avanza con suavidad. `from` es desde dónde empieza al aparecer. */
export function ProgressBar({ ratio, from = 0 }: { ratio: number; from?: number }) {
  const theme = useTheme();
  const value = useSharedValue(from);
  useEffect(() => {
    value.set(withTiming(ratio, { duration: 600 }));
  }, [ratio, value]);
  const style = useAnimatedStyle(() => ({ width: `${value.get() * 100}%` }));
  return (
    <View style={{ height: 8, borderRadius: 4, overflow: 'hidden', backgroundColor: theme.backgroundSelected }}>
      <Animated.View style={[{ height: 8, borderRadius: 4, backgroundColor: theme.accent }, style]} />
    </View>
  );
}
