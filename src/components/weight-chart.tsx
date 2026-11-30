import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Polyline } from 'react-native-svg';

import { useTheme } from '@/hooks/use-theme';
import { chartPoints, type WeightEntry } from '@/lib/weight';

const HEIGHT = 160;

export function WeightChart({ list, label, target }: { list: WeightEntry[]; label: string; target?: number }) {
  const theme = useTheme();
  const [width, setWidth] = useState(0);
  const points = chartPoints(list, width, HEIGHT, 12, target);
  return (
    <View accessible accessibilityLabel={label} style={{ height: HEIGHT }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {width > 0 && (
        <Svg width={width} height={HEIGHT}>
          {points[0]?.targetY !== undefined && (
            <Line x1={0} x2={width} y1={points[0].targetY} y2={points[0].targetY} stroke={theme.textSecondary} strokeWidth={2} strokeDasharray="6 6" />
          )}
          <Polyline points={points.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke={theme.accent} strokeWidth={3} strokeLinejoin="round" />
          {points.map((p, i) => (
            <Circle key={list[i].date} cx={p.x} cy={p.y} r={4} fill={theme.accent} />
          ))}
        </Svg>
      )}
    </View>
  );
}
