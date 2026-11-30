import { useEffect } from 'react';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming, Easing, ZoomIn } from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';

import { useTheme } from '@/hooks/use-theme';
import type { SectionId } from '@/lib/sections';

export type Scene = SectionId | 'welcome' | 'summary';

const green = '#35705A';
const leaf = '#8CC3A3';
const sun = '#F2B544';
const coral = '#E07A6A';
const orange = '#D9854C';
const blue = '#5B7DB1';
const violet = '#8A72B5';
const night = '#3D4674';
const cream = '#FFF8EC';
/** Trazos que deben contrastar con el fondo en ambos temas. */
const ink = '#6F8A7B';

/** Dibujos en una caja de 240 × 180. */
const scenes: Record<Scene, React.ReactNode> = {
  welcome: (
    <G>
      <Circle cx={178} cy={52} r={24} fill={sun} />
      <Path d="M20 148 L82 66 L128 126 L152 96 L220 148 Z" fill={leaf} />
      <Path d="M62 148 L128 62 L194 148 Z" fill={green} />
      <Path d="M128 62 L112 83 L123 80 L130 88 L138 79 L145 84 Z" fill={cream} />
      <Line x1={128} y1={62} x2={128} y2={32} stroke={ink} strokeWidth={3} strokeLinecap="round" />
      <Path d="M130 33 L156 41 L130 50 Z" fill={coral} />
      <Path d="M96 150 C110 132 150 140 128 116 C112 100 136 90 128 76" fill="none" stroke={cream} strokeWidth={4} strokeDasharray="1 9" strokeLinecap="round" />
    </G>
  ),
  sleep: (
    <G>
      <Circle cx={82} cy={92} r={34} fill={sun} />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
        <Line key={angle} x1={82} y1={44} x2={82} y2={32} stroke={sun} strokeWidth={6} strokeLinecap="round" rotation={angle} origin="82, 92" />
      ))}
      <Path d="M180 56 A40 40 0 1 0 204 122 A32 32 0 0 1 180 56 Z" fill={night} />
      <Circle cx={204} cy={50} r={4} fill={violet} />
      <Circle cx={142} cy={36} r={3} fill={violet} />
      <Circle cx={218} cy={86} r={2.5} fill={violet} />
    </G>
  ),
  work: (
    <G>
      <Rect x={56} y={46} width={128} height={86} rx={10} fill={blue} />
      <Rect x={66} y={56} width={108} height={66} rx={4} fill={cream} />
      <Rect x={76} y={68} width={52} height={7} rx={3.5} fill={blue} />
      <Rect x={76} y={84} width={84} height={7} rx={3.5} fill={leaf} />
      <Rect x={76} y={100} width={66} height={7} rx={3.5} fill={leaf} />
      <Path d="M34 136 H206 L196 150 H44 Z" fill={ink} />
      <Rect x={190} y={96} width={26} height={30} rx={6} fill={orange} />
      <Path d="M216 103 C230 103 230 119 216 119" fill="none" stroke={orange} strokeWidth={5} />
      <Path d="M198 86 C192 78 206 74 200 64" fill="none" stroke={leaf} strokeWidth={3} strokeLinecap="round" />
    </G>
  ),
  chores: (
    <G>
      <Path d="M52 90 L120 36 L188 90 Z" fill={violet} />
      <Rect x={68} y={86} width={104} height={64} rx={4} fill={cream} />
      <Rect x={106} y={108} width={28} height={42} rx={4} fill={green} />
      <Rect x={78} y={100} width={20} height={20} rx={3} fill={sun} />
      <Rect x={142} y={100} width={20} height={20} rx={3} fill={sun} />
      <Circle cx={200} cy={128} r={20} fill={leaf} />
      <Rect x={197} y={134} width={6} height={18} fill={ink} />
      <Path d="M38 52 l5 12 l12 5 l-12 5 l-5 12 l-5 -12 l-12 -5 l12 -5 Z" fill={sun} />
    </G>
  ),
  partner: (
    <G>
      <Path d="M100 146 C52 114 44 88 58 72 C72 56 92 62 100 78 C108 62 128 56 142 72 C156 88 148 114 100 146 Z" fill={coral} />
      <Path d="M168 104 C140 86 136 70 144 61 C152 52 163 55 168 65 C173 55 184 52 192 61 C200 70 196 86 168 104 Z" fill={violet} />
      <Circle cx={198} cy={128} r={5} fill={sun} />
      <Circle cx={46} cy={44} r={4} fill={sun} />
      <Circle cx={128} cy={36} r={3} fill={coral} />
    </G>
  ),
  sport: (
    <G>
      <Circle cx={138} cy={42} r={15} fill={orange} />
      <G stroke={green} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M126 64 L108 102" />
        <Path d="M108 102 L134 122 L126 150" />
        <Path d="M108 102 L88 126 L62 126" />
        <Path d="M122 72 L96 70 L82 88" />
        <Path d="M122 74 L142 94 L164 86" />
      </G>
      <G stroke={leaf} strokeWidth={5} strokeLinecap="round">
        <Line x1={30} y1={62} x2={66} y2={62} />
        <Line x1={22} y1={84} x2={54} y2={84} />
        <Line x1={36} y1={106} x2={60} y2={106} />
      </G>
      <Circle cx={196} cy={56} r={14} fill={sun} />
    </G>
  ),
  meals: (
    <G>
      <Circle cx={120} cy={96} r={62} fill={cream} />
      <Circle cx={120} cy={96} r={46} fill="none" stroke={leaf} strokeWidth={3} />
      <Ellipse cx={103} cy={84} rx={22} ry={15} fill={green} rotation={-25} origin="103, 84" />
      <Circle cx={142} cy={90} r={14} fill={coral} />
      <Path d="M96 112 Q124 136 146 112 Z" fill={sun} />
      <G stroke={ink} strokeWidth={6} strokeLinecap="round" fill="none">
        <Path d="M34 50 V146" />
        <Path d="M24 50 V70 Q24 82 34 82 Q44 82 44 70 V50" />
        <Path d="M208 146 V50 Q192 62 196 98 H208" />
      </G>
    </G>
  ),
  weekend: (
    <G>
      <Circle cx={180} cy={54} r={24} fill={sun} />
      <Path d="M26 146 Q120 96 214 146 Z" fill="#E9CF9A" />
      <Path d="M92 134 L112 64" stroke={ink} strokeWidth={5} strokeLinecap="round" />
      <Path d="M58 70 Q106 22 164 84 Q138 70 128 82 Q112 62 96 74 Q82 58 58 70 Z" fill={coral} />
      <Circle cx={162} cy={134} r={12} fill={blue} />
      <Path d="M30 160 q15 -10 30 0 t30 0 t30 0 t30 0 t30 0 t30 0" fill="none" stroke={blue} strokeWidth={4} strokeLinecap="round" />
    </G>
  ),
  summary: (
    <G>
      <Path d="M84 48 H156 V80 Q156 112 120 114 Q84 112 84 80 Z" fill={sun} />
      <Path d="M84 58 H64 Q62 90 90 92 M156 58 H176 Q178 90 150 92" fill="none" stroke={sun} strokeWidth={8} strokeLinecap="round" />
      <Rect x={112} y={112} width={16} height={22} fill={orange} />
      <Rect x={90} y={132} width={60} height={16} rx={5} fill={green} />
      <Path d="M106 78 L116 89 L136 66" fill="none" stroke={cream} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx={48} cy={46} r={6} fill={coral} />
      <Circle cx={196} cy={36} r={5} fill={violet} />
      <Rect x={190} y={116} width={11} height={11} rx={2} fill={blue} rotation={25} origin="195, 121" />
      <Rect x={44} y={118} width={11} height={11} rx={2} fill={leaf} rotation={-20} origin="49, 123" />
    </G>
  ),
};

/** Ilustración que entra con un rebote y flota suavemente. Es decorativa. */
export function Illustration({ scene, height = 180 }: { scene: Scene; height?: number }) {
  const theme = useTheme();
  const float = useSharedValue(0);
  useEffect(() => {
    float.set(withRepeat(withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [float]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: -4 + float.get() * 8 }] }));

  return (
    <Animated.View entering={ZoomIn.springify().damping(14)} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={style}>
        <Svg width="100%" height={height} viewBox="0 0 240 180">
          <Path d="M52 28 C96 -2 190 6 214 62 C240 122 184 176 112 170 C40 166 6 128 18 84 C24 58 32 42 52 28 Z" fill={theme.accentSoft} />
          {scenes[scene]}
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}
