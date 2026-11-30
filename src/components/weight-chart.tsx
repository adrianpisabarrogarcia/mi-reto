import { useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Polyline, Stop, Text as SvgText } from 'react-native-svg';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { strings } from '@/lib/strings';
import { chartScale, formatKg, type WeightEntry } from '@/lib/weight';

const HEIGHT = 220;
const PAD = { left: 40, right: 12, top: 12, bottom: 24 };

const short = (date: string) => `${Number(date.slice(8))}/${Number(date.slice(5, 7))}`;

type Props = { list: WeightEntry[]; average: WeightEntry[]; target?: number };

/** Gráfico del peso con media de 7 días y objetivo. Al tocarlo muestra el registro más cercano. */
export function WeightChart({ list, average, target }: Props) {
  const theme = useTheme();
  const [width, setWidth] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  const scale = chartScale(list, width, HEIGHT, PAD, [...average.map((e) => e.kg), ...(target === undefined ? [] : [target])]);
  const points = list.map((e) => ({ x: scale.x(e.date), y: scale.y(e.kg) }));
  const line = points.map((p) => `${p.x},${p.y}`).join(' ');
  const bottom = HEIGHT - PAD.bottom;
  const last = points.at(-1);
  const chosen = picked !== null && picked < list.length ? picked : list.length - 1;

  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <ThemedText type="smallBold" accessibilityLiveRegion="polite">
        {strings.weight.point(short(list[chosen].date), formatKg(list[chosen].kg), formatKg(average[chosen].kg))}
      </ThemedText>
      <Pressable
        accessibilityLabel={strings.weight.chartLabel}
        style={{ height: HEIGHT }}
        onPress={(event) => {
          const x = event.nativeEvent.locationX;
          let best = 0;
          points.forEach((p, i) => {
            if (Math.abs(p.x - x) < Math.abs(points[best].x - x)) best = i;
          });
          setPicked(best);
        }}>
        {width > 0 && (
          <Animated.View entering={FadeIn.duration(500)} style={{ pointerEvents: 'none' }}>
            <Svg width={width} height={HEIGHT}>
              <Defs>
                <LinearGradient id="area" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor={theme.accent} stopOpacity={0.3} />
                  <Stop offset="1" stopColor={theme.accent} stopOpacity={0} />
                </LinearGradient>
              </Defs>
              {scale.ticks.map((kg) => (
                <Line key={`l${kg}`} x1={PAD.left} x2={width - PAD.right} y1={scale.y(kg)} y2={scale.y(kg)} stroke={theme.backgroundSelected} strokeWidth={1} />
              ))}
              {scale.ticks.map((kg) => (
                <SvgText key={`t${kg}`} x={PAD.left - 6} y={scale.y(kg) + 4} fontSize={11} fill={theme.textSecondary} textAnchor="end">
                  {formatKg(kg)}
                </SvgText>
              ))}
              {points.length > 1 && (
                <Path d={`M${points[0].x},${bottom} L${line.replace(/ /g, ' L')} L${last!.x},${bottom} Z`} fill="url(#area)" />
              )}
              {target !== undefined && (
                <Line x1={PAD.left} x2={width - PAD.right} y1={scale.y(target)} y2={scale.y(target)} stroke="#E07A6A" strokeWidth={2} strokeDasharray="6 6" />
              )}
              <Polyline points={line} fill="none" stroke={theme.accent} strokeWidth={3} strokeLinejoin="round" />
              {average.length > 1 && (
                <Polyline points={average.map((e) => `${scale.x(e.date)},${scale.y(e.kg)}`).join(' ')} fill="none" stroke="#F2A63B" strokeWidth={2} />
              )}
              {points.length <= 45 && points.map((p, i) => <Circle key={list[i].date} cx={p.x} cy={p.y} r={3} fill={theme.accent} />)}
              <Circle cx={points[chosen].x} cy={points[chosen].y} r={6} fill={theme.backgroundElement} stroke={theme.accent} strokeWidth={3} />
              <SvgText x={PAD.left} y={HEIGHT - 6} fontSize={11} fill={theme.textSecondary}>{short(list[0].date)}</SvgText>
              {list.length > 1 && (
                <SvgText x={width - PAD.right} y={HEIGHT - 6} fontSize={11} fill={theme.textSecondary} textAnchor="end">{short(list.at(-1)!.date)}</SvgText>
              )}
            </Svg>
          </Animated.View>
        )}
      </Pressable>
    </View>
  );
}
